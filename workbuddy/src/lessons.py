"""Render question-specific narrated MP4s locally. Only fixed-size slides and plain text are accepted."""
import base64,os,io,re,subprocess,tempfile,json,shutil,wave,threading
from pathlib import Path
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
ROOT=Path(os.getenv('TUTOR_DATA',Path.home()/'.family-tutor-local'))/'lessons'
EXE=Path(os.getenv('TUTOR_FFMPEG','ffmpeg.exe'))
pool=ThreadPoolExecutor(max_workers=1)
jobs={}
lock=threading.Lock()
# The script is constant. Speech text is read from JSON as data, never as commands.
SAY=r"""
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$voice=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::NotSet,[System.Speech.Synthesis.VoiceAge]::NotSet,0,[Globalization.CultureInfo]::GetCultureInfo('zh-CN'))
$voice.Rate=0
$parts=Get-Content -LiteralPath 'words.json' -Encoding UTF8 -Raw|ConvertFrom-Json
$i=0
foreach($part in $parts){
 $voice.SetOutputToWaveFile((Join-Path (Get-Location) ($i.ToString()+'.wav')))
 $voice.Speak([string]$part)
 $voice.SetOutputToNull()
 $i++
}
$voice.Dispose()
"""
def command(args,wd):
    subprocess.run(args,check=True,timeout=150,cwd=wd,creationflags=subprocess.CREATE_NO_WINDOW,
                   stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
def render(target,slides,state):
    try:
        ROOT.mkdir(parents=True,exist_ok=True)
        if shutil.disk_usage(ROOT).free<300_000_000:raise OSError()
        with tempfile.TemporaryDirectory(dir=ROOT) as folder:
            wd=Path(folder)
            state.update(message='准备分镜',progress=14)
            words=[]
            for i,item in enumerate(slides):
                raw=base64.b64decode(item['image'],validate=True)
                with Image.open(io.BytesIO(raw)) as im:
                    if im.size!=(1280,720) or im.format!='JPEG':raise ValueError()
                    im.convert('RGB').save(wd/f'{i}.jpg',quality=94,subsampling=0)
                text=item['text']
                for old,new in [('×','乘以'),('÷','除以'),('=','等于'),('+','加'),('－','减'),('²','的平方'),('°','度')]:
                    text=text.replace(old,new)
                words.append(text)
            (wd/'words.json').write_text(json.dumps(words,ensure_ascii=False),'utf8')
            state.update(message='合成本机配音',progress=32)
            command([str(Path(os.environ['SystemRoot'])/'System32/WindowsPowerShell/v1.0/powershell.exe'),'-NoProfile','-NonInteractive','-Command',SAY],wd)
            state.update(message='合成字幕与画面',progress=63)
            parts=[];duration=0
            with wave.open(str(wd/'audio.wav'),'wb') as wav:
                for i in range(len(words)):
                    with wave.open(str(wd/f'{i}.wav'),'rb') as src:
                        if not i:wav.setparams(src.getparams())
                        rate=src.getframerate()
                        pad=round(rate*.55)
                        wav.writeframes(src.readframes(src.getnframes()))
                        wav.writeframes(bytes(pad*src.getsampwidth()*src.getnchannels()))
                        dur=(src.getnframes()+pad)/rate
                        parts.extend([f'file {i}.jpg',f'duration {dur:.6f}'])
                        duration+=dur
            parts.append(f'file {len(words)-1}.jpg')
            (wd/'slides.txt').write_text('\n'.join(parts)+'\n','ascii')
            exe=str(EXE) if EXE.is_absolute() and EXE.is_file() else shutil.which('ffmpeg')
            if not exe:raise FileNotFoundError()
            filt=f"fps=24,format=yuv420p,fade=in:d=0.23,fade=out:st={duration-.3:.4f}:d=0.25"
            command([exe,'-nostdin','-loglevel','error','-f','concat','-safe','1','-i','slides.txt','-i','audio.wav','-vf',filt,'-c:v','libx264','-threads','3','-preset','veryfast','-crf','18','-c:a','aac','-b:a','128k','-movflags','+faststart','-t',str(duration),'movie.mp4'],wd)
            (wd/'movie.mp4').replace(target)
            state.update(message='已完成',progress=100)
    except Exception as e:
        state.update(error=True,message='生成未完成。请检查 磁盘空间、本机中文语音和 FFmpeg 后重试。')
        print('Micro lesson:',type(e).__name__,flush=True)
def request(payload):
    ident=payload.get('id')
    if not isinstance(ident,str) or not re.fullmatch('[a-f0-9]{64}',ident):raise ValueError()
    target=ROOT/(ident+'.mp4')
    with lock:
        if target.is_file():
            jobs.pop(ident,None)
            return target if payload.get('action')=='play' else dict(progress=100,message='微课已保存')
        state=jobs.get(ident)
        if payload.get('action')=='make' and (not state or state.get('error')):
            if sum(not x.get('error') and x['progress']<100 for x in jobs.values())>=3:
                return dict(error=True,message='还有微课在制作，请稍后再试。')
            parts=payload['slides']
            if not isinstance(parts,list) or not 1<=len(parts)<=20:raise ValueError()
            if not all(isinstance(x,dict) and isinstance(x.get('text'),str) and 1<=len(x['text'])<=210 and isinstance(x.get('image'),str) and len(x['image'])<450000 for x in parts):raise ValueError()
            jobs[ident]=state=dict(message='排队中',progress=3)
            pool.submit(render,target,parts,state)
        return dict(state) if state else dict(progress=0,message='还没有生成本题微课')

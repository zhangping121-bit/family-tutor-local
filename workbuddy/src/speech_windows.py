"""Local Windows speech recognition, independent of the optional assistant service."""
import base64, os, subprocess, tempfile, wave
from pathlib import Path

RECOGNIZE=r"""
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$r=New-Object System.Speech.Recognition.SpeechRecognitionEngine([Globalization.CultureInfo]::GetCultureInfo('zh-CN'))
$r.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
$r.SetInputToWaveFile((Join-Path (Get-Location) 'dictation.wav'))
$parts=@()
try{while($null -ne ($line=$r.Recognize())){if($line.Text){$parts+=$line.Text}}}catch{if($parts.Count -eq 0){throw}}
$r.Dispose()
[IO.File]::WriteAllText((Join-Path (Get-Location) 'text.txt'),($parts -join '，'),[Text.Encoding]::UTF8)
"""
def recognize(data):
    with tempfile.TemporaryDirectory() as td:
        wd=Path(td)
        raw=base64.b64decode(data['pcm'],validate=True)
        if not 1600<len(raw)<=2_000_000 or len(raw)%2:raise ValueError()
        with wave.open(str(wd/'dictation.wav'),'wb') as f:
            f.setnchannels(1);f.setsampwidth(2);f.setframerate(16000);f.writeframes(raw)
        command=RECOGNIZE
        if data.get('language')=='en-US':
            command=command.replace("'zh-CN'","'en-US'").replace("-join '，'", "-join ' '")
        subprocess.run([str(Path(os.environ['SystemRoot'])/'System32/WindowsPowerShell/v1.0/powershell.exe'),'-NoProfile','-NonInteractive','-Command',command],
                       stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,creationflags=subprocess.CREATE_NO_WINDOW,cwd=wd,timeout=40,check=True)
        return {'text':(wd/'text.txt').read_text('utf-8-sig')}

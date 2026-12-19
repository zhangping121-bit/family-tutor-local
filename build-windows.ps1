param([string]$Python='python',[string]$Iscc='ISCC.exe',[switch]$PortableOnly)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$files='classroom.html','hub.css','hub.js','study.js','review.js','review.css','releases.json','workbench.html','workbench.js','family-ui.js','wake-engine.js','study-notes.js','math7-core.js','math7.js','coach60.js','practice-studio.js','official.html','materials.js','learning-packs.js','phone53.html'
$arguments=@('--clean','--noconfirm','--onedir','--windowed','--icon','NONE','--name','FamilyTutor','--collect-submodules','uvicorn','--collect-submodules','winrt')
foreach($file in $files){$arguments+='--add-data'; $arguments+=($file+';.')}
foreach($module in 'numpy','onnxruntime','pymupdf4llm','pymupdf.layout','rapidocr','docker_access','llama_cpp','pytest','playwright'){$arguments+='--exclude-module';$arguments+=$module}
& $Python -m PyInstaller @arguments portable.py
if($LASTEXITCODE){throw 'PyInstaller failed'}
Copy-Item LICENSE,START-HERE.txt,SEGNO-LICENSE.txt -Destination dist/FamilyTutor
# python-docx includes a sample document and thumbnail for creating blank files.
# The reader always receives an existing document.
$dist=(Resolve-Path -LiteralPath 'dist/FamilyTutor').Path
$template=Join-Path $dist '_internal/docx/templates'
if(Test-Path -LiteralPath $template){
    $actual=(Resolve-Path -LiteralPath $template).Path
    if($actual -ne [IO.Path]::GetFullPath($template) -or !(($actual).StartsWith($dist+[IO.Path]::DirectorySeparatorChar))){throw 'Unexpected template path'}
    $omit=Join-Path $PSScriptRoot ('build/omitted-'+[guid]::NewGuid().ToString('N'))
    Move-Item -LiteralPath $actual -Destination $omit
}
# Reject lessons, media, databases and model weights even if added by a dependency.
$blocked=Get-ChildItem -LiteralPath dist/FamilyTutor -File -Recurse | Where-Object {
    $_.Extension -match '^\.(png|jpe?g|webp|bmp|ico|gif|svg|pdf|docx?|xlsx?|pptx?|mp3|mp4|mov|wav|flac|ogg|webm|m4a|srt|gguf|onnx|bin|pt|db|sqlite3?|dpapi|env|csv)$'
}
$unexpected=Get-ChildItem -LiteralPath $dist -Recurse -Force | Where-Object {
    ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) -or
    $_.Name -in 'courses','assets40','extra11','学习资源','native-profile.json','public-assets.json' -or
    $_.Extension -in '.safetensors','.jsonl','.epub','.zipx','.rar','.7z','.pptx','.mobi','.m4v','.flv','.mov','.ogg','.db3','.webm'
}
if($unexpected){throw ('Unexpected resource path: '+($unexpected.Name -join ', '))}
# The transfer assistant pulls in Tk, including its bundled logo GIFs.
$tkImages = Join-Path $dist '_internal/_tk_data/images'
$blocked = $blocked | Where-Object {
    $_.DirectoryName -ne $tkImages -or $_.Name -notmatch '^(logo(64|100|Large|Med)|pwrdLogo(75|100|150|175|200)|tai-ku)\.gif$'
}
if($blocked){throw ('Unexpected files: '+($blocked.Name -join ', '))}
if($PortableOnly){return}
& $Iscc /Qp installer.iss
if($LASTEXITCODE){throw 'Installer build failed'}
$name='FamilyTutor-Setup-x64.exe'
$sha=(Get-FileHash -Algorithm SHA256 -LiteralPath $name).Hash.ToLowerInvariant()
Set-Content -LiteralPath SHA256SUMS.txt -Encoding ASCII -Value ($sha+'  '+$name)
Write-Output $sha

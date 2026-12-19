param([string]$Python='python')
$ErrorActionPreference='Stop'
$Python=(Get-Command $Python).Source
Set-Location -LiteralPath $PSScriptRoot
$out=Join-Path $PSScriptRoot ('build/independent-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $out -Force | Out-Null
$files='classroom.html','hub.css','hub.js','study.js','review.js','review.css','releases.json','workbench.html','workbench.js','family-ui.js','wake-engine.js','study-notes.js','math7-core.js','math7.js','coach60.js','coach60.py','practice-studio.js','official.html','speech_windows.py','materials.js','learning-packs.js','phone53.py','phone53.html','market68.py','catalog68.py','seed68.py','family47.py','SEGNO-LICENSE.txt','build-windows.ps1','LICENSE','START-HERE.txt','portable.py','learning_packs.py','family_transfer.py','tutor_server.py','study.py','review.py','workspace.py','scores_io.py','learning_text.py','knowledge.py','windows_ocr.py'
foreach($file in $files){Copy-Item -LiteralPath $file -Destination $out}
& "$out/build-windows.ps1" -Python $Python -PortableOnly
$dir=Join-Path $out 'dist/FamilyTutor'
Set-Content -LiteralPath "$dir/independent.flag" -Value '1' -Encoding ascii
Copy-Item -LiteralPath "$PSScriptRoot/docs/independent.txt" -Destination "$dir/START-HERE.txt" -Force
Set-Content -LiteralPath "$dir/Start.cmd" -Value '@start "" "%~dp0FamilyTutor.exe" --independent' -Encoding ascii
Set-Content -LiteralPath "$dir/Transfer.cmd" -Value '@start "" "%~dp0FamilyTutor.exe" --transfer' -Encoding ascii
Set-Content -LiteralPath "$PSScriptRoot/build/independent-path.txt" -Value $dir
Write-Output $dir

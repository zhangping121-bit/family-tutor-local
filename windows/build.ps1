param([Parameter(Mandatory)][string]$Export,[Parameter(Mandatory)][string]$Build,[Parameter(Mandatory)][string]$Python,[Parameter(Mandatory)][string]$Icon)
$ErrorActionPreference='Stop'
$Python=(Resolve-Path $Python).Path
$Export=(Resolve-Path $Export).Path
$Icon=(Resolve-Path $Icon).Path
if((Test-Path $Build) -and (Get-ChildItem -LiteralPath $Build -Force)){throw '请使用新的空构建目录，避免混入旧文件。'}
New-Item -ItemType Directory -Force $Build|Out-Null
$Build=(Resolve-Path $Build).Path
function Invoke-TutorPython {
 & $Python @args
 if($LASTEXITCODE){throw '构建步骤失败'}
}
Copy-Item $Icon "$Build/app.ico"
if(!$env:JT_VERSION){throw 'Set JT_VERSION to the target release version'}
$engine=Join-Path $Build 'source/workbuddy'
Invoke-TutorPython "$PSScriptRoot/prepare.py" $Export $Build
Invoke-TutorPython -m pip install --target "$Build/deps" --only-binary=:all: cryptography==51.0.1
Invoke-TutorPython -m pip install --target "$engine/src" --no-deps wsproto==1.3.2
Push-Location $engine
try {
 & ./src/build-windows.ps1 -Python $Python
 Set-Location -LiteralPath $engine
 Invoke-TutorPython bundle.py
} finally {Pop-Location}
$version='1.0.2903.40'
Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/$version/microsoft.web.webview2.$version.nupkg" -OutFile "$Build/w.zip"
Expand-Archive "$Build/w.zip" "$Build/w"
Copy-Item "$engine/src/dist/FamilyTutor" "$Build/payload/engine" -Recurse
Copy-Item "$engine/dist/FamilyTutorWB-Expert-1.3.9.zip" "$Build/payload"
Invoke-TutorPython -m zipfile -e "$Build/payload/FamilyTutorWB-Expert-1.3.9.zip" "$Build/payload"
Rename-Item -LiteralPath "$Build/payload/family-tutor-wb" -NewName expert
Copy-Item "$Build/w/NOTICE.txt" "$Build/payload/WebView2-NOTICE.txt"
Copy-Item "$Build/w/lib/net462/Microsoft.Web.WebView2.Core.dll","$Build/w/lib/net462/Microsoft.Web.WebView2.WinForms.dll","$Build/w/runtimes/win-x64/native/WebView2Loader.dll" "$Build/payload"
Copy-Item "$Build/w/LICENSE.txt" "$Build/payload/WebView2-LICENSE.txt"
Copy-Item "$PSScriptRoot\Desk.cs" "$Build/Desk.cs"
& "$env:WINDIR/Microsoft.NET/Framework64/v4.0.30319/csc.exe" /nologo /target:winexe /platform:x64 /codepage:65001 "/win32icon:$Build/app.ico" "/out:$Build/payload/Desk.exe" "/r:$Build/payload/Microsoft.Web.WebView2.Core.dll" "/r:$Build/payload/Microsoft.Web.WebView2.WinForms.dll" "$Build\Desk.cs"
if($LASTEXITCODE){throw '桌面端编译失败'}
Invoke-TutorPython "$PSScriptRoot/pack.py" $Build
Invoke-TutorPython "$PSScriptRoot/verify.py" $Build
Invoke-TutorPython "$PSScriptRoot/test_update.py" $Build
Invoke-TutorPython "$PSScriptRoot/test_upgrade.py" $Build
$test=Start-Process "$Build/output/FamilyTutor-Setup.exe" -ArgumentList '--self-test' -WindowStyle Hidden -PassThru -Wait
if($test.ExitCode){throw '安装包自检失败'}
Get-FileHash "$Build/output/FamilyTutor-Setup.exe"

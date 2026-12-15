$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
python -m PyInstaller --clean --noconfirm --onedir --name FamilyTutor --add-data "classroom.html;." --add-data "hub.css;." --add-data "hub.js;." --add-data "study.js;." --add-data "review.js;." --add-data "review.css;." --add-data "releases.json;." --collect-all pymupdf --collect-submodules uvicorn --exclude-module numpy --exclude-module onnxruntime --exclude-module pymupdf4llm --exclude-module pymupdf.layout --exclude-module rapidocr --exclude-module llama_cpp portable.py
if($LASTEXITCODE){throw 'Build failed'}
# Only distribute software and documentation. Never copy local study materials.
Copy-Item README.md,LICENSE,START-HERE.txt,CHANGELOG.md dist/FamilyTutor
tar.exe -a -cf FamilyTutor-Windows-x64.zip -C dist FamilyTutor
if($LASTEXITCODE){throw 'Archive failed'}

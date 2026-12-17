"""Pack only the published expert files and the clean desktop build."""
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path('family-tutor-wb')
meta = '.codebuddy-plugin/plugin.json'
manifest = json.loads((root/meta).read_text('utf-8'))
assert manifest['version'] == '1.3.8' and len(manifest['skills']) == 12
files = [meta, 'README.md', 'avatars/expert.png', 'mcp.json', 'agents/family-coach.md']
files.extend(s.removeprefix('./')+'/SKILL.md' for s in manifest['skills'])
assert all((root/f).resolve().is_relative_to(root.resolve()) for f in files)
dist = Path('dist')
dist.mkdir(exist_ok=True)
app = Path('src/dist/FamilyTutor')
assert all((app/f).is_file() for f in ('FamilyTutor.exe', 'TutorBridge.exe'))
with ZipFile(dist/'FamilyTutorWB-Expert-1.3.8.zip','w',ZIP_DEFLATED) as expert, ZipFile('bundle.zip','w',ZIP_DEFLATED) as installer:
    for f in files:
        expert.write(root/f, 'family-tutor-wb/'+f)
        installer.write(root/f, 'expert/'+f)
    for f in sorted(app.rglob('*')):
        if f.is_file():
            if not f.resolve().is_relative_to(app.resolve()) or f.suffix.lower() in ('.dpapi','.env','.log','.db','.sqlite','.sqlite3','.gguf','.onnx','.jpg','.png','.pdf','.mp4','.mp3'):
                raise ValueError('Unexpected file in build: '+str(f))
            installer.write(f,'app/'+f.relative_to(app).as_posix())

"""Build only public pages, verified installer and matching source archive."""
from pathlib import Path
from html import escape
from hashlib import sha256
import argparse
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / 'docs'
ASSET = 'FamilyTutor-Setup-x64.exe'
VERSION = '3.0.2'
COMMIT = '13cff1be76b7bca2633160bea1779d495915ed5c'
DIGEST = 'e822acc2c8a3729c33a103128ae365eb7d8500d5467b036ba17f38b369914ed1'

SITE = 'https://zhangping121-bit.github.io/family-tutor-local/'
PAGES = ('index.html','guide.html','faq.html','share.html','info.html','feature-map.html','changelog.html')

def metadata(name, html):
    import json
    from html import unescape
    page = SITE if name == 'index.html' else SITE + name
    title = re.search(r'<title>(.*?)</title>', html)[1]
    summary = re.search(r'<meta name="description" content="([^"]+)"',html)[1]
    graph = [{'@type':'WebPage', 'name':title,'url':page,'inLanguage':'zh-CN',
              'description':summary,'isPartOf':{'@id':SITE+'#website'}}]
    if name == 'index.html':
        graph.extend([
            {'@type':'WebSite','@id':SITE+'#website','url':SITE,'name':'家有同桌','alternateName':'FamilyDesk','inLanguage':'zh-CN'},
            {'@type':'SoftwareApplication','@id':SITE+'#app','name':'家有同桌','alternateName':'FamilyDesk',
             'url':SITE,'description':summary,'softwareVersion':VERSION,'operatingSystem':'Windows 64-bit',
             'applicationCategory':'EducationalApplication','inLanguage':'zh-CN',
             'downloadUrl':SITE+'downloads/'+ASSET,'license':SITE+'downloads/LICENSE.txt',
             'screenshot':SITE+'official/work.png','offers':{'@type':'Offer','price':'0','priceCurrency':'CNY'}}])
    elif name == 'faq.html':
        graph[0]['@type']='FAQPage'
        def clean(value):
            return unescape(re.sub('<[^>]+>', '', value))
        graph[0]['mainEntity']=[{'@type':'Question','name':clean(q),
                                 'acceptedAnswer':{'@type':'Answer','text':clean(a)}}
            for q,a in re.findall(r'<details [^>]+><summary>(.*?)</summary>(.*?)</details>',html,re.S)]
    blob=json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False).replace('<','\\u003c')
    tags=f'''<link rel="canonical" href="{page}">
<meta property="og:site_name" content="家有同桌">
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_CN">
<meta property="og:url" content="{page}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{summary}">
<meta property="og:image" content="{SITE}official/work.png">
<link rel="sitemap" type="application/xml" href="./sitemap.xml">
<script type="application/ld+json">{blob}</script>
'''
    return html.replace('</head>',tags+'</head>',1)

def discovery(output):
    links=[SITE if name=='index.html' else SITE+name for name in PAGES]
    xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    xml+=''.join('<url><loc>'+url+'</loc></url>\n' for url in links)
    (output/'sitemap.xml').write_text(xml+'</urlset>\n','utf8')
    intro = ('# 家有同桌 FamilyDesk\n\n> 家有同桌是免费开源的家庭辅导软件。家长可整理群作业、用试卷备课、安排复习，孩子可以背课文、听写和独立复测。'
             '支持 Windows 64 位，手机可在同一家庭网络扫码练习。本地基础功能无需模型密钥。联网模型和 WorkBuddy 需另行配置或授权，外部服务可能收费。\n\n')
    lines = [f'- [{title}]({url})' for title,url in zip(('官方网站及安装说明','完整功能和家长使用指南','常见问题','分享方式','隐私与反馈','功能思维导图','更新日志'),links)]
    (output/'llms.txt').write_text(intro+'\n'.join(lines)+'\n','utf8')

def line(text):
    text = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', text)
    text = re.sub(r'https?://\S+', '', text).replace('GitHub 账号', '开发者账号').replace('Git 应用市场', '应用市场')
    text = re.sub(r'\s+([。；，])', r'\1', text)
    return escape(text.replace('**', '').replace(chr(96), ''))

def logs():
    content = (ROOT/'CHANGELOG.md').read_text('utf-8-sig')
    groups = re.split(r'^## ', content, flags=re.M)[1:]
    assert VERSION in groups[0].splitlines()[0]
    for n,group in enumerate(groups):
        title,*lines = group.splitlines()
        yield '<details class="record"'+(' open' if n==0 else '')+'><summary>'+line(title)+'</summary><div>'
        for row in lines:
            row = row.strip()
            if not row: continue
            if row.startswith('### '):
                yield '<h3>'+line(row[4:])+'</h3>'
            else:
                yield '<p>'+line(row.removeprefix('- '))+'</p>'
        yield '</div></details>'

def build(output, installer):
    if sha256(installer.read_bytes()).hexdigest() != DIGEST:
        raise SystemExit('Installer hash mismatch')
    if output.exists() and any(output.iterdir()):
        raise SystemExit('Choose an empty output directory')
    downloads = output / 'downloads'
    downloads.mkdir(parents=True)
    shutil.copyfile(installer, downloads/ASSET)
    (downloads/'SHA256SUMS.txt').write_text(DIGEST+'  '+ASSET+'\n', 'ascii')
    shutil.copyfile(ROOT/'LICENSE', downloads/'LICENSE.txt')
    subprocess.run(['git','archive','--format=zip','--prefix=FamilyDesk-'+VERSION+'/',
                    '--output',str(downloads/'FamilyDesk-source.zip'),COMMIT],cwd=ROOT,check=True)
    discovery(output)
    for name in PAGES:
        html = (DOC/name).read_text('utf-8')
        html = html.replace('<!-- RELEASE_HISTORY -->','\n'.join(logs()))
        if 'github' in html.lower() or 'RELEASE_HISTORY' in html:
            raise SystemExit('Check outgoing links in '+name)
        if name=='index.html':
            assert 'downloads/'+ASSET in html and VERSION in html
        (output/name).write_text(metadata(name, html),'utf-8')
    for folder in ('official', 'screenshots'):
        for file in (DOC/folder).iterdir():
            if file.suffix in ('.png','.svg','.ico','.js','.css') and file.is_file():
                (output/folder).mkdir(exist_ok=True)
                shutil.copyfile(file,output/folder/file.name)
    assert not any('github' in f.read_text('utf8').lower() for f in output.rglob('*.js'))
    for page in output.glob('*.html'):
        for ref in re.findall(r'(?:src|href|data-src)="([^"]+)"',page.read_text('utf8')):
            path = ref.split('#')[0]
            if path and path not in ('./',SITE) and not path.startswith(('mailto:',SITE)) and not (output/path).is_file():
                raise SystemExit(f'Broken link {page.name} -> {ref}')
    print('Verified Windows',VERSION,DIGEST,output)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('directory',type=Path)
    parser.add_argument('installer',type=Path,nargs='?')
    args=parser.parse_args()
    if args.installer is None:
        from tempfile import TemporaryDirectory
        with TemporaryDirectory() as temp:
            exe=Path(temp)/ASSET
            subprocess.run(['curl','-fsSL','--retry','4','--proto','=https','--proto-redir','=https',
                            '-o',str(exe),'https://github.com/zhangping121-bit/family-tutor-local/releases/download/desktop-v'+VERSION+'/'+ASSET],check=True)
            build(args.directory,exe)
    else:
        build(args.directory,args.installer)

"""FamilyDesk content format 1. Only data, no plugins with arbitrary code."""
import hashlib, json, re
from pathlib import Path

PUBLIC_KEY='32fef7e6f1f8a9325bbe743b6721251869977137edce6d70910db95d0c0aa8b7'
REPO='zhangping121-bit/familydesk-market'
FIELDS={'id','version','title','summary','author','subject','type','changes','format'}
TYPES={'应用':('quiz','cards','pages'),'技能':('prompt',),'专家':('prompt',),'资源包':('markdown','pages','quiz','cards'),'连接器':('shortcut',)}
LIMIT=131072

def require(ok,why):
    if not ok: raise ValueError(why)

def string(x,n=200):
    require(isinstance(x,str) and 0<len(x)<=n and x.strip() and not re.search(r'[\x00-\x08\x0b-\x1f<>]|\u202e',x),'请检查文本、长度与特殊字符')

def version(v):
    require(isinstance(v,str) and re.fullmatch(r'(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){2}',v),'版本号须为三段数字')
    return tuple(map(int,v.split('.')))

def validate_meta(a):
    require(isinstance(a,dict) and FIELDS<=a.keys(),'条目信息不完整')
    for k,n in [('id',48),('version',17),('author',32),('title',26),('summary',110),('subject',12),('type',6),('changes',160),('format',14)]:
        string(a[k],n)
        require('\n' not in a[k],'简介等字段请使用单行')
    require(re.fullmatch('[a-z][a-z0-9]*(?:-[a-z0-9]+)*',a['id']),'应用标识只允许小写英文、数字和连字符')
    version(a['version'])
    require(a['format'] in TYPES.get(a['type'],()),'类型与内容格式不匹配')

def parse_app(data):
    require(len(data)<=LIMIT,'单个应用不能超过 128 KB')
    a=json.loads(data.decode('utf8'))
    validate_meta(a)
    require(set(a)==FIELDS|{'content'},'应用包含额外字段或缺少 content')
    payload=a['content']
    f=a['format']
    if f=='pages':
        require(isinstance(payload,list) and 1<=len(payload)<=16,'每个应用需有 1 至 16 个页面')
        for part in payload:
            require(isinstance(part,dict) and set(part)=={'title','format','content'},'页面结构不正确')
            string(part['title'],20)
            if part['format'] in ('audio','video'):
                ref=part['content']
                require(isinstance(ref,dict) and set(ref)=={'name','sha256'},'媒体需要名称和文件指纹')
                string(ref['name'],80)
                require(re.fullmatch('[a-f0-9]{64}',ref['sha256']),'媒体指纹不正确')
                ext=('.mp3','.wav') if part['format']=='audio' else ('.mp4','.webm')
                require(ref['name'].lower().endswith(ext) and not re.search(r'[/:\\]',ref['name']),'请使用本地媒体文件名')
            else:
                require(part['format'] in ('quiz','cards','markdown'),'仅接受练习、卡片、文稿和本地音视频')
                parse_app(canonical(dict(a,**part,type='资源包')))
    elif f in ('quiz','cards'):
        require(isinstance(payload,list) and 1<=len(payload)<=80,'每包需有 1 到 80 题')
        for item in payload:
            require(isinstance(item,dict) and set(item)==({'front','back'} if f=='cards' else {'question','options','answer','why'}),'题目结构不正确')
            if f=='cards':
                string(item['front'],350);string(item['back'],1000)
            else:
                string(item['question'],500);string(item['why'],600)
                opts=item['options']
                require(isinstance(opts,list) and 2<=len(opts)<=5,'选项数量不正确')
                for x in opts:string(x,160)
                require(len(set(opts))==len(opts) and type(item['answer'])==int and 0<=item['answer']<len(opts),'请检查选项及答案下标')
    elif f=='shortcut':
        require(payload in ('wb','wb-photo','wb-report','wb-plan'),'仅允许内置的 WorkBuddy 入口')
    else:string(payload,12000)
    return a

def canonical(d):
    return json.dumps(d,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()

def digest(data):return hashlib.sha256(data).hexdigest()

def relative(a):return 'apps/'+a['id']+'/'+a['version']+'.json'

def offer_meta(info):
    from urllib.parse import urlsplit
    import ipaddress
    require(isinstance(info,dict) and set(info)=={'seller','url','fen','days','pub','hash'},'请检查开发者直售说明')
    string(info['seller'],48)
    require(not re.search(r'[\r\n\t]',info['seller']),'收款方不能换行')
    require(type(info['fen'])==int and 0<info['fen']<=99999999 and type(info['days'])==int and 0<=info['days']<=3660,'请核对金额和使用天数')
    for k in ('pub','hash'):require(isinstance(info[k],str) and re.fullmatch('[0-9a-f]{64}',info[k]),'密钥或摘要无效')
    u=info['url'];string(u,350)
    require(re.fullmatch(r'https://[a-z0-9.-]+(?:/[a-zA-Z0-9._~/-]*)?',u),'仅允许审核过的 HTTPS 销售页，无用户信息和查询参数')
    host=urlsplit(u).hostname or ''
    require(re.fullmatch(r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,25}',host) and not host.endswith(('.internal','.local','.localhost','.lan','.test','.invalid','.example','.home','.onion')),'须使用公开域名')
    try:ipaddress.ip_address(host)
    except ValueError:return
    raise ValueError('不接受 IP 地址')

def verify_grant(meta,raw,grant):
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
    from cryptography.exceptions import InvalidSignature
    offer=meta['offer']
    require(entry(raw)=={**{k:meta[k] for k in FIELDS},'sha256':offer['hash']},'付费内容不符')
    require(isinstance(grant,dict) and set(grant)=={'data','signature'},'授权无效')
    obj=grant['data']
    require(isinstance(obj,dict) and set(obj)=={'order','binding','listing','start','expires'},'授权字段不符')
    require(obj['listing']==meta['sha256'] and re.fullmatch('[a-f0-9]{32}',obj['order']) and re.fullmatch('[a-f0-9]{32}',obj['binding']),'授权对象有误')
    start,end=obj['start'],obj['expires']
    require(type(start)==type(end)==int and 0<start<4102444800 and end==(start+offer['days']*86400 if offer['days'] else 0),'期限有误')
    try:Ed25519PublicKey.from_public_bytes(bytes.fromhex(offer['pub'])).verify(bytes.fromhex(grant['signature']),canonical(obj))
    except (TypeError,ValueError,InvalidSignature):raise ValueError('需由对应开发者签发授权')
    return obj


def entry(raw):
    require(len(raw)<=LIMIT,'文件过大')
    listing=json.loads(raw.decode('utf8'))
    if isinstance(listing,dict) and 'offer' in listing:
        validate_meta(listing)
        require(set(listing)==FIELDS|{'offer'},'直售条目禁止包含付费正文')
        offer_meta(listing['offer'])
        return dict(listing,sha256=digest(raw))
    a=parse_app(raw)
    return {**{k:a[k] for k in sorted(FIELDS)},'sha256':digest(raw)}

def verify(envelope):
    from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
    from cryptography.exceptions import InvalidSignature
    require(isinstance(envelope,dict) and set(envelope)=={'index','signature'},'目录格式有误')
    d=envelope['index']
    try:Ed25519PublicKey.from_public_bytes(bytes.fromhex(PUBLIC_KEY)).verify(bytes.fromhex(envelope['signature']),canonical(d))
    except (TypeError,ValueError,InvalidSignature):raise ValueError('目录签名不匹配，请从官方仓库重新获取')
    require(d['schema']==1 and type(d['revision'])==int and 0<d['revision'] and isinstance(d['apps'],list) and len(d['apps'])<=1000,'目录格式或数量错误')
    seen=set()
    for a in d['apps']:
        validate_meta(a)
        if 'offer' in a:offer_meta(a['offer'])
        require(set(a)==FIELDS|{'sha256'}|({'offer'} if 'offer' in a else set()),'无效字段')
        require(re.fullmatch('[a-f0-9]{64}',a['sha256']) and relative(a) not in seen,'版本重复或摘要无效')
        seen.add(relative(a))
    return d

def scan(root):
    entries=[]
    for p in sorted((root/'apps').rglob('*')):
        if p.is_dir(): continue
        require(not p.is_symlink() and not p.parent.is_symlink() and not p.parent.parent.is_symlink() and p.suffix=='.json','apps 只接受 JSON')
        e=entry(p.read_bytes())
        require(p.relative_to(root).as_posix()==relative(e),'路径无效，应为 '+relative(e))
        entries.append(e)
    require(0<len(entries)<=1000,'条目数超出范围')
    return entries

if __name__=='__main__':
    print('通过格式校验',len(scan(Path(__file__).resolve().parents[1])),'个版本')

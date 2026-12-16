"""家有同桌 · read-only Tencent IMA adapter for the local Windows edition."""
import ctypes
from ctypes import wintypes
from http.client import HTTPSConnection
import json
import os
from pathlib import Path
import re
import threading
from urllib.parse import urlsplit

CONFIG=Path(os.getenv('TUTOR_DATA',Path.home()/'.family-tutor-local'))/'ima.dpapi'
LOCK=threading.Lock()

class Problem(Exception):
    pass


class Blob(ctypes.Structure):
    _fields_ = [('size', wintypes.DWORD), ('data', ctypes.c_void_p)]


def protect(value, decrypt=False):
    buf = ctypes.create_string_buffer(value)
    raw = Blob(len(value),ctypes.addressof(buf))
    out = Blob()
    api = ctypes.windll.crypt32
    operation = api.CryptUnprotectData if decrypt else api.CryptProtectData
    if not operation(ctypes.byref(raw),None,None,None,None,1,ctypes.byref(out)):
        raise Problem('Windows 无法读取或保护凭据，请在当前账户重新连接。')
    try:
        return ctypes.string_at(out.data,out.size)
    finally:
        ctypes.memset(out.data,0,out.size)
        ctypes.windll.kernel32.LocalFree(ctypes.c_void_p(out.data))


def credentials():
    if not CONFIG.is_file():
        return None
    try:
        result = json.loads(protect(CONFIG.read_bytes(),True))
        return result['client'],result['key']
    except (ValueError,KeyError,OSError,TypeError):
        raise Problem('本机连接配置损坏，请重新连接。')


def store(pair):
    CONFIG.parent.mkdir(parents=True,exist_ok=True)
    encoded = json.dumps(dict(client=pair[0],key=pair[1])).encode()
    tmp = CONFIG.with_suffix('.new')
    tmp.write_bytes(protect(encoded))
    tmp.replace(CONFIG)


def tencent(endpoint, body, pair):
    # A fixed origin and an explicit endpoint list. Do not forward credentials on redirects.
    if endpoint not in ('search_knowledge_base','search_knowledge','get_media_info'):
        raise Problem('不支持的操作。')
    conn = HTTPSConnection('ima.qq.com',timeout=12)
    try:
        conn.request('POST','/openapi/wiki/v1/'+endpoint,json.dumps(body).encode(),{
            'Content-Type':'application/json; charset=utf-8',
            'ima-openapi-clientid':pair[0], 'ima-openapi-apikey':pair[1]})
        resp=conn.getresponse()
        if resp.status in (401,403):
            raise Problem('IMA 未授权，请检查 Client ID、API Key 和知识库权限。')
        if resp.status==429:
            raise Problem('请求过于频繁，请稍后重试。')
        if resp.status!=200:
            raise Problem('IMA 暂时不可用，请稍后再试。')
        data=json.loads(resp.read(4*1024*1024))
        if data.get('code')!=0:
            raise Problem({110030:'IMA 未授权，请检查密钥和知识库权限。',110021:'请求过于频繁，请稍后重试。',
                110001:'参数有误，请检查凭据或缩短关键词。'}.get(data.get('code'),'IMA 未接受请求，请检查授权和知识库权限。'))
        if not isinstance(data.get('data'),dict):
            raise Problem('IMA 返回格式异常，请稍后重试。')
        return data['data']
    except (OSError,ValueError):
        raise Problem('无法连接腾讯 IMA，请检查网络后重试。')
    finally:
        conn.close()


def field(payload,key,size,empty=False):
    val=payload.get(key,'')
    if not isinstance(val,str) or len(val)>size or (not empty and not val.strip()):
        raise Problem('请填写完整信息并检查长度。')
    return val.strip()


def dispatch(p, secret=None):
    action=field(p,'action',20)
    if secret is not None:
        if action=='status':
            return {'configured':secret.is_file(), 'managed':True}
        if action in ('connect','clear'):
            raise Problem('Docker 版由管理员挂载或移除 IMA 密钥文件。')
        try:
            config=json.loads(secret.read_text(encoding='utf-8-sig'))
            pair=field(config,'client',256),field(config,'key',2048)
            if not all(re.fullmatch(r'[!-~]+',s) for s in pair):
                raise ValueError()
        except (OSError,ValueError,AttributeError,Problem) as exc:
            raise Problem('请检查管理员挂载的 IMA 密钥文件。') from exc
    elif action=='status':
        return {'configured':CONFIG.is_file()}
    if action=='clear':
        with LOCK:
            CONFIG.unlink(missing_ok=True)
        return {'configured':False}
    if action=='connect':
        pair=field(p,'client',256),field(p,'key',2048)
        if not all(re.fullmatch(r'[!-~]+',s) for s in pair):
            raise Problem('请检查凭据中是否有空格或额外字符。')
    elif secret is None:
        pair=credentials()
        if not pair:
            raise Problem('请先连接腾讯 IMA。')
    if action=='source':
        info=tencent('get_media_info',{'media_id':field(p,'media',2048)},pair)
        item=info.get('url_info') or {}
        url=item.get('url','')
        parts=urlsplit(url)
        if parts.scheme=='https' and parts.hostname and not parts.username and not item.get('headers'):
            return {'url':url}
        return {'notice':'该资料需要在 IMA 中查看，请复制标题后在 IMA 内搜索。'}
    cursor=field(p,'cursor',4096,True)
    bases=action in ('connect','bases')
    if bases:
        data=tencent('search_knowledge_base',{'query':'','cursor':cursor,'limit':20},pair)
    elif action=='search':
        data=tencent('search_knowledge',{'knowledge_base_id':field(p,'base',1024),
                         'query':field(p,'query',100),'cursor':cursor},pair)
    else:
        raise Problem('不支持的操作。')
    records=data.get('info_list',[])
    if not isinstance(records,list):
        raise Problem('IMA 返回格式异常。')
    items=[]
    for row in records:
        if bases:
            ident=row.get('id') or row.get('kb_id') or row.get('knowledge_base_id')
            if ident:
                items.append({'id':str(ident),'title':str(row.get('name') or row.get('kb_name') or '未命名知识库')[:160]})
        elif row.get('title'):
            summary=re.sub(r'</?(?:em|mark|b)>','',str(row.get('highlight_content') or ''),flags=re.I)
            items.append({'id':str(row.get('media_id') or ''),'title':str(row['title'])[:320],'summary':summary[:900]})
    if action=='connect':
        with LOCK:
            store(pair)
    return {'items':items,'next':'' if data.get('is_end') else str(data.get('next_cursor') or '')}

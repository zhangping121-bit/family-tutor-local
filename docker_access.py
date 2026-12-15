"""One household per container. The Windows launcher does not use this module."""
import hmac
import os
from pathlib import Path
import re
import secrets
import subprocess
import sys
import time
from collections import deque
from urllib.parse import parse_qs, urlsplit

from fastapi import HTTPException
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse, Response

HERE = Path(__file__).resolve().parent
SESSION_SECONDS = 12 * 3600
OCR_ROOT = Path('/opt/tutor-ocr') / ('py%d%d-v1' % sys.version_info[:2])


def origin():
    value = os.getenv('TUTOR_ORIGIN', 'http://127.0.0.1:17933').rstrip('/')
    u = urlsplit(value)
    if (not u.hostname or not re.fullmatch(r'[a-z0-9.-]+', u.hostname)
            or u.port == 0 or value != f'{u.scheme}://{u.hostname}' + (f':{u.port}' if u.port else '')
            or not (u.scheme == 'https' or (u.scheme == 'http' and u.hostname in ('127.0.0.1', 'localhost')))):
        raise ValueError('TUTOR_ORIGIN 须为本机 HTTP 地址或家庭 HTTPS 地址，不含路径')
    return value


def password_path():
    return Path(os.environ['TUTOR_DATA']) / '.family-password'


def create_password(reset=False):
    file = password_path()
    token = secrets.token_urlsafe(24)
    if reset:
        tmp = file.with_suffix('.' + secrets.token_hex(8))
        tmp.write_text(token + '\n', encoding='ascii')
        tmp.replace(file)
    else:
        try:
            with file.open('x', encoding='ascii') as out:
                out.write(token + '\n')
        except FileExistsError:
            pass


def password():
    key = password_path().read_text('ascii').strip()
    if not re.fullmatch(r'[a-zA-Z0-9_-]{24,128}', key):
        raise ValueError('家庭密码文件损坏，请重置密码')
    return key


class Access:
    def __init__(self):
        self.origin = origin()
        self.host = urlsplit(self.origin).hostname
        self.secure = self.origin.startswith('https://')
        self.cookie = '__Host-family_tutor' if self.secure else 'family_tutor'
        self.sessions = {}
        self.failures = deque()
        self.model_host = os.getenv('TUTOR_MODEL_HOST', '').strip()
        self.model_port = int(os.getenv('TUTOR_MODEL_PORT', '11434'))
        if self.model_host and not re.fullmatch(r'[A-Za-z0-9._-]+', self.model_host):
            raise ValueError('TUTOR_MODEL_HOST 只能填写主机名或 IPv4 地址')
        if not 1024 <= self.model_port <= 65535 or self.model_port == 17933:
            raise ValueError('TUTOR_MODEL_PORT 端口无效')
        create_password()
        self.key = password()
        self.page = (HERE / 'docker-login.html').read_text('utf8')

    def login(self, error='', status=200):
        return HTMLResponse(self.page.replace('<!--feedback-->', error), status_code=status,
                            headers={'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"})

    async def check(self, req):
        # This check runs after the exact Host, Origin and Fetch Metadata checks.
        now = time.monotonic()
        path = req.url.path
        current = password()
        if not hmac.compare_digest(current, self.key):
            self.sessions.clear()
            self.failures.clear()
            self.key = current
        self.sessions = {k: v for k, v in self.sessions.items() if v > now}
        token = req.cookies.get(self.cookie)
        if path == '/login' and req.method == 'POST':
            while self.failures and self.failures[0] <= now - 60:
                self.failures.popleft()
            if len(self.failures) >= 10:
                return self.login('尝试次数过多，请一分钟后再试。', 429)
            if req.headers.get('content-type', '').split(';')[0] != 'application/x-www-form-urlencoded':
                return Response(status_code=415)
            payload = bytearray()
            async for chunk in req.stream():
                if len(payload) + len(chunk) > 1024:
                    return Response(status_code=413)
                payload.extend(chunk)
            attempt = parse_qs(payload.decode('utf8', 'replace')).get('password', [''])[0]
            if not hmac.compare_digest(attempt.encode(), self.key.encode()):
                self.failures.append(now)
                return self.login('家庭密码不正确，请重新输入。', 401)
            self.sessions.pop(token, None)
            if len(self.sessions) >= 32:
                del self.sessions[next(iter(self.sessions))]
            sid = secrets.token_urlsafe(32)
            self.sessions[sid] = now + SESSION_SECONDS
            response = RedirectResponse('/', status_code=303)
            response.set_cookie(self.cookie, sid, max_age=SESSION_SECONDS, httponly=True,
                                secure=self.secure, samesite='strict')
            return response
        if token not in self.sessions:
            if path in ('/', '/simple', '/login') and req.method == 'GET':
                return self.login()
            return JSONResponse({'detail': '登录已过期，请在新标签页登录后重试。'}, status_code=401)
        if path == '/api/quit' and req.method == 'POST':
            self.sessions.pop(token, None)
            response = JSONResponse(True)
            response.delete_cookie(self.cookie, secure=self.secure, httponly=True, samesite='strict')
            return response
        return None


def recognize(image):
    if not (OCR_ROOT / '.ready').is_file():
        raise HTTPException(422, '此容器尚未配置 OCR。请按安装说明启用图片识别，或导入文字 PDF、DOCX 和题干。')
    if str(OCR_ROOT) not in sys.path:
        sys.path.append(str(OCR_ROOT))
    from rapidocr_onnxruntime import RapidOCR
    global _engine
    if _engine is None:
        _engine = RapidOCR(intra_op_num_threads=2, inter_op_num_threads=1)
    rows, _ = _engine(image, use_cls=False)
    return [(min(p[1] for p in points) / image.height, min(p[0] for p in points) / image.width, text)
            for points, text, _score in rows or []]


_engine = None


def install_ocr():
    # Download to a separate user volume only after explicit opt-in.
    if (OCR_ROOT / '.ready').is_file():
        print('OCR 已安装。')
        return
    import tempfile
    with tempfile.TemporaryDirectory(dir=OCR_ROOT.parent) as temp:
        target = Path(temp) / 'packages'
        subprocess.run([sys.executable, '-m', 'pip', 'install', '--no-cache-dir', '--only-binary=:all:',
                        '--target', str(target), 'rapidocr-onnxruntime==1.4.4', 'onnxruntime==1.22.1',
                        'opencv-python==4.11.0.86', 'numpy==2.2.6'], check=True,
                       env=dict(os.environ, TMPDIR=temp))
        (target / '.ready').touch()
        target.rename(OCR_ROOT)
    print('已将 OCR 安装到独立卷，请重启 tutor 服务。')


if __name__ == '__main__':
    os.umask(0o077)
    cmd = sys.argv[1:]
    if cmd == ['install-ocr']:
        install_ocr()
    elif cmd == ['password']:
        print(password())
    elif cmd == ['reset-password']:
        create_password(reset=True)
        print('家庭密码已重置，所有设备需要重新登录。')
    elif cmd == ['healthcheck']:
        from http.client import HTTPConnection
        client = HTTPConnection('127.0.0.1', 17933, timeout=4)
        client.request('GET', '/', headers={'Host': urlsplit(origin()).netloc})
        res = client.getresponse()
        sys.exit(0 if res.status == 200 and b'family-login' in res.read() else 1)
    else:
        sys.exit('命令可选 password、reset-password、install-ocr、healthcheck')

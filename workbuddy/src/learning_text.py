"""Private document preview. The caller confirms the result before saving any text."""
import io
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

from fastapi import HTTPException, File, UploadFile
from PIL import Image, ImageOps


def docx_text(raw):
    with zipfile.ZipFile(io.BytesIO(raw)) as doc:
        part = doc.getinfo('word/document.xml')
        if part.file_size > 8_000_000:
            raise ValueError('DOCX')
        xml = doc.read(part)
        if b'<!' in xml.replace(b'\0', b''):
            raise ValueError('XML')
        ns = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
        return '\n'.join(''.join(t.text or '' for t in p.iter(ns+'t'))
                         for p in ET.fromstring(xml).iter(ns+'p'))


def extract(raw, name, ocr):
    def lines(img):
        rows = []
        for y, x, text in sorted(ocr(img)):
            if not rows or y - rows[-1][0] > .012:
                rows.append((y, []))
            rows[-1][1].append((x, text))
        return '\n'.join(' '.join(t for _, t in sorted(words)) for _, words in rows)

    ext = Path(name or '').suffix.lower()
    if ext in {'.txt', '.md'}:
        try:
            return raw.decode('utf-8-sig')
        except UnicodeDecodeError:
            return raw.decode('gb18030')
    if ext == '.docx':
        return docx_text(raw)
    if raw.startswith(b'%PDF'):
        import pymupdf
        with pymupdf.open(stream=raw, filetype='pdf') as doc:
            if doc.needs_pass or not 1 <= len(doc) <= 12:
                raise HTTPException(422, '请选取 1 至 12 页未加密的 PDF。')
            pages = []
            for p in doc:
                text = p.get_text(sort=True).strip()
                # A scanned page may have a selectable page number or heading.
                # Keep short digital pages on the text path unless a scan fills most of the page.
                chars = len(''.join(text.split()))
                if not text or (chars < 80 and any(
                    pymupdf.Rect(image['bbox']).get_area() >= p.rect.get_area() * .5
                    for image in p.get_image_info()
                )):
                    scale = min(3, 2300 / max(p.rect.width, p.rect.height))
                    pix = p.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False, colorspace=pymupdf.csRGB)
                    scanned = lines(Image.frombytes('RGB', (pix.width, pix.height), pix.samples))
                    if len(''.join(scanned.split())) > chars:
                        text = scanned
                pages.append(text)
            return '\n\n'.join(pages)
    with Image.open(io.BytesIO(raw)) as src:
        if src.width * src.height > 32_000_000:
            raise HTTPException(413, '照片分辨率太大，请裁出要练习的段落。')
        img = ImageOps.exif_transpose(src).convert('RGB')
        img.thumbnail((2200, 2800))
        return lines(img)


def register(app, ocr, lock):
    @app.post('/api/learning-text')
    def preview(file: UploadFile = File(...)):
        raw = file.file.read(16 * 1024 * 1024 + 1)
        if len(raw) > 16 * 1024 * 1024:
            raise HTTPException(413, '文件超过 16 MB，请裁剪或分段导入。')
        if not lock.acquire(timeout=1):
            raise HTTPException(409, '正在处理另一份资料，请稍后再试。')
        try:
            text = extract(raw, file.filename, ocr).strip()
            if not text or '\0' in text:
                raise HTTPException(422, '没读到文字，请换一张清晰照片，或直接粘贴。')
            if len(text) > 60000:
                raise HTTPException(422, '文档较长，请分成几份，或复制本次要练的段落。')
            return {'text': text}
        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(422, '未能读取。请检查文件或本机文字识别组件，也可直接粘贴文字。') from exc
        finally:
            lock.release()


def check_expected(table, stored, expectation):
    """Compare a guarded write in the same transaction that applies the change."""
    if expectation is None:
        return
    if not isinstance(expectation, dict) or not isinstance(expectation.get('items'), dict):
        raise HTTPException(400, '请刷新后重新核对这条记录。')
    if expectation.get('key') != table:
        return
    for name, before in expectation['items'].items():
        current = stored.get(name)
        if expectation.get('field') == 'version':
            current = current.get('version', '') if isinstance(current, dict) else ''
        if current != before:
            raise HTTPException(409, '另一窗口已更新这条记录。请先保留当前输入，刷新后再核对。')

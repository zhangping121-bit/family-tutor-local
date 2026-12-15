import asyncio, re
from winrt.windows.media.ocr import OcrEngine
from winrt.windows.graphics.imaging import SoftwareBitmap, BitmapPixelFormat
from winrt.windows.storage.streams import DataWriter

async def recognize(image):
    engine = OcrEngine.try_create_from_user_profile_languages()
    if not engine:
        raise RuntimeError("No Windows OCR language")
    writer = DataWriter()
    writer.write_bytes(image.convert('RGBA').tobytes('raw','BGRA'))
    bmp = SoftwareBitmap.create_copy_from_buffer(
        writer.detach_buffer(), BitmapPixelFormat.BGRA8, image.width, image.height)
    try:
        result = await engine.recognize_async(bmp)
        rows = []
        for line in result.lines:
            if line.words:
                rect = line.words[0].bounding_rect
                text = re.sub(r"(?<=[\u4e00-\u9fff]) +(?=[\u4e00-\u9fff])", "", line.text)
                text = re.sub(r"^(\d{1,3})\s*[·•]\s+", r"\1. ", text)
                rows.append((rect.y/image.height, rect.x/image.width, text))
        return rows
    finally:
        bmp.close()

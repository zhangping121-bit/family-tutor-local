"""Read a score sheet into candidates. No file, score or raw OCR text is saved."""
import io
import re
import unicodedata
import zipfile
from datetime import date, timedelta
from xml.etree import ElementTree

from fastapi import File, Form, HTTPException, UploadFile
from PIL import Image, ImageOps

NAMES=('数学','语文','英语','生物','历史','地理','科学','道法','物理','化学','政治')
SUB='|'.join(NAMES)
NUM=r'(?<![\d.])\d{1,3}(?:\.\d{1,2})?(?![\d.])'



def norm(s):
 return re.sub(r'[ \t]+',' ',unicodedata.normalize('NFKC',s).strip()).replace('道德与法治','道法').replace('思想政治','政治').replace('生物学','生物').replace('英文','英语').replace('：',':').replace('／','/')
def date_in(s):
 for y,m,d in re.findall(r'(20\d\d)\s*[年./-]\s*(\d\d?)\s*[月./-]\s*(\d\d?)',s):
  try:return date(int(y),int(m),int(d)).isoformat()
  except ValueError:pass
 return ''
def clean_num(s):
 return s if s and re.fullmatch(NUM,str(s)) else ''
def read_rows(lines,paper=False):
 lines=[norm(s) for s in lines if s.strip()]
 text='\n'.join(lines)
 stamp=date_in(text)
 pairs=[]
 def field(pattern,s):
  m=re.search('(?:'+pattern+r')\s*[:=]?\s*('+NUM+')',s)
  return m[1] if m else ''
 # A subject-specific full mark cannot supply the denominator of another subject.
 limit=field('满分|卷面总分',text) if len(set(re.findall(SUB,text)))<=1 else ''
 if not limit:limit=field('各科满分|每科满分',text)
 def add(sub,score,full,when):
  if not clean_num(score):return
  if any(x['subject']==sub for x in pairs):return
  pairs.append(dict(subject=sub,score=score,max=clean_num(full),date=when or stamp))
 headers=[]
 for line in lines:
  if re.search('科目|学科',line) and re.search('成绩|得分|分数|本人|我的',line) and not re.search(NUM,line):
   headers=re.findall(r'满分|(?:我的|个人|本人|学生)?(?:成绩|得分|分数)|我的|本人|班级平均分?|年级平均分?|[校班年]均分|均分|平均分|最高分|最低分|排名|名次|等级|总分',line)
   continue
  # A title or a paper question with a point value alone isn't an exam result.
  if re.search('每[小道]?题|共计?|\\d+\\s*[、.]\\s*[(]|第\\d+题',line) and '得分' not in line:continue
  found=re.search(SUB,line)
  if not found:continue
  sub=found[0]
  value=re.sub(r'20\d\d[年./-]\d{1,2}[月./-]\d{1,2}日?',' ',line[found.end():])
  full=field('满分|卷面总分',line)
  score=field('我的成绩|本人得分|个人成绩|卷面得分|我的得分|考生成绩|实得分|(?<![均高低总])得分|(?<!平均)成绩|分数',value)
  fraction=re.search('('+NUM+r')\s*分?\s*/\s*('+NUM+')',value)
  if fraction and not re.search('平均|均分|最高|排名',value[:fraction.start()]):
   score,full=fraction.groups()
  elif not paper and headers and not score:
   nums=re.findall(NUM,value)
   for pos,label in enumerate(headers[:len(nums)]):
    if label in ('满分','总分'):full=nums[pos]
    if re.search('成绩|得分|分数|我的|本人',label):score=nums[pos]
  if not score and not paper:
   m=re.match(r'^\s*[:：,|]?\s*('+NUM+r')\s*分?(?=\s|$|\||,|满分)',value)
   if m:score=m[1]
  add(sub,score,full or limit,date_in(line))
 if not pairs:
  # Labels on the cover or a single subject detail screen often occupy separate lines.
  cover='\n'.join(lines[:12])
  names=set(re.findall(SUB,cover))
  score=field('我的成绩|我的得分|卷面得分|实得分|本人得分|考试得分|(?<!题)得分|考生成绩',cover)
  if not score:
   m=re.search('('+NUM+r')\s*分?\s*/\s*('+NUM+r')\s*分?(?:\s|$)',cover)
   if m and not re.search('平均分|排名|最高分',cover):score,limit=m.groups()
  if len(names)<=1:add(next(iter(names),''),score,limit,stamp)
 return pairs[:8]


def excel_table(raw):
    """First six columns of the first worksheet. Never extract files to disk."""
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        def xml(name):
            info = archive.getinfo(name)
            if info.file_size > 6000000:
                raise ValueError('工作表过大')
            doc = archive.read(info)
            if b'<!' in doc or b'\0' in doc:
                raise ValueError('请改用普通表格')
            return ElementTree.fromstring(doc)

        strings = []
        if 'xl/sharedStrings.xml' in archive.namelist():
            strings = [''.join(x.itertext()) for x in xml('xl/sharedStrings.xml').findall('{*}si')]
        result = []
        for row in xml('xl/worksheets/sheet1.xml').iterfind('.//{*}row'):
            fields = [''] * 6
            for cell in row.findall('{*}c'):
                m = re.fullmatch(r'([A-F])\d+', cell.get('r',''))
                if not m:
                    continue
                col = ord(m[1]) - ord('A')
                v = cell.findtext('{*}v') or ''
                if cell.get('t') == 's':
                    v = strings[int(v)]
                elif cell.get('t') == 'inlineStr':
                    v = ''.join(cell.itertext())
                if col == 0 and re.fullmatch(r'\d{5}', v):
                    v = (date(1899, 12, 30) + timedelta(days=int(v))).isoformat()
                if len(v) > 128 or re.search(r'[\r\n\t]', v):
                    raise ValueError('请使用简短的单元格内容')
                fields[col] = v
            if any(fields):
                result.append('\t'.join(fields).rstrip('\t'))
            if len(result) > 1001:
                raise ValueError('一次最多导入 1000 条')
        return '\n'.join(result)


def candidates(raw, paper, recognize):
    if raw.startswith(b'%PDF'):
        import pymupdf as pdf
        with pdf.open(stream=raw, filetype='pdf') as doc:
            front = doc[0]
            lines = front.get_text().splitlines()
            found = read_rows(lines, True)
            if found:
                return found
            z = min(3, 2300 / max(front.rect.width, front.rect.height))
            pix = front.get_pixmap(matrix=pdf.Matrix(z, z), colorspace=pdf.csRGB, alpha=False)
            im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
        paper = True
    else:
        with Image.open(io.BytesIO(raw)) as src:
            if src.width * src.height > 24000000:
                raise ValueError('图片过大')
            im = ImageOps.exif_transpose(src).convert('RGB')
            im.thumbnail((2400, 2400))
    lines = []
    for y, x, text in sorted(recognize(im)):
        if not lines or y-lines[-1][0] > .012:
            lines.append((y, []))
        lines[-1][1].append((x, text))
    return read_rows([' '.join(t for _, t in sorted(words)) for _, words in lines], paper)


def register(app, recognize, lock):
    @app.post('/api/scores45')
    def scan(file: UploadFile=File(...), paper: bool=Form(False), table: bool=Form(False)):
        limit = 2000000 if table else 24*1024*1024
        raw = file.file.read(limit+1)
        if len(raw) > limit:
            raise HTTPException(413, '文件过大，请裁剪图片或分批导入。')
        if not lock.acquire(timeout=1):
            raise HTTPException(409, '正在处理其他文件，请稍后重试。')
        try:
            if table:
                return dict(text=excel_table(raw))
            rows = candidates(raw, paper, recognize)
            return dict(rows=rows, method='试卷扫描' if paper or raw.startswith(b'%PDF') else '截图识别')
        except HTTPException:
            raise
        except Exception as exc:
            raise HTTPException(422, '无法读取，请检查格式和本机 OCR，或改用手动录入。') from exc
        finally:
            lock.release()

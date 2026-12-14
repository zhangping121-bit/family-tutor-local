# AI 家教 · 家庭自习室｜Family Tutor Local

## 系统简介

家庭自习室是一套在自己电脑上运行的试卷整理和错题复习工具，适合家长陪孩子订正试卷，也适合学生独立复习。用浏览器打开就能操作，无需注册账号。试卷、参考答案和学习记录保存在本机。

比如，孩子周末做完一张数学卷，家长可以把试卷和答案一起导入。孩子逐题对照原卷，把没做对的题标出来。下次打开「只看错题」，就能集中重做。能独立解出来后，点「已掌握」，题目会从错题本移出，原卷仍然保留。

## Windows 免安装版

[下载 Windows x64 压缩包](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v1.0.0/FamilyTutor-Windows-x64.zip) · [32 秒演示视频](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v1.0.0/demo.mp4) · [校验值](SHA256SUMS.txt)

解压整个 ZIP，保留同级的 _internal 文件夹，双击 **FamilyTutor.exe**。无需安装 Python。浏览器会自动打开，若未打开可访问 http://127.0.0.1:17933/ 。关闭控制台即可停止服务。程序未做数字签名，请核对下载来源和 SHA-256。

| 版本 | 适合的使用方式 |
| --- | --- |
| Windows x64 基础版 | 文字 PDF、DOCX、分题、核对、错题复练和备份。请使用文字层完整的文档，忽略页面中图片和 AI 入口 |
| Python 源码版 | 可另配 OCR 和本地 AI，安装步骤见下文 |

## 快速体验

免安装版可直接从第 1 步开始。源码版按下一段启动。

Windows 安装 Python 3.11 或 3.12（含 py 启动器）后，解压项目，双击 **start.cmd**。首次启动需要联网安装依赖。保留命令行窗口，打开 http://127.0.0.1:17933/ 。

1. 试卷选择 [demo.pdf](demo.pdf)，答案选择 [answers.pdf](answers.pdf)，点击「导入并分题」。两份文件都是专为演示编写的。
2. 展开「核对题干和答案」，对照原卷修改识别结果，保存后可用「待核对」筛选剩余题目。
3. 把第一题加入错题，点击「复练当前错题」，独立解答后再看答案，选择「独立答对」或「还需复习」。

![公开版实机演示 · 模拟试卷与参考答案](preview.png)

## 功能清单

### 基础功能 · 无需 AI 模型

| 功能 | 可以做什么 |
| --- | --- |
| 导入排序 | 多文件可上下调整顺序或移除，图片支持缩略预览 |
| 核对与查找 | 修正题干、答案和原卷页码，搜索卷名、题干和已生成的知识点 |
| 错题复练 | 固定本轮错题，逐题自评，结束后统计已掌握和待复习数量 |
| 运行状态 | 查看课程库大小、磁盘余量和本地讲解状态，导入与备份前检查空间 |
| 试卷导入 | 导入带文字层的 PDF 或 DOCX，可一次选择多个文件，填写年级和科目 |
| 自动分题 | 根据题号拆分试卷。识别不到题号时按页展示 |
| 原卷对照 | 展开题目所在的原始页面，核对图形、公式和题干 |
| 答案匹配 | 可同时导入参考答案，按题号匹配，做完后再展开查看 |
| 错题复习 | 手动标记错题，按试卷筛选或跨试卷重做，掌握后移出错题本 |
| 进度保存 | 自动保存每道题的错题标记，关闭浏览器后仍可继续 |
| 数据备份 | 下载包含原卷、答案和学习记录的 SQLite 数据库，便于迁移和恢复 |

### 可选功能 · 按需安装

| 功能 | 可以做什么 | 需要准备 |
| --- | --- | --- |
| 图片文字识别 | 从拍照试卷、扫描版 PDF 中提取文字，再按题号分题 | RapidOCR 和 ONNX Runtime |
| 本地 AI 讲解 | 生成知识点、引导问题、分步推导和易错提醒 | llama-cpp-python 和支持 ChatML 的 GGUF 模型 |
| 举一反三 | 根据原题生成变式题、口头检测题和参考解答 | 同一个本地模型 |

**使用提醒**　错题由学生或家长标记，系统不会自动批改手写答案。AI 只读取题目和答案的文字，遇到几何图、表格或复杂公式，请对照原卷核实。

## 联系与反馈

- **私下联系与商务合作**　[1565657464@qq.com](mailto:1565657464@qq.com)
- **问题与缺陷**　请在 [GitHub Issues](https://github.com/zhangping121-bit/family-tutor-local/issues) 提交问题。
- **使用交流与功能建议**　欢迎来 [GitHub Discussions](https://github.com/zhangping121-bit/family-tutor-local/discussions) 交流。使用问题选 Q&A，功能建议选 Ideas。

**企业微信｜张平 · 中旗红企业管理集团**

欢迎交流 AI 家教的使用体验、智能体开发、软件定制及商务合作。用微信扫码添加，点击图片可放大。

<a href="wecom.jpg"><img src="wecom.svg" width="390" alt="张平的企业微信二维码，中旗红企业管理集团"></a>

提交 Issue 时，请附上操作系统和软件版本、导入的文件类型（文字 PDF、扫描件、DOCX 或图片）、是否安装 OCR 和本地模型，以及复现步骤。如有报错，请贴出已去除个人信息的错误提示。

**隐私提醒**　Issues 和 Discussions 的内容均公开。请勿上传含学生姓名、学校、成绩的试卷截图或数据库备份。建议用模拟题复现问题。

## 本机扩展版界面预览

以下 17 张截图展示家庭自用版本的操作流程，已遮盖或裁去私人信息。**当前仓库提供上方清单中的通用功能**。截图里的周计划、备课卡、学科资料、视频关联和数学动画等扩展模块未随本版发布。课程、视频和试卷也不随仓库提供。

<details>
<summary>从导入试卷到按知识点找题（6 张）</summary>

**导入试卷**

![导入试卷](screen-10.png)

**多页试卷导入**

![多页试卷导入](screen-17.png)

**我的试卷**

![我的试卷](screen-09.png)

**题目列表**

![题目列表](screen-12.png)

**按知识点找题**

![按知识点找题](screen-11.png)

**学科知识点**

![学科知识点](screen-16.png)

</details>

<details>
<summary>陪孩子讲一道题（3 张）</summary>

**先问再讲**

![先问再讲](screen-13.png)

**分步讲解**

![分步讲解](screen-14.png)

**关联视频**

![关联视频](screen-15.png)

</details>

<details>
<summary>收录错题与安排复习（3 张）</summary>

**收录错题**

![收录错题](screen-06.png)

**错题本**

![错题本](screen-05.png)

**本周复习安排**

![本周复习安排](screen-07.png)

</details>

<details>
<summary>学科资源与功能导航（5 张）</summary>

**全部功能**

![全部功能](screen-08.png)

**视频课件**

![视频课件](screen-01.png)

**数学动画**

![数学动画](screen-02.png)

**自备资料**

![自备资料](screen-03.png)

**功能与资料清单**

![功能与资料清单](screen-04.png)

</details>

## 在 Windows 上启动

推荐 Python 3.11 或 3.12。在项目文件夹打开 PowerShell。

~~~powershell
py -3 -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
.\.venv\Scripts\python tutor_server.py
~~~

打开 http://127.0.0.1:17933/ 。按 Ctrl+C 停止。初次使用可先试带文字层的 PDF，每题单独起行，以 1. 或 2、这样的题号开头。无法识别题号时按页展示。DOCX 依赖 Windows 微软雅黑字体，复杂排版建议先转 PDF。

## 可选功能

- 图片、扫描件及部分旋转 PDF 需要在同一环境运行 pip install rapidocr onnxruntime，首次可能下载模型。
- 本地讲解需要在同一环境安装 llama-cpp-python，在项目下新建 models 文件夹，放入一个支持 ChatML 的 GGUF 指令模型，重启服务。用「刷新讲解」查看结果。图片不会进入语言模型，几何图和识别结果需人工核对。模型需自行准备。
- 测试可安装 httpx 后运行 python test_local.py。使用临时目录和自动生成的测试数据。

## 数据与隐私

默认只监听本机。仅导入可信文件，不要将服务暴露到公网。原卷、答案及学习记录存放在用户主目录 .family-tutor-local 下，可通过 TUTOR_DATA 修改，端口可用 TUTOR_PORT 修改。备份含原卷和学习记录，请勿公开。恢复时先停止服务，另存旧数据库，再将备份复制到数据目录并命名为 家庭辅导.sqlite3。

本仓库只包含通用程序，不附学生数据、课程资源和模型。采用 GNU AGPL-3.0-only，详见 LICENSE。

## 从源码构建 Windows 版

在 Windows x64 的独立 Python 3.12 虚拟环境里安装 requirements.txt 和 pyinstaller==6.22.3，运行 build-windows.ps1。脚本会重建 dist/FamilyTutor 并输出 ZIP，请勿将个人资料存放在构建目录。构建不包含模型、OCR 和个人数据。

## 更新记录

- v1.0.0 发布 Windows x64 便携包、实机分步演示、校验文件与构建脚本。
- 此前已支持导入排序、题干校对、搜索、分轮复练及磁盘空间检查。

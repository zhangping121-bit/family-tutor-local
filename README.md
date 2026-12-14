# Family Tutor Local · 家庭自习室

在自己的电脑上整理试卷。导入试卷和可选的答案，按题号拆分，对照原卷，把不会的题加入错题本。重做后点「已掌握」即可移出。可选本地模型生成提示、推导和变式题。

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

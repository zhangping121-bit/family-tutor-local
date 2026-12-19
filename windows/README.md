# Windows 统一桌面版

家长请直接下载 [Windows x64 安装包](https://github.com/zhangping121-bit/family-tutor-local/releases/latest/download/FamilyTutor-Setup-x64.exe)，按[安装与升级说明](../README.md#windows-安装版)操作。

## 构建与测试

从已审查提交的 `git archive` 导出空白源码，不要从带有家庭资料的工作目录构建。用 Windows x64、PowerShell 7 和 Python 3.12，在导出目录运行以下命令。构建目录应与源码目录分开。需要 .NET Framework 4.x 的编译器和 Edge WebView2 运行时。

```powershell
$build = Join-Path $env:TEMP ("FamilyDesk-" + [guid]::NewGuid())
$venv = "$build-venv"
py -3.12 -m venv $venv
$python = "$venv\Scripts\python.exe"
& $python -m pip install -r workbuddy/src/requirements-windows.txt
$env:JT_VERSION = '3.0.2'
.\windows\build.ps1 -Export . -Build $build -Python $python -Icon .\windows\app.ico
```

`prepare.py` 在构建副本里加上桌面会话和退出保护。两种入口共用 `workbuddy/src` 的业务代码和 18943 端口。`build.ps1` 编译桌面窗口与管理程序，运行签名、备份、升级、回退和安装包自检。`output/FamilyTutor-Setup.exe` 为安装程序。安装包的 `--self-test` 参数只使用临时资料，不创建桌面快捷方式。

另用安装了 Playwright、Edge、OpenCV 和 NumPy 的测试环境运行 `python windows/smoke.py "$build/payload"`。确保测试端口 19764 空闲。测试使用两种桌面入口、浏览器和回环模拟手机，账号授权仍需使用者自行完成。用 `python test_parent_guide.py --wb --exe "$build/payload/engine/FamilyTutor.exe"` 检查指南、公告和成绩。

## 签名与发布

默认构建没有正式更新频道。正式构建前将 `JT_RELEASE_PUBLIC_KEY` 指向 32 字节 Ed25519 公钥文件。签名私钥保存在源码、构建、交付目录之外。保留原公钥，已安装客户端只接受与它匹配的更新。

```powershell
& $python windows/release.py $build $encryptedPem $newOutputFolder $notesFile
```

在独立的空输出路径生成 `FamilyTutor-Setup-x64.exe`、`SHA256SUMS.txt`、`desktop.json` 和 `desktop-版本号.zip`。用加密 PEM 签署更新清单。安装程序的 Windows 发布者签名独立于更新清单。发布桌面版时使用 `desktop-v版本号` 标签，核对草稿附件后再将其设为最新正式版。后续若单独发布 Docker 或专家配置，请保留桌面版为 latest，以免固定下载和更新链接中断。

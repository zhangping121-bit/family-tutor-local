# 家有同桌 · FamilyDesk · WorkBuddy 专家版

**已发布版本 1.3.6**　下面的下载链接指向 v2.6.0 发布页。新功能可以从 `main` [运行源码](../README.md#开发者说明)体验。

[完整安装包（Windows x64）](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v2.6.0/FamilyTutorWB-Setup.exe) · [备用专家配置包](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v2.6.0/FamilyTutorWB-Expert-1.3.6.zip) · [回到项目首页](../README.md)

**家长先选题，再让助手帮忙。** 比如，把孩子原先的算法和正确答案放在一起，先问他是在哪一步算错了。等他自己改完，再请助手换几个数，出两道同类题，先把答案收起来。

这个安装包包含独立工作台、专家配置、12 项技能和本机连接程序。本次同步 v2.6.0 的学习驾驶舱与成绩管理，保留独立安装和本机授权。用 Docker 或普通 Windows 版的家庭可以继续使用原来的程序。仅需要离线讲题、错题复测时，无需安装 WorkBuddy。

## 2026-12-17 源码预览

- **几个孩子分别学。** 在学习资源中心切换孩子，拍题、组卷和自学跟随当前孩子的年级。错题、记忆卡、学习计划和自学进度分别保存。换人后重新授权连接专家。
- **手机拍题，电脑核对。** 保持「拍题批改」打开，点「手机拍照传回」，按[手机联动指南](../docs/resource-packs.md#手机联动)扫码。收到照片后选「送到拍题批改」，检查题目、原答和评分再保存。请仅在可信家庭网络使用。
- **两个入口共用资料。** 同一个 Windows 用户全新安装 W 版时，默认使用通用版的学习数据库。原有独立库、自定义数据目录和已配对路径保持原样，W 版自动备份仍在自己的目录。切换入口前请先保存、退出。

[![专家版拍题批改示例，已选择七年级并手工核对一道升温题](../docs/screenshots/51-wb.png)](../docs/screenshots/51-wb.png)

## 1.3.8 本地体验版

修复切换孩子后离线答题丢失、成绩冲突提示被遮挡、改年级后导题范围错误和口述笔记未保存。

家庭向导一次设置教材和目标，账号菜单可切换孩子或推荐给朋友。学习记忆按学科和孩子分开，输入时可先语音核对。下方历史下载链接仍指向已发布版本。

## 1.3.6 更新

- 「学习概览」增加今日计划、错题订正和学习覆盖。点仪表进入对应清单。
- 在「错题复习 → 成绩管理」设各科目标、导入表格或核对截图与试卷上的候选分数。按年级看同科得分率，保存喜报和进步长图。
- 同步道法背诵、逐句默写核对、复测单位检查、设置分组和独立资料库每日备份。升级前仍请自行备份资料。
- [学习驾驶舱](../docs/screenshots/01-overview.png)和[成绩管理](../docs/screenshots/39-scores.png)为通用工作台示例。查看专家版的[工作台](../docs/screenshots/35-wbhome.png)、[拍题收录](../docs/screenshots/44-wbphoto.png)、[整卷核对](../docs/screenshots/36-wbcheck.png)、[变式练习](../docs/screenshots/37-wbpaper.png)和[家长报告](../docs/screenshots/38-wbreport.png)。

## 安装与连接

1. 打开 WorkBuddy 并登录。在家长电脑上运行 `FamilyTutorWB-Setup.exe`。安装程序会备份并合并家教相关的本机配置，登记 12 个技能和连接器。已发布的 1.3.6 安装包默认使用独立资料库。

2. 完全退出并重新打开 WorkBuddy，新建会话。如果「我的专家」中没有 家有同桌，可导入 FamilyTutorWB-Expert-1.3.6.zip。此包只含专家配置和技能，需要先安装电脑程序。

3. 打开桌面「家有同桌 WorkBuddy」，点「应用中心 → WorkBuddy → 连接助手」，在「本机技能 · 家有同桌」下点「授权本页」。保持该页面打开。本机授权允许当前 Windows 账户下能运行家教命令的程序访问资料，只在可信电脑上使用。MCP 客户端需单独授权，用完点「断开」。

4. 先发一句“用 tutor-connect 检查连接，读取学习概览”。新安装时试卷数为零是正常的。可以试试“帮我出两道一元一次方程练习，先不给答案”。保存前先核对题目、原答、参考答案和错因。客观题支持部分数字、分数和选项，主观题、手写、公式和题图请家长复核。

5. 在工作台可以拍题、整卷批改、组卷、开课、制作记忆卡、安排计划、检索自备资料和打印家长报告。课程、模型、试卷、图片和视频由家庭自备。计划保存在本机。请另存数据库备份及自己的媒体文件。

6. WorkBuddy 对话和交给助手的内容可能发送到云端，可能消耗额度。请先遮去姓名、学校和成绩等信息，勿分享授权文件、原卷或数据库。使用前请确认能接受相关的服务和隐私设置。

安装程序会写入当前 Windows 用户的 `.workbuddy` 配置和 `%LOCALAPPDATA%\Programs\FamilyTutorWB` 目录。使用默认端口 `18943`。运行前请退出旧版家教程序，保留一份原配置及数据备份。若自己设过 `TUTOR_DATA` 或 `TUTOR_PORT`，请先检查是否与其他版本冲突。

## 12 项技能

| 场景 | 技能 | 可以这样开口 |
| --- | --- | --- |
| 连接与资料 | `tutor-connect`、`tutor-library` | 看看能否连上工作台，找一找我存的数轴资料。 |
| 拍题与复习 | `tutor-photo`、`tutor-review` | 把题目和孩子的原答分开，读不准的地方先问我。 |
| 讲题与自学 | `tutor-guide`、`tutor-selfstudy`、`tutor-lesson` | 用一个简单例子讲等式的性质，等他答了再给下一步提示。 |
| 练习和测验 | `tutor-variant`、`tutor-quiz` | 从刚才那道错题出发，换数字出两题，先不展示答案。 |
| 记忆与计划 | `tutor-memory`、`tutor-plan`、`tutor-report` | 把本周还不熟的内容做成记忆卡，安排复习，再给我看周报。 |

[看实际操作截图](../README.md#workbuddy-专家版) · [查看技能定义](family-tutor-wb/skills)

## 从源码构建

在 Windows x64 下使用 Python 3.12 和 PowerShell，在本目录执行。程序和测试需要的 Python 库可装在同一个独立虚拟环境内。浏览器测试使用本机 Microsoft Edge。

```powershell
python -m venv .venv
$py = (Resolve-Path .\.venv\Scripts\python.exe).Path
& $py -m pip install -r src/requirements-windows.txt httpx playwright
& .\src\build-windows.ps1 -Python $py
& $py bundle.py
& $py test_setup.py
& $py -m PyInstaller --noconfirm --onefile --windowed --name FamilyTutorWB-Setup --add-data 'bundle.zip;.' setupwb.py
& $py test_public.py
& $py qa_wb.py
& $py src/test_curriculum.py
& $py test_worksheet_ui.py
& $py test_shared_library.py
& $py test_family_scope.py
& $py verify.py src/dist/FamilyTutor --artifacts qa
```

`dist/FamilyTutorWB-Setup.exe` 是给家长使用的安装程序。`dist/FamilyTutorWB-Expert-1.3.8.zip` 只用于手动导入配置。测试使用隔离目录和模拟题，不需要真实的孩子资料。工具连通性测试不代表已验证你的 WorkBuddy 账号、云端额度或手机端服务。

# 家有同桌 · FamilyDesk · WorkBuddy 专家版

从错题查完薄弱点，可以回原题复测。工作台按[七个栏目](../docs/navigation.md)组织功能，支持导题草稿和[数学知识地图](../docs/math7.md)。家长可在「应用中心 → WorkBuddy」找到专家工具。

**[WorkBuddy 专家版 1.3.9](https://github.com/zhangping121-bit/family-tutor-local/releases/tag/workbuddy-v1.3.9)**　Windows 64 位电脑请先下载完整安装包。仅在安装后找不到专家时，再导入备用配置包。

[完整安装包（Windows x64）](https://github.com/zhangping121-bit/family-tutor-local/releases/download/workbuddy-v1.3.9/FamilyTutorWB-Setup.exe) · [备用专家配置包](https://github.com/zhangping121-bit/family-tutor-local/releases/download/workbuddy-v1.3.9/FamilyTutorWB-Expert-1.3.9.zip) · [回到项目首页](../README.md)

**家长先选题，再让助手帮忙。** 比如，把孩子原先的算法和正确答案放在一起，先问他是在哪一步算错了。等他自己改完，再请助手换几个数，出两道同类题，先把答案收起来。

这个安装包包含独立工作台、专家配置、12 项技能和本机连接程序。家长可在工作台查看学习驾驶舱和成绩，按需授权专家。用 Docker 或普通 Windows 版的家庭可以继续使用原来的程序。仅需要离线讲题、错题复测时，无需安装 WorkBuddy。

## 源码预览 · 陪学清单、背诵与口语

以下改动已同步到共用源码，尚未包含在上面的 1.3.9 安装包中。

- [家长指南](../docs/navigation.md#家长指南)支持直接跳到群作业、自备资料、成绩管理等功能。铃铛显示家长公告，系统设置中可查更新日志。

- 在「学科资料 → 笔记与资料」中拍照记笔记、粘贴截图或导入 PDF，核对后把笔记和课件整理成一份讲义。
- 开启学习留档，在「全局看板 → 学习待办 → 按知识点安排」把笔记、课文、试卷、原题、视频、英文歌或单词排成[陪学清单](../docs/navigation.md#按知识点安排)。练完一项，返回清单打勾。切换孩子或家长、学生模式时，清单与进度分开显示。
- 到「应用中心 → 背诵与口语 → 添加材料」，选背诵或口语跟读。拍照、上传图片或文档，也可粘贴一段课文。核对原文后分段练习。点「加入今日待办」，下次从待办直接返回本段。
- 在「练习记录」或「成绩与成长 → 学习记录」查当次结果。与本地版使用同一家庭库时，选同一个孩子和使用模式查看。选择仅本次使用时不会留档。
- 开启语音唤醒后，说「你好，同桌」，听到「在呢」再说「打开背诵练习」。小米遥控器在「系统设置 → 硬件接入」，桌面窗口选项在「系统设置 → 客户端设置」。
- 使用「听英文歌」时，请自行添加音频和歌词。公开源码不含真人演唱和离线示范。使用同一家庭资料的两个入口可以共用已配置的音频，换机请另存原文件。
- 在「应用中心 → 开发者」试用模板。校验、预览后先下载 JSON 留底。投稿和本机预览分开操作。

[材料录入与练习记录](../docs/navigation.md#背诵与口语) · [语音口令](../docs/navigation.md#语音唤醒) · [开发者工作台](../docs/navigation.md#开发者工作台)

## 2026-12-17 家庭学习与资源中心

- **几个孩子分别学。** 在学习资源中心切换孩子，拍题、组卷和自学跟随当前孩子的年级。错题、记忆卡、学习计划和自学进度分别保存。换人后重新授权连接专家。
- **手机拍题，电脑核对。** 保持「拍题批改」打开，点「手机拍照传回」，按[手机联动指南](../docs/resource-packs.md#手机联动)扫码。收到照片后选「送到拍题批改」，检查题目、原答和评分再保存。请仅在可信家庭网络使用。
- **两个入口共用资料。** 同一个 Windows 用户全新安装 W 版时，默认使用通用版的学习数据库。原有独立库、自定义数据目录和已配对路径保持原样，W 版自动备份仍在自己的目录。切换入口前请先保存、退出。

[![专家版拍题批改示例，已选择七年级并手工核对一道升温题](../docs/screenshots/51-wb.png)](../docs/screenshots/51-wb.png)

## 1.3.9 更新

- 统一栏目和返回入口。到「学科资料」管理学习资源，到「成绩与成长」看学情，到「应用中心」找启发辅导和 WorkBuddy。
- 导入试题时按孩子暂存本标签页的文字。数学错题可先查基础，再回到原题复测，知识地图小测单独统计。
- 更新本机连接程序与 12 项技能的调用路径。升级前先保存学习进度，退出旧工作台与 WorkBuddy。升级后重新打开两个程序，在新会话中核对授权。

## 1.3.8 历史更新

修复切换孩子后离线答题丢失、成绩冲突提示被遮挡、改年级后导题范围错误和口述笔记未保存。

家庭向导一次设置教材和目标，账号菜单可切换孩子或推荐给朋友。学习记忆按学科和孩子分开，输入时可先语音核对。从错题本进入[练习包编审](../docs/resource-packs.md#练习包编审)。

## 1.3.6 历史更新

- 「学习概览」增加今日计划、错题订正和学习覆盖。点仪表进入对应清单。
- 在「错题复习 → 成绩管理」设各科目标、导入表格或核对截图与试卷上的候选分数。按年级看同科得分率，保存喜报和进步长图。
- 同步道法背诵、逐句默写核对、复测单位检查、设置分组和独立资料库每日备份。升级前仍请自行备份资料。
- [学习驾驶舱](../docs/screenshots/01-overview.png)和[成绩管理](../docs/screenshots/39-scores.png)为通用工作台示例。查看专家版的[工作台](../docs/screenshots/35-wbhome.png)、[拍题收录](../docs/screenshots/44-wbphoto.png)、[整卷核对](../docs/screenshots/36-wbcheck.png)、[变式练习](../docs/screenshots/37-wbpaper.png)和[家长报告](../docs/screenshots/38-wbreport.png)。

## 安装与连接

1. 先登录一次 WorkBuddy。备份学习资料并退出旧工作台和 WorkBuddy，再在家长电脑上运行 `FamilyTutorWB-Setup.exe`。安装程序会备份并合并家教相关的本机配置，登记 12 个技能和连接器。旧版独立资料库保留原有路径。

2. 完全退出并重新打开 WorkBuddy，新建会话。如果「我的专家」中没有 家有同桌，可导入 FamilyTutorWB-Expert-1.3.9.zip。此包只含专家配置和技能，需要先安装电脑程序。

3. 打开桌面「家有同桌 WorkBuddy」，点「应用中心 → WorkBuddy → 连接助手」，在「本机技能 · 家有同桌」下点「授权本页」。保持该页面打开。本机授权允许当前 Windows 账户下能运行家教命令的程序访问资料，只在可信电脑上使用。MCP 客户端需单独授权，用完点「断开」。

4. 先发一句“用 tutor-connect 检查连接，读取学习概览”。如果还没导入试卷，试卷数为零是正常的。可以试试“帮我出两道一元一次方程练习，先不给答案”。保存前先核对题目、原答、参考答案和错因。客观题支持部分数字、分数和选项，主观题、手写、公式和题图请家长复核。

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

`dist/FamilyTutorWB-Setup.exe` 是给家长使用的安装程序。`dist/FamilyTutorWB-Expert-1.3.9.zip` 只用于手动导入配置。测试使用隔离目录和模拟题，不需要真实的孩子资料。工具连通性测试不代表已验证你的 WorkBuddy 账号、云端额度或手机端服务。

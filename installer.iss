#define AppName "家有同桌（开源版）"
#define AppVersion "2.7.0"
[Setup]
AppId={{FA717A74-9264-4767-B490-58B207553E2B}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=张禹煊
AppPublisherURL=https://github.com/zhangping121-bit/family-tutor-local
AppUpdatesURL=https://github.com/zhangping121-bit/family-tutor-local/releases/latest
VersionInfoVersion={#AppVersion}.0
DefaultDirName={localappdata}\Programs\FamilyTutor
DefaultGroupName={#AppName}
UninstallDisplayName={#AppName}（AI 家庭教育辅导系统）
UninstallDisplayIcon={app}\FamilyTutor.exe
PrivilegesRequired=lowest
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=.
OutputBaseFilename=FamilyTutor-Setup-x64
WizardStyle=modern
Compression=lzma2/normal
SolidCompression=yes
DisableWelcomePage=no
DisableProgramGroupPage=yes
DisableDirPage=no
AllowNoIcons=yes
CloseApplications=yes
RestartApplications=no
[Messages]
SetupAppTitle=安装 {#AppName}
SetupWindowTitle=安装向导 · {#AppName}
WelcomeLabel1=欢迎安装家有同桌 · AI 家庭教育辅导系统
WelcomeLabel2=在自己的电脑上陪孩子学。%n%n初次安装的资料库为空。你可以导入自己的试卷、课文和音视频。模型由你自行配置。%n%n升级前请在系统设置中备份，并退出正在运行的旧版本。
ButtonNext=下一步(&N) >
ButtonBack=< 上一步(&B)
ButtonCancel=取消(&C)
ButtonInstall=安装(&I)
ButtonFinish=完成(&F)
ButtonBrowse=浏览(&B)…
WizardSelectDir=选择安装位置
SelectDirDesc=将 家有同桌 安装到哪里？
SelectDirLabel3=程序将安装到下列文件夹。
SelectDirBrowseLabel=继续请点击“下一步”。如要更换目录，请点击“浏览”。
WizardSelectTasks=快捷方式
SelectTasksDesc=请选择需要的快捷方式。
SelectTasksLabel2=点击“下一步”继续。
WizardReady=准备安装
ReadyLabel1=现在可以开始安装 家有同桌。
ReadyLabel2a=点击“安装”继续，或点击“上一步”修改选项。
ReadyMemoDir=安装位置
ReadyMemoTasks=附加任务
WizardInstalling=正在安装
InstallingLabel=正在安装 家有同桌，请稍候。
FinishedHeadingLabel=安装已完成
FinishedLabel=可从开始菜单启动 家有同桌。本机服务启动后会打开默认浏览器。
ConfirmUninstall=要卸载 %1 吗？个人学习资料将保留。
UninstalledAll=%1 已卸载。个人学习资料仍保留在用户目录中。
[Tasks]
Name: "desktopicon"; Description: "创建桌面快捷方式"
[Files]
Source: "dist\FamilyTutor\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs
[Icons]
Name: "{group}\{#AppName}"; Filename: "{app}\FamilyTutor.exe"; WorkingDir: "{app}"
Name: "{group}\使用说明"; Filename: "{app}\START-HERE.txt"
Name: "{userdesktop}\{#AppName}"; Filename: "{app}\FamilyTutor.exe"; WorkingDir: "{app}"; Tasks: desktopicon
[Run]
Filename: "{app}\FamilyTutor.exe"; Description: "立即启动 家有同桌"; WorkingDir: "{app}"; Flags: nowait postinstall skipifsilent

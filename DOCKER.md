# AI 家教 v2.5.0 · Docker 安装与配置

家里的电脑或 NAS 只需部署一套服务。各设备用浏览器打开同一个家庭地址，输入家庭密码后访问同一份试卷和学习记录。建议先在电脑上导入一道题，再用平板打开这道题，确认两台设备用的是同一套服务。

**一个实例适合一个互相信任的家庭。** 知道密码的人都能查看、修改、下载和删除资料。应用里的家长和学生模式用于切换学习方式，不提供不同家庭、不同孩子或管理员之间的数据隔离。请只在本机或可信家庭网络使用，不要在路由器做公网端口转发。

| 使用场景 | 怎么选 |
| --- | --- |
| 家里只有一台 Windows 电脑 | 直接用 [Windows x64 安装版](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v2.5.0/FamilyTutor-Setup-x64.exe)，无需 Docker |
| 电脑已装 Docker，想本机使用 | 按第一节安装。默认只允许本机浏览器访问 |
| 群晖、绿联、飞牛或其他 Linux NAS | 先看第二节准备访问方式，再按第一节启动。需要 Linux AMD64 或 ARM64 引擎 |
| 想用手机拍卷、平板复习 | 家庭域名、受设备信任的 HTTPS 证书、反向代理及摄像头授权都需要配置 |

## 1. 下载和启动

使用较新的 Docker Engine 和 Docker Compose v2，需支持 `docker compose up --wait`。Windows 或 Mac 可用已启动的 Docker Desktop，选择 Linux 容器。先执行 `docker info` 和 `docker compose version`。建议预留至少 3 GB 磁盘空间，课程资料、备份和 AI 服务另算。无需在宿主机安装 Python。

1. 从 [v2.5.0 发布页](https://github.com/zhangping121-bit/family-tutor-local/releases/tag/v2.5.0) 下载 **FamilyTutor-Docker-2.5.0.zip**，单独解压到固定目录。保留 `compose.yaml` 和安装脚本在同一层。下文命令均在这个目录运行。
2. 默认端口为 17933。若已运行 Windows 版，先退出它，或在同目录新建纯文本 `.env` 写入 `TUTOR_PORT=17934`，此后用新端口访问。不要让两套服务同时写同一个数据库。
3. 运行下列对应命令。脚本按 Docker 引擎的架构选镜像，本机没有该版本时从 GitHub Release 下载并验证 SHA-256，再导入 Docker。脚本不安装 Docker 本身。

**Linux、NAS 终端或 macOS**

```sh
sh install-docker.sh
```

**Windows PowerShell**

```powershell
.\install-docker.ps1
```

如果 PowerShell 策略不允许脚本运行，按下方手动安装。不要为此关闭系统安全策略。

**手动安装或离线部署**

先在能联网的设备下载同一版配置包、下表对应的镜像包及其同名 `.sha256` 校验文件，放到解压目录。保留镜像的压缩格式。上述脚本找到本地文件就会使用它们。

| `docker info --format '{{.Architecture}}'` | 镜像包 | 校验文件 |
| --- | --- | --- |
| `x86_64` 或 `amd64` | [FamilyTutor-linux-amd64.tar.gz](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v2.5.0/FamilyTutor-linux-amd64.tar.gz) | [AMD64 校验值](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v2.5.0/FamilyTutor-linux-amd64.sha256) |
| `aarch64` 或 `arm64` | [FamilyTutor-linux-arm64.tar.gz](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v2.5.0/FamilyTutor-linux-arm64.tar.gz) | [ARM64 校验值](https://github.com/zhangping121-bit/family-tutor-local/releases/download/v2.5.0/FamilyTutor-linux-arm64.sha256) |

手动安装以 AMD64 为例。ARM64 将下面的 `amd64` 换成 `arm64`。Linux 用 `sha256sum -c FamilyTutor-linux-amd64.sha256`，PowerShell 用 `Get-FileHash .\FamilyTutor-linux-amd64.tar.gz` 对比校验文件。匹配后运行以下命令。

```sh
docker load -i FamilyTutor-linux-amd64.tar.gz
docker compose up -d --pull never --wait --wait-timeout 120
```

**首次登录**

```sh
docker compose ps
docker compose exec tutor python docker_access.py password
```

看到 `healthy` 后，打开 [http://127.0.0.1:17933/](http://127.0.0.1:17933/)，输入上一条命令显示的随机家庭密码。修改过端口的请同步修改网址。使用家庭域名的直接打开配置的 HTTPS 网址。不要把含密码的终端截图发给别人。

验证一次完整流程。在「试卷与试题 → 导入试题」输入 `1. 解方程 3x+5=20`，参考答案写 `1. x=5`，保存后进入讲题。刷新页面确认试题仍在。首次运行资料库为空，试卷、教材、图片、视频和模型均需自备。

## 2. NAS 和家庭多设备访问

**手机上的 127.0.0.1 指向手机自己。** 默认配置把服务端口绑定到安装 Docker 的主机回环地址。手机不能直接用 NAS 的 IP 代替它。

### 先验证 NAS 服务

如果暂时没有域名和证书，可以从电脑通过 SSH 临时访问。NAS 开启受控的 SSH 登录后，在电脑终端执行下面的命令，替换用户名和 NAS 地址。保持终端打开，电脑浏览器访问 `http://127.0.0.1:17933/`。仅适用于默认端口和默认来源设置。

```sh
ssh -N -L 17933:127.0.0.1:17933 用户名@192.168.1.20
```

### 配置全家使用的地址

1. 在家庭 DNS 中设置一个专用域名指向 NAS。下文用 `tutor.home.arpa` 作示例。为它配置所有家庭设备都信任的 HTTPS 证书。内部证书需在每台设备正确信任签发机构。
2. 在 `compose.yaml` 同目录新建 `.env`，写入下列设置，域名换成实际名称。外部端口若为 8443，网址和配置都需写上 `:8443`。标准 443 端口不用写。使用独立域名根路径，不支持 `/tutor` 子路径。
3. 用 NAS 宿主机的反向代理，将家庭 HTTPS 地址转发至 `http://127.0.0.1:17933`，保留浏览器的 Host 和 Origin。代理只允许家庭局域网访问。**代理如果也运行在独立容器内**，它的回环地址指向代理自身。可把它接入同一 Compose 网络，改为转发到 `http://tutor:17933`。
4. 运行 `docker compose up -d --pull never` 使配置生效，打开 `https://tutor.home.arpa/`。每台设备单独登录。需要拍照、录音或录像时，在浏览器里授权相应设备。

```dotenv
TUTOR_ORIGIN=https://tutor.home.arpa
TZ=Asia/Shanghai
```

已有 Nginx 的家庭可以把以下片段放进对应的 HTTPS 虚拟主机内。证书和局域网访问规则由该主机配置。单份试卷文件上限为 80 MB。较大的自备视频需另按大小调整代理和临时空间。

```nginx
location / {
    proxy_pass http://127.0.0.1:17933;
    proxy_set_header Host $http_host;
    proxy_set_header X-Forwarded-Proto https;
    client_max_body_size 256m;
    proxy_read_timeout 180s;
}
```

### 常见 NAS 的操作方式

| 设备 | 安装思路 |
| --- | --- |
| 群晖 | 使用支持 Compose 的 Container Manager。先导入对应架构的镜像，再从固定目录创建项目，选用提供的 `compose.yaml`。可用宿主机的反向代理转发 |
| 绿联 | 在 Docker 的项目或 Compose 功能中选取解压目录，导入镜像并启动项目。若界面不支持 `.env`，使用终端在该目录执行安装脚本 |
| 飞牛 | 在 Docker 的 Compose 项目中使用同一份配置。先导入镜像，再启动项目。通过宿主机代理或同网络代理连接服务 |

厂商界面和 Compose 版本有差异。若提示拉取失败，先导入离线包，改为使用本地镜像，或在终端加 `--pull never`。需要密码时也可进入运行中的 `tutor` 容器终端执行 `python docker_access.py password`。不要混用不同项目名，否则会创建另一组空数据卷。

## 3. 常用配置

| 同目录 `.env` 项 | 默认值 | 用途 |
| --- | --- | --- |
| `TUTOR_PORT` | `17933` | 宿主机本地端口，容器内部仍为 17933 |
| `TUTOR_ORIGIN` | `http://127.0.0.1:17933` | 未设置时随端口变化。只允许一个准确的来源，非本机必须用 HTTPS |
| `TUTOR_MODEL_HOST` | 空 | 选填。指定可信的家庭模型主机名或 IPv4，不加协议、端口、路径 |
| `TUTOR_MODEL_PORT` | `11434` | 模型服务端口，范围 1024 至 65535，避开 17933 |
| `TZ` | `Asia/Shanghai` | 家庭所在时区 |

**家庭密码** 首次启动生成，保存在家庭数据卷内的 `.family-password` 文件。拥有 Docker 管理权限或完整数据备份的人可以读取密码。会话有效期 12 小时，重启服务后需重新登录。共用设备用完请到「系统设置 → 账号与显示 → 退出家庭登录」。退出仅结束本浏览器会话，浏览器下载、缓存的学习偏好及未同步草稿请另行管理。

忘记密码可以重新执行查看密码命令。怀疑外泄时，在宿主机依次执行以下两行。重置后旧密码和其他浏览器的会话会失效。

```sh
docker compose exec tutor python docker_access.py reset-password
docker compose exec tutor python docker_access.py password
```

**照片和扫描件 OCR** 文字 PDF、DOCX 和粘贴题干不需要 OCR。导入照片或扫描 PDF 前执行以下命令。首次安装需要连接 Python 软件包源，下载 RapidOCR、识别模型和依赖到专用卷。此过程不上传试卷。安装完成后可在本地识别，手写、公式和复杂排版仍需对照原图。

```sh
docker compose run --rm --no-deps tutor python docker_access.py install-ocr
docker compose restart tutor
```

**可选 AI 模型** 例如模型服务运行在 Docker 宿主机上，可在 `.env` 添加以下内容。容器和模型在同一 Docker 网络时，也可以使用模型的服务名。

```dotenv
TUTOR_MODEL_HOST=host.docker.internal
TUTOR_MODEL_PORT=11434
```

运行 `docker compose up -d --pull never` 后，到「系统设置 → AI 连接」填写模型名称并测试。服务须能从容器访问，支持 HTTP 的 `/v1/chat/completions`、JSON 输出和无需 API Key 的局域网调用。宿主机服务若只监听回环地址，Linux 容器通常无法连接。仅向可信的 Docker 网段放行模型端口，勿暴露公网。连接后题干、参考答案及提问会发给该服务。不配置模型也能用引导卡、错题本及复习功能。

**可选腾讯 IMA** 在配置目录新建 `ima.json`，写入 `{"client":"自己的 Client ID","key":"自己的 API Key"}`。另建 `compose.override.yaml`，内容如下。文件须能被容器的 UID 10001 读取，限制其他用户访问，勿上传密钥文件。Windows 的 `ima.dpapi` 不能复制过来使用。

```yaml
services:
  tutor:
    secrets:
      - source: ima
        target: ima.json
secrets:
  ima:
    file: ./ima.json
```

运行 `docker compose up -d --pull never --force-recreate`，进入「腾讯 IMA 知识库」加载知识库。连接及检索会向腾讯发送凭据、关键词和相关标识。移除凭据时撤下挂载并重新创建容器。容器内不能通过页面改写密钥。

**设备差异** 相机、高拍仪、背诵录像、朗读等依赖浏览器和设备。Docker 版不提供 Windows 中文听写、桌面快捷方式或 Windows 专用 MCP 辅助进程。可以使用手机或电脑输入法进行语音输入。

## 4. 数据、备份与升级

v2.5.0 运行期间每天在 `/data/备份` 保存一次数据库快照，保留最近 7 个备份日，手动备份另存。请留意卷的可用空间。要关闭自动备份，可在 Compose 目录的 `.env` 中添加 `TUTOR_AUTO_BACKUP=0` 后运行 `docker compose up -d`。删除记录后，旧备份仍可能保留该记录。换机或防范磁盘故障还需把下方的完整备份另存到其他设备。

v2.5.0 运行期间每天在 `/data/备份` 保存一次数据库快照，保留最近 7 个备份日，手动备份另存。请留意卷的可用空间。要关闭自动备份，可在 Compose 目录的 `.env` 中添加 `TUTOR_AUTO_BACKUP=0` 后运行 `docker compose up -d`。删除记录后，旧备份仍可能保留该记录。换机或防范磁盘故障还需把下方的完整备份另存到其他设备。

- `family-data` 卷挂载到 `/data`，保存数据库、家庭密码、模型配置和「我的资料」。`tutor-ocr` 卷只保存可重新安装的 OCR 组件。应用以 UID 10001 运行，根文件系统只读。
- 应用内「账号与显示」可以下载数据库备份。单独的媒体、海报、录像、外部密钥和配置文件需另行备份。
- 完整备份请先停止服务，再用 NAS 快照或下面的命令复制到新目录。目录含密码及学生资料，务必妥善保管。复制后核对 `家庭辅导.sqlite3`、隐藏文件 `.family-password` 和「我的资料」。切勿执行 `docker compose down -v` 或在 NAS 中勾选同时删除数据卷。

```sh
docker compose stop tutor
mkdir backup-230
docker compose cp tutor:/data/. ./backup-230/
docker compose start tutor
```

**恢复或迁移** 在另一台设备或全新项目中先加载镜像，把备份文件夹放到配置目录下。旧版 Windows 迁移可将应用内导出的数据库改名为 `家庭辅导.sqlite3`，连同「我的资料」放在 `backup-230` 里，不复制 Windows 凭据。以下命令适用于 Linux 终端，仅向空卷恢复，备份目录需允许 UID 10001 读取。若目标已有数据，请先另做备份并换用新项目名。

```sh
docker compose run --rm --no-deps -v "$PWD/backup-230:/restore:ro" tutor sh -ec 'test -f /restore/家庭辅导.sqlite3 && test -z "$(ls -A /data)" && cp -R /restore/. /data/'
docker compose up -d --pull never --wait
docker compose exec tutor python docker_access.py reset-password
docker compose exec tutor python docker_access.py password
```

**升级** 备份后保留原项目名、数据卷、`.env` 和自定义配置。用新版配置包替换 `compose.yaml` 和两个安装脚本，再执行相应脚本。旧镜像压缩包和旧校验文件请移到单独目录，以免与新版同名文件混用。回退时使用旧版镜像和该版备份，避免直接用旧软件打开已升级的数据库。

## 5. 常见问题

| 现象 | 排查方法 |
| --- | --- |
| 网页打不开 | 运行 `docker compose ps`、`docker compose logs --tail 60 tutor`。确认容器健康、端口未占用，浏览器和服务在同一台电脑，或按第二节使用代理 |
| 返回 403，或者登录时失败 | 核对域名、协议、端口和 `TUTOR_ORIGIN`，检查代理是否改写了 Host 或 Origin。不要把 `localhost` 和 `127.0.0.1` 混用 |
| 相机或麦克风不可用 | 通过可信 HTTPS 或本机回环网址访问，检查浏览器授权和设备是否被占用 |
| 图片识别未配置 | 按第三节安装 OCR，并检查可用磁盘和软件包源。仅使用文字 PDF 或 DOCX 可跳过 |
| 新版看不到旧资料 | 检查 Compose 项目名和卷映射。先停止服务，找到旧卷及备份，避免用空目录覆盖 |
| 拉取镜像提示无权限或网络超时 | 用第一节的离线镜像和 `docker load`，启动时加 `--pull never` |

## 6. 从源码构建

在 [v2.5.0 源码](https://github.com/zhangping121-bit/family-tutor-local/tree/v2.5.0) 根目录运行以下命令。构建上下文通过 `.dockerignore` 限定在应用运行文件内，Dockerfile 仅复制指定文件。不要把个人资料、密钥、题库、第三方课程和模型加入镜像。

```sh
docker build -t ghcr.io/zhangping121-bit/family-tutor-local:2.5.0 .
docker compose up -d --pull never --wait
docker compose exec tutor python docker_access.py password
```

参考 [Docker Compose](https://docs.docker.com/compose/gettingstarted/)、[Docker 数据卷](https://docs.docker.com/engine/storage/volumes/)、[Compose 密钥文件](https://docs.docker.com/compose/how-tos/use-secrets/) 和 [浏览器摄像头及麦克风条件](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)。

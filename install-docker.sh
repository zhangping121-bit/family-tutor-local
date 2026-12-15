#!/bin/sh
# Run from the unzipped Docker kit. Only the version specified in compose.yaml is installed.
set -eu
cd "$(dirname "$0")"
docker compose version
case "$(docker info --format '{{.OSType}}/{{.Architecture}}')" in
  linux/x86_64|linux/amd64) arch=amd64 ;;
  linux/aarch64|linux/arm64) arch=arm64 ;;
  *) echo "需要 Linux AMD64 或 ARM64 Docker 引擎。" >&2; exit 1 ;;
esac
image=$(docker compose config --images)
version=${image##*:}
case "$image" in
  ghcr.io/zhangping121-bit/family-tutor-local:[0-9]*) ;;
  *) echo '请使用发布包中的 compose.yaml。' >&2; exit 1 ;;
esac
printf '%s\n' "$version" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$'
base=https://github.com/zhangping121-bit/family-tutor-local/releases/download/v$version
file=FamilyTutor-linux-$arch.tar.gz
check=FamilyTutor-linux-$arch.sha256
if ! docker image inspect "$image" >/dev/null 2>&1; then
  for name in "$check" "$file"; do
    if [ ! -f "$name" ]; then
      curl -fL --retry 3 "$base/$name" -o "$name.part"
      mv "$name.part" "$name"
    fi
  done
  expected=$(awk 'NR==1 {print $1}' "$check")
  if command -v sha256sum >/dev/null 2>&1; then
    actual=$(sha256sum "$file" | awk '{print $1}')
  else
    actual=$(shasum -a 256 "$file" | awk '{print $1}')
  fi
  if [ -z "$actual" ] || [ "$actual" != "$expected" ]; then
    echo '镜像校验失败，请重新下载同版本的压缩包和校验文件。' >&2
    exit 1
  fi
  docker load --input "$file"
fi
docker compose up -d --pull never --wait --wait-timeout 120
echo '服务已启动。查看家庭密码请在本目录运行'
echo 'docker compose exec tutor python docker_access.py password'
echo '默认网址 http://127.0.0.1:17933/ 。自定义地址见 .env。'

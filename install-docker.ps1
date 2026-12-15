# Run in the unzipped Docker kit using a Linux container engine.
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    docker compose version
    if ($LASTEXITCODE) { throw 'Docker Compose v2 is required.' }
    $platform = docker info --format '{{.OSType}}/{{.Architecture}}'
    switch -Regex ($platform) {
        '^linux/(amd64|x86_64)$' { $arch='amd64' }
        '^linux/(arm64|aarch64)$' { $arch='arm64' }
        default { throw 'Use a running Linux AMD64 or ARM64 Docker engine.' }
    }
    $image = docker compose config --images
    if ($LASTEXITCODE -or $image -isnot [string] -or $image -notmatch '^ghcr\.io/zhangping121-bit/family-tutor-local:(\d+\.\d+\.\d+)$') {
        throw 'Use the original compose.yaml in the release kit.'
    }
    $base = "https://github.com/zhangping121-bit/family-tutor-local/releases/download/v$($Matches[1])"
    $archive = "FamilyTutor-linux-$arch.tar.gz"
    $checksum = "FamilyTutor-linux-$arch.sha256"
    $images = docker image ls -q $image
    if ($LASTEXITCODE) { throw 'Docker engine is not ready.' }
    if (-not $images) {
        foreach ($file in $checksum,$archive) {
            if (-not (Test-Path -LiteralPath $file -PathType Leaf)) {
                Invoke-WebRequest -UseBasicParsing -Uri "$base/$file" -OutFile "$file.part"
                Move-Item -LiteralPath "$file.part" -Destination $file
            }
        }
        $expected = ((Get-Content -LiteralPath $checksum -TotalCount 1) -split '\s+')[0]
        if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $expected) {
            throw 'SHA256 mismatch. Download both files from the same release.'
        }
        docker load --input $archive
        if ($LASTEXITCODE) { throw 'Image import failed.' }
    }
    docker compose up -d --pull never --wait --wait-timeout 120
    if ($LASTEXITCODE) { throw 'Check docker compose logs --tail 60 tutor' }
    Write-Output 'Default URL http://127.0.0.1:17933/'
    Write-Output 'Show your password in this directory with docker compose exec tutor python docker_access.py password'
} finally {
    Pop-Location
}

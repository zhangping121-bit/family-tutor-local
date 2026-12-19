FROM python:3.12-slim-bookworm
LABEL org.opencontainers.image.title="家有同桌 Docker 版" org.opencontainers.image.description="AI 家庭教育辅导系统"
LABEL org.opencontainers.image.source="https://github.com/zhangping121-bit/family-tutor-local"
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_DISABLE_PIP_VERSION_CHECK=1 \
    TUTOR_CONTAINER=1 TUTOR_DATA=/data HOME=/tmp
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends \
    fonts-wqy-zenhei libgl1 libglib2.0-0 libgomp1 ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && install -d -o 10001 -g 10001 -m 0700 /data /opt/tutor-ocr
COPY requirements.txt ./
RUN python -m pip install --no-cache-dir --only-binary=:all: -r requirements.txt \
    && python -c "import docx, pathlib, shutil; shutil.rmtree(pathlib.Path(docx.__file__).parent / 'templates', ignore_errors=True)"
COPY market68.py catalog68.py seed68.py ./
COPY coach60.py coach60.js learning_packs.py learning-packs.js family47.py phone53.py phone53.html ./
COPY tutor_server.py scores_io.py learning_text.py review.py study.py workspace.py knowledge.py docker_access.py ./
COPY workbench.html workbench.js family-ui.js wake-engine.js study-notes.js math7-core.js math7.js practice-studio.js official.html classroom.html hub.css hub.js study.js review.js review.css materials.js ./
COPY releases.json docker-login.html LICENSE ./
USER 10001:10001
EXPOSE 17933
HEALTHCHECK --interval=30s --timeout=6s --start-period=10s --retries=3 CMD ["python", "docker_access.py", "healthcheck"]
CMD ["python", "tutor_server.py"]

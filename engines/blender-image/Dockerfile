# Blender 5.3 (the bpy module), FFmpeg and the job runner. Built from
# the repository root: docker build -f engines/blender-image/Dockerfile .
FROM python:3.13-slim-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends \
      ffmpeg libegl1 libgl1 libxi6 libxkbcommon0 libsm6 libxrender1 \
      libxxf86vm1 libxfixes3 libgomp1 ca-certificates \
    && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir bpy==5.3.0 numpy
ENV NVIDIA_DRIVER_CAPABILITIES=all PYTHONUNBUFFERED=1
COPY packages/edit/engines/blender /app/blender
COPY engines/blender-image/runner.py /app/runner.py
WORKDIR /work
CMD ["python", "-I", "/app/runner.py"]

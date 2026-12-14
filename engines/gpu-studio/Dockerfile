# GPU studio worker for Runpod Serverless.
# Build from the repository root:
#   docker build -f engines/gpu-studio/Dockerfile -t <registry>/gpu-studio:1 .
# Weights and Blender are NOT in the image: they live on the network
# volume mounted at /runpod-volume and are installed there once.
FROM runpod/pytorch:1.0.2-cu1281-torch280-ubuntu2404

ENV DEBIAN_FRONTEND=noninteractive PYTHONUNBUFFERED=1 \
    STUDIO_ROOT=/runpod-volume HF_HOME=/runpod-volume/hf \
    STUDIO_SCRIPTS=/app/scripts STUDIO_TEXTURE_DIR=/app/assets

RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends \
      libxi6 libxkbcommon0 libxxf86vm1 libgl1 libsm6 libxrender1 \
      libegl1 xz-utils curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN pip install --no-cache-dir "runpod>=1.7" "diffusers>=0.43" \
      transformers accelerate safetensors sentencepiece \
      "huggingface_hub>=0.30" pillow

WORKDIR /app
COPY engines/gpu-studio/studio_jobs.py engines/gpu-studio/zimage.py \
     engines/gpu-studio/blender_job.py engines/gpu-studio/handler.py \
     engines/gpu-studio/setup.sh /app/
COPY packages/studio/three-d/engines/blender/ /app/scripts/three-d/
COPY packages/studio/three-d/assets/ /app/assets/
RUN chmod +x /app/setup.sh

CMD ["python3", "-u", "/app/handler.py"]

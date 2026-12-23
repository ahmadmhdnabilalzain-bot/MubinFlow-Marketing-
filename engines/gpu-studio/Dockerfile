# GPU studio worker for Runpod Serverless.
# Build from the repository root:
#   docker build -f engines/gpu-studio/Dockerfile -t <registry>/gpu-studio:1 .
# Weights and Blender are NOT in the image: they live on the network
# volume mounted at /runpod-volume and are installed there once.
FROM runpod/pytorch:1.0.2-cu1281-torch280-ubuntu2404

ENV DEBIAN_FRONTEND=noninteractive PYTHONUNBUFFERED=1 \
    STUDIO_ROOT=/runpod-volume HF_HOME=/runpod-volume/hf \
    STUDIO_SCRIPTS=/app/scripts STUDIO_TEXTURE_DIR=/app/assets \
    NVIDIA_DRIVER_CAPABILITIES=all \
    PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers

RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends \
      libxi6 libxkbcommon0 libxxf86vm1 libgl1 libsm6 libxrender1 \
      libegl1 libvulkan1 vulkan-tools xz-utils curl ca-certificates \
      ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# The base image ships a Debian-owned cryptography that pip cannot
# uninstall; newer runpod releases need a newer one, so install it
# over the Debian copy first.
RUN pip install --no-cache-dir --ignore-installed cryptography
RUN pip install --no-cache-dir "runpod>=1.7" "diffusers>=0.43" \
      transformers accelerate safetensors sentencepiece \
      "huggingface_hub>=0.30" pillow

# The site-film job: Playwright for Python, pinned, and the Chromium
# it drives with its system libraries. NOT built or run by the unit
# that wrote this line: the lead builds the image and tries one film.
RUN pip install --no-cache-dir "playwright==1.63.0" \
    && playwright install --with-deps chromium \
    && rm -rf /var/lib/apt/lists/*

# The knowledge reranker (W-RETRIEVAL): pinned runtime, and the model
# fetched now so a run never downloads it. NOT built by the unit that
# wrote these lines: the lead builds the image.
COPY tools/rerank-requirements.txt tools/rerank.py tools/model_pins.py \
     /opt/rerank/
RUN pip install --no-cache-dir -r /opt/rerank/rerank-requirements.txt \
    && python3 /opt/rerank/rerank.py --prefetch

WORKDIR /app
COPY engines/gpu-studio/studio_jobs.py engines/gpu-studio/zimage.py \
     engines/gpu-studio/blender_job.py engines/gpu-studio/handler.py \
     engines/gpu-studio/site_film.py engines/gpu-studio/site_tar.py \
     engines/gpu-studio/egress.py \
     engines/gpu-studio/setup.sh /app/
COPY packages/studio/three-d/engines/blender/ /app/scripts/three-d/
COPY packages/scene-kit/src/render/blender/ /app/scripts/scene-kit/
COPY packages/studio/three-d/assets/ /app/assets/
RUN chmod +x /app/setup.sh

CMD ["python3", "-u", "/app/handler.py"]

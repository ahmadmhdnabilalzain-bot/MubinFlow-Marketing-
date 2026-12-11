# The RunPod worker image for the film cut-out. Build from this
# folder. The model is fetched once, at build, and its hash checked
# by matte_core.check_model on first use.
FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg curl && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir onnxruntime-gpu numpy pillow runpod
ARG HOST=https://huggingface.co
ARG FILE=onnx-community/BiRefNet-ONNX/resolve/main/onnx/model.onnx
RUN mkdir /models && curl -L -o /models/birefnet.onnx "$HOST/$FILE"
COPY matte_core.py matte_film.py matte_runpod.py /app/
ENV MATTE_MODEL=/models/birefnet.onnx
CMD ["python3", "-u", "/app/matte_runpod.py"]

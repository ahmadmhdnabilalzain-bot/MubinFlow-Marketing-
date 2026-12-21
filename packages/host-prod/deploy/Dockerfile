# The production host (app, worker, runner) with the knowledge reranker
# in it, so the reranker is on in production and not a fallback
# (W-RETRIEVAL). Build from the repository root:
#   docker build -f packages/host-prod/deploy/Dockerfile .
# NOT built or pushed by the unit that wrote it: the lead decides when.
# Debian 13: its Python 3.13 is what the pinned numpy 2.5 needs.
FROM node:22-trixie-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-venv \
         curl ca-certificates ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# The reranker's pinned runtime in its own venv, and the model fetched
# now (bge-reranker-base about 280 MB, MiniLM 23 MB as its fallback, and
# the embedding model 118 MB) so a start never downloads them. The cache is under
# /opt so every user of the image reads the same copy.
ENV RERANK_PYTHON=/opt/rerank/venv/bin/python HF_HOME=/opt/rerank/hf
COPY tools/rerank-requirements.txt tools/rerank.py tools/embed.py \
     /opt/rerank/src/
RUN python3 -m venv /opt/rerank/venv \
    && /opt/rerank/venv/bin/pip install --no-cache-dir \
         -r /opt/rerank/src/rerank-requirements.txt \
    && /opt/rerank/venv/bin/python /opt/rerank/src/rerank.py --prefetch \
    && /opt/rerank/venv/bin/python /opt/rerank/src/rerank.py --check \
    && /opt/rerank/venv/bin/python /opt/rerank/src/embed.py --prefetch \
    && /opt/rerank/venv/bin/python /opt/rerank/src/embed.py --check

RUN corepack enable
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
# The meaning index, built once for every section (about 10 minutes on
# four cores, 19 MB): lab/private/embeddings/ is generated, not committed.
RUN node tools/build-embeddings.mjs
# The web app, built once; the base path is fixed here and at start.
RUN pnpm --filter @payroll/marketing-web build

# The reframe, caption and video tools (runbook section 3b): one venv
# with the three pinned requirement files, the three python variables,
# and the studio fonts, fetched now so a start never downloads them.
RUN python3 -m venv /opt/marketing-py \
    && /opt/marketing-py/bin/pip install --no-cache-dir \
         -r tools/py/requirements.txt \
    && /opt/marketing-py/bin/pip install --no-cache-dir \
         -r packages/captions/py/requirements.txt \
    && /opt/marketing-py/bin/pip install --no-cache-dir \
         -r packages/video-tools/py/requirements.txt \
    && pnpm --filter @payroll/marketing-studio assets
ENV REFRAME_PYTHON=/opt/marketing-py/bin/python \
    CAPTIONS_PYTHON=/opt/marketing-py/bin/python \
    VIDEO_TOOLS_PYTHON=/opt/marketing-py/bin/python

# One image, three commands: app, worker, runner (and migrate once).
# The configuration file is given by MARKETING_HOST_CONFIG, and the web
# app by MARKETING_APP_COMMAND. The default start migrates, then runs
# the app.
CMD ["sh", "packages/host-prod/deploy/start.sh"]

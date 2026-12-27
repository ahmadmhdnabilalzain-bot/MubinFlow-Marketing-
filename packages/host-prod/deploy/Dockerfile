# The production host (app, worker, runner) with the knowledge reranker
# in it, so the reranker is on in production and not a fallback
# (W-RETRIEVAL). Build from the repository root:
#   docker build -f packages/host-prod/deploy/Dockerfile .
# NOT built or pushed by the unit that wrote it: the lead decides when.
# Everything runs as the user `node` (uid 1000): a disk mounted for the
# run folders must be writable by it.
# Debian 13: its Python 3.13 is what the pinned numpy 2.5 needs.
# Base image by digest, system packages from one dated Debian snapshot,
# Python packages under full version lists: move them together.
ARG NODE=sha256:45721e27b64d8e502e2f73c1662ecc4ec1e21da6c750402cbff7b508b4e42298
FROM node:22-trixie-slim@${NODE}

ARG DEBIAN_SNAPSHOT=20261221T000000Z
RUN S="$DEBIAN_SNAPSHOT" H=http://snapshot.debian.org/archive \
    && sed -i \
         -e "s|http://deb.debian.org/debian-security|$H/debian-security/$S|" \
         -e "s|http://deb.debian.org/debian|$H/debian/$S|" \
         /etc/apt/sources.list.d/debian.sources \
    && echo 'Acquire::Check-Valid-Until "false";' \
         > /etc/apt/apt.conf.d/99snapshot

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-venv \
         curl ca-certificates ffmpeg libegl1 libgles2 ghostscript git \
         poppler-utils \
    && rm -rf /var/lib/apt/lists/*

# The search's pinned runtime in its own venv, and the models fetched
# now (bge-reranker-base about 280 MB, MiniLM 23 MB as its fallback,
# multilingual-e5-small 118 MB and bge-small 34 MB) so a start never
# downloads them. Revision and file hashes: tools/model_pins.py. The cache
# is under /opt so every user of the image reads the same copy.
ENV RERANK_PYTHON=/opt/rerank/venv/bin/python HF_HOME=/opt/rerank/hf
COPY tools/rerank-requirements.txt tools/rerank.py tools/embed.py \
     tools/model_pins.py /opt/rerank/src/
COPY packages/host-prod/deploy/rerank-constraints.txt /opt/rerank/src/
RUN python3 -m venv /opt/rerank/venv \
    && /opt/rerank/venv/bin/pip install --no-cache-dir \
         -r /opt/rerank/src/rerank-requirements.txt \
         -c /opt/rerank/src/rerank-constraints.txt \
    && /opt/rerank/venv/bin/python /opt/rerank/src/rerank.py --prefetch \
    && /opt/rerank/venv/bin/python /opt/rerank/src/rerank.py --check \
    && /opt/rerank/venv/bin/python /opt/rerank/src/embed.py --prefetch \
    && /opt/rerank/venv/bin/python /opt/rerank/src/embed.py --check

# The Arabic checkers of the gate (LEDGER 4vq): hunspell, CAMeL Tools
# and LanguageTool, pinned by the script itself. The host starts
# LanguageTool on loopback and restarts it; a website order waits when
# any of them is missing (MARKETING_OUTSIDE_TOOLS).
COPY tools/arabic-tools-setup.sh tools/arabic-tools-constraints.txt /opt/
RUN ARABIC_TOOLS_INSTALL_ONLY=1 bash /opt/arabic-tools-setup.sh \
      /opt/arabic-tools \
    && rm -rf /var/lib/apt/lists/*
ENV ARABIC_TOOLS_DIR=/opt/arabic-tools \
    ARABIC_TOOLS_PYTHON=/opt/arabic-tools/venv/bin/python \
    CAMELTOOLS_DATA=/opt/arabic-tools/camel_data \
    LANGUAGETOOL_HEAP_MB=768 MARKETING_OUTSIDE_TOOLS=required

# The program every model call spawns (tools/lib/claude-spawn.mjs).
RUN npm install -g @anthropic-ai/claude-code@2.1.354 \
    && npm cache clean --force && claude --version

# The host runs as the ordinary user `node`: what it writes is its own,
# from the start, so no layer is copied again to hand it over.
RUN corepack enable \
    && install -d -o node -g node /app /opt/marketing-py \
    && chown -R node:node /opt/rerank/hf
WORKDIR /app
USER node
COPY --chown=node:node . .
RUN pnpm install --frozen-lockfile

# Chromium and Lighthouse, so the website build's vitals gate and the QA
# gate run here and not only on a developer's machine. Chromium comes from
# the Playwright the lockfile pins (1.63.0, Chromium build 1243), into the
# path the tools look in (tools/lib/build-machine.mjs), with the system
# libraries it needs. Lighthouse is pinned to one version. The checks at
# the end fail the build of the image if either is not where it is said.
ENV PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers
USER root
RUN pnpm exec playwright install --with-deps chromium \
    && rm -rf /var/lib/apt/lists/* \
    && npm install -g lighthouse@13.9.1 \
    && npm cache clean --force
USER node
ARG CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
ENV CHROME_PATH=$CHROMIUM LIGHTHOUSE_BIN=/usr/local/bin/lighthouse \
    MARKETING_SITE_CHROMIUM=$CHROMIUM MARKETING_STUDIO_CHROMIUM=$CHROMIUM
RUN test -x "$CHROME_PATH" && "$CHROME_PATH" --version \
    && "$LIGHTHOUSE_BIN" --version \
    && node tools/build-machine-ready.mjs
RUN node --import tsx tools/arabic-image-check.mjs
# The meaning indexes, one for each embedding model, built once for every
# section (about 30 minutes on four cores, 40 MB): lab/private/embeddings/
# is generated, not committed. HF_HUB_OFFLINE: from here on the pinned
# models in the image are the only ones read.
ENV HF_HUB_OFFLINE=1
RUN node tools/build-embeddings.mjs
# The web app, built once; the base path is fixed here and at start.
RUN pnpm --filter @payroll/marketing-web build

# The reframe, caption and video tools (runbook section 3b): one venv
# with the three pinned requirement files under one full version list
# (processor-only torch), the three python variables,
# and the studio fonts, fetched now so a start never downloads them.
RUN python3 -m venv /opt/marketing-py \
    && /opt/marketing-py/bin/pip install --no-cache-dir \
         --extra-index-url https://download.pytorch.org/whl/cpu \
         -c packages/host-prod/deploy/media-constraints.txt \
         -r tools/py/requirements.txt \
         -r packages/captions/py/requirements.txt \
         -r packages/video-tools/py/requirements.txt \
    && pnpm --filter @payroll/marketing-studio assets
ENV REFRAME_PYTHON=/opt/marketing-py/bin/python \
    CAPTIONS_PYTHON=/opt/marketing-py/bin/python \
    VIDEO_TOOLS_PYTHON=/opt/marketing-py/bin/python

# One image, three commands: app, worker, runner (and migrate once).
# The configuration file is given by MARKETING_HOST_CONFIG, and the web
# app by MARKETING_APP_COMMAND. The default start migrates, then runs
# the app.
# the record of paid renders not yet collected, and the jobs folder where
# model calls are metered: mount a volume on each
ENV MARKETING_PAID_JOBS=/var/lib/marketing/paid-jobs
USER root
RUN mkdir -p "$MARKETING_PAID_JOBS" /var/lib/marketing/jobs \
    /var/lib/marketing/zips /var/lib/marketing/builds \
    && chown -R node /var/lib/marketing
VOLUME ["/var/lib/marketing/paid-jobs", "/var/lib/marketing/jobs", \
    "/var/lib/marketing/zips", "/var/lib/marketing/builds"]
USER node
CMD ["sh", "packages/host-prod/deploy/start.sh"]

#!/usr/bin/env bash
# Sets up the open-source Arabic checkers of the tools tier (LEDGER 4vq)
# with pinned versions, as run on Ubuntu 24.04 (Python 3.13, Java 17,
# root). Nothing is sent out once they are installed: LanguageTool is a
# server on 127.0.0.1 and CAMeL Tools reads local data.
#   bash tools/arabic-tools-setup.sh [dir]     (default /opt/arabic-tools)
# ARABIC_TOOLS_INSTALL_ONLY=1 installs and starts nothing (the image
# build; the host then starts LanguageTool itself).
# Then run the gate with:
#   export ARABIC_TOOLS_PYTHON=<dir>/venv/bin/python
#   export CAMELTOOLS_DATA=<dir>/camel_data
#   node tools/arabic-gate.mjs run client:<group> --tier tools
# The dictionary of hunspell is vendored in tools/dict/; only the
# program is needed: apt-get install -y hunspell.
set -euo pipefail
DIR="${1:-/opt/arabic-tools}"
LT_VERSION="6.6"
LT_SHA256="53600506b399bb5ffe1e4c8dec794fd378212f14aaf38ccef9b6f89314d11631"
# every version of the venv, beside this script
LOCK="$(cd "$(dirname "$0")" && pwd)/arabic-tools-constraints.txt"
mkdir -p "$DIR"
cd "$DIR"
apt-get update -qq
apt-get install -y hunspell g++ python3-dev python3-venv unzip default-jre
python3 -m venv venv
export PIP_CONSTRAINT="$LOCK"
./venv/bin/pip install -q setuptools==84.2.1 wheel==0.48.0 \
  pdm-backend==2.5.0 cython==3.3.2
./venv/bin/pip install -q --no-build-isolation docopt==0.6.2 \
  editdistance==0.8.1
# pinned: camel-tools names no version of it, and it is the largest part.
# The processor-only build: the checkers use no graphics card.
./venv/bin/pip install -q torch==2.16.0+cpu \
  --extra-index-url https://download.pytorch.org/whl/cpu
./venv/bin/pip install -q --no-build-isolation camel-tools==1.6.0
mkdir -p camel_data
export CAMELTOOLS_DATA="$DIR/camel_data"
./venv/bin/camel_data -i morphology-db-msa-r13        # 0.4.0
./venv/bin/camel_data -i disambig-mle-calima-msa-r13  # 0.2.5
./venv/bin/camel_data -i dialectid-model26            # 1.1.2
if [ ! -d "LanguageTool-$LT_VERSION" ]; then
  curl -sSL -o lt.zip \
    "https://languagetool.org/download/LanguageTool-$LT_VERSION.zip"
  echo "$LT_SHA256  lt.zip" | sha256sum -c -
  unzip -q lt.zip
fi
rm -f lt.zip
if [ -n "${ARABIC_TOOLS_INSTALL_ONLY:-}" ]; then exit 0; fi
nohup java -cp "LanguageTool-$LT_VERSION/languagetool-server.jar" \
  org.languagetool.server.HTTPServer --port 8081 > lt.log 2>&1 &
for _ in $(seq 1 30); do
  curl -s --noproxy '*' -d language=ar --data-urlencode "text=ا" \
    http://127.0.0.1:8081/v2/check > /dev/null && break
  sleep 2
done
echo "ready: ARABIC_TOOLS_PYTHON=$DIR/venv/bin/python"
echo "       CAMELTOOLS_DATA=$DIR/camel_data"

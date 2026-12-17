# Setup of the local Arabic checkers (LEDGER 4me)

The checkers run on the machine that runs the gate. No text is sent
out: LanguageTool is a local server on 127.0.0.1, CAMeL Tools reads
local data, Hunspell is a local program. Exact commands, as run in this
container on 17 Dec 2026 (Ubuntu 24.04, Python 3.13, Java 17, root).

## 1. Hunspell with the Ayaspell Arabic dictionary (kept off by default)

```
apt-get update
apt-get install -y hunspell hunspell-ar
hunspell -D </dev/null | grep -c "ar"      # the dictionaries are listed
```

The gate calls `hunspell -d ar -i UTF-8 -a`. It is off by default (see
`vet/RESULTS.md`); turn it on with `marketingRunDefaultTools(lines,
["hunspell", "languagetool", "camel"])`.

## 2. CAMeL Tools (NYU Abu Dhabi) with its Modern Standard Arabic data

`pip install camel-tools` fails to build `docopt` under pip's build
isolation on Python 3.13, so the build tools go in first:

```
mkdir -p /opt/arabic-tools && cd /opt/arabic-tools
python3 -m venv venv
./venv/bin/pip install setuptools wheel
./venv/bin/pip install --no-build-isolation docopt
./venv/bin/pip install --no-build-isolation camel-tools     # 1.6.0
mkdir -p camel_data
export CAMELTOOLS_DATA=/opt/arabic-tools/camel_data
./venv/bin/camel_data -i morphology-db-msa-r13
./venv/bin/camel_data -i disambig-mle-calima-msa-r13
./venv/bin/camel_data -i dialectid-model26     # vetting only; not used
```

The gate finds Python through `ARABIC_TOOLS_PYTHON`:

```
export ARABIC_TOOLS_PYTHON=/opt/arabic-tools/venv/bin/python
export CAMELTOOLS_DATA=/opt/arabic-tools/camel_data
```

## 3. LanguageTool 6.6 with its Arabic module, as a local server

```
cd /opt/arabic-tools
curl -sSL -o lt.zip https://languagetool.org/download/LanguageTool-stable.zip
unzip -q lt.zip                                # LanguageTool-6.6/
nohup java -cp "LanguageTool-6.6/languagetool-server.jar" \
  org.languagetool.server.HTTPServer --port 8081 > lt.log 2>&1 &
curl -s --noproxy '*' -d language=ar --data-urlencode \
  "text=ذهب الولد الى المدرسة" http://127.0.0.1:8081/v2/check | head -c 200
```

The last command must return a match for "الى". The server listens on
the loopback address only; the gate posts to
`http://127.0.0.1:8081/v2/check` (`LANGUAGETOOL_URL` in
`packages/arabic-gate/src/tool-languagetool.ts`). In a container with an
HTTP proxy, keep `127.*` in `NO_PROXY`.

## 4. Run the gate

```
pnpm install --frozen-lockfile
node --import tsx tools/arabic-gate.mjs run <subject> --job INT-<name> \
  --jobs-root <jobs folder> [--apply yes]
node --import tsx tools/arabic-gate.mjs verify
node --import tsx tools/arabic-gate.mjs index
```

Every seat is one call of Claude through `tools/claude-seat.mjs`
(the Claude Code CLI must be on the PATH), metered by `tools/lib/usage.mjs`:
the job folder needs its `order-file/cap.json`. The models come from
`org/runtime.json` (the arabic-editor row, and `seats.arabic-second`).

To run the real checkers in the test suite, set `ARABIC_TOOLS_LIVE=1`
with the two variables above and run `npx vitest run
tests/vet-live.test.ts` in `packages/arabic-gate`.

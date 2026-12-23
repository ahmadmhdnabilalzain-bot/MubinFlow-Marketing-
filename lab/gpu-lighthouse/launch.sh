#!/bin/bash
# Starts ONE L4 pod (EU-RO-1) that measures the six lab builds with real
# GPU WebGL, three Lighthouse runs a page, three font variants. Run from
# this folder in a session whose proxy adds the RunPod key on
# api.runpod.io. Prints the pod id and the results address. Terminate:
#   curl -s https://api.runpod.io/graphql -H 'content-type: application/json' \
#     -d '{"query":"mutation { podTerminate(input:{podId:\"<ID>\"}) }"}'
# Results (after ~15 min): https://<ID>-8000.proxy.runpod.net/<TOKEN>/
#   log.txt gpu.json nvidia-smi.txt lh.jsonl done.txt
set -e
cd "$(dirname "$0")"
TOKEN=$(python3 -c "import secrets;print(secrets.token_hex(12))")
B64=$(tar czf - server.py lh.mjs probe.mjs variants.mjs boot.sh | base64 -w0)
python3 - "$TOKEN" "$B64" > /tmp/create.json <<'PY'
import json, sys
t, b = sys.argv[1], sys.argv[2]
args = ("bash -c 'mkdir -p /root && echo %s | base64 -d | tar xz -C /root"
        " && bash /root/boot.sh'" % b)
q = ('mutation { podFindAndDeployOnDemand(input: { cloudType: SECURE, '
 'gpuCount: 1, gpuTypeId: "NVIDIA L4", name: "gl-lighthouse", imageName: '
 '"runpod/pytorch:2.4.0-py3.11-cuda12.4.1-devel-ubuntu22.04", '
 'containerDiskInGb: 30, volumeInGb: 0, minVcpuCount: 4, minMemoryInGb: 16,'
 ' ports: "8000/http", networkVolumeId: "2qtxvyv65x", dataCenterId: '
 '"EU-RO-1", volumeMountPath: "/workspace", dockerArgs: %s, env: [{key: '
 '"TOKEN", value: "%s"}, {key: "NVIDIA_DRIVER_CAPABILITIES", value: '
 '"compute,utility,graphics"}] }) { id costPerHr } }' % (json.dumps(args), t))
print(json.dumps({"query": q}))
PY
echo "token: $TOKEN"
curl -s -m 60 https://api.runpod.io/graphql \
  -H 'content-type: application/json' -d @/tmp/create.json

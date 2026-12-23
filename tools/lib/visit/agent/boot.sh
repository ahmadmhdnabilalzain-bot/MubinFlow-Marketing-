#!/bin/bash
# Turns a bare public image into the visitor: Chrome, a real X screen
# drawn by the card (NVIDIA's own driver, no monitor), sound and the
# recorder. If anything fails, or the server stops, the machine ends.
exec > /visit-boot.log 2>&1
# the server counts its own end from here, as the watchdog below does
VISIT_BOOT_AT=$(date +%s)000
export VISIT_BOOT_AT
set -x
HERE=$(dirname "$0")
end_machine() {
  { set +x; } 2> /dev/null  # the key below is never traced
  Q="mutation { podTerminate(input: {podId: \"$RUNPOD_POD_ID\"}) }"
  Q=${Q//\"/\\\"}
  sleep "${1:-5}"
  curl -s -m 30 "$VISIT_API" -H "authorization: Bearer $RUNPOD_API_KEY" \
    -H 'content-type: application/json' -d "{\"query\":\"$Q\"}"
}
# a hard stop of our own, whatever happens below (4 hours)
( sleep 14400; end_machine ) &
# a boot that hangs ends too: the server says when it is up
( sleep 900; [ -f /visit-up ] || end_machine ) &
trap 'timeout 300 node "$HERE/failed.mjs"; end_machine' EXIT
set -e
export DEBIAN_FRONTEND=noninteractive
echo force-unsafe-io > /etc/dpkg/dpkg.cfg.d/unsafe
printf 'APT::Install-Recommends "false";\n' > /etc/apt/apt.conf.d/99v
apt-get update -qq
V=$(nvidia-smi --query-gpu=driver_version --format=csv,noheader)
NV=https://us.download.nvidia.com/XFree86/Linux-x86_64/$V
wget_() { curl -sfL --retry 3 "$1" -o "$2"; }
apt-get install -y -qq curl ca-certificates
wget_ "$NV/NVIDIA-Linux-x86_64-$V.run" /tmp/nv.run & P1=$!
wget_ https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb \
  /tmp/chrome.deb & P2=$!
apt-get install -y -qq xserver-xorg-core x11-utils xdotool ffmpeg zstd \
  pulseaudio pulseaudio-utils libvulkan1 libegl1 libgl1 libgles2 \
  fonts-noto-core fonts-noto-color-emoji fonts-noto-cjk fonts-liberation
wait $P1; wait $P2
apt-get install -y -qq /tmp/chrome.deb
(cd /tmp && sh nv.run -x > /dev/null)
M=/usr/lib/xorg/modules
cp "/tmp/NVIDIA-Linux-x86_64-$V/nvidia_drv.so" $M/drivers/
cp "/tmp/NVIDIA-Linux-x86_64-$V/libglxserver_nvidia.so.$V" \
  $M/extensions/libglxserver_nvidia.so
rm -rf /tmp/nv.run "/tmp/NVIDIA-Linux-x86_64-$V" /tmp/chrome.deb
BUS=$(nvidia-smi --query-gpu=pci.bus_id --format=csv,noheader | head -1 \
  | awk -F'[:.]' '{printf "PCI:%d:%d:%d", "0x"$2, "0x"$3, $4}')
sed "s/@BUS@/$BUS/" "$HERE/xorg.conf" > /etc/X11/xorg.conf
Xorg :99 -noreset +extension GLX +extension RANDR -nolisten tcp \
  -novtswitch -sharevts vt7 &
pulseaudio -n -D --exit-idle-time=-1 \
  -L "module-null-sink sink_name=visit" \
  -L "module-native-protocol-unix auth-anonymous=1 socket=/tmp/pulse.sock"
chmod 666 /tmp/pulse.sock
useradd -m visitor
mkdir -p /visit
for i in $(seq 1 30); do
  DISPLAY=:99 xdpyinfo > /dev/null 2>&1 && break; sleep 1
done
DISPLAY=:99 xdpyinfo | grep dimensions
node "$HERE/main.mjs"

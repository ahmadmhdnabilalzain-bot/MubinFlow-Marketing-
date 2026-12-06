#!/usr/bin/env bash
# Installs Blender as a Python module (bpy) into its own virtual
# environment. Blender stays a separate program that the render service
# runs; nothing of it is shipped or linked into the product.
# Usage: scripts/install-blender.sh   (BPY_HOME to choose the folder)
set -euo pipefail
HOME_DIR="${BPY_HOME:-$HOME/.cache/mubinflow-bpy}"
VERSION="${BPY_VERSION:-5.3.0}"
python3 -m venv "$HOME_DIR"
"$HOME_DIR/bin/pip" install --quiet "bpy==$VERSION" numpy
"$HOME_DIR/bin/python" -I -c "import bpy; print('bpy', bpy.app.version_string)"
echo "python: $HOME_DIR/bin/python"

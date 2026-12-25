#!/bin/bash
# finish.sh "<message>" [worktree]: resolve the known conflicts and commit,
# or list what is left. COMMIT_TRAILER, when set, ends the commit message.
here=$(cd "$(dirname "$0")" && pwd)
cd "${2:-.}" || exit 1
python3 "$here/resolve.py" >/dev/null
L=$(git diff --name-only --diff-filter=U)
[ -n "$L" ] && { echo "LEFT $L"; exit 1; }
git commit -qm "$1${COMMIT_TRAILER:+

$COMMIT_TRAILER}"
git log --oneline -1

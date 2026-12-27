# Shared by the run scripts. The tree given must be a throwaway checkout
# with dependencies installed and no tracked change: the run edits it and
# restores it.
RIG=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
export ANTHROPIC_BASE_URL=http://127.0.0.1:9 NO_PROXY=127.0.0.1
export TALK_CLOCK=1

open_tree() {
  cd "${1:?give the tree}" || exit 1
  if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
    echo "the tree has tracked changes: use a throwaway one" >&2
    exit 1
  fi
  TREE=$PWD
  OUT=$(mktemp -d "${TMPDIR:-/tmp}/proof-XXXXXX")
  echo "results in $OUT"
}

restore() {
  git -C "$TREE" checkout -q -- jobs spend org tools packages docs tests
}

# a fresh shared picture library for each order, so nothing is reused
fresh_pool() {
  if [ -d "$TREE/pool" ]; then mv "$TREE/pool" "$1/pool-before"; fi
}

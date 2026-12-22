#!/bin/bash
# join.sh <branch> [worktree]: merge origin/claude/<branch> without a commit,
# take our side on generated files and list what is left in conflict.
cd "${2:-.}" || exit 1
LOG=${MERGE_LOG:-${TMPDIR:-/tmp}/merge.log}
git merge --no-commit --no-ff "origin/claude/$1" > "$LOG" 2>&1
for f in $(git diff --name-only --diff-filter=U); do
  case $f in
    docs/pool-report*|docs/rules-register*|docs/ledger/rules-in-force.md|\
docs/flow-map/*|org/knowledge-map*|org/knowledge-pool*|org/rules-register*|\
org/knowledge-index*|knowledge-index/*|agents/*|lab/w-site-docs/samples/*|\
lab/w-site-docs/proof-output.txt|HANDOVER.md)
      git checkout --ours -- "$f" 2>/dev/null && git add "$f" \
        || git rm -q --cached "$f" ;;
  esac
done
echo "== $1 unresolved:"
git diff --name-only --diff-filter=U

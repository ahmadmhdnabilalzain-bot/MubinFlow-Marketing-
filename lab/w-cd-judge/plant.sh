#!/bin/bash
# Plants one fault at a time (LEDGER 4kg), runs the tests, restores.
# usage: plant.sh <file> <sed-expression> <test command...>
f=$1; e=$2; shift 2
cp "$f" "$f.orig"
sed -i "$e" "$f"
if cmp -s "$f" "$f.orig"; then echo "NOT PLANTED: $f $e"; mv "$f.orig" "$f"; exit 2; fi
if "$@" >/dev/null 2>&1; then r="NOT SEEN (tests passed)"; else r="seen to fail"; fi
mv "$f.orig" "$f"
echo "$r: $f  [$e]"

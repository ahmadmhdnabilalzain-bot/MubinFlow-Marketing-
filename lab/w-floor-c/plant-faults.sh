#!/bin/bash
# Plants one fault at a time on a copy of the floor files, runs the
# guard (tools/floor-added.test.mjs) and prints whether it failed.
# Usage: lab/w-floor-c/plant-faults.sh <empty temp dir>
set -u
repo=$(cd "$(dirname "$0")/../.." && pwd)
tmp=${1:?temp dir}
fl=skills/web-developer/library/floor
fresh() {
  rm -rf "$tmp/f"; mkdir -p "$tmp/f/skills/web-developer/library" "$tmp/f/lab"
  cp -r "$repo/$fl" "$tmp/f/$fl"; cp "$repo/skills/web-developer/sources.md" "$tmp/f/skills/web-developer/"; cp -r "$repo/lab/w-floor-c" "$tmp/f/lab/"
}
edit() { # file, old, new (first match only)
  python3 - "$tmp/f/$1" "$2" "$3" <<'PY'
import sys
p, a, b = sys.argv[1:4]
s = open(p).read(); assert a in s, a
open(p, 'w').write(s.replace(a, b, 1))
PY
}
check() {
  if FLOOR_ADDED_ROOT="$tmp/f" node --test "$repo/tools/floor-added.test.mjs" \
    >"$tmp/out.txt" 2>&1; then echo "  NOT caught (test passed)"; else
    echo "  caught: $(grep -A1 -m1 -E '^ +error:' "$tmp/out.txt" \
      | tr -s ' \n' ' ' | cut -c1-95)"; fi
}
echo "1 a sector keeps four sites"; fresh
edit lab/w-floor-c/candidates.json '"kept": false' '"kept": true'; check
echo "2 a floor list grows to seven items"; fresh
for n in 7; do edit $fl/fitness-wellness.md $'\n6. ' $'\n6x. '; done
printf '\n7. a\n8. b\n9. c\n' > "$tmp/x"; python3 - "$tmp/f/$fl/fitness-wellness.md" <<'PY'
import sys,re
p=sys.argv[1]; s=open(p).read()
s=s.replace('\n6x. ','\n6. ',1)
s=s.replace('\nPoints covered','\n7. extra\n\nPoints covered',1)
open(p,'w').write(s)
PY
check
echo "3 a kept site loses its speed line"; fresh
edit $fl/education.md '- Speed:' '- Spd:'; check
echo "4 a kept site is one of the owner's 47"; fresh
edit lab/w-floor-c/candidates.json 'https://www.rivian.com' 'https://ouraring.com'; check
echo "5 a picture is linked"; fresh
printf '\n![x](shot.png)\n' >> "$tmp/f/$fl/automotive.md"; check
echo "6 a candidate missing from the sources file"; fresh
edit skills/web-developer/sources.md 'url: https://www.blindbarber.com' 'url: https://www.xxblindbarber.com'; check
echo "7 a sector file loses a site"; fresh
python3 - "$tmp/f/$fl/home-services.md" <<'PY'
import sys
p=sys.argv[1]; s=open(p).read(); i=s.rfind('### '); j=s.find('## What we did not')
open(p,'w').write(s[:i]+s[j:])
PY
check
echo "clean tree"; rm -rf "$tmp/f"
if node --test "$repo/tools/floor-added.test.mjs" >"$tmp/out.txt" 2>&1; then
  echo "  passes"; else echo "  FAILS"; fi

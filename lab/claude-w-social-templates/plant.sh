#!/bin/bash
# Planted faults (LEDGER 4kg): for each rule, break the code, see the
# test fail, put the code back, see it pass. Prints one block per rule.
cd "$(dirname "$0")/../.."
ST=packages/social-templates
run() { # package, args
  (cd "$1" && shift && npx vitest run "$@" 2>&1 | grep -E "^ +Tests|FAIL" | head -3)
}
plant() { # name file sed-expression package test-args...
  local name=$1 file=$2 expr=$3 pkg=$4; shift 4
  cp "$file" "$file.bak"
  sed -i "$expr" "$file"
  if cmp -s "$file" "$file.bak"; then echo "== $name: the fault did not apply"; rm "$file.bak"; return; fi
  echo "== $name"; echo "--- fault planted in $file"
  run "$pkg" "$@"; local bad=${PIPESTATUS[0]}
  mv "$file.bak" "$file"
  echo "--- fault removed"; run "$pkg" "$@"
}
plant "families are not recolours" $ST/src/families/index.ts \
  's/\[HEARTH, CRUMB,/[HEARTH, { ...HEARTH, id: "hearth2" }, CRUMB,/' $ST tests/pages.test.ts -t "own layout"
plant "text always reads" $ST/src/colour.ts \
  's/^  for (const c of cands) if (contrast(c, bg) >= need) return c;/  return cands[0] as string;/' $ST tests/pages.test.ts -t "clears 4.5"
plant "copy limits" $ST/src/fit.ts \
  's/if (v.length > MARKETING_LIMITS\[k\]) {/if (false as boolean) {/' $ST tests/pages.test.ts -t "over the limit"
plant "no outside address" $ST/src/base-css.ts \
  's|^export const BASE_CSS = `|export const BASE_CSS = `@import url(https://fonts.googleapis.com/css2?family=Inter);|' $ST tests/pages.test.ts -t "web address"
plant "Arabic has no tracking" $ST/src/base-css.ts \
  's/^\[dir=rtl\] \*{letter-spacing:0!important;text-transform:none!important}$//' $ST tests/pages.test.ts -t "Arabic pages"
plant "logo with script refused" $ST/src/page.ts \
  's/if (\/<script|<foreignObject/if (false \&\& \/<script|<foreignObject/' $ST tests/pages.test.ts -t "logo with script"
plant "carousel and story counts" $ST/src/set.ts \
  's/n !== STORY_FRAMES/false as boolean/' $ST tests/pages.test.ts -t "wrong size or count"
plant "story safe bands" $ST/src/render.ts \
  's/(r.top < 244 || r.bottom > H - 334)/false/' $ST tests/render.test.ts -t "story words"
plant "a spill stops the set" $ST/src/set.ts \
  's/if (r.overflow.length \&\& !o.allowSpill)/if (false as boolean)/' $ST tests/render.test.ts -t "spills, naming"
plant "templates used by the stills route" packages/piece-make/src/stills.ts \
  's/if (c.refs.social) files = await laidSocial/if (false as boolean) files = await laidSocial/' packages/piece-make tests/social.test.ts -t "lays a carousel"
plant "a layout holds no words of its own" $ST/src/families/hearth.ts \
  '0,/<div class="s grain">/s//<div class="s grain">Licensed/' $ST tests/pages.test.ts -t "no words of its own"
plant "a closing carries the call to action" $ST/src/families/hearth.ts \
  's/data-if="cta">{cta}{icon:arrow}/data-if="cta">{icon:arrow}/' $ST tests/pages.test.ts -t "never drops"
plant "families look unlike each other (pixels)" $ST/src/families/index.ts \
  's|\[HEARTH, CRUMB,|[HEARTH, { ...HEARTH, id: "hearth2", css: HEARTH.css.replace(/fam-hearth/g, "fam-hearth2") }, CRUMB,|' $ST tests/render.test.ts -t "recolours"
plant "the picture is used" $ST/src/page.ts \
  's/^  if (photo) {/  if (false as boolean \&\& photo) {/' $ST tests/render.test.ts -t "supplied picture"
plant "Arabic is set right to left (in the browser)" $ST/src/base-css.ts \
  's/^\[dir=rtl\] \*{letter-spacing:0!important;text-transform:none!important}$//' $ST tests/render.test.ts -t "right to left"
plant "no text under 26 px" $ST/src/render.ts \
  's/if (fs < 26) out.push/if (false) out.push/' $ST tests/render.test.ts -t "too small"
plant "words never hidden under a picture" $ST/src/render.ts \
  's/if (t \&\& !e.contains(t)) out.push/if (false) out.push/' $ST tests/render.test.ts -t "hidden under"
plant "any two words never overlap" $ST/src/render.ts \
  's/if (w > 6 \&\& h > 6) {/if (false) {/' $ST tests/render.test.ts -t "any text"
plant "one digit system per Arabic slide" $ST/src/fit.ts \
  's/return lang === "ar" ? s.replace/return false ? s.replace/' $ST tests/pages.test.ts -t "Arabic-Indic"
plant "screen of text keeps the colour (reels)" packages/piece-make/src/overlay.ts \
  's/format=gbrp\[b\]/format=yuv420p[b]/; s/format=gbrp\[t\]/format=yuv420p[t]/; s/shortest=1,format=yuv420p\[o\]/shortest=1[o]/' packages/piece-make tests/overlay.test.ts
plant "a family without a passing verdict is held" $ST/src/families/held.ts \
  's/^  menu: .*$//' $ST tests/held.test.ts -t "passed in both languages"
plant "a held family is refused by name" $ST/src/families/index.ts \
  's/if (!own \&\& HELD\[id\]) {/if (false) {/' $ST tests/held.test.ts -t "never picks"
plant "a held family is not picked" $ST/src/families/index.ts \
  's/f.sector === s \&\& !HELD\[f.id\]/f.sector === s/' $ST tests/held.test.ts -t "never picks"

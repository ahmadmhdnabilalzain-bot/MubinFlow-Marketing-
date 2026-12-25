# Fetching a ready material, and adding one

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

The lists are `packages/asset-pipe/pinned/*.json`: one entry a piece, with
its address, checksum (SHA-256) and licence. Nothing is kept in git.
Fetch at build time. A changed file stops the build.

```ts
import { defaultCache, fetchPinned, listPinned }
  from "@payroll/marketing-asset-pipe";

const want = ["hdri:studio_small_09", "tex:Travertine009",
  "model:potted_plant_04"];
// save as fetch.ts in packages/asset-pipe; run `pnpm exec tsx fetch.ts`
for (const pin of listPinned().filter((p) => want.includes(p.id))) {
  await fetchPinned(pin, { cache: defaultCache() });
}
```

The cache then holds `hdri/`, `tex/<id>/`, `models/<id>/`, `font/`, `icons/`
and `licences.json` (source and licence of every file). Copy what a page
uses into that page's own files; a visitor never loads from the source.
`defaultCache()` is `packages/asset-pipe/.asset-cache/` (git ignores it).

## Serving it

Any static server will do. `scene.md` expects the cache at `/fetched/` and
`packages/asset-pipe/node_modules/three/` at `/three/`: for a site, copy
`build/` and the `examples/jsm/` folders it imports beside the page.

The folder is the package name with `@` and `/` made plain:
`font/fontsource-variable_inter/package/files/` and
`font/fontsource_ibm-plex-sans-arabic/package/files/`, with names such as
`inter-latin-wght-normal.woff2` and
`ibm-plex-sans-arabic-arabic-400-normal.woff2`. Icons:
`icons/tabler_icons/package/icons/outline/brand-whatsapp.svg` and
`icons/phosphor-icons_core/package/assets/regular/whatsapp-logo.svg`.

## Licences, read at their source on 24 December

| Source | Licence | Read at |
|---|---|---|
| Poly Haven | CC0; API free for any use | polyhaven.com/llms.txt |
| ambientCG | CC0 | docs.ambientcg.com/license/ |
| Fontsource | OFL 1.1 | the package's LICENSE file |
| Tabler icons | MIT | the package's LICENSE file |
| Phosphor icons | MIT | the package's LICENSE file |

Keep the LICENSE file beside a font or icon set that ships, renamed for its
family (`LICENSE-inter.txt`), so one does not overwrite another. Poly Haven asks
every API request to name the software; the fetch sends `asset-pipe`.

## Adding a piece

1. Read its licence at its source. CC0, OFL or MIT only. A site that
   refuses robots is left alone; a refusal is final.
2. Put it in the scene in `scene.md` and look at it at 1440 and 390.
3. Poor: add it to `missing.md` with the reason. Good: add the pin, its
   line on the matching page, and run
   `npx vitest run tests/materials.test.ts` in `packages/asset-pipe`.

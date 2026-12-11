# proof-cafe

A three-page proof site for an invented specialty coffee roaster, in
English and Arabic from one source. Interactive 3D hero (a bag
modelled in code, pointer-lit), menu page, visit page. Results and
the website sheet are in [PROOF.md](PROOF.md).

    pnpm --filter ./packages/proof-cafe build      # writes dist/
    pnpm --filter ./packages/proof-cafe typecheck
    pnpm --filter ./packages/proof-cafe test

Scripts (output goes to `.cache/`, out of git): `scripts/shots.ts`
hero with the pointer in two places, `scripts/pages-shots.ts` every
page, `scripts/fps.ts` idle frame rate, `scripts/throttled.ts` the
throttled phone run with INP.

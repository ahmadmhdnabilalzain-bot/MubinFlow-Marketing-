# proof-cafe

A three-page proof site for an invented specialty coffee roaster, in
English and Arabic from one source. Interactive 3D hero (a bag
modelled in code, pointer-lit), menu page, visit page. Results and
the website sheet are in [PROOF.md](PROOF.md).

    pnpm --filter ./packages/proof-cafe build      # writes dist/
    pnpm --filter ./packages/proof-cafe typecheck
    pnpm --filter ./packages/proof-cafe test


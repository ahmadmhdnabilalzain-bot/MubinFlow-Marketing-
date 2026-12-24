# Tools the Creative Director operates

Verified: 2026-12-06. Features and limits change; confirm in the
tool before relying on a detail.

## Scripts in this pack

Where a file says to run a script, the step loop or a tool you hold
runs it. With no way to run commands, apply the same rule by hand and
say "the check runs on your text"; never say you ran it.

## Design and whiteboard

The agents hold none of these programs. Name them as the client's own
choice; a paid one needs the owner.

- **Canva (and its API tools).** Use for client-editable templates
  and quick social sets. Set up a brand kit (colours, fonts, logos)
  and lock templates so staff cannot alter the logo or palette.
  Pitfall: template elements carry their own licence; log them
  ([rights](playbooks/rights-clearance.md)). A program can create,
  edit and export designs through the connected tools. Canva's image
  generator is not one of our picture models; do not use it.
- **Figma or equivalent.** Use for the identity system, component
  libraries, and layout of RTL variants. Settings that matter: styles
  for colour and type, auto layout with RTL variants, comments for
  review. Pitfall: Arabic text rendering differs by font; check in the
  final export.
- **Adobe Illustrator and InDesign.** Use for logo drawing, Arabic
  logotypes and print files. Pitfall: the Arabic text engine must be
  enabled for correct joining; verify before export.
- **Whiteboards (FigJam, Miro).** Use for territory exploration and
  workshops. Keep boards as working notes, not artifacts.

## Asset libraries

- **No stock libraries (4sg).** Pictures are made, never bought
  ([rights](playbooks/rights-clearance.md)); keep the source log.
- **Open-licence fonts.** SIL OFL fonts permit use, embedding and
  bundling but not selling the font alone [S18].
- **Brand asset manager** (or a shared drive with rules): one
  signed-off folder, file names per the measurement pack's naming rule,
  status in the header, archive when superseded
  ([operations](frameworks/creative-operations.md)).

## smart generators

- Pictures: Nano Banana 3, Flux 3.1 or Muse Image 2, by kind of
  picture. Video: Muse Video 2 or Happy Wan, per shot. No other
  generator. Read each tool's terms for commercial use. An IP indemnity,
  where offered, may need an enterprise contract and has exclusions
  [S22].
- Keep the prompt, seed, version and edits in the log
  ([smart assets](frameworks/ai-asset-direction.md)).
- Pitfalls: broken Arabic text, hands, product details, look-alikes.
  Set all type yourself.
- Platform labelling: TikTok requires labelling of realistic AI
  content and reads C2PA credentials [S23]; YouTube asks for
  disclosure of realistic synthetic content [S24].

## Review and annotation

- Use the tool's comment pins (Figma, Canva comments, video review
  tools) so each note is tied to a place or timecode.
- Keep one thread per issue; close a thread only when the maker
  re-submits and you check it.
- Pitfall: feedback sent through chat apps gets lost; copy it into the
  `review-decision`.

## Checkers

- **Contrast checker:** compute ratios against WCAG 2.2 thresholds
  [S1][S2]. Never round up: 4.499 fails.
- **Colour-blindness preview:** greyscale and deficiency simulation.
- **Platform previews:** the ads manager's safe-zone preview and
  TikTok's template files, for text placement [S15].
- **Reverse image search:** for look-alike and copyright checks.
- **Trademark databases:** WIPO Global Brand Database searches text and
  image similarity [S26]; the national route is the Ministry of
  Economy [S25].

## What an API lets a program do

- Create, edit, resize and export designs; import from a URL; upload
  assets; read comments and reply; search brand templates.
- A program cannot judge taste or cultural fit. The creative director
  reviews every output.

## Machine Arabic check

Name: the machine Arabic check. It flags stretched letters (tatweel),
Latin punctuation inside Arabic and invisible controls. Run it on
every line of Arabic you wrote before sending. Zero flags to pass.

## Pitfalls across tools

- Fonts missing on the client's machine: package the font or outline
  the text.
- RGB for screens and CMYK for print: export proofs for each.
- Auto-generated captions: always check Arabic captions.

## Choosing a tool, by the job

- Canva: fits client-editable templates with a locked brand kit. Near
  alternative, Figma: fits a design system and handoff [S11424][S11425].
- Whiteboard (Miro, Excalidraw, Penpot): fit concept work; Penpot and
  Excalidraw are open source [S11428][S11429]; Miro is paid [S11426].
- Frame.io: fits video review with timecoded notes [S11427].
- Are.na: fits reference collection [S11430].
- Stock and free-library pictures: never used (4sg); pictures are
  made with our picture models (above).
- Paid tools are named and marked as needing the owner; nothing is
  bought.

## More traps

- A free plan used for client work whose terms forbid it.
- Review notes kept in a chat, not in the tool.
- An API used without the client's consent for the data.

Websites and landing pages: hold the
[website guide](../website-guide/SKILL.md) (never list, minimum bar, master
guide) before routes and sign-off.

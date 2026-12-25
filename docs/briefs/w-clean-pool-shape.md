ROLE: WORKER

# W-CLEAN-POOL-SHAPE: one folder a subject (5ct)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner: "splitted into smaller files that are organized ... He wants stuff
related to 3D, he will directly go there ... nothing is mixed."

## The shape (decided; new pages are written straight into it)

    clean-pool/websites/
      MAP.md        the only front page: "I need ..." -> the file
      standard/     what a great site does; the top rules (R)
      blacklist/    one file a subject, B and C numbers kept
      cases/        one file a site; the finder beside them
      concept/      thinking: idea, story, first screen, pages
      build/        layout, type, colour, sections, Arabic, phone
      motion/       what a movement feels like; the tools
      3d/           live 3D: scene, light, materials, models, shaders
      blender/      films, stills and models made in advance
      pictures/     Nano Banana 3: prompts, edits, people, products
      words/        copywriting, English and Arabic
      kit/          tools and libraries; ready materials
      speed/        loading, caching, streaming
      security/     headers, forms, data, payments
      hosting/      the client's PDF and the hand-over

- A file holds ONE matter and says it in its first line; 150 lines at most
  (a case may be longer); its name is the matter in plain words
  (`3d/light.md`, `blacklist/3d.md`, `blacklist/type.md`).
- A folder with more than three files has an `index.md` of one line each.
- Nothing stands twice: the second place points to the first.
- blacklist/ takes blacklist.md (B) and cheap-look.md (C) together: every
  item in the one subject it belongs to, number and check mark kept, none
  lost, none reworded. A count before and after proves it.
- MAP.md also says which seat must open what before it starts, in the same
  table the door reads (claude/w-clean-pool-door): one table, not two.

## Do
1. Move what is there: rules, blacklist, cheap-look, standard, finder,
   how-to-think, how-to-build, how-to-move, cases. Split, do not rewrite.
2. Mend every path in tools, tests, agent files and briefs that reads them
   (git grep clean-pool). Code that reads the blacklist reads the folder.
3. `tools/clean-pool-shape.mjs check`: fails on a file not on the map, a
   map line with no file, over-long, two files with one matter, a number
   lost or twice, a dead pointer. Tests first. In npm run check.
4. A trial: three fresh Sonnet 5.6 sub-agents get only MAP.md and one
   question each ("may I use three glass cards?", "how do I light a bottle
   in live 3D?", "what must a form have?"): each must open the right file
   first and no more than three. File what they opened.

Branch claude/w-clean-pool-shape; base: the hash the lead sends you. Push
there only. 90 minutes. Report: hash, counts before and after, the trial.

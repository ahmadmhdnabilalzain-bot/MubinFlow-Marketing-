---
name: marketing-library
description: Use for a live hero effect, web note, sound note or DESIGN.md.
---

# Marketing library

1. Call `marketing_search` with the brand words, the stack, the mood and
   the weight ceiling (light, standard, rich). Show three hits before
   choosing; searching is free.
2. Call `marketing_inspect` on the pick. It lists the controls and the
   export formats offered now.
3. Call `marketing_export_effect` with the brand colours (ground first)
   and the format. Keep the page readable with the effect switched off.
4. For a written note use `marketing_read_entry`; for a brand file use
   `marketing_design_md` with the signed identity.
5. To hand the setup to another tool, call `marketing_copy_prompt`.

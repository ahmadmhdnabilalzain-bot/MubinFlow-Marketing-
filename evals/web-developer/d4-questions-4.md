# Depth questions (D4, fourth set): web-developer

Source S12322 is in `skills/web-developer/sources.md`. Selection questions
give a brief.

### Q69 [Expert]
A fresh agent calls your hero 'a modern, clean website'. Pass or fail, and
next step?

Expected: Fail: that is the default look. Change the hero and review again
  with a new fresh agent; a second failure on the idea question means switch
  to the second route.
File: playbooks/hero-first.md

### Q70 [Selection]
A live scene hero or a still poster as the first build?

Expected: Still poster: it must say the idea alone, serves weak phones and
  reduced motion; a live scene only if the still already works.
File: playbooks/hero-first.md

### Q71 [Selection]
When may you skip the cold review?

Expected: Only for a copy change on a handed-on page; never for a new
  direction.
File: playbooks/hero-first.md

### Q72 [Expert]
A HubSpot embed must fire the conversion once. Which event, and what race?

Expected: `hs-form-event:on-submission:success` on window; define `on-ready`
  listeners before the embed code runs or the event can be missed; legacy
  forms use different events.
File: playbooks/forms-crm-whatsapp.md

### Q73 [Selection]
An emergency plumbing trade wants leads from ads. Form or WhatsApp?

Expected: WhatsApp click-to-chat first; people expect chat. A form when
  qualification or a CRM record matters. A chat cannot be traced to a click
  ID.
File: playbooks/forms-crm-whatsapp.md

### Q74 [Selection]
A client has no CRM yet. What do you build?

Expected: Server handler to a shared mailbox and a sheet, a ready field map,
  and tell the account-manager the missing CRM is a risk.
File: playbooks/forms-crm-whatsapp.md

### Q75 [Expert]
Both launch date and acceptance list are fixed. Which planning tool?

Expected: Flagship calendar with a gate day and contingency; ranges and bands
  suit loose dates.
File: playbooks/scope-and-estimate.md

### Q76 [Selection]
A change request inside the acceptance list costing under contingency: absorb
or price?

Expected: Absorb; anything outside the list is a new order at the owner's
  shown price.
File: playbooks/scope-and-estimate.md

### Q77 [Selection]
Why never a single-number estimate?

Expected: Hours are a range with the base and each overhead shown; price is
  the owner's fixed price, hours only plan delivery.
File: playbooks/scope-and-estimate.md

### Q78 [Expert]
You hold no back-end access. What may the assessment claim?

Expected: Outside-in findings only (weight, failures, measurement, keys); mark
  each with the access held and write 'not seen' for the rest.
File: playbooks/assess-client-site.md

### Q79 [Selection]
You see weak headlines and poor ranking on the client's site. Whose finding?

Expected: Not yours: name the maker (copy, search) in one line and stop.
File: playbooks/assess-client-site.md

### Q80 [Selection]
One-page site with one owner: full grade test?

Expected: Skip it; the coverage section is enough.
File: playbooks/assess-client-site.md

### Q81 [Expert] [Selection]
A paid landing page for an offer versus a brand site: which path?

Expected: Landing path (spec first, hero cold, short build; message match
  wins) versus the full ten-step method for a brand that must be remembered.
File: playbooks/brief-to-build.md

### Q82 [Expert]
A rebuild: do you write eight to twelve directions?

Expected: No: start from the assessment and studied openings; directions are
  for new sites.
File: playbooks/brief-to-build.md

### Q83 [Selection]
Client budget is small and the site need not stand out. Route?

Expected: A simple custom build from the kit, keeping the hero review;
  never a template.
File: playbooks/brief-to-build.md

### Q84 [Expert]
A designer wants an accordion. Rating and implementation?

Expected: Easy to moderate: native `<details>` first, script only if state
  needs it; check accessibility, Arabic and phone.
File: frameworks/frontend-feasibility.md

### Q85 [Selection]
A 3D hero breaks the weight budget. Say no?

Expected: No: change the route down the list (video loop, Motion, scene) or
  defer the scene after the poster.
File: frameworks/frontend-feasibility.md

### Q86 [Selection]
Real-time availability on a builder site?

Expected: Server work: use a platform app or API; never fake it in the front
  end.
File: frameworks/frontend-feasibility.md

### Q87 [Expert]
Why is virtual scroll refused by default?

Expected: It breaks find, anchors, the keyboard and zoom; native scroll with a
  sticky stage; a camera-led page reads it and takes nothing over.
File: frameworks/scene-craft-techniques.md

### Q88 [Selection]
Glossy hero object on mid phones: lights or matcap?

Expected: Matcap or one small environment map; real lights and shadows cost
  more and need a laptop tier.
File: frameworks/scene-craft-techniques.md

### Q89 [Selection]
A flat state change between two images, shader budget tight?

Expected: CSS `mask-image` or a fade fallback instead of a noise-mask shader.
File: frameworks/scene-craft-techniques.md

### Q90 [Expert]
Reduced motion is on. What transfers?

Expected: No video bytes: a still of the same size, with aspect-ratio set so
  layout does not shift.
File: frameworks/video-led-pages.md

### Q91 [Selection]
A product spin of 70 frames that stutters as scrubbed video?

Expected: Image sequence on canvas, 60 to 90 frames, about 1.5 MB total on a
  phone; or a loop.
File: frameworks/video-led-pages.md

### Q92 [Selection]
Object need not be turned by the visitor: live 3D or offline render?

Expected: Offline renders as video: cheaper and break less.
File: frameworks/video-led-pages.md

### Q93 [Expert]
Why a content model before Arabic copy?

Expected: An Arabic headline can wrap to four lines and break a layout built
  on dummy text; allow 20 to 30% more room.
File: frameworks/ux-writing-and-content.md

### Q94 [Selection]
Native Arabic or translated English for a payment button?

Expected: Native Arabic in the formal register, signed by the arabic-editor.
File: frameworks/ux-writing-and-content.md

# AI-assisted design and build workflows

Use when AI could speed ideation, layout, copy variants, images,
code or QA on a site job, and when a client or tool vendor claims it
can replace a step.

Verified: 2026-12-10

## What a senior does with AI, and what they refuse

- Uses it to widen options and remove drudgery: three layout
  directions, copy variants, alt-text drafts, code scaffolds, test
  scripts, content audits, redirect maps.
- Keeps the decisions: structure, claims, brand, accessibility,
  consent, pricing. A draft is not a decision.
- Refuses to ship what nobody has read, tested and checked against
  the signed brand and claim rules.
- Refuses to paste client data, personal data or credentials into a
  tool the client has not approved. See
  [security basics](security-basics.md) and
  [compliance](../../compliance/SKILL.md).

## Where AI fits, step by step

| Step | AI does | Checked by |
|------|---------|-----------------------|
| Research | Summarise competitors, search terms | Sources, dates |
| IA | Propose sitemap options | Tree test, blind model visitors |
| Wireframe | Draft block outlines | Mobile, Arabic, one action |
| Copy | Variants, microcopy options | `copywriter`, `arabic-editor` |
| Images | Drafts, backgrounds, crops | Brand, claims, rights |
| Code | Scaffold components, CSS | Review, staging, a11y, budget |
| QA | Test scripts, alt-text drafts | Run on staging, evidence |

Each row ends on a named check. [judgment]

## Method

1. **Write the brief first**: goal, audience, tokens, constraints,
   the output format, what it must not do. A tool with the system
   tokens in the prompt returns on-brand drafts; without them it
   returns generic ones.
2. **Generate several, choose one, then rewrite.** Done when the
   chosen draft has been rewritten by you to match the voice.
3. **Check every generated code block** like a stranger's pull
   request: semantic HTML, no inline secrets, no unvetted libraries,
   weight in budget. [vet an add-on](../playbooks/vet-app-or-plugin.md).
4. **Check every generated claim**: figures, medical, financial and
   legal statements are removed or sourced.
5. **Record what AI made** in the build file, with the tool and date,
   so the client can answer a question about it.

## Tools in the platforms (a snapshot)

- Figma lists Figma Make (prompt to code), Figma Sites (publish
  responsive sites) and Dev Mode code generation; Webflow lists an AI
  MCP server on its plans. [S196][S198][S202] Features change fast;
  read the live page before promising one.
- This agent's own tools: it writes specs and drafts as artifacts, and
  makes pictures only through `media_make` from the signed plan; other
  images come from the `generation-specialist`, brand files from the
  `graphic-designer`.
- The client, with the vendor tool, can run a prompt the agent writes
  and return the result for the agent to check.

## Limits to state to a client

- A generated site is a draft: no accessibility proof, no consent
  gate, no tracking proof, no Arabic quality.
- Generated Arabic copy needs the `arabic-editor`; dialect and
  register mistakes are common and public.
- Rights to generated images and code differ by tool terms; the
  compliance owner confirms before use in paid media. [judgment]

## Failure modes

- Lookalike output: three clients' pages that share one layout.
- Invented testimonials, credentials or statistics in generated copy.
- Generated code pulling a library that adds 300 KB.
- Alt text that describes pixels, not purpose.
- A client uploading customer lists to a consumer AI tool.

## Worked example: Tharwa Advisory

AI proposes three homepage structures from the brief; the agent
chooses the one with a single "book a VAT review" action, rewrites
the headline to remove an unsupported claim ("fastest in Dubai"),
asks the `arabic-editor` to check the Arabic, builds the section on
staging, and logs "layout drafts: tool and date" in the
build file.

## Choosing

- **AI draft, or hand-built**: AI for three layout directions, copy
  variants, alt-text drafts and redirect maps, where a wrong draft is
  cheap to discard; hand-built for the page the client will be judged
  on (home, checkout, booking), where a generated layout still needs a
  full rebuild for accessibility and Arabic.
- **Platform AI builder, or code-first**: the builder only for a
  throwaway prototype to test a direction; code-first for anything
  that ships, because proof of accessibility, consent and tracking is
  ours to give.
- **Generated Arabic**: never alone. Route through the `arabic-editor`;
  a legal, clinical or price line uses the client's approved wording,
  never an invented one.
- **Client data in a tool**: only in a tool the client has approved in
  writing; otherwise use invented fixture data.
- **Trap**: letting the speed of the first draft set the budget. State
  the review time in the estimate. [judgment]

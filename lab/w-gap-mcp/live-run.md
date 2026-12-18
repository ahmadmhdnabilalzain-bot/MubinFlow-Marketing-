# w-gap-mcp live run, 2026-12-18

Real stdio server, then the real HTTP server, driven by the MCP SDK client. No model call.
```

> @payroll/marketing-library-mcp@0.0.0 live /home/user/MubinFlow-Marketing-/packages/library-mcp
> tsx scripts/live-run.ts

tools: marketing_library_status, marketing_browse, marketing_search, marketing_inspect, marketing_export_effect, marketing_read_entry, marketing_design_md, marketing_copy_prompt, marketing_setup_guide

### marketing_library_status {}
isError: false  (2081 chars)
{
  "ok": true,
  "counts": {
    "effect": 19,
    "library": 320,
    "sound": 24,
    "design": 2
  },
  "vocabulary": {
    "moods": [
      "3d-hero",
      "bento",
      "bold",
      "brutalist",
      "calm",
      "camera-path",
      "cinematic",
      "clean",
      "configurator",
      "counter",
      "css-scroll-driven",
      "cursor-trail",
      "custom-cursor",
      "dark",
      "dark-ui",
      "drag",
      "editorial",
      "energetic",
      "experimental",
      "fade-up",
      "friendly",
      "futuristic",
      "game-like",
      "glass-refraction",
      "glb-model",
      "horizontal-gallery",
      "hover-reveal",
      "image-distortion",
      "immersive",
      "instanced-grid",
      "kinetic-type",
      "lottie",
      "marquee",
      "mask-reveal",
      "minimal",
      "page-transition",
      "parallax",
      "particles",
      "physics",
      "playful",
      "preloader",
      "premium",
      "product-turntable",
      "quiet",
      "scroll-horizontal",
      "scroll-pinned",
      "scroll-scrub",
      "scroll-sequence",
      "scroll-snap",
      "shader-background",
      "smooth-scroll",
      "soft",
      "sound",
      "sp
…[cut]

### marketing_browse {}
isError: false  (254 chars)
{
  "ok": true,
  "groups": [
    {
      "kind": "effect",
      "count": 19
    },
    {
      "kind": "library",
      "count": 320
    },
    {
      "kind": "sound",
      "count": 24
    },
    {
      "kind": "design",
      "count": 2
    }
  ]
}

### marketing_browse {"kind":"effect","limit":4}
isError: false  (2134 chars)
{
  "ok": true,
  "kind": "effect",
  "total": 19,
  "offset": 0,
  "nextOffset": 4,
  "items": [
    {
      "id": "effect/grain",
      "kind": "effect",
      "title": "Grain effect",
      "summary": "Soft grained gradient background in the brand colours.",
      "tags": [
        "background",
        "gradient",
        "grain",
        "hero"
      ],
      "moods": [
        "calm",
        "warm",
        "quiet"
      ],
      "stacks": [
        "html",
        "webgl"
      ],
      "weight": "light",
      "source": "packages/site-shaders/src",
      "needsPictures": false
    },
    {
      "id": "effect/mesh",
      "kind": "effect",
      "title": "Mesh effect",
      "summary": "Slow mesh gradient: colour pools drifting behind the page.",
      "tags": [
        "background",
        "gradient",
        "mesh",
        "hero"
      ],
      "moods": [
        "calm",
        "soft",
        "friendly"
      ],
      "stacks": [
        "html",
        "webgl"
      ],
      "weight": "light",
      "source": "packages/site-shaders/src",
      "needsPictures": false
    },
    {
      "id": "effect/noise",
      "kind": "effect",
      "title": "Noise effect",
     
…[cut]

### marketing_search {"brand":"Dubai dental clinic","mood":["calm","clean"],"stack":["html"],"quality":"light","limit":4}
isError: false  (1226 chars)
{
  "ok": true,
  "total": 121,
  "offset": 0,
  "nextOffset": 4,
  "hits": [
    {
      "id": "effect/carousel",
      "kind": "effect",
      "title": "Carousel effect",
      "summary": "Flat card carousel: large centre card, the rest smaller and dimmer.",
      "score": 11,
      "reasons": [
        "mood calm",
        "mood clean",
        "stack html"
      ]
    },
    {
      "id": "effect/grain",
      "kind": "effect",
      "title": "Grain effect",
      "summary": "Soft grained gradient background in the brand colours.",
      "score": 10,
      "reasons": [
        "mood calm",
        "stack html",
        "weight light"
      ]
    },
    {
      "id": "effect/mesh",
      "kind": "effect",
      "title": "Mesh effect",
      "summary": "Slow mesh gradient: colour pools drifting behind the page.",
      "score": 10,
      "reasons": [
        "mood calm",
        "stack html",
        "weight light"
      ]
    },
    {
      "id": "effect/noise",
      "kind": "effect",
      "title": "Noise effect",
      "summary": "Quiet flowing noise field as a page background.",
      "score": 10,
      "reasons": [
        "mood calm",
        "stack html",
        "weight 
…[cut]

### marketing_search {"mood":["dark","bold"],"quality":"rich","kinds":["effect"],"limit":4}
isError: false  (1307 chars)
{
  "ok": true,
  "total": 14,
  "offset": 0,
  "nextOffset": 4,
  "hits": [
    {
      "id": "effect/orb",
      "kind": "effect",
      "title": "Orb effect",
      "summary": "Glass sphere with a turning energy field, filaments and a halo; the pointer tilts it.",
      "score": 11,
      "reasons": [
        "mood dark",
        "mood bold",
        "weight rich"
      ]
    },
    {
      "id": "effect/star",
      "kind": "effect",
      "title": "Star effect",
      "summary": "Rounded diamond frame with a four-point star cut out, filled with rising light columns and a drifting grid.",
      "score": 11,
      "reasons": [
        "mood dark",
        "mood bold",
        "weight rich"
      ]
    },
    {
      "id": "effect/tunnel",
      "kind": "effect",
      "title": "Tunnel effect",
      "summary": "Square corridor of folded panels streaming toward the viewer, moved by scroll.",
      "score": 11,
      "reasons": [
        "mood dark",
        "mood bold",
        "weight rich"
      ]
    },
    {
      "id": "effect/beams",
      "kind": "effect",
      "title": "Beams effect",
      "summary": "Thin light beams falling over a dark ground with pulses that land in 
…[cut]

### marketing_search {"text":"dialogue loudness","kinds":["sound"],"limit":3}
isError: false  (1713 chars)
{
  "ok": true,
  "total": 6,
  "offset": 0,
  "nextOffset": 3,
  "hits": [
    {
      "id": "sound/dialogue-premix",
      "kind": "sound",
      "title": "Dialogue premix: level, tone, room, then the stem",
      "summary": "Read when a film or spot has several voice sources (production lines, ADR, a voice-over, a generated voice) that must sound like one person in one place before music and effects are added. It sits between [repair dialogue][repair-dialogue] and [mix the piece][mix-the-piece]. Space arithmetic is in [",
      "score": 3,
      "reasons": [
        "dialogue in title"
      ]
    },
    {
      "id": "sound/file-metadata",
      "kind": "sound",
      "title": "File metadata: BWF bext, time reference, loudness fields, iXML",
      "summary": "Read when a sound file goes to a broadcaster, a dubbing stage, a post house or an archive, or when \"the timecode shifted\", \"the loudness tag is missing\" or \"the take names vanished\" is the complaint. Naming and stems are in [stems and hand-off][stems-and-hand-off]; the broadcaster's spec is in [broa",
      "score": 3,
      "reasons": [
        "loudness in title"
      ]
    },
    {
      "id": "sound/audio-open-t
…[cut]

### marketing_inspect {"id":"effect/orb"}
isError: false  (1804 chars)
{
  "ok": true,
  "item": {
    "id": "effect/orb",
    "kind": "effect",
    "title": "Orb effect",
    "summary": "Glass sphere with a turning energy field, filaments and a halo; the pointer tilts it.",
    "tags": [
      "hero",
      "sphere",
      "plasma",
      "glass"
    ],
    "moods": [
      "bold",
      "tech",
      "dark",
      "futuristic"
    ],
    "stacks": [
      "html",
      "webgl"
    ],
    "weight": "rich",
    "source": "packages/site-shaders/src",
    "needsPictures": false
  },
  "exportFormats": [
    "html",
    "react",
    "svelte"
  ],
  "controls": [
    {
      "name": "colours",
      "required": true,
      "min": 2,
      "max": 6,
      "detail": "#rrggbb brand colours in order: ground first, then the body and light colours"
    },
    {
      "name": "format",
      "required": false,
      "values": [
        "html",
        "react",
        "svelte"
      ],
      "detail": "html by default"
    },
    {
      "name": "elementId",
      "required": false,
      "detail": "id of the element the effect fills"
    },
    {
      "name": "poster",
      "required": false,
      "detail": "still shown while the effect loads or when motion 
…[cut]

### marketing_export_effect {"id":"effect/beams","colours":["#101820","#2d6bff","#ffee2d"],"elementId":"hero-fx"}
isError: false  (6462 chars)
{
  "ok": true,
  "id": "effect/beams",
  "format": "html",
  "text": "<div id=\"hero-fx\" class=\"mf-fx\" data-fx=\"still\"\nstyle=\"position:relative;overflow:hidden;width:100%;height:100%;\nbackground:radial-gradient(circle at 33% 25%,\n#2d6bff 0%,\ntransparent 60%),\nradial-gradient(circle at 67% 75%,\n#ffee2d 0%,\ntransparent 60%),\n#101820\"></div>\n<script>(function(){var C={id:\"hero-fx\",\nvs:[\n\"attribute vec2 p;\\nvoid main(){gl_Position=vec4(p,0.,1.);\",\n\"}\"\n].join(\"\"),\nfs:[\n\"#ifdef GL_FRAGMENT_PRECISION_HIGH\\nprecision highp float;\",\n\"\\n#else\\nprecision mediump flo
…[cut]

### marketing_export_effect {"id":"effect/mesh","format":"svelte","colours":["#1F4D3A","#B07A1E"]}
isError: false  (8841 chars)
{
  "ok": true,
  "id": "effect/mesh",
  "format": "svelte",
  "text": "<!-- MarketingFxMesh: the \"mesh\" effect as a Svelte component.\n  Self-contained. Shows the still first and draws live only when WebGL\n  is present, no reduced-motion request, no low-power hint. Pauses off\n  screen and in a hidden tab; cleans up when destroyed. -->\n<script lang=\"ts\">\n  import { onMount } from \"svelte\";\n\n  const VS = [\n  \"attribute vec2 p;\\nvoid main(){gl_Position=vec4(p,0.,1.);\",\n  \"}\",\n].join(\"\");\n  const FS = [\n  \"#ifdef GL_FRAGMENT_PRECISION_HIGH\\nprecision highp float;\",\n  \"\\n#else\\nprecision mediump float;\\n#endif\\nuniform float u_t\",\n  \"ime;uniform vec2 u_res;uniform float u_n;\\nuniform vec2 u\",\n  \"_mouse;uniform float u_scroll;\\nuniform sampler2D u_tex;u\",\n  \"niform float u_hasTex;\\nuniform vec3 u_c[6];\\nfloat h(vec2\",\n  \" s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.\",\n  \"5);}\\nfloat h1(float x){return fract(sin(x*127.1+311.7)*4\",\n  \"3758.5);}\\nfloat vn(vec2 s){vec2 i=floor(s),f=fract(s);f=\",\n  \"f*f*(3.-2.*f);\\nreturn mix(mix(h(i),h(i+vec2(1,0)),f.x),\\n\",\n  \"mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\\nfloat f
…[cut]

### marketing_read_entry {"id":"design/design-md-guide"}
isError: false  (2392 chars)
{
  "ok": true,
  "id": "design/design-md-guide",
  "title": "DESIGN.md: how a builder reads and keeps one",
  "text": "# DESIGN.md: how the web developer reads and keeps one\n\nA DESIGN.md is a plain note that says what a site may look like:\ncolours, type, spacing, corners, motion, and what to avoid. An agent\nthat builds the site reads it first, so the site cannot drift from\nthe brand. The convention is public (VoltAgent/awesome-design-md,\nMIT, [S11]); we took the idea of one readable file 
…[cut]

### marketing_design_md {"identity":{"name":"Sidra Tea House","slug":"sidra","palette":[{"id":"green","name":"Sidra green","hex":"#1F4D3A","role":"primary"},{"id":"gold","name":"Date gold","hex":"#B07A1E","role":"accent"},{"id":"cream","name":"Cream","hex":"#F7F1E3","role":"neutral"},{"id":"ink","name":"Charcoal","hex":"#1
isError: false  (1866 chars)
{
  "ok": true,
  "name": "Sidra Tea House",
  "text": "# Sidra Tea House: design system\n\nRead this before you build. It lists every colour, type choice and rule you may use; anything missing is not approved.\n\n## Colour roles\n\nInk is `ink`; paper is `cream`.\n\n- **Sidra green** `#1F4D3A` (primary): token `green`.\n- **Date gold** `#B07A1E` (accent): token `gold`.\n- **Cream** `#F7F1E3` (neutral): token `cream`.\n- **Charcoal** `#1E2420` (neutral): token `ink`.\n\n## Approved pairs\n\nUse only these text and ground pairs. A pass needs WCAG 2.x and APCA to agree. Measured by script, not a legal claim.\n\n- `green` on `cream` for text: 8.55:1, Lc 84, passes both tests.\n- `ink` on `cream` for text: 14.04:1, Lc 95, passes both tests.\n- `cream` on `green` for text: 8.55:1, Lc -87, passes both tests.\n- `gold` on `cream` for graphic: 3.30:1, Lc 56, passes both tests.\n\n## Type\n\n- La
…[cut]

### marketing_copy_prompt {"id":"effect/orb","colours":["#101820","#2d6bff","#ffee2d"],"elementId":"hero-fx"}
isError: false  (7823 chars)
{
  "ok": true,
  "id": "effect/orb",
  "prompt": "Add the \"Orb effect\" to my page.\n\nWhat it is: Glass sphere with a turning energy field, filaments and a halo; the pointer tilts it.\nWeight: rich; it needs no pictures\nCurrent setup:\n- Colours, in order: #101820, #2d6bff, #ffee2d\n- Format: html\n- Element id: hero-fx\n\nPut it where it fits, keep the colours as given, and keep the page readable with the effect switched off.\n\n```html\n<div id=\"hero-fx\" class=\"mf-fx\" data-fx=\"still\"\nstyle=\"position:relative;overflow:hidden;width:100%;height:100%;\nbackground:radial-gradient(circle at 33% 25%,\n#2d6bff 0%,\ntransparent 60%),\nradial-gradient(circle at 67% 75%,\n#ffee2d 0%,\ntra
…[cut]

### marketing_setup_guide {"client":"claude-code","url":"https://agents.example.test/mcp","token":true}
isError: false  (2984 chars)
{
  "ok": true,
  "setups": [
    {
      "client": "claude-code",
      "title": "Claude Code",
      "where": "the claude mcp command (project or user scope)",
      "transport": "http",
      "snippet": {
        "language": "shell",
        "text": "claude mcp add --transport http marketing-library https://agents.example.test/mcp --header \"Authorization: Bearer <your token>\""
      },
      "steps": [
        "Start the server: pnpm --filter @payroll/marketing-library-mcp serve:http with MARKETING_MCP_TOKEN set",
        "Add the entry to the claude mcp command (project or user scope).",
        "Restart the client so it re-reads the setting.",
        "Ask the agent to call marketing_library_status; it returns the counts and the export formats offered now."
      ],
      "withToken": {
        "language": "shell",
        "text": "claude mcp add --transport http marketing-library
…[cut]

### marketing_inspect {"id":"effect/orbb"}
isError: true  (176 chars)
{
  "ok": false,
  "error": {
    "code": "unknown_id",
    "message": "no item with id \"effect/orbb\"",
    "hint": "did you mean: effect/orb, effect/blob, effect/film"
  }
}

### marketing_read_entry {"id":"effect/orb"}
isError: true  (143 chars)
{
  "ok": false,
  "error": {
    "code": "not_text",
    "message": "effect/orb is an effect",
    "hint": "use marketing_export_effect"
  }
}

### marketing_export_effect {"id":"effect/orb","colours":["red","#000000"]}
isError: true  (114 chars)
{
  "ok": false,
  "error": {
    "code": "bad_colour",
    "message": "\"red\" is not a #rrggbb hex colour"
  }
}

## HTTP, open, http://127.0.0.1:3917

### GET /.well-known/mcp.json -> 200 application/json (11630 chars)
{
  "name": "marketing-library",
  "title": "Marketing library",
  "description": "Search, inspect and export live WebGL effects, web technique notes, sound notes and DESIGN.md from a brand identity. Free, read-only, no paid model call.",
  "version": "0.2.0",
  "transport": {
    "type": "streamable-http",
    "url": "http://127.0.0.1:3917/mcp"
  },
  "stdio": {
    "command": "pnpm",
    "args": [
      "--filter",
      "@payroll/marketing-library-mcp",
      "serve"
    ],
    "note": "Run f
…[cut]

### GET /.well-known/api-catalog -> 200 application/linkset+json (1571 chars)
{
  "linkset": [
    {
      "anchor": "http://127.0.0.1:3917/.well-known/api-catalog",
      "item": [
        {
          "href": "http://127.0.0.1:3917/mcp",
          "title": "Marketing library MCP server",
          "type": "application/json"
        },
        {
          "href": "http://127.0.0.1:3917/r/registry.json",
          "type": "application/json",
          "title": "Marketing library component registry"
        }
      ],
      "service-desc": [
        {
          "href": "htt
…[cut]

### GET /.well-known/oauth-protected-resource -> 200 application/json (816 chars)
{
  "resource": "http://127.0.0.1:3917/mcp",
  "resource_name": "Marketing library",
  "resource_documentation": "http://127.0.0.1:3917/mcp",
  "authentication": {
    "type": "none",
    "requests": "Send no Authorization header."
  },
  "bearer_methods_supported": [],
  "authorization_servers": [],
  "scopes_supported": [],
  "oauth": "not offered: /.well-known/oauth-authorization-server answers 404 on purpose",
  "clients": [
    "http://127.0.0.1:3917/mcp/chatgpt",
    "http://127.0.0.1:3917
…[cut]

### GET /.well-known/oauth-authorization-server -> 404 application/json (154 chars)
{
  "error": "not_an_oauth_server",
  "error_description": "This server has no browser sign-in. See /.well-known/oauth-protected-resource: none needed."
}

### GET /llms.txt -> 200 text/plain; charset=utf-8 (3643 chars)
# marketing-library

> Search, inspect and export live WebGL effects, web technique notes, sound notes and DESIGN.md from a brand identity. Free, read-only, no paid model call.

## What it holds
- 19 effect items: live WebGL effects that export as a snippet in brand colours. Examples: effect/grain, effect/mesh.
- 320 library items: web technique notes: how a thing is built, with its stack. Examples: web/open-3d-drei-2/gaussian-splat-scenes, web/open-3d-drei-2/mask-based-reveals.
- 24 sound items
…[cut]

### GET /robots.txt -> 200 text/plain; charset=utf-8 (556 chars)
# Everything public here may be read, indexed and cited: there is
# no sign-in, checkout or admin area to keep out. A GET of /mcp
# shows the setup page; the tool endpoint itself is a POST.
User-agent: *
Allow: /

# AI answer engines and agents: allowed to read and cite.
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-Web
User-agent: PerplexityBot
User-agent: Google-Extended
Allow: /

# One sitemap: every guide, discovery file and re
…[cut]

### GET /sitemap.xml -> 200 application/xml (35040 chars)
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>http://127.0.0.1:3917/</loc></url>
  <url><loc>http://127.0.0.1:3917/open-source</loc></url>
  <url><loc>http://127.0.0.1:3917/r</loc></url>
  <url><loc>http://127.0.0.1:3917/llms.txt</loc></url>
  <url><loc>http://127.0.0.1:3917/llms-full.txt</loc></url>
  <url><loc>http://127.0.0.1:3917/llms-catalog.txt</loc></url>
  <url><loc>http://127.0.0.1:3917/.well-known/mcp.json</loc></url>
  
…[cut]

### GET /r/registry.json -> 200 application/json (337324 chars)
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "marketing-library",
  "homepage": "http://127.0.0.1:3917",
  "items": [
    {
      "$schema": "https://ui.shadcn.com/schema/registry-item.json",
      "name": "effect-grain",
      "type": "registry:component",
      "title": "Grain effect",
      "description": "Soft grained gradient background in the brand colours.",
      "categories": [
        "effect",
        "background",
        "gradient",
        "grain",
       
…[cut]

### GET /r/effect-orb.json -> 200 application/json (19052 chars)
{
  "$schema": "https://ui.shadcn.com/schema/registry-item.json",
  "name": "effect-orb",
  "type": "registry:component",
  "title": "Orb effect",
  "description": "Glass sphere with a turning energy field, filaments and a halo; the pointer tilts it.",
  "categories": [
    "effect",
    "hero",
    "sphere",
    "plasma",
    "glass"
  ],
  "dependencies": [],
  "docs": "Put the html where the effect should fill: it takes the size of its parent, so give the parent a width and a height. Colours 
…[cut]

### GET /open-source -> 200 text/markdown; charset=utf-8 (1650 chars)
# Open source

Free code you can install, read or fork. Nothing here needs an account.

## Component registry
Every effect installs with one command:
```
npx shadcn@latest add http://127.0.0.1:3917/r/<name>.json
```
The index is http://127.0.0.1:3917/r/registry.json.

## MCP server and plugin
9 tools over stdio or HTTP. The plugin folder (packages/library-mcp/plugin) holds the server entry and the skill for Claude Code; the same server entry works in Codex, Cursor, Gemini CLI, VS Code and Windsu
…[cut]

### GET /mcp -> 200 text/markdown; charset=utf-8 (6029 chars)
# Marketing library MCP

## Connect in under a minute

1. Pick your AI tool. Each guide has the exact text, how to check it works, and what to do if it fails: [ChatGPT](http://127.0.0.1:3917/mcp/chatgpt), [Claude (chat apps)](http://127.0.0.1:3917/mcp/claude), [Claude Code](http://127.0.0.1:3917/mcp/claude-code), [Codex](http://127.0.0.1:3917/mcp/codex), [Cursor](http://127.0.0.1:3917/mcp/cursor), [Gemini CLI](http://127.0.0.1:3917/mcp/gemini-cli), [VS Code and Copilot](http://127.0.0.1:3917/mcp
…[cut]

### GET /mcp/cursor -> 200 text/markdown; charset=utf-8 (2521 chars)
# Connect Cursor

Where: ~/.cursor/mcp.json, or .cursor/mcp.json in a project
```json
{
  "mcpServers": {
    "marketing-library": {
      "url": "http://127.0.0.1:3917/mcp"
    }
  }
}
```
1. Start the server: pnpm --filter @payroll/marketing-library-mcp serve:http
2. Add the entry to ~/.cursor/mcp.json, or .cursor/mcp.json in a project.
3. Restart the client so it re-reads the setting.
4. Ask the agent to call marketing_library_status; it returns the counts and the export formats offered now.

…[cut]

### GET /nothing -> 404 application/json (28 chars)
{
  "error": "no /nothing"
}

### MCP over HTTP: tools marketing_library_status, marketing_browse, marketing_search, marketing_inspect, marketing_export_effect, marketing_read_entry, marketing_design_md, marketing_copy_prompt, marketing_setup_guide

## HTTP, bearer token
POST /mcp without token -> 401 Bearer resource_metadata="http://127.0.0.1:3918/.well-known/oauth-protected-resource"
with token -> tools: 9
```

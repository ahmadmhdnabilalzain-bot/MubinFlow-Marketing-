// All styles, logical properties only (RTL is free), colours as hex so
// contrast can be measured. Motion is transform and opacity (plus
// colour) and drops to nothing under reduced motion.
const LIGHT = { bg: "#ffffff", fg: "#14181f", fg2: "#4a5260",
  line: "#6b7280", surface: "#f1f3f6", fill: "#14181f", mark: "#f2c230",
  focus: "#1a56db", danger: "#b42318", tipbg: "#14181f",
  tipfg: "#f3f5f8", scrim: "rgb(10 14 20 / .55)" };
const DARK = { bg: "#0f1319", fg: "#eef1f5", fg2: "#aab2bf",
  line: "#8b94a3", surface: "#1a2029", fill: "#f2c230", mark: "#14181f",
  focus: "#8ab4ff", danger: "#ff9b92", tipbg: "#eef1f5",
  tipfg: "#14181f", scrim: "rgb(0 0 0 / .7)" };

const vars = (t: Record<string, string>): string =>
  Object.entries(t).map(([k, v]) => `--mu-${k}:${v}`).join(";");

const TOKENS = `:root{${vars(LIGHT)}}:root[data-mode=dark]{${vars(DARK)}}`
  + `@media(prefers-color-scheme:dark){:root:not([data-mode]){${vars(DARK)}}}`;

const BASE = [
  ".mu,.mu *,.mu *::before,.mu *::after{box-sizing:border-box}",
  ".mu{--mu-ms:160ms;font:500 1rem/1.5 \"Montserrat Variable\","
    + "\"IBM Plex Sans Arabic\",ui-sans-serif,system-ui,\"Noto Sans "
    + "Arabic\",sans-serif;color:var(--mu-fg);max-inline-size:100%}",
  ".mu :focus-visible{outline:3px solid var(--mu-focus);outline-offset:2px}",
  ".mu button{font:inherit;color:inherit;cursor:pointer}",
  ".mu-text{color:var(--mu-fg)}.mu-sub{color:var(--mu-fg2);"
    + "font-size:.875rem;line-height:1.4}",
  ".mu-btn{min-block-size:44px;min-inline-size:44px;padding:0 20px;"
    + "border:2px solid var(--mu-fill);border-radius:12px;"
    + "background:transparent;font-weight:650}",
  ".mu-btn[data-primary]{background:var(--mu-fill);color:var(--mu-mark)}",
  ".mu-chev{inline-size:20px;block-size:20px;flex:none}",
  "[dir=rtl] .mu-flip{transform:scaleX(-1)}",
].join("");

const TOGGLES = [
  ".mu-switch{display:inline-flex;align-items:center;gap:12px;"
    + "min-block-size:44px;min-inline-size:44px;padding:0;border:0;"
    + "background:none;text-align:start}",
  ".mu-track{position:relative;flex:none;inline-size:52px;block-size:32px;"
    + "border-radius:16px;border:2px solid var(--mu-line);"
    + "background:var(--mu-bg);transition:background-color var(--mu-ms),"
    + "border-color var(--mu-ms)}",
  ".mu-thumb{position:absolute;inset-block-start:4px;inset-inline-start:4px;"
    + "inline-size:20px;block-size:20px;border-radius:50%;"
    + "background:var(--mu-line);transition:transform var(--mu-ms) ease,"
    + "background-color var(--mu-ms)}",
  ".mu-switch[data-size=lg] .mu-track{inline-size:64px;block-size:40px;"
    + "border-radius:20px}",
  ".mu-switch[data-size=lg] .mu-thumb{inline-size:28px;block-size:28px}",
  ".mu-switch[aria-checked=true] .mu-track{background:var(--mu-fill);"
    + "border-color:var(--mu-fill)}",
  ".mu-switch[aria-checked=true] .mu-thumb{background:var(--mu-mark);"
    + "transform:translateX(20px)}",
  ".mu-switch[data-size=lg][aria-checked=true] .mu-thumb"
    + "{transform:translateX(24px)}",
  "[dir=rtl] .mu-switch[aria-checked=true] .mu-thumb"
    + "{transform:translateX(-20px)}",
  "[dir=rtl] .mu-switch[data-size=lg][aria-checked=true] .mu-thumb"
    + "{transform:translateX(-24px)}",
  ".mu-check{position:relative;display:inline-flex;align-items:center;"
    + "gap:12px;min-block-size:44px;min-inline-size:44px;cursor:pointer}",
  ".mu-check input,.mu-opt input{position:absolute;inset:0;margin:0;"
    + "inline-size:100%;block-size:100%;opacity:0;cursor:pointer}",
  ".mu-box{flex:none;display:grid;place-items:center;inline-size:24px;"
    + "block-size:24px;border:2px solid var(--mu-line);"
    + "border-radius:var(--mu-radius,6px);background:var(--mu-bg);"
    + "transition:background-color var(--mu-ms),border-color var(--mu-ms)}",
  ".mu-box svg{grid-area:1/1;inline-size:16px;block-size:16px;opacity:0;"
    + "transform:scale(.6);color:var(--mu-mark);transition:opacity "
    + "var(--mu-ms),transform var(--mu-ms)}",
  ".mu-check input:checked+.mu-box,.mu-check input:indeterminate+.mu-box"
    + "{background:var(--mu-fill);border-color:var(--mu-fill)}",
  ".mu-check input:checked+.mu-box .tick,.mu-check "
    + "input:indeterminate+.mu-box .dash{opacity:1;transform:none}",
  ".mu-check input:indeterminate+.mu-box .tick{opacity:0}",
  ".mu-check input:focus-visible+.mu-box{outline:3px solid var(--mu-focus);"
    + "outline-offset:2px}",
].join("");

const VALUES = [
  ".mu-range{display:grid;gap:2px;inline-size:100%;max-inline-size:26rem}",
  ".mu-head{display:flex;justify-content:space-between;gap:12px;"
    + "align-items:baseline}",
  ".mu-range input{appearance:none;-webkit-appearance:none;margin:0;"
    + "inline-size:100%;block-size:44px;background:transparent;"
    + "cursor:pointer}",
  ".mu-range input::-webkit-slider-runnable-track{block-size:6px;"
    + "border-radius:3px;background:linear-gradient(to right,var(--mu-fill)"
    + " var(--mu-p),var(--mu-line) var(--mu-p))}",
  "[dir=rtl] .mu-range input::-webkit-slider-runnable-track{background:"
    + "linear-gradient(to left,var(--mu-fill) var(--mu-p),var(--mu-line) "
    + "var(--mu-p))}",
  ".mu-range input::-webkit-slider-thumb{-webkit-appearance:none;"
    + "inline-size:var(--mu-thumb,28px);block-size:var(--mu-thumb,28px);"
    + "margin-block-start:calc(3px - var(--mu-thumb,28px)/2);"
    + "border-radius:50%;background:var(--mu-fill);"
    + "border:4px solid var(--mu-bg);box-shadow:0 0 0 2px var(--mu-fill)}",
  ".mu-range input::-moz-range-track{block-size:6px;border-radius:3px;"
    + "background:var(--mu-line)}",
  ".mu-range input::-moz-range-thumb{inline-size:var(--mu-thumb,28px);"
    + "block-size:var(--mu-thumb,28px);border-radius:50%;"
    + "background:var(--mu-fill);border:4px solid var(--mu-bg)}",
  ".mu-stepper{display:inline-flex;align-items:center;"
    + "border:2px solid var(--mu-line);border-radius:12px;"
    + "background:var(--mu-bg)}",
  ".mu-stepper button{min-block-size:44px;min-inline-size:44px;border:0;"
    + "background:transparent;border-radius:10px;display:grid;"
    + "place-items:center}",
  ".mu-stepper button:disabled{opacity:.4;cursor:not-allowed}",
  ".mu-stepper input{inline-size:4.5rem;min-block-size:44px;border:0;"
    + "background:transparent;color:inherit;font:inherit;"
    + "text-align:center;font-variant-numeric:tabular-nums}",
  ".mu-field{display:grid;gap:6px;inline-size:100%;max-inline-size:26rem}",
  ".mu-input{min-block-size:44px;padding:0 14px;border:2px solid "
    + "var(--mu-line);border-radius:12px;background:var(--mu-bg);"
    + "color:inherit;font:inherit;inline-size:100%}",
  ".mu-input[data-variant=filled]{background:var(--mu-surface)}",
  ".mu-input[aria-invalid=true]{border-color:var(--mu-danger)}",
  ".mu-error{color:var(--mu-danger);font-size:.875rem}",
  ".mu-ltr{direction:ltr;text-align:start}",
  "[dir=rtl] .mu-ltr{text-align:right}",
].join("");

const CHOICES = [
  ".mu-group{display:inline-flex;flex-wrap:wrap;gap:2px;padding:2px;"
    + "margin:0;max-inline-size:100%;border:2px solid var(--mu-line);"
    + "border-radius:14px;background:var(--mu-surface)}",
  ".mu-group[data-layout=stacked]{flex-direction:column;"
    + "align-items:stretch}",
  ".mu-legend{padding:0 4px;margin-block-end:6px;color:var(--mu-fg2);"
    + "font-size:.875rem}",
  ".mu-opt{position:relative;display:grid;place-items:center;"
    + "min-block-size:44px;min-inline-size:44px;padding:0 16px;"
    + "border-radius:11px;cursor:pointer;transition:background-color "
    + "var(--mu-ms)}",
  ".mu-opt[data-checked]{background:var(--mu-fill);"
    + "color:var(--mu-mark);font-weight:650}",
  // on the words too, for a browser without :has
  ".mu-opt input:focus-visible+span{outline:3px solid var(--mu-focus);"
    + "outline-offset:6px;border-radius:6px}",
  ".mu-pages{display:flex;flex-wrap:wrap;gap:4px;margin:0;padding:0;"
    + "list-style:none;align-items:center}",
  ".mu-pages button{min-block-size:44px;min-inline-size:44px;padding:0 8px;"
    + "border:2px solid transparent;border-radius:12px;"
    + "background:transparent;display:grid;place-items:center;"
    + "font-variant-numeric:tabular-nums}",
  ".mu-pages button[aria-current=page]{background:var(--mu-fill);"
    + "color:var(--mu-mark);font-weight:700}",
  ".mu-pages button:disabled{opacity:.4;cursor:not-allowed}",
  ".mu-gap{min-inline-size:24px;text-align:center;color:var(--mu-fg2)}",
  ".mu-crumbs{display:flex;flex-wrap:wrap;align-items:center;margin:0;"
    + "padding:0;list-style:none}",
  ".mu-crumbs li{display:inline-flex;align-items:center}",
  ".mu-crumbs a,.mu-crumbs button{min-block-size:44px;min-inline-size:44px;"
    + "padding:0 6px;display:inline-flex;align-items:center;"
    + "justify-content:center;color:var(--mu-fg);background:none;border:0}",
  ".mu-crumbs a{text-decoration:underline;text-underline-offset:3px}",
  ".mu-crumbs [aria-current=page]{font-weight:700;padding:0 6px}",
  ".mu-sep{color:var(--mu-fg2);padding:0 2px}",
].join("");

const PANELS = [
  ".mu-tip{position:relative;display:inline-block}",
  ".mu-tip>button{min-block-size:44px;min-inline-size:44px;padding:0 16px;"
    + "border:2px solid var(--mu-line);border-radius:12px;"
    + "background:var(--mu-bg)}",
  ".mu-bubble{position:absolute;left:50%;z-index:2;visibility:hidden;"
    + "opacity:0;inline-size:max-content;max-inline-size:min(16rem,"
    + "calc(100vw - 32px));padding:8px 12px;border-radius:10px;"
    + "background:var(--mu-tipbg);color:var(--mu-tipfg);"
    + "font-size:.875rem;line-height:1.4;translate:var(--mu-dx,0px) 0;"
    + "transform:translate(-50%,4px);"
    + "transition:opacity var(--mu-ms),transform var(--mu-ms),"
    + "visibility var(--mu-ms)}",
  ".mu-bubble[data-place=top]{inset-block-end:calc(100% + 8px)}",
  ".mu-bubble[data-place=bottom]{inset-block-start:calc(100% + 8px);"
    + "transform:translate(-50%,-4px)}",
  ".mu-bubble[data-open=true]{visibility:visible;opacity:1;"
    + "transform:translate(-50%,0)}",
  ".mu-acc{inline-size:100%;max-inline-size:34rem;border:2px solid "
    + "var(--mu-line);border-radius:16px;overflow:hidden}",
  ".mu-acc h3{margin:0}.mu-acc-item+.mu-acc-item{border-block-start:2px "
    + "solid var(--mu-line)}",
  ".mu-acc-head{display:flex;inline-size:100%;align-items:center;"
    + "justify-content:space-between;gap:12px;min-block-size:44px;"
    + "padding:10px 16px;border:0;background:var(--mu-bg);"
    + "text-align:start;font-weight:650}",
  ".mu-acc-head .mu-chev{transition:transform var(--mu-ms)}",
  ".mu-acc-head[aria-expanded=true] .mu-chev{transform:rotate(180deg)}",
  ".mu-acc-panel{padding:4px 16px 16px;background:var(--mu-bg);"
    + "color:var(--mu-fg2);animation:mu-reveal var(--mu-ms) ease}",
  ".mu-acc-panel[hidden]{display:none}",
  ".mu-modal{inline-size:calc(100% - 32px);max-inline-size:28rem;padding:0;"
    + "border:0;border-radius:20px;background:var(--mu-bg);"
    + "color:var(--mu-fg);box-shadow:0 24px 64px rgb(0 0 0 / .35)}",
  ".mu-modal[data-size=sm]{max-inline-size:22rem}",
  ".mu-modal[data-size=lg]{max-inline-size:36rem}",
  ".mu-modal[open]{animation:mu-pop var(--mu-ms) ease}",
  ".mu-modal::backdrop{background:var(--mu-scrim)}",
  ".mu-modal-in{display:grid;gap:12px;padding:20px}",
  ".mu-modal-head{display:flex;align-items:center;"
    + "justify-content:space-between;gap:12px}",
  ".mu-modal h2{margin:0;font-size:1.25rem;line-height:1.3}",
  ".mu-modal-foot{display:flex;flex-wrap:wrap;gap:8px;"
    + "justify-content:flex-end}",
  ".mu-icon{min-block-size:44px;min-inline-size:44px;border:0;"
    + "background:transparent;border-radius:12px;display:grid;"
    + "place-items:center}",
  "@keyframes mu-reveal{from{opacity:0;transform:translateY(-4px)}"
    + "to{opacity:1;transform:none}}",
  "@keyframes mu-pop{from{opacity:0;transform:scale(.96)}"
    + "to{opacity:1;transform:none}}",
].join("");

const REDUCED = "@media(prefers-reduced-motion:reduce){.mu,.mu *,"
  + ".mu *::before,.mu *::after,.mu-modal,.mu-modal::backdrop{"
  + "transition-duration:.001ms!important;"
  + "animation-duration:.001ms!important;animation-delay:0s!important;"
  + "transition-delay:0s!important}}";

export const MICRO_CSS = TOKENS + BASE + TOGGLES + VALUES + CHOICES
  + PANELS + REDUCED;

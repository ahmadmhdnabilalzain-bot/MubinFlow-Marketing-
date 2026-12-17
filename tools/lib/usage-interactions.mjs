// The Google Interactions API (POST .../v1beta/interactions) as the
// meter reads it: paid like :generateContent, but its model, input
// and size live in the body, and its answer carries `usage` in the
// shape packages/media-gen reads (google-common.ts usageCost).
const CREATE = /\/v1beta\/interactions$/;
const IMAGE_PART_TOKENS = 1120;

/** A request that makes an interaction. A GET that polls one and a
 * cancel (`/interactions/<id>/cancel`) do not match: they are free. */
export const isInteractionsCreate = (r) =>
  r.provider === "google" && r.method === "POST" && CREATE.test(r.path);

/** The model a create names, without a leading `models/`. */
export const interactionModel = (r) =>
  String(r.json?.model ?? "").replace(/^models\//, "") || "unknown";

/** A table model for a name: `gemini-nano-banana-3` reads the rows of
 * `nano-banana-3` when only the short name has rows. `has(model)`
 * says whether a model has price rows. */
export const tableModel = (model, has) => {
  const short = model.replace(/^gemini-/, "");
  return short !== model && !has(model) && has(short) ? short : model;
};

function partTokens(p) {
  if (typeof p === "string") return Math.ceil(p.length / 4);
  if (typeof p?.text === "string") return Math.ceil(p.text.length / 4);
  if (p?.type === "image" || /^image\//.test(p?.mime_type ?? "")) {
    return IMAGE_PART_TOKENS;
  }
  return 0;
}

/** Input tokens guessed from `input`: text at 4 characters a token,
 * an image part at the reference allowance. */
export function interactionIn(json) {
  const input = json?.input;
  const list = Array.isArray(input) ? input : [input];
  return list.reduce((n, p) => n + partTokens(p), 0);
}

/** The picture size and count a create asks for. */
export function interactionImage(json) {
  const c = json?.generation_config?.image_config ?? {};
  const size = c.image_size ?? c.imageSize
    ?? json?.response_format?.image_size ?? "1K";
  return { size, images: c.number_of_images ?? c.count ?? 1 };
}

/** What an answered interaction did, at the table's rows. `rows` is
 * { in, out, image } (price rows or null); null when the answer has
 * no usage yet (a background interaction) or a row is missing. */
export function interactionActual(e, j, rows) {
  const u = j?.usage;
  if (!u || u.total_input_tokens === undefined || !rows.in
    || !rows.out) return null;
  const media = rows.image ?? rows.out;
  const by = u.output_tokens_by_modality;
  let out = 0;
  let image = 0;
  if (by?.length) {
    for (const m of by) {
      const img = String(m.modality).toLowerCase() === "image";
      if (img) image += m.tokens ?? 0;
      out += (m.tokens ?? 0) * (img ? media.micros : rows.out.micros);
    }
  } else out = (u.total_output_tokens ?? 0) * media.micros;
  const think = (u.total_thought_tokens ?? 0) * rows.out.micros;
  return { micros: Math.ceil(u.total_input_tokens * rows.in.micros
    + out + think - 1e-9), rows: e.rows,
  units: { tokensIn: u.total_input_tokens,
    tokensOut: (u.total_output_tokens ?? 0) + (u.total_thought_tokens ?? 0),
    ...(image ? { imageTokens: image } : {}) } };
}

/** The answer's cost; with no usage yet (a background interaction)
 * the estimate stands. `price(key)` reads a row; `rowOf(model)` maps a
 * name to its table model. */
export function interactionAnswer(e, j, price, rowOf) {
  const m = rowOf(e.model);
  const a = interactionActual(e, j, { in: price(`google/${m}:in`),
    out: price(`google/${m}:out`) ?? price(`google/${m}:out-text`),
    image: price(`google/${m}:out-image`) });
  return a ?? { micros: e.basis === "no-row" ? null : e.micros,
    units: e.units };
}

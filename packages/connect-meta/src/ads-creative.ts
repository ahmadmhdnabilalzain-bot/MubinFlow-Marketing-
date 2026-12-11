// The form fields of an ad creative: from an existing Facebook post
// (`object_story_id`), or, for lead, WhatsApp and Messenger ads, from
// words and a stored image (`object_story_spec` with `link_data` and
// a `call_to_action`), as the Create an ad creative page shows
// (read 2026-12-10). The call-to-action values are those of the
// Click to Messenger page (`MESSAGE_PAGE`, `app_destination`) and the
// Call To Action Value reference (`lead_gen_form_id`).
import type { Story } from "./ads-goal";

const NAME = (s: string) => s.slice(0, 200);

/** The create fields of one creative. `formId` is the instant form
 * the ad opens, when the plan's ads are lead ads. */
export function creativeForm(name: string, ad: { id: string;
  post: string }, story?: Story, formId?: string):
  Record<string, string> {
  if (!story) return { name: NAME(name), object_story_id: ad.post };
  const c = story.copy[ad.id]!;
  const value = { ...story.cta.value,
    ...(formId ? { lead_gen_form_id: formId } : {}) };
  return { name: NAME(name), object_story_spec: JSON.stringify({
    page_id: story.pageId, link_data: { message: c.message,
      ...(c.headline ? { name: c.headline } : {}),
      link: story.link, image_hash: c.imageHash,
      call_to_action: { type: story.cta.type, value } } }) };
}

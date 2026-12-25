// The website picture rule (LEDGER 5cv): every picture generated for a
// website, people included, is made by Nano Banana 3 and by no other
// model, not even after a refusal. Social keeps its choice (4zm). One
// place: the planner, the gateway and the makers all ask here.
import fs from 'node:fs';

export const WEBSITE_MODEL = 'nano_banana_3';

const names = JSON.parse(fs.readFileSync(new URL(
  '../../org/gen-models.json', import.meta.url), 'utf8')).picture
  .find((m) => m.id === WEBSITE_MODEL).names;

/** True when the call's service, or all of its services, is website. */
export const isWebsite = (service) => (Array.isArray(service)
  ? service.length > 0 && service.every((s) => s === 'website')
  : service === 'website');

export const isWebsiteModel = (model) => names.includes(model);

/** Why a website may not use this picture model, or null. */
export const websiteModelReason = (model) => (isWebsiteModel(model) ? null
  : `a website picture is made by Nano Banana 3 only, never "${model}" `
    + '(LEDGER 5cv)');

// what paints a picture, by the model's name; a film model does not
const PAINTS = /image|banana|flux|seedream|ideogram|recraft/i;
const FILM = /video/i;

/** The gateway's question: why this paid call may not be sent for this
 * service, or null. `model` is what the request names. */
export function websiteCallReason(service, model) {
  const name = String(model ?? '');
  if (!isWebsite(service) || !PAINTS.test(name) || FILM.test(name)) {
    return null;
  }
  return websiteModelReason(name);
}

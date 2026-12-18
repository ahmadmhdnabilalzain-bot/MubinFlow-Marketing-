// A picture is tagged with the business it was made for, in a sidecar
// file next to it (`photo.jpg.business`). A sample that names its
// business refuses a picture whose tag names another, or has none
// (LEDGER 4og): no dental smile on a tea-house post.
import fs from "node:fs";

const tagFile = (photo: string) => `${photo}.business`;

/** Writes the tag of a picture made for a business. */
export function tagPicture(photo: string, business: string): void {
  fs.writeFileSync(tagFile(photo), `${business}\n`);
}

/** The business a picture was made for, or null when untagged. */
export function tagOfPicture(photo: string): string | null {
  const f = tagFile(photo);
  return fs.existsSync(f) ? fs.readFileSync(f, "utf8").trim() : null;
}

/** Throws unless the picture is tagged for exactly this business. */
export function assertPictureTag(photo: string, business: string): void {
  const tag = tagOfPicture(photo);
  if (tag === null) {
    throw new Error(`picture ${photo} has no business tag; the sample is `
      + `for ${business}`);
  }
  if (tag !== business) {
    throw new Error(`picture ${photo} was made for ${tag}, not for `
      + `${business}`);
  }
}

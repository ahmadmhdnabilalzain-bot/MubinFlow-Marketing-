// Stand-in pieces in the mix the order bought (5dj): what the maker hands
// back holds what each form holds, so delivery can count it.
import type { SocialPiece }
  from "../../worker-service/src/social-order-types";

const FORMS = ["static", "carousel", "motion", "cinematic"] as const;
type Mix = Partial<Record<(typeof FORMS)[number], number>>;

const HOLDS: Record<(typeof FORMS)[number],
  (id: string) => Partial<SocialPiece>> = {
  static: () => ({}),
  carousel: (id) => ({ kind: "carousel",
    files: [`${id}.png`, `${id}-2.png`, `${id}-3.png`],
    design: { slides: 3 } }),
  motion: (id) => ({ kind: "reel", files: [`${id}.mp4`],
    film: { file: `${id}.mp4`, uses: {} } }),
  cinematic: (id) => ({ kind: "reel", files: [`${id}.mp4`],
    film: { file: `${id}.mp4`, route: "generated" } }) };

/** `n` pieces from `post`, in the forms of `mix` (all posts without). */
export function made(n: number, mix: Mix | undefined,
  post: (id: string) => SocialPiece): SocialPiece[] {
  const forms = FORMS.flatMap((f) => Array<typeof f>(mix?.[f] ?? 0)
    .fill(f));
  return Array.from({ length: n }, (_x, i) => {
    const id = `p${i + 1}`;
    return { ...post(id), ...HOLDS[forms[i] ?? "static"](id) };
  });
}

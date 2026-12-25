// The grade of a built website and its review loop (4ji): a premium page
// records at least three review rounds, the last one an accept, with the
// films of each; agency scale needs an authored 3D file. The two are
// stated together or not at all: a build nothing has judged states neither.
import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingOrNotApplicable, marketingProse, marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingFileRef } from "./marketing-product-ids";

type Issue = (path: (string | number)[], message: string) => void;

const Grade = marketingSection({
  level: z.enum(["weekend", "agency-scale"]),
  premium: z.boolean(),
  authored3d: marketingTable(z.strictObject({
    ref: MarketingFileRef,
    what: text(1, 200),
  })),
});

const ReviewRound = z.strictObject({
  round: z.number().int().min(1),
  films: z.array(MarketingFileRef).min(2),
  referenceFilms: z.array(MarketingFileRef).min(1),
  critique: marketingProse(800),
  critiqueBy: z.literal("quality-reviewer"),
  verdict: z.enum(["fix", "accept"]),
  fixes: marketingProse(800),
  date: IsoDate,
});

const ReviewLoop = marketingOrNotApplicable(marketingSection({
  rounds: marketingTable(ReviewRound, { min: 1 }),
}));

type Stated = {
  grade: z.infer<typeof Grade>; reviewLoop: z.infer<typeof ReviewLoop>;
};

const MIN_PREMIUM_ROUNDS = 3;
const MODEL_FILE = /\.(glb|gltf)$/i;

function checkGrade(g: z.infer<typeof Grade>, add: Issue) {
  if (g.level !== "agency-scale") return;
  if (!g.authored3d.some((a) => MODEL_FILE.test(a.ref))) {
    add(["grade", "authored3d"],
      "agency-scale needs an authored 3D file ending .glb or .gltf");
  }
}

function checkRounds(
  rounds: z.infer<typeof ReviewRound>[], add: Issue,
) {
  if (rounds.length < MIN_PREMIUM_ROUNDS) {
    add(["reviewLoop", "rounds"],
      `premium needs at least ${MIN_PREMIUM_ROUNDS} review rounds`);
  }
  rounds.forEach((r, i) => {
    const last = i === rounds.length - 1;
    if (r.round !== i + 1) {
      add(["reviewLoop", "rounds", i, "round"],
        `rounds are numbered 1 to n in order; this is ${i + 1}`);
    }
    if (last && r.verdict !== "accept") {
      add(["reviewLoop", "rounds", i, "verdict"],
        "the last round must be accept");
    }
    if (!last && r.verdict !== "fix") {
      add(["reviewLoop", "rounds", i, "verdict"],
        "every round but the last must be fix");
    }
  });
}

function checkPremium(b: Stated, add: Issue) {
  if (!b.grade.premium) return;
  if (!("rounds" in b.reviewLoop)) {
    add(["reviewLoop"], "premium needs a review loop, not a skip");
    return;
  }
  checkRounds(b.reviewLoop.rounds, add);
}

/** The two body keys the grade adds to a built website. */
export const marketingWebsiteGradeShape =
  { grade: Grade.optional(), reviewLoop: ReviewLoop.optional() };
type GradedBody = {
  grade?: z.infer<typeof Grade> | undefined;
  reviewLoop?: z.infer<typeof ReviewLoop> | undefined;
};

/** The grade and the review loop, held to their rules. */
export function marketingCheckWebsiteGrade(b: GradedBody, add: Issue) {
  const { grade, reviewLoop } = b;
  if (!grade && !reviewLoop) return;
  if (!grade || !reviewLoop) {
    add([grade ? "reviewLoop" : "grade"],
      "the grade and the review loop are stated together");
    return;
  }
  checkGrade(grade, add);
  checkPremium({ grade, reviewLoop }, add);
}

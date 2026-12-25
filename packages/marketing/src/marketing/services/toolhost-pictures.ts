// `order_pictures`: who may call it, and which road `do` takes.
import {
  MARKETING_MATERIAL_CALLERS, type MarketingOrderPicturesInput,
} from "@payroll/contract";
import { marketingOk } from "../ports";
import { marketingUpload } from "./toolhost-stills";
import { marketingStorePictures } from "./toolhost-store";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";
import { marketingWalkMove } from "./toolhost-walk";

export async function marketingToolOrderPictures(env: MarketingToolEnv,
  i: MarketingOrderPicturesInput): Promise<MarketingToolAnswer> {
  if (!(MARKETING_MATERIAL_CALLERS as readonly string[])
    .includes(env.run.agent)) {
    return marketingToolNo("not-your-document", "your role does not get "
      + "the order's pictures");
  }
  if (i.do === "store") return marketingStorePictures(env, i);
  // no Claude call sees frames of a film (LEDGER 4ox)
  if (i.do === "sheet" || i.do === "still") {
    return marketingOk({ output: { asData: true, status: "refused",
      why: "4ox: you are not shown frames of a recording. Ask the client "
        + "for screenshots of the screens you need, by name, and say why" }
    });
  }
  if (i.do === "look" || i.do === "upload") return marketingUpload(env, i);
  return marketingWalkMove(env, i);
}

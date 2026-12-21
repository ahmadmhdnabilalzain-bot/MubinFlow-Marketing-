// The client confirms the read-back of the signed brief, as the journeys
// do (tools/lib/readback-testkit.mjs): the real confirm, a stub
// translator. The live app has no page for this step yet (see README).
import fs from "node:fs";
import path from "node:path";
// @ts-expect-error plain module of the flow's tools
import { confirmedReadBack } from "../../../tools/lib/readback-testkit.mjs";
import { DIRS } from "./common";

const [client] = fs.readdirSync(DIRS.orders);
confirmedReadBack(path.join(DIRS.orders, client!, "order.json"));
console.log("read-back confirmed");

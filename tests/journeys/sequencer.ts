// Which journeys each CI shard runs: by their measured seconds
// (times.json), never by a hash of the path.
import path from "node:path";
import { BaseSequencer, type TestSpecification } from "vitest/node";
import { splitByTime } from "../../tools/lib/journey-shards.mjs";
import times from "./times.json" with { type: "json" };

const ROOT = path.resolve(import.meta.dirname, "../..");

export class ByMeasuredTime extends BaseSequencer {
  override async shard(files: TestSpecification[]) {
    const { index, count } = this.ctx.config.shard!;
    const named = new Map(files.map((f) => [path.relative(ROOT,
      f.moduleId).split(path.sep).join("/"), f]));
    return splitByTime([...named.keys()], times, count)[index - 1]!
      .map((n) => named.get(n)!);
  }
}

// The release rule's code, loaded as Node loads it and never bundled: the
// mark maker reads its fonts from beside its own file.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type * as Tool from "../../../../tools/lib/release.mjs";
import { loadServer } from "./load";
import type * as Facts from "./release-facts.ts";

const repo = () => process.env["MARKETING_REPO_ROOT"]
  ?? path.resolve(process.cwd(), "../..");

export const releaseTool = (): Promise<typeof Tool> => import(
  /* webpackIgnore: true */ /* turbopackIgnore: true */
  pathToFileURL(path.join(repo(), "tools/lib/release.mjs")).href);

export const releaseFacts = () =>
  loadServer<typeof Facts>("release-facts.ts");

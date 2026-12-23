// The calls the hosts publish, and nothing else. Read 2026-12-23 from
// openapi.vercel.sh, api.docs.cpanel.net (cpanel.openapi.yaml) and
// netlify/open-api (swagger.yml). A stand-in refuses what is not here.
type Call = [method: string, path: RegExp, query: string[],
  body?: string[]];
const team = ["teamId", "slug"];
const seg = "[^/]+";
const at = (s: string) => new RegExp(`^${s.replaceAll("*", seg)}$`);

export const VERCEL: Call[] = [
  ["GET", at("/v2/user"), team],
  ["GET", at("/v9/projects/*"), [...team, "rollbackInfo"]],
  ["GET", at("/v9/projects/*/domains"), [...team, "production", "limit"]],
  ["POST", at("/v2/files"), team],
  ["POST", at("/v13/deployments"), [...team, "forceNew",
    "skipAutoDetectionConfirmation"], ["name", "project", "target",
    "files", "projectSettings", "meta", "deploymentId"]],
  ["GET", at("/v13/deployments/*"), [...team, "withGitRepoInfo"]],
  ["GET", at("/v7/deployments"), [...team, "projectId", "target",
    "state", "since", "limit"]],
  ["PATCH", at("/v12/deployments/*/cancel"), team],
  ["GET", at("/v6/deployments/*/files"), team],
  ["POST", at("/v10/projects/*/promote/*"), team, []],
  ["POST", at("/v1/projects/*/rollback/*"), [...team, "description"],
    []]];

export const NETLIFY: Call[] = [
  ["GET", at("/api/v1/sites/*"), []],
  ["POST", at("/api/v1/sites/*/deploys"), ["title"], ["files", "draft"]],
  ["GET", at("/api/v1/sites/*/deploys"), []],
  ["PUT", /^\/api\/v1\/deploys\/[^/]+\/files\/.+$/, ["size"]],
  ["GET", at("/api/v1/deploys/*"), []],
  ["POST", at("/api/v1/deploys/*/cancel"), []],
  ["POST", at("/api/v1/sites/*/deploys/*/restore"), []]];

export const CPANEL: Call[] = [
  ["GET", at("/execute/Fileman/list_files"), ["dir", "show_hidden",
    "include_permissions"]],
  ["GET", at("/execute/Fileman/get_file_content"), ["dir", "file",
    "from_charset", "to_charset"]],
  ["GET", at("/execute/Fileman/trash_file"), ["path"]],
  ["GET", at("/execute/Variables/get_server_information"), ["name"]],
  ["GET", at("/execute/DomainInfo/list_domains"), []],
  ["GET", at("/execute/DomainInfo/single_domain_data"), ["domain"]],
  ["POST", at("/execute/Fileman/mkdir"), ["name", "path",
    "permissions"]],
  ["POST", at("/execute/Fileman/upload_files"), [], ["dir", "overwrite",
    "file-0"]]];

/** The cPanel version each call first appears in, as published
 * (`x-cpanel-available-version`); older servers do not have it. */
export const CPANEL_SINCE: Record<string, number> = {
  mkdir: 140, trash_file: 136, get_server_information: 86 };

/** Why the specification has no such call; "" when it does. */
export function outside(spec: Call[], method: string, url: URL,
  fields: string[] = []): string {
  const hit = spec.find((c) => c[0] === method && c[1].test(url.pathname));
  if (!hit) return `${method} ${url.pathname} is not published`;
  const query = [...url.searchParams.keys()]
    .filter((k) => !hit[2].includes(k));
  if (query.length) return `${url.pathname}: unknown ${query.join()}`;
  const body = fields.filter((f) => hit[3] && !hit[3].includes(f));
  return body.length ? `${url.pathname}: unknown field ${body.join()}` : "";
}

// Builds the site once per test run, before any test file starts.
import { buildSite } from "./serve";

export default function setup(): void {
  buildSite();
}

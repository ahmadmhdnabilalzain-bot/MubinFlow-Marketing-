// The only script: scroll reveals, and only where motion is allowed.
// Without it every page reads and works the same.
import { reveal } from "./reveal";

reveal(document, {
  reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
});

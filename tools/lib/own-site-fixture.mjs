// Imported by a test that reads our own order: the frozen copy, never
// the live one.
import { FROZEN } from './website-order.mjs';
process.env.MF_OWN_SITE = FROZEN;

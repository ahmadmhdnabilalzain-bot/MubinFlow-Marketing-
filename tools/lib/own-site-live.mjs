// Imported by a test whose programs read our own site's order by default:
// points them at the kept order. A test that names its own wins.
import { LIVE } from './website-order.mjs';

process.env.MF_OWN_SITE ??= LIVE;

// Every builder of the prop library by name (one file per family).
import * as box from './fam-box.mjs';
import * as seat from './fam-seat.mjs';
import * as round from './fam-round.mjs';
import * as tool from './fam-tool.mjs';
import * as light from './fam-light.mjs';
import * as device from './fam-device.mjs';
import * as nature from './fam-nature.mjs';
import * as kit from './fam-kit.mjs';
import * as misc from './fam-misc.mjs';
import * as small from './fam-small.mjs';

export const BUILDERS = {
  ...box,
  ...seat,
  ...round,
  ...tool,
  ...light,
  ...device,
  ...nature,
  ...kit,
  ...misc,
  ...small,
};

// Lets a plain `node --test` (no `--import tsx`) load the repo's
// TypeScript packages: the logo tools import them at load time, so each
// imports this file first. Registering twice does nothing more.
import { register } from 'tsx/esm/api';

register();

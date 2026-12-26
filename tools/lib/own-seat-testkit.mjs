// Tests sign as the order's own client does: by the seat's client id,
// read from the order. It loosens nothing: the command still compares.
import fs from 'node:fs';

export const ownSeat = (file) =>
  ({ client: JSON.parse(fs.readFileSync(file, 'utf8')).client });

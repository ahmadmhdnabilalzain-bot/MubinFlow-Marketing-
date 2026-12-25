// A record's path too long for one line is kept split in
// org/pool-ingests.json, as {"join": [...]}. No imports: the build and
// the report both read records, and neither may loop back to the other.
const LONG = 68;

export const splitFile = (r) => typeof r.file !== "string"
  || r.file.length <= LONG
  ? r : { ...r, file: { join: r.file.match(/.{1,60}/g) } };

export const wholeFile = (r) => r.file?.join
  ? { ...r, file: r.file.join.join("") } : r;

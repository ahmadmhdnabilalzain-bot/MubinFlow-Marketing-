// The job a piece of work belongs to, read from the documents it is
// made from. Named only where they agree: a number is never guessed.

export function marketingOneJob(
  docs: readonly { jobNumber?: string | undefined }[]):
  { jobNumber?: string } {
  const named = new Set(docs.flatMap((d) =>
    d.jobNumber === undefined ? [] : [d.jobNumber]));
  return named.size === 1 ? { jobNumber: [...named][0]! } : {};
}

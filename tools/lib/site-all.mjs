// Paid calls made side by side: a failure waits for the others, so that
// each answer is kept and none is bought again on the next run.
export async function all(calls) {
  const done = await Promise.allSettled(calls);
  const bad = done.filter((d) => d.status === 'rejected');
  if (bad.length > 0) {
    throw new Error(bad.map((b) => b.reason.message).join(' | '));
  }
  return done.map((d) => d.value);
}

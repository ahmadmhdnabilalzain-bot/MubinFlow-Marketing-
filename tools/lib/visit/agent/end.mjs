// A machine ends itself through its own scoped key, which only it holds.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function terminate(why, env = process.env,
  fetchFn = fetch, wait = sleep, tries = 20) {
  console.log(`ending the machine: ${why}`);
  const { RUNPOD_API_KEY: key, RUNPOD_POD_ID: podId, VISIT_API: api } = env;
  const query = `mutation { podTerminate(input: {podId: "${podId}"}) }`;
  for (let i = 0; i < tries; i++) {
    const r = await fetchFn(api, { method: 'POST', headers: {
      'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ query }) }).catch((e) => e);
    console.log(`terminate answered ${r.status ?? r.message}`);
    await wait(30_000);
  }
}

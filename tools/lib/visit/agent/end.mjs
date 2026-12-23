// A machine ends itself through its own scoped key, which only it holds.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function terminate(why, env = process.env) {
  console.log(`ending the machine: ${why}`);
  const { RUNPOD_API_KEY: key, RUNPOD_POD_ID: podId, VISIT_API: api } = env;
  const query = `mutation { podTerminate(input: {podId: "${podId}"}) }`;
  for (let i = 0; i < 20; i++) {
    const r = await fetch(api, { method: 'POST', headers: {
      'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({ query }) }).catch((e) => e);
    console.log(`terminate answered ${r.status ?? r.message}`);
    await sleep(30_000);
  }
}

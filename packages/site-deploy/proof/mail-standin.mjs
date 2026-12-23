// A stand-in for the send_email binding's provider, answering inside the
// local runtime. `sent` holds the recipients it accepted.
export function mailStandIn(Response) {
  const state = { up: true, sent: [], mails: [] };
  state.answer = async (req) => {
    if (!state.up) return new Response('down', { status: 500 });
    const m = await req.json();
    state.sent.push(m.to);
    state.mails.push(m);
    return new Response(JSON.stringify({ messageId: `m-${state.sent.length}` }),
      { headers: { 'content-type': 'application/json' } });
  };
  return state;
}

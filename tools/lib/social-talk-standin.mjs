// Test stand-in for the seats of a returned piece's talk: each speaks,
// and the opener confirms, in words of its own. No model is reached.
export const standInTalk = async (i) => (i.kind === 'confirm'
  ? { settled: true, words: 'I have seen the piece and my point is met.' }
  : { words: 'Here is my answer on the piece.' });

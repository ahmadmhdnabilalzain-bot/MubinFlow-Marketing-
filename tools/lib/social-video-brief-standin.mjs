// Stand-in brief writer and seat for runs that call no model: spread into
// a rig's `agents`. The body has the contract's shape.
const BODY = {
  summary: { objective: 'Reach', audience: 'Local people',
    singleMessage: 'Coffee by nine', whyNow: 'The season the client named' },
  script: { hook: 'Coffee by nine', callToAction: 'Come in',
    beats: [{ beat: '1', time: { start: 0, end: 5 }, picture: 'Counter',
      voice: 'None', onScreenText: 'Coffee by nine' }] },
  shotList: { shots: [{ shot: '1', framing: 'Close', action: 'Pour',
    location: 'Counter', talent: 'None',
    seconds: { value: 5, unit: 'seconds' } }],
  captionSafeArea: 'Lower third kept clear' },
  captions: { captionText: 'Coffee by nine', altText: 'A counter',
    burnedInSubtitles: 'Coffee by nine' },
  sound: 'Room tone',
  claimsAndRights: { claims: [], sectorRule: { notApplicable: 'No claim' },
    talent: 'No person shown', disclosure: 'None needed',
    sensitiveContentChecked: 'Checked: none' },
};

export const standInBriefSeats = {
  videoBrief: async () => ({ body: BODY, questions: [] }),
  briefSeat: async () => ({ ok: true,
    reasons: ['It carries the approved script and only what was said.'] }),
};

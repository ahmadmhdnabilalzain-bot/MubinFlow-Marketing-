// The website order's steps, on their own so the client's timeline can
// read them without the flow's tools.

// Every step of the order, the client's moves among them, in the order
// the flow takes them. `ahead` is what follows the step in this list,
// so a wait can say which automatic steps run after the client's move.
export const SEQUENCE = ['floor-guidelines', 'brief-confirm', 'payment',
  'council-record', 'website-concept', 'concept-preview',
  'website-concept-pictures', 'pick', 'website-visuals', 'website-design',
  'website-motion-choice', 'website-motion', 'website-build',
  'approve', 'hosting', 'launch'];

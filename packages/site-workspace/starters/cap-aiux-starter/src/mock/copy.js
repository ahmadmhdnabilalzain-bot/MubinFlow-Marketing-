// Scripted wording for the mock planner. Neutral demo content only.
export const COPY = {
  en: {
    greet: 'Hello. I am a sample planner with fixed replies. I ask three '
      + 'short questions, then sketch a marketing plan.',
    qBiz: 'What kind of business is it?',
    qGoal: 'What matters most over the next quarter?',
    qBudget: 'What is your monthly media budget?',
    planIntro: 'Thank you. Here is a starting plan built from your '
      + 'three answers.',
    slotsIntro: 'If you would like to talk it through, choose a time. '
      + 'All times are Gulf Standard Time.',
    done: 'Your slot is held in this sample. Nothing was booked and '
      + 'nobody was contacted.',
    retry: 'My replies are fixed, so I cannot read that. '
      + 'Please pick one of the options.',
    biz: { food: 'Restaurant or cafe', health: 'Clinic or wellness',
      retail: 'Retail or online shop', property: 'Property or services' },
    goal: { bookings: 'More bookings', awareness: 'Brand awareness',
      sales: 'Online sales' },
    budget: { 5000: 'AED 5,000', 10000: 'AED 10,000',
      20000: 'AED 20,000 or more' },
    channel: { search: 'Search ads', social: 'Social ads',
      content: 'Content and video', shop: 'Shopping ads' },
  },
};
// Arabic words come only from the writer and its gate (5bf).
COPY.ar = COPY.en;

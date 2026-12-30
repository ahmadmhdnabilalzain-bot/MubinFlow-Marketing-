// Interface strings. The scripted replies live in mock/copy.js.
export const UI = {
  en: {
    lang: 'en', dir: 'ltr', tag: 'en-GB', speech: 'en-GB', other: 'Arabic',
    title: 'Campaign planner',
    badge: 'Sample replies, not a live assistant',
    placeholder: 'Type your answer', send: 'Send', stop: 'Stop',
    mic: 'Speak', micOn: 'Stop', listen: 'Read aloud',
    listening: 'Listening', silence: 'Stop reading', close: 'Close',
    open: 'Begin', thinking: 'The planner is replying',
    replied: 'The planner replied', stopped: 'Stopped.',
    failed: 'Something went wrong. Try again.',
    noMic: 'Dictation is not available in this browser. Type instead.',
    noVoice: 'No installed voice for this language. Text only.',
    micDenied: 'Microphone blocked. Allow it in the site settings.',
    planTitle: 'Starting plan', perWeek: 'posts a week', month: 'a month',
    pick: 'Choose a time', book: 'Hold this slot', held: 'Slot held',
    demoNote: 'Sample only. Nothing is booked.', gulf: 'GST',
    eyebrow: 'Sample studio, Dubai',
    h1: 'Plan the next quarter in three questions.',
    lede: 'A guided assistant asks, then shows a plan and a time to '
      + 'talk. The replies here are samples.',
  },
};
// Arabic words come only from the writer and its gate (5bf): the sample
// here is the English one, set right to left.
UI.ar = {
  ...UI.en, lang: 'ar', dir: 'rtl', tag: 'ar-AE', speech: 'ar-AE',
  other: 'English',
};

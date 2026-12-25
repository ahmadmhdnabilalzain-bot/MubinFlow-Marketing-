// Settings that were replaced. A start that still has an old name and not
// the new one says so, so a part never goes off in silence. The old
// values are not read: they named a model, and each agent has its own.
/** Old name, the setting that replaced it, what its lack leaves off. */
export const RENAMED = [
  ['MARKETING_CHAT_MODEL', 'MARKETING_CHAT', 'the chats are OFF'],
  ['MARKETING_SOCIAL_MODEL', 'MARKETING_SOCIAL',
    'the social content order is OFF'],
];

/** One line for each replaced setting that leaves its part off. */
export const renamedSettingNotes = (env) => RENAMED
  .filter(([old, now]) => env[old] && !env[now])
  .map(([old, now, off]) => `${old} is set but no longer read: ${off}. `
    + `Set ${now}=on in its place.`);

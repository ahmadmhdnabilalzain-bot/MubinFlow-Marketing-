// The folder of our own site's order, named by MF_OWN_SITE. The old order
// is gone (LEDGER 5dm), so with none named this refuses in words.
export const ownSite = () => {
  const dir = process.env.MF_OWN_SITE;
  if (!dir) {
    throw new Error('our own site has no order filed: set MF_OWN_SITE '
      + 'to the folder of one');
  }
  return dir;
};

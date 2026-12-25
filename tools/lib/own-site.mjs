// The folder of our own site's order. A test points MF_OWN_SITE at a
// frozen copy, so it does not move when the live order does.
export const ownSite = () => process.env.MF_OWN_SITE
  || 'jobs/mubinflow-ae-site';

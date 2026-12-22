// A product's short name, as the form, the count and the Worker use it.
export const slug = (name) => String(name).split(' - ').at(-1)
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// For tests that replay documents filed while two products were live: the
// order as it stood before Projects was added (amendment 13).
export const beforeProjects = (order) => ({ ...order,
  amendments: order.amendments.filter((m) => !m.changes?.some((c) =>
    c.name === 'MubinFlow - Projects')) });

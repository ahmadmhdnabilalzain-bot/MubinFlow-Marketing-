// Routes: what a client buys. A route names a lead, the services in
// scope, the always documents it skips, and role overrides. A hard need
// on a document outside the route is dropped for that route only.
const list = (v) => (Array.isArray(v) ? v : []);

export const ROUTE_IDS = ['marketing', 'website', 'logo', 'profile',
  'content', 'ugc', 'scheduling', 'campaigns', 'all-in-one',
  'all-in-one-plus-rework'];
export const MARKETING = 'marketing';

/** The route with this id, or undefined. */
export const routeOf = (routes, id) =>
  list(routes).find((r) => r.id === id);

/** Document ids in scope: those of the route's services, less skips. */
export function routeScope(route, services) {
  const skips = new Set(list(route.skips));
  const held = new Set(list(route.services));
  return new Set(list(services).filter((s) => held.has(s.id))
    .flatMap((s) => list(s.artifacts)).filter((a) => !skips.has(a)));
}

/** Documents that are in scope only when a stated condition holds. */
export const routeOptional = (route) => new Set(list(route.conditional));

// A conditional need counts when its holdsWhen is a list of services and
// one of them is in the route; agent, plan and client stay conditions
// the work itself settles.
const serviceNeed = (n, route) => Array.isArray(n.holdsWhen)
  && n.holdsWhen.some((x) => list(route.services).includes(x));

/**
 * What a document needs on this route: its hard needs that stay in
 * scope, and the service-conditioned needs the route holds. A need on
 * a skipped document, or on one outside the route's services, is
 * dropped. A need on an optional document is kept only with `withOpt`.
 */
export function routeNeeds(route, row, scope, withOpt = false) {
  const opt = routeOptional(route);
  const keep = (n) => scope.has(n.artifact)
    && (withOpt || !opt.has(n.artifact));
  const hard = list(row.needs).filter(keep);
  const cond = list(row.needsWhen).filter((n) => serviceNeed(n, route))
    .filter(keep);
  return [...hard, ...cond];
}

/**
 * Walks a route from nothing: each round signs off every document
 * whose needs are all signed off. Returns the order signed off, and
 * the documents the walk could not reach.
 */
export function walkRoute(route, services, lifecycle, withOpt = false) {
  const scope = routeScope(route, services);
  const opt = routeOptional(route);
  const rows = lifecycle.artifacts ?? {};
  const todo = [...scope].filter((a) => withOpt || !opt.has(a));
  const done = [];
  const have = new Set();
  let moved = true;
  while (moved) {
    moved = false;
    for (const id of todo.filter((a) => !have.has(a))) {
      const needs = routeNeeds(route, rows[id] ?? {}, scope, withOpt);
      if (needs.every((n) => have.has(n.artifact))) {
        have.add(id);
        done.push(id);
        moved = true;
      }
    }
  }
  return { done, stuck: todo.filter((a) => !have.has(a)) };
}

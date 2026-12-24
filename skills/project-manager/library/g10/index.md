# Planning toolkit and delivery types: files (unit G10)

Verified: 2026-12-13

Use this index when the work is how a project is justified, levelled,
risk-tested, bought, delivered as an event, a site or a shoot, or
closed and learned from. Each file gives the rule, a starting point,
when to depart, the trap and a "Choosing" part.

## Planning (frameworks)

- [Charter, business case, benefits, stakeholders](project-charter.md):
  one page, go or no-go, benefit layers, grid, comms matrix.
- [Resource levelling and diagrams](resource-levelling.md): method,
  worked week, project scoring, Gantt and network conventions.
- [Schedule risk simulation](schedule-risk-simulation.md): three-point
  runs, reserve, expected-value money reserve.
- [Agile planning for marketing](agile-for-marketing.md): items,
  sizing, sprint goals, cadence.
- [Lead times in the UAE](lead-times-uae.md): stated times, planned
  times, how to back-plan a permit.
- [Procurement](procurement.md): three quotes, scoring, orders,
  milestones, negotiation.

## Delivery types (playbooks)

- [Event and activation delivery](event-delivery.md) (advice only)
- [Website and app delivery](website-delivery.md)
- [Production coordination](production-coordination.md) (advice only)

## Quality, closing and learning

- [Quality plan and defect trends](quality-plan.md)
- [Lessons register, decision log, issue log](lessons-register.md)
- [Project closure and final account](project-closure.md)

## Examples (invented UAE clients)

- [Rimal: schedule risk run](g10-schedule-sim-rimal.md)
- [Tharwa: charter](g10-charter-tharwa.md)
- [Rimal: tasting event](g10-event-rimal.md) (advice only)
- [Sahaab: site UAT and live checks](g10-website-sahaab.md)
- [Noor: closure note](g10-closure-noor.md)

## Which file for which brief

- "How sure are we of the date": schedule risk simulation.
- "The same designer is on three jobs": resource levelling.
- "Is a permit needed, and how long": lead times.
- "Three suppliers quoted": procurement.
- "We are holding an event": not sold; event delivery is advice only.
- "We are launching a site": website delivery, quality plan.
- "We are shooting": not sold; production coordination is advice only.
- "The project is over": project closure, then lessons register.

Script: `node scripts/schedule-sim.mjs plan.json --seed 1 --due N`.

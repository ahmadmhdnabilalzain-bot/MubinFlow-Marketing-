# Open-source task and project tools: OpenProject, Plane, Taiga

Verified: 2026-12-14

Read when the agency asks which free project tool to run, or when a
plan needs Gantt, boards or cycles the current tool lacks. Nothing is
adopted: the choice is made per agency need, and any hosting cost needs
the owner. Paid tools and the vendors' hosted plans need the owner.
For what the role needs from any tool see [tools](../../tools.md).

## OpenProject

- Licence: GPL v3 [S10340]. Free self-hosted Community edition; paid
  Enterprise edition with add-ons, cloud or on-premises [S10341].
  Which add-ons are paid is a list that changes: read it on the day
  before promising a feature to a client.
- What it holds: projects and portfolios, Gantt planning, agile boards,
  task management, time tracking with cost reporting and budgeting,
  meetings, wikis, and integrations such as Nextcloud and GitHub
  [S10341].
- Self-host needs (read from the vendor's requirements page): one
  server with 4 cores of 2 GHz or more, 4 GB of memory and 20 GB free
  disk for up to 200 users; PostgreSQL 16 or above, with the extensions
  `pg_trgm`, `btree_gist` and `unaccent`; 4 web workers and 1
  background worker by default, 2 web workers even for 5 users
  [S10353]. Install routes: Docker Compose (recommended for small
  instances), packages, a single container, Helm [S10353].
- Arabic: an Arabic locale file and a JavaScript locale file exist in the
  repository [S10342]. RTL layout not tested here; open a project in
  Arabic and check the Gantt and the work-package table.
- Settings that matter for the role: work-package types and statuses
  (map to the [task state machine](../../frameworks/task-state-machine.md));
  custom fields (artifact id, signer, class, buffer); relations
  (follows, blocks) so a slip moves later dates; working days and
  non-working days (UAE weekend, holidays; see the pack's `uae.md`);
  roles with per-project permissions; a time-and-costs rate per user.
  [unverified: exact menu names; read the admin guide of the version]

## Plane

- Licence: AGPL v3 [S10343]. Plane Cloud and self-hosting both exist;
  self-host by Docker Compose, Kubernetes or an all-in-one Docker image
  [S10344]. A separate paid edition exists [unverified]; read the
  vendor's editions page.
- What it holds: work items with a rich-text editor, cycles with
  burn-down charts, modules, saved views, pages, analytics [S10344].
  Instance admins set the instance in "God mode" [S10344].
- Stack: React, Django, Node [S10344]. The Docker Compose file read
  on 2026-12-14 runs web, space, admin, live, api, worker, beat-worker
  and migrator containers beside PostgreSQL 15.7, a Valkey cache,
  RabbitMQ, an S3-style object store and a proxy [S13610]: twelve
  containers, so Plane is not a light install. It needs a host with
  memory to spare and someone who reads container logs.
- Arabic: the language list in the source did not include Arabic when
  read [S10345]. Do not run Plane for Arabic-first teams until a later
  version lists it.
- Fit: a software-style team that thinks in sprints ("cycles").

## Taiga

- Licence: MPL 2.0, file by file [S10346]. Free, open-source, for
  cross-functional agile teams [S10347]. The README says the repository
  is the next iteration of Taiga, rebuilt on FastAPI, Django and Angular
  [S10347]: read which line (the older or the newer) the project
  maintains before installing.
- Arabic: a locale file `locale-ar.json` exists in the front-end
  repository [S10348]. Layout not tested.
- Fit: Scrum and Kanban for small cross-functional teams; weak for
  Gantt-style date planning [unverified].

## Trap

Moving a live project into a new tool half way. Statuses do not map,
dates reset, comments lose their authors, and the client sees two
sources of truth. Pilot on a new project; export the old one, do not
migrate it, unless the project has more than ten weeks left.

## Playbook: choose and set up

Trigger: a new project type the current tool cannot plan, or a renewal.

1. List needs from the plan: Gantt, dependencies, boards, time, client
   view, Arabic text, API for the platform.
2. Score each tool yes, partial or no on those needs by testing a
   scratch project, not by reading a feature list.
3. Create the statuses, types and custom fields above; add the ten
   holidays of the year as non-working days.
4. Load a ten-task invented plan with two dependencies; slip one task
   by three days and check later dates move.
5. Send the memo to the operations manager with the licence reading.

Quality gate: dependencies move dates; an Arabic task title and comment
display and sort correctly; export works; the API creates a task; the
person who updates the tool is named.

## Choosing

- OpenProject fits agencies that plan with Gantt and need time and cost
  in the same tool, and can host PostgreSQL. It does not fit a team that
  wants a light board and no admin.
- Plane fits a sprint-based team that wants a light modern interface.
  Why not for Arabic-first work: Arabic was not in the language list.
- Taiga fits a small agile team that wants free Scrum or Kanban. Why
  not for date-driven client plans: no Gantt.
- Near alternative: a paid tool the owner approves. Fits when nobody can
  host; see [tools](../../tools.md) for what each lets a program do.

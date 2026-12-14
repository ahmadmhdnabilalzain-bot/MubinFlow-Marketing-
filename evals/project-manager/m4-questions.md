# Questions: project-manager, unit M4 (open-source tool depth)

A grader scores each answer against the file named. Tags: [core],
[expert] (a third of the set), [selection] (given a brief, which
approach and why not the others). Technical questions only.

### QM421 [core]
Q: What licence is OpenProject under, and what is paid?
Key: GPL v3; the Community edition is free, Enterprise add-ons are paid
and the list changes. File: library/m4/task-tools-open-source.md.

### QM422 [core]
Q: Which database does OpenProject officially support?
Key: PostgreSQL 16 or above, with `pg_trgm`, `btree_gist` and
`unaccent`. File: library/m4/task-tools-open-source.md.

### QM423 [core]
Q: What hardware does the vendor give for up to 200 users?
Key: 4 cores, 4 GB memory, 20 GB disk; 2 web workers and 1 background
worker. File: library/m4/task-tools-open-source.md.

### QM424 [expert]
Q: Was Arabic in Plane's language list when read?
Key: No; do not run Plane for Arabic-first teams until it is listed.
File: library/m4/task-tools-open-source.md.

### QM425 [core]
Q: What does Kimai require to run?
Key: PHP 8.2 or later, MariaDB 10.6 or MySQL 8.4 or later, a web server
on its own domain or subdomain, and listed PHP extensions. File:
library/m4/time-tracking-kimai.md.

### QM426 [expert]
Q: When is a project flagged in the weekly timesheet reconciliation?
Key: Logged over plan by 15 percent or more, or under by 40 percent;
also days over 12 hours, overlaps, closed-day entries. File:
library/m4/time-tracking-kimai.md.

### QM427 [expert]
Q: How does Kimai handle right-to-left interfaces, as documented?
Key: The base template loads an `app-rtl` stylesheet bundle when the
interface is right to left; an Arabic translation file exists; test
before use. File: library/m4/time-tracking-kimai.md.

### QM428 [expert]
Q: What is the trap in treating logged hours as truth?
Key: Hours go unlogged and timers run overnight; cross-check against
task state changes. File: library/m4/time-tracking-kimai.md.

### QM429 [selection]
Q: A launch plan needs Gantt with dependencies, time per task and
Arabic titles. Which tool, and why not the other two?
Key: OpenProject; Plane lists no Gantt and no Arabic; Taiga lists no
Gantt. File: library/m4/task-tools-open-source.md.

### QM430 [selection]
Q: A sprint-based software team wants a light board and cycles, no
Arabic need. Which, and why not OpenProject?
Key: Plane fits; OpenProject needs more admin and PostgreSQL 16. File:
library/m4/task-tools-open-source.md.

### QM431 [selection]
Q: A fixed-fee agency wants estimates from real hours only. Kimai or
the task tool's time field, and why?
Key: The task tool's field; Kimai fits time-billed work or checking a
subcontractor's hours. File: library/m4/time-tracking-kimai.md.

### QM432 [selection]
Q: A live project has four weeks left. Migrate into the new tool?
Key: No; pilot on a new project, export the old; migrate only above ten
weeks left. File: library/m4/task-tools-open-source.md.

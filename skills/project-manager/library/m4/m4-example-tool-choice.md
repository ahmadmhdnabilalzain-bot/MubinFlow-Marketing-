# Example: Al Wasl Creative picks a task tool

Verified: 2026-12-14

Invented agency: Al Wasl Creative, Dubai. Eight agents and two
subcontractors run about 14 live projects. The brief to the project
manager: "plan campaign launches with dependencies, show the client a
board, log hours for the subcontractors, and hold Arabic task titles."

Needs written from the plan: Gantt with dependencies (must), client
board (should), time per task (must), Arabic titles (must), API for
the platform (must), hosted on a server the agency controls (should).

Needs read against each README's feature list (not installed here;
confirm on a scratch install of ten invented tasks):

| Need | OpenProject | Plane | Taiga |
|---|---|---|---|
| Gantt, dependencies | listed [S10341] | not listed [S10344] | not listed |
| Board | listed | listed | listed |
| Time per task | listed | not listed | not listed |
| Arabic in the language list | yes [S10342] | no [S10345] | yes [S10348] |

"Not listed" means the README does not name it, not that the tool lacks
it. Only a scratch install settles it [unverified].

Memo to the operations manager: OpenProject Community on one server
sized by the vendor's table for up to 200 users (4 cores, 4 GB, 20 GB)
[S10353]; Kimai for the two subcontractors' hours, with a Kimai
timesheet export compared weekly to the plan; both reviewed for licence
(GPL v3 and AGPL v3, run unchanged). Cost: one server, a domain and
backups; the memo asks the owner for approval and names the cost of
doing without (spreadsheet hours, no dependency view).

Why not Plane: Arabic not listed. Why not Taiga: no Gantt for the
client's dated plan. Why not a paid tool: costs money; the owner has
not been asked.

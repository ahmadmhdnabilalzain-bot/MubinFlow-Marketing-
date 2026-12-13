# Open repositories, add-ons and free libraries

Verified: 2026-12-13. Licence files were read from each repository
and last-activity dates from the GitHub search listing the same day
[S4029]. Nothing here is vendored into this repository.

Read for: which open tools to use or study for cities, buildings,
map import, scatter and sky, which free asset libraries are safe for
client work, and which to leave alone. Method is in the city-*.md
files; this file is the register.

## How to read a verdict

- **Use**: the licence allows commercial use, so the tool may run in a
  client job. Blender's rendered output is the client's work whatever
  the add-on's licence; the add-on's own code keeps its licence (4gu).
  A GPL add-on is used, not copied into our code or shipped.
- **Study only**: read the method and rewrite it ourselves; copy no
  code. Chosen where the licence is missing or unclear, the project
  is abandoned, or it is unproven.
- **Reject**: not used; the reason is given.
- **Headless on 5.3**: nothing below was run on 5.3.1 here, because
  the add-ons are not installed in this unit. "Stated" means the
  project's own README says so; otherwise "not stated, test first".
  Most add-ons expose interactive operators that need a window or a
  context; a job runs one on a machine with a screen, saves a
  `.blend`, and renders headless from the saved file.

## Map and terrain import

**BlenderGIS** (github.com/domlysz/BlenderGIS). Licence GPL-3.0
(LICENSE read). Last push 2025-12-20. Imports shapefile, GeoTIFF
elevation and OpenStreetMap XML; fetches web maps, OSM buildings and
roads, and SRTM elevation inside Blender; the OpenTopography service
needs a free API key [S4020]. Headless: not stated. Verdict: **use**
for terrain and OSM roads in a real-city job. Quiet for a year: test
on 5.3.1 before any promise.

**Blosm** (github.com/vvoovv/blosm). Licence: the repository has no
LICENSE file; the README says a base version is free to download and
a Pro version is paid, and that the source is under GPL for those who
buy it [S4021]. Last push 2026-12-10. Imports OpenStreetMap, Google 3D
cities and terrain. Headless: not stated. Verdict: **study only**.
The licence is unclear and the better features are paid (no paid
purchase in this unit). The Google 3D cities import falls under
Google's own terms, which were not read here: **reject** it for any
client job until the owner decides.

**OpenStreetMap data**. Open Database Licence; commercial use is
allowed with credit to OpenStreetMap and its contributors and a
statement of the licence; a database built on it is shared under the
same licence [S4015]. Verdict: **use**, with the credit line in the
film notes. Overpass access and its limits are in
city-streets-blocks-terrain.md [S4018].

## Building and city generators

**Procedural Building Grammar** (github.com/p-schulz/osm_building_
grammar). Licence Apache-2.0 (LICENSE read). Last push 2026-08-04.
Builds rule-based buildings from footprint meshes and reads OSM tags
(`building:levels`, `height`, `min_height`, `roof:shape` and more),
with facades, windows, roofs and rooftop plant as separate objects,
Python presets and a GLB export [S4023]. Headless: not stated; it
exposes Python presets. Verdict: **use** for OSM-based cities; it is the
closest match to the real-city workflow. Check 5.3.1 first.

**Procedural Building Shell Generator** (github.com/outerreaches/
blender-building-generator). Licence GPL-3.0 (LICENSE read). Last
push 2026-11-16. Builds buildings and whole cities with district
styles, a street network and a highway, six district styles and
FBX export, built for a game; needs Blender 4.5 or later and is
tested on 5.1; the generator is pure Python behind a thin Blender
adapter [S4025]. Headless: likely, since the logic is separate from
Blender; test. Verdict: **use** for an invented city's layout and
massing; its damage and interior features are not needed. Study
its district and street method.

**Building Tools** (github.com/ranjian0/building_tools). Licence MIT
(LICENSE read). Last push 2026-09-24; 1,555 stars. Interactive floor
plans, floors, doors, windows and roofs; the README names version
1.0.13 and Blender 4.0 compatibility [S4024]. Headless: no, it is
operator-driven. Verdict: **use** for modelling hero buildings by hand.

**Blender Procedural Buildings** (github.com/wsparcie/procedural_
buildings). Licence MIT (LICENSE read). Last push 2025-05-24. Geometry
nodes presets for a factory, tenement, block of flats and skyscraper;
alpha status; the README requires Blender 3.6 [S4026]. Headless: a
node group can be appended in a script. Verdict: **study only** for the
tower node structure; the file is two major versions behind.

**Advanced Procedural Building Generator**
(github.com/H7artistcc/Advanced-Procedural-Building-Generator). MIT
(LICENSE read); last push 2026-09-07; no stars. A Blender 4.x
add-on with modular assets and custom footprints. Unproven: **study
only** [S4032].

**Sverchok** (github.com/nortikin/sverchok). GPL-3.0 (LICENSE read);
last push 2026-12-12; node-based parametric modelling in Blender
[S4032]. Verdict: **study only**; geometry nodes cover what the
agency needs, and a second node system adds an add-on dependency to
every job.

**Durman/BuildingNodes and BlenderProcedural/cyber-city-generator,
stylized-buildings-cities**. No LICENSE file found in any of them
(HTTP 404 on the raw file) [S4032]. Product pages or documentation
repositories. Verdict: **reject**: nothing may be copied from code or
nodes without a licence, and a purchase is outside this unit.

## Scatter, assets and pipelines

**OpenScatter** (github.com/GitMay3D/OpenScatter). GPL-3.0 (LICENSE
read). Last push 2026-08-23. A scatter add-on; its README says it is
no longer in development [S4022]. Headless: not stated. Verdict:
**study only** for the method; the agency's own geometry-nodes
scatter (city-scatter-and-instancing.md) is the working route.

**Sky**. Blender's own Sky Texture node (Multiple Scattering) is the
default; no add-on is needed for a daylight city [S4003]. A search for
sky and atmosphere add-ons on 2026-12-13 returned no repository with
a permissive licence worth adopting [S4029]. Verdict: **use** the
built-in node.

**Poly Haven** (polyhaven.com). All assets CC0: any purpose,
commercial included [S4019]. HDRIs, textures and models. Verdict:
**use**; record each file name in the job note.

**ambientCG** (ambientcg.com). All assets CC0, free for any purpose,
commercial included, without attribution [S4027]. Textures and
materials. Verdict: **use**.

**Headless render pipelines**: `kajisho5/blender-skill` (MIT, 2026-12-13,
an agent skill for a local headless Blender pipeline) and
`ShreyV-bot/blender-headless-render-pipelines` (MIT, 2026-11-08,
Blender 4.4, GPU-only EEVEE and parallel Cycles examples), licences
read [S4032]. Verdict: **study only**; python-headless.md and
python-recipes.md already hold tested equivalents for 5.3.1.

**Paid scatter and plant libraries, paid city add-ons**: not
evaluated; no purchase is made in this unit (4gu). Revisit only if the
owner approves a spend.

## Rules for using a tool

1. Read the LICENSE in the release you will install, not only the
   README; licences change between releases.
2. Install an add-on in the render machine's job image from its
   release file, never from a pasted script.
3. Run the add-on's generation once, save the `.blend`, and render
   from the saved file; record the version and the source link in
   the job note.
4. Never vendor an add-on's code or an asset into this repository;
   link to it here.
5. A GPL add-on that we change and then give to anyone may oblige us
   to release the changes; do not change one without the compliance
   owner. [judgment]
6. An add-on that has not been updated in a year, or that names an
   older Blender, is studied and not run.

## Quality gate

For every tool a job uses, the note gives name, link, version,
licence, date read, and the test that showed it runs on the Blender
version of the job.

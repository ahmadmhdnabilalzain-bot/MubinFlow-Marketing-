// The browse page of the prop library: search, filter by kind, sort,
// see each prop's size and files. One self-contained html file made
// from catalogue.json (covers are the committed webp pictures).
const KINDS = {
  furniture: 'table stool chair sofa bench bed ottoman cabinet shelves',
  containers: 'crateWood crateMoulded chest caseBox utilityBox vessel '
    + 'jerrycan tank bottles basket planter bag kettle buoy',
  tools: 'hammer axe spade pliers wrench screwdriver saw blade broom '
    + 'ladder crutches weapon drill pump snap detector roll',
  lights: 'streetLamp pendant tubeLight wallTorch searchlight flashlight '
    + 'lantern socket candlestick',
  devices: 'appliance machine camera screen cart wheelchair cell '
    + 'instrument megaphone mask',
  nature: 'rock cliff mountain roots stump pine quiverTree tree '
    + 'pottedPlant shrub tuft',
  structures: 'duct fence cables poles facade fireEscape fort pipes pier '
    + 'shutter scifi stove crane ship masonry streetSeating cover wheel',
};

/** The kind of a builder; anything else is "small things". */
export function kindOf(builder) {
  for (const [k, list] of Object.entries(KINDS)) {
    if (list.split(' ').includes(builder)) return k;
  }
  return 'small things';
}

export function libraryPage(items) {
  const rows = items.map((i) => ({ id: i.id, name: i.name,
    kind: kindOf(i.builder), size: i.size, tris: i.triangles,
    mat: i.mat, kb: Math.round(i.bytes / 1024), cover: i.cover }));
  return `<!doctype html>
<html lang="en-GB"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prop library</title>
<style>
:root{--ink:#14181f;--paper:#f6f6f3;--mark:#e8b923;--line:#d8d8d2}
@media (prefers-color-scheme:dark){:root{--ink:#eef0f3;--paper:#14181f;
--line:#2a313c}}
body{margin:0;background:var(--paper);color:var(--ink);
font:16px/1.5 system-ui,sans-serif}
main{max-width:1200px;margin:0 auto;padding:24px 16px}
h1{margin:0 0 4px}p{margin:0 0 16px;opacity:.8}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px}
input,select,button{font:inherit;padding:8px 12px;border:1px solid var(--line);
border-radius:8px;background:transparent;color:inherit}
button[aria-pressed=true]{background:var(--mark);color:#14181f;
border-color:var(--mark)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));
gap:12px}
.card{border:1px solid var(--line);border-radius:12px;overflow:hidden;
cursor:pointer;background:transparent;padding:0;text-align:left}
.card img{display:block;width:100%;aspect-ratio:1;object-fit:cover}
.card div{padding:8px 12px}.card small{opacity:.7}
dialog{max-width:560px;width:calc(100% - 32px);border:1px solid var(--line);
border-radius:12px;background:var(--paper);color:var(--ink)}
dialog img{width:100%;border-radius:8px}
dt{font-weight:600}dd{margin:0 0 6px}
</style>
<main>
<h1>Prop library</h1>
<p><span id="n"></span> props at real-world size. CC0 1.0 style, ours.
Each comes as .glb, .fbx and .blend.</p>
<div class="bar"><input id="q" type="search" placeholder="Search props"
aria-label="Search props"><select id="s" aria-label="Sort">
<option value="name">Name</option><option value="size">Largest first</option>
<option value="tris">Most triangles</option></select>
<span id="kinds"></span></div>
<div class="grid" id="g"></div>
<dialog id="d"></dialog>
</main>
<script>
const ROWS=${JSON.stringify(rows)};
let kind='all';const $=(i)=>document.getElementById(i);
const kinds=['all',...new Set(ROWS.map(r=>r.kind))];
$('kinds').innerHTML=kinds.map(k=>'<button aria-pressed="'+(k==='all')
+'" data-k="'+k+'">'+k+'</button>').join(' ');
const big=r=>Math.max(...r.size);
function draw(){const q=$('q').value.toLowerCase();
const list=ROWS.filter(r=>(kind==='all'||r.kind===kind)&&(r.name+' '+r.mat)
.toLowerCase().includes(q));
const s=$('s').value;
list.sort((a,b)=>s==='size'?big(b)-big(a):s==='tris'?b.tris-a.tris
:a.name.localeCompare(b.name));
$('n').textContent=list.length;
$('g').innerHTML=list.map(r=>'<button class="card" data-id="'+r.id+'">'
+'<img loading="lazy" alt="'+r.name+'" src="'+r.cover+'"><div>'+r.name
+'<br><small>'+r.kind+' · '+r.size.map(v=>v.toFixed(2)).join(' x ')
+' m</small></div></button>').join('');}
$('kinds').onclick=(e)=>{if(!e.target.dataset.k)return;kind=e.target.dataset.k;
for(const b of $('kinds').children)b.setAttribute('aria-pressed',
b.dataset.k===kind);draw();};
$('q').oninput=draw;$('s').onchange=draw;
$('g').onclick=(e)=>{const c=e.target.closest('.card');if(!c)return;
const r=ROWS.find(x=>x.id===c.dataset.id);
$('d').innerHTML='<img alt="'+r.name+'" src="'+r.cover+'"><h2>'+r.name
+'</h2><dl><dt>Size</dt><dd>'+r.size.map(v=>v.toFixed(3)).join(' x ')
+' m</dd><dt>Triangles</dt><dd>'+r.tris+'</dd><dt>Materials</dt><dd>'+r.mat
+'</dd><dt>Files</dt><dd>'+r.id+'.glb, '+r.id+'.fbx, '+r.id+'.blend ('
+r.kb+' KB glb)</dd><dt>Licence</dt><dd>CC0 1.0 style, ours</dd></dl>'
+'<form method="dialog"><button>Close</button></form>';$('d').showModal();};
draw();
</script>
</html>
`;
}

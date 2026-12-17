// The editor page's script, as one string for the page. It reads the
// schema and shader from the server, draws the preview in WebGL and
// redraws on every change. No library, no request except its own
// server. Lines stay short, functions small.
export const MARKETING_EDITOR_CLIENT = `(function(){
var B=window.__EDITOR__,W=B.words[B.lang];
var S=null,V={},P=null,gl=null,U={},t0=performance.now(),raf=0;
var $=function(i){return document.getElementById(i);};
function el(tag,cls,txt){var e=document.createElement(tag);
if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function hex2rgb(h){var n=parseInt(h.slice(1),16);
return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255];}
function get(u){return fetch(u).then(function(r){
if(!r.ok)throw new Error(u+" "+r.status);return r;});}
function api(path){return path+"preset="+B.preset+
(B.section?"&section=1":"");}
function sh(type,src){var o=gl.createShader(type);
gl.shaderSource(o,src);gl.compileShader(o);
if(!gl.getShaderParameter(o,35713))throw new Error(gl.getShaderInfoLog(o));
return o;}
function build(vs,fs){var p=gl.createProgram();
gl.attachShader(p,sh(35633,vs));gl.attachShader(p,sh(35632,fs));
gl.linkProgram(p);gl.useProgram(p);
gl.bindBuffer(34962,gl.createBuffer());
gl.bufferData(34962,new Float32Array([-1,-1,1,-1,-1,1,1,1]),35044);
var a=gl.getAttribLocation(p,"p");gl.enableVertexAttribArray(a);
gl.vertexAttribPointer(a,2,5126,false,0,0);
["u_c","u_n","u_time","u_res","u_mouse","u_scroll","u_tex","u_hasTex"]
.forEach(function(k){U[k]=gl.getUniformLocation(p,k);});}
function loadAtlas(file){var im=new Image();im.onload=function(){
gl.bindTexture(3553,gl.createTexture());
gl.texImage2D(3553,0,6408,6408,5121,im);
[[10241,9729],[10240,9729],[10242,33071],[10243,33071]]
.forEach(function(k){gl.texParameteri(3553,k[0],k[1]);});
gl.uniform1i(U.u_tex,0);gl.uniform1f(U.u_hasTex,V.atlas?1:0);};
im.src="/atlas/"+file;}
function cols(){var out=[];S.controls.forEach(function(c){
if(c.kind==="colour")out.push(hex2rgb(V[c.key]));});return out;}
function size(cv){var d=Math.min(devicePixelRatio||1,V.maxDpr||1.5);
var w=Math.max(1,Math.round(cv.clientWidth*d));
var h=Math.max(1,Math.round(cv.clientHeight*d));
if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}}
function draw(){var cv=$("fx");size(cv);var c=cols(),flat=[];
c.forEach(function(r){flat.push(r[0],r[1],r[2]);});
while(flat.length<18)flat.push(0);
gl.viewport(0,0,cv.width,cv.height);
gl.uniform3fv(U.u_c,new Float32Array(flat));gl.uniform1f(U.u_n,c.length);
gl.uniform2f(U.u_res,cv.width,cv.height);
var clock=V.paused?0:(performance.now()-t0)/1000;
gl.uniform1f(U.u_time,clock+(V.time||0));
gl.uniform2f(U.u_mouse,V.pointerX==null?.5:V.pointerX,
V.pointerY==null?.5:V.pointerY);
gl.uniform1f(U.u_scroll,0);
if(U.u_hasTex)gl.uniform1f(U.u_hasTex,V.atlas?1:0);
gl.drawArrays(5,0,4);document.body.dataset.frames=
String((+document.body.dataset.frames||0)+1);}
function loop(){draw();raf=requestAnimationFrame(loop);}
function row(c){var r=el("div","row");var id="c-"+c.key;
var lab=el("label","lab",label(c));lab.htmlFor=id;
var inp=input(c,id);r.appendChild(lab);r.appendChild(inp);
if(c.kind==="range")r.appendChild(out(c,inp));return r;}
function label(c){var m=/^colour(\\d+)$/.exec(c.key);
if(m)return W.colour+" "+(+m[1]+1);
return W[c.key==="title"?"titleText":c.key]||c.key;}
function out(c,inp){var o=el("output","val",V[c.key]);
o.htmlFor=inp.id;inp.addEventListener("input",function(){
o.textContent=inp.value;});return o;}
function input(c,id){var k=c.kind,i;
if(k==="select"){i=el("select","ctl");c.options.forEach(function(o){
var e=el("option",null,W[o]||o);e.value=o;i.appendChild(e);});
i.value=V[c.key];}
else if(k==="toggle"){i=el("input","chk");i.type="checkbox";
i.checked=V[c.key];}
else if(k==="text"){i=el("input","ctl");i.type="text";i.value=V[c.key];}
else{i=el("input",k==="range"?"rng":"clr");i.type=k==="range"?
"range":"color";if(k==="range"){i.min=c.min;i.max=c.max;
i.step=c.step;}i.value=V[c.key];}
i.id=id;i.addEventListener("input",function(){change(c,i);});
return i;}
function change(c,i){V[c.key]=c.kind==="toggle"?i.checked:
c.kind==="range"?parseFloat(i.value):i.value;
if(B.section)sectionPreview();}
function group(title,list,id){var g=el("fieldset","grp");g.id=id;
g.appendChild(el("legend",null,title));
list.forEach(function(c){g.appendChild(row(c));});return g;}
function panel(){var p=$("controls");p.textContent="";
var ex=S.controls.filter(function(c){return c.exported;});
var pv=S.controls.filter(function(c){return !c.exported;});
p.appendChild(group(W.exported,ex,"g-exp"));
if(pv.length)p.appendChild(group(W.previewOnly,pv,"g-prev"));}
function sectionPreview(){var f=$("sec");
clearTimeout(sectionPreview.t);sectionPreview.t=setTimeout(function(){
fetch("/api/section?preset="+B.preset+"&settings="+
encodeURIComponent(JSON.stringify(V))).then(function(r){
return r.text();}).then(function(h){f.srcdoc=h;});},250);}
function exportNow(){return fetch("/api/export?preset="+B.preset+
(B.section?"&section=1":"")+"&settings="+
encodeURIComponent(JSON.stringify(V))).then(function(r){
if(!r.ok)throw new Error("export "+r.status);return r.json();})
.then(function(j){$("code").value=j.html;$("bytes").textContent=
W.size+": "+j.bytes+" B";return j.html;});}
function copy(){exportNow().then(function(h){
var s=$("status");function ok(){s.textContent=W.copied;}
if(navigator.clipboard)navigator.clipboard.writeText(h).then(ok,ok);
else ok();});}
function boot(){Promise.all([get(api("/api/schema?")).then(function(r){
return r.json();}),get(api("/api/preset?")).then(function(r){
return r.json();})]).then(function(a){S=a[0];P=a[1];
S.controls.forEach(function(c){V[c.key]=c.default;});panel();
$("export").onclick=exportNow;$("copy").onclick=copy;
$("reset").onclick=function(){S.controls.forEach(function(c){
V[c.key]=c.default;});panel();if(B.section)sectionPreview();};
if(B.section){$("fx").hidden=true;$("sec").hidden=false;
sectionPreview();document.body.dataset.ready="1";return;}
gl=$("fx").getContext("webgl",{preserveDrawingBuffer:true});
if(!gl){$("fx").hidden=true;$("nogl").hidden=false;return;}
build(P.vertex,P.fragment);if(S.atlas)loadAtlas(S.atlas);
document.body.dataset.ready="1";loop();})
.catch(function(e){document.body.dataset.error=String(e);
$("nogl").textContent=String(e);$("nogl").hidden=false;});}
window.__V=V;boot();})();`;

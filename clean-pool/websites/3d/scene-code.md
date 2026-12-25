# 3D: The code for placing, contact, scroll views and posters

Cut from `room.html` and `kit.js` in
`docs/verification/clean-pool/make-3d-live/`, where it ran.

## D34. Centre a model and stand it (`height` in scene units)
```js
  const box = new THREE.Box3();
  model.traverse((o) => {
    if (o.isMesh && !skip?.test(o.material.name)) box.expandByObject(o);
  });
  const size = box.getSize(new THREE.Vector3());
  const mid = box.getCenter(new THREE.Vector3());
  const s = height / size.y;
  model.scale.setScalar(s);
  model.position.set(-mid.x * s, -box.min.y * s, -mid.z * s);
```
On a table, add the table's height to `model.position.y` afterwards, and
put the key light's target there too.

## D35. A contact patch under each object
```js
  const soft=document.createElement('canvas');soft.width=soft.height=128;
  const g=soft.getContext('2d'),r=g.createRadialGradient(64,64,6,64,64,64);
  r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(.55,'rgba(0,0,0,.4)');
  r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
  const patch=new THREE.CanvasTexture(soft);
  const touch=(x,y,z,w,d)=>{const m=new THREE.Mesh(
    new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:patch,
      transparent:true,depthWrite:false,polygonOffset:true,
      polygonOffsetFactor:-2}));
    m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);};
touch(x,surfaceY+.0015,z,width,depth);
```

## D36. Views keyed by scroll
`views` is `[p, eye, look]` rows, p from 0 to 1. Each must show something
new, not only come closer.
```js
const eye=new THREE.Vector3(),look=new THREE.Vector3(),a=new THREE.Vector3();
function move(p){
  let i=0;while(i<views.length-2&&p>views[i+1][0])i++;
  const [p0,e0,l0]=views[i],[p1,e1,l1]=views[i+1];
  const t=THREE.MathUtils.smoothstep(p,p0,p1);
  eye.fromArray(e0).lerp(a.fromArray(e1),t);
  look.fromArray(l0).lerp(a.fromArray(l1),t);
  if(phone){const near=.08*(1-Math.min(1,p/.45));look.x+=near;eye.x+=near;
    eye.sub(look).multiplyScalar(1.08+.3*Math.min(1,p/.45)).add(look);}
  camera.position.copy(eye);camera.lookAt(look);camera.updateMatrixWorld();}
const progress=()=>calm?0:(()=>{const r=track.getBoundingClientRect();
  return Math.min(1,Math.max(0,-r.top/(r.height-innerHeight||1)));})();
```

## D37. The still that stands first
```html
<picture class="still"><source media="(max-aspect-ratio:1/1)"
  srcset="still-phone.jpg"><img class="still" src="still-desktop.jpg"
  alt="A brass lantern and a tea set on a wooden chest"></picture>
```
Hide it only after a finished frame (D33). Take the stills from the page
itself under reduced motion (`room-build.cjs`).

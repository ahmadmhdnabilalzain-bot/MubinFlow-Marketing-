# 3D: A label that stays on its part

## D12. A label that stays on its part
Take a point on the part once, then place real HTML each frame:
```js
holder.worldToLocal(point);               // once
holder.localToWorld(v.copy(point)).project(camera);   // every frame
tag.style.transform = `translate(${(v.x+1)/2*canvas.clientWidth}px,
  ${(1-v.y)/2*canvas.clientHeight}px) translate(-50%,3.2rem)`;
```
A thin line from the tag to the point. A part's `Box3` centre may be far
from what you mean (our lens mesh includes the finder windows): take the
vertices nearest the camera and box those.

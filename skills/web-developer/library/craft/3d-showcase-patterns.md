# Showcase patterns: fan, spring book, frost, clay

Verified: 2026-12-14

When you need X, read from the line of Y: each pattern has its own
heading; every one has a lab demo (11 to 15).

## Evidence and honesty

Apple Siri, Umbrel and Endless Tools use baked media, not live WebGL
[S39218][S39219][S39220]. Stripe Press and Fabric were not captured in
this unit; their entries come from the pack's showcase study only.
These recipes recreate the technique, never the assets.

## 1. Fanned cards on a pinned device (Siri), demo 11

```js
const open = smooth(0, 0.5, scrollProgress());    // pin = sticky canvas
cards.forEach((c, i) => {
  const k = (i - 2) / 2;                           // -1..1
  c.position.x = k * 2.35 * open;
  c.position.y = 1.2 + 0.25 * (1 - Math.abs(k)) * open;
  c.rotation.set(0, -k * 0.35 * open, -k * 0.22 * open);
});
```

Cards are `roundedPlane` meshes with emissive picture textures. Phone:
2.35 spread becomes 1.4 and cards drop to three.

## 2. Spring-rotated bevelled books (Stripe Press), demo 12

```js
class Spring { step(dt) {
  this.v += ((this.target - this.x) * 70 - this.v * 11) * dt;
  return (this.x += this.v * dt); } }
const near = 1 - Math.min(1, Math.abs(ptr.x * 2 - (i - 1)) / 2);
book.rotation.y = ry.step(dt);   // ry.target = -0.3 + ptr.x * 0.9 * near
```

Stiffness 70, damping 11 settles in about 0.6 s without overshoot
[judgment]. Books come from [object craft](3d-object-craft.md). Phone:
no pointer, so tilt on `deviceorientation` with consent or on tap.

## 3. Wireframe sphere (Fabric), demo 13

Refused (5bc): a sphere of lines is an object drawn in code. Use a
supplied or generated model or picture.

## 4. Frosted panel stacks (Umbrel), demo 14

A real picture behind, glass in CSS:

```css
.glass { background: rgba(255,255,255,.10);
  border: 1px solid rgba(255,255,255,.28);
  backdrop-filter: blur(22px) saturate(1.5);
  box-shadow: 0 30px 60px rgba(0,0,0,.35),
    inset 0 1px rgba(255,255,255,.4); }
.g2 { transform: translate3d(-34px,-30px,-60px) rotateY(-14deg); }
```

Code draws no glow or light field (5bc): the light behind the glass is
a generated or rendered picture. Blur needs content
behind it: keep the canvas moving. Phone: one stack, blur 14 px.

## 5. Clay stills (Teenage Engineering), demo 15

Render the stills offline (`media_render`): matte `MeshStandardMaterial`
(`#efeee9`, roughness 0.88), environment 0.45, key 2.8, black ground,
no floor mirror. Ship six 640 px jpg files in a CSS grid with one
lead picture larger (no rows of equal cards) and lower-case mono labels. No
WebGL on the page, so the page costs
images only. Desktop: size each image to `(100svh - 168px) / 2` with
`object-fit: contain`, so all six tiles fit one 1440x900 viewport.
Phone: two columns.

## Failure it prevents

Live WebGL where a still would do; hand-keyed motion with no easing;
glass panels over a flat colour (the blur shows nothing).

## Sources

[S39218] Siri. [S39219] Endless Tools. [S39220] Umbrel. [S39212]
three.js r187. [showcase study](../bar/showcase-study.md) for Stripe
Press, Fabric and Teenage Engineering.

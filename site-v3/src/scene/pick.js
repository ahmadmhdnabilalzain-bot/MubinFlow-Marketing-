// Hover and tap on a lit station; the page scrolls to its section.
import * as THREE from "three";

const TARGET = ["#marketing", "#insurance"];

export function wirePicking(canvas, camera, stations, threadMat) {
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let hot = -1;
  const cast = (e) => {
    mouse.set(e.clientX / innerWidth * 2 - 1,
      -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(stations, true)[0];
    let o = hit?.object;
    while (o && o.userData.id === undefined) o = o.parent;
    return o && o.userData.id < TARGET.length ? o.userData.id : -1;
  };
  addEventListener("pointermove", (e) => {
    hot = cast(e);
    document.body.style.cursor = hot >= 0 ? "pointer" : "";
  });
  addEventListener("click", (e) => {
    const id = cast(e);
    if (id < 0 || e.target.closest("a,button,nav")) return;
    document.querySelector(TARGET[id])
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  return { update(t) {
    stations.forEach((s, i) => {
      const k = i === hot ? 1.08 : 1;
      s.scale.lerp(new THREE.Vector3(k, k, k), 0.12);
    });
  } };
}

// Soft contact shadows: depth of everything above the floor, rendered
// from below into a small target, blurred twice, drawn as a floor decal.
// Pattern from the three.js example webgl_shadow_contact (MIT).
import {
  Color, Group, Mesh, MeshBasicMaterial, MeshDepthMaterial,
  OrthographicCamera, PlaneGeometry, ShaderMaterial, WebGLRenderTarget,
} from 'three';
import { HorizontalBlurShader } from '@add/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from '@add/shaders/VerticalBlurShader.js';

export class ContactShadows extends Group {
  constructor(renderer, { size = 12, res = 512, height = 3, blur = 3,
    darkness = 1.6, opacity = 0.7 } = {}) {
    super();
    this.renderer = renderer;
    this.blur = blur;
    this.hide = []; // meshes to skip in the depth pass (mirror floor)
    this.rt = new WebGLRenderTarget(res, res);
    this.rtBlur = new WebGLRenderTarget(res, res);
    const geo = new PlaneGeometry(size, size).rotateX(Math.PI / 2);
    this.plane = new Mesh(geo, new MeshBasicMaterial({
      map: this.rt.texture, opacity, transparent: true, depthWrite: false,
    }));
    this.plane.scale.y = -1;
    this.add(this.plane);
    const h = size / 2;
    this.cam = new OrthographicCamera(-h, h, h, -h, 0, height);
    this.cam.rotation.x = Math.PI / 2;
    this.add(this.cam);
    this.depth = new MeshDepthMaterial();
    this.depth.depthTest = this.depth.depthWrite = false;
    this.grade = gradeMaterial(darkness);
    this.blurPlane = new Mesh(geo);
    this.blurPlane.visible = false;
    this.add(this.blurPlane);
    this.hMat = new ShaderMaterial(HorizontalBlurShader);
    this.vMat = new ShaderMaterial(VerticalBlurShader);
    this.hMat.depthTest = this.vMat.depthTest = false;
  }

  // Call after objects move. Cheap at 512 px; use 256 on phones.
  render(scene) {
    const r = this.renderer;
    const bg = scene.background, vis = this.plane.visible;
    const alpha = r.getClearAlpha();
    const colour = r.getClearColor(new Color());
    const hidden = this.hide.filter((o) => o.visible);
    hidden.forEach((o) => { o.visible = false; });
    r.setClearColor(0x000000, 0);
    scene.background = null;
    scene.overrideMaterial = this.depth;
    this.plane.visible = false;
    r.setRenderTarget(this.rtBlur);
    r.clear();
    r.render(scene, this.cam);
    scene.overrideMaterial = null;
    this.plane.visible = vis;
    // The depth picture, grey and bright when near, as shadow alpha.
    this.blurPlane.visible = true;
    this.blurPlane.material = this.grade;
    this.grade.uniforms.tDepth.value = this.rtBlur.texture;
    r.setRenderTarget(this.rt);
    r.render(this.blurPlane, this.cam);
    this.pass(this.blur);
    this.pass(this.blur * 0.4);
    r.setRenderTarget(null);
    r.setClearColor(colour, alpha);
    hidden.forEach((o) => { o.visible = true; });
    scene.background = bg;
  }

  pass(amount) {
    const r = this.renderer, k = amount / 256;
    this.blurPlane.visible = true;
    this.blurPlane.material = this.hMat;
    this.hMat.uniforms.tDiffuse.value = this.rt.texture;
    this.hMat.uniforms.h.value = k;
    r.setRenderTarget(this.rtBlur);
    r.render(this.blurPlane, this.cam);
    this.blurPlane.material = this.vMat;
    this.vMat.uniforms.tDiffuse.value = this.rtBlur.texture;
    this.vMat.uniforms.v.value = k;
    r.setRenderTarget(this.rt);
    r.render(this.blurPlane, this.cam);
    this.blurPlane.visible = false;
  }
}

function gradeMaterial(darkness) {
  return new ShaderMaterial({
    uniforms: { tDepth: { value: null }, darkness: { value: darkness } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix
          * vec4( position, 1.0 );
      }`,
    fragmentShader: `
      uniform sampler2D tDepth;
      uniform float darkness;
      varying vec2 vUv;
      void main() {
        float depth = texture2D( tDepth, vUv ).g;
        gl_FragColor = vec4( vec3( 0.0 ), min( 1.0, depth * darkness ) );
      }`,
    depthTest: false, depthWrite: false,
  });
}

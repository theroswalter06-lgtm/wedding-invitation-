import * as THREE from "three";
import { clamp01, disposeScene, goldRoom, makeRenderer, smooth } from "./kit";

/** A comfort-fit band: rounded outside, gently domed inside. */
function band(radius: number, width: number, thick: number) {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    pts.push(new THREE.Vector2(radius + Math.sign(c) * Math.abs(c) ** 0.75 * thick * (c > 0 ? 1 : 0.55), Math.sign(s) * Math.abs(s) ** 0.7 * width));
  }
  return new THREE.LatheGeometry(pts, 120).rotateX(Math.PI / 2);
}

export function createRings(canvas: HTMLCanvasElement, progress: () => number) {
  const renderer = makeRenderer(canvas, 2);
  const scene = new THREE.Scene();
  scene.environment = goldRoom(renderer);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  const yellow = new THREE.MeshStandardMaterial({ color: "#eab65c", metalness: 1, roughness: 0.13, envMapIntensity: 1.15 });
  const rose = new THREE.MeshStandardMaterial({ color: "#f2c9a0", metalness: 1, roughness: 0.1, envMapIntensity: 1.15 });
  const diamond = new THREE.MeshStandardMaterial({ color: "#eef4ff", metalness: 0.55, roughness: 0.02, flatShading: true, envMapIntensity: 1.9, emissive: "#a9bbd6", emissiveIntensity: 0.38 });

  const his = new THREE.Group(), hers = new THREE.Group(), pair = new THREE.Group();
  his.add(new THREE.Mesh(band(1, 0.17, 0.085), yellow));
  hers.add(new THREE.Mesh(band(0.9, 0.1, 0.07), rose));
  // brilliant cut: table, crown, girdle, pavilion
  const stone = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.13], [0.13, 0.13], [0.235, 0.045], [0.235, 0.02], [0.001, -0.2]].map(([x, y]) => new THREE.Vector2(x, y)), 10).toNonIndexed(), diamond);
  stone.geometry.computeVertexNormals(); stone.position.y = 1.2; hers.add(stone);
  const prong = new THREE.CylinderGeometry(0.016, 0.024, 0.29, 8);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4, p = new THREE.Mesh(prong, rose);
    p.position.set(Math.cos(a) * 0.165, 1.1, Math.sin(a) * 0.165); p.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42); hers.add(p);
  }
  pair.add(his, hers); scene.add(pair);
  const key = new THREE.DirectionalLight("#fff0d2", 3); key.position.set(3, 5, 6); scene.add(key);
  const spark = new THREE.PointLight("#ffffff", 14, 8); scene.add(spark);

  let raf = 0, visible = false, lastW = 0, lastH = 0, p = 0;
  const frame = (now: number) => {
    if (!visible) return;
    raf = requestAnimationFrame(frame);
    const w = canvas.clientWidth, h = canvas.clientHeight, t = now / 1000;
    if (w !== lastW || h !== lastH) { lastW = w; lastH = h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    p += (progress() - p) * 0.09;
    const join = smooth(clamp01(p / 0.5)), apart = 1 - join;
    // two rings travel in from either side and link as the section scrolls into view
    his.position.set(-0.55 - apart * 2.6, -0.06 + apart * 0.7, apart * -1.5);
    hers.position.set(0.55 + apart * 2.6, 0.02 - apart * 0.5, apart * -1);
    his.rotation.set(0.12 + apart * 2, -0.5 - apart * 5, 0.1);
    hers.rotation.set(-0.1 - apart * 1.6, 0.72 + apart * 5, -0.16);
    pair.rotation.set(0.14 + Math.sin(t * 0.7) * 0.06, Math.sin(t * 0.5) * 0.38 + (p - 0.5) * 0.9, 0);
    pair.position.y = Math.sin(t * 0.9) * 0.05 - 0.08;
    spark.position.set(Math.sin(t * 1.3) * 2.5, 2.4, 2.5 + Math.cos(t) * 1);
    camera.position.set(0, 0.25, 5.5); camera.lookAt(0, 0.08, 0);
    renderer.render(scene, camera);
  };
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting === visible) return;
    visible = e.isIntersecting; cancelAnimationFrame(raf);
    if (visible) raf = requestAnimationFrame(frame);
  }, { rootMargin: "80px" });
  io.observe(canvas);
  return () => { io.disconnect(); visible = false; cancelAnimationFrame(raf); disposeScene(scene, renderer); };
}

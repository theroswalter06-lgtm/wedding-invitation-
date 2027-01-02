import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { clamp01, disposeScene, goldRoom, makeRenderer, smooth } from "./kit";

/** Seconds from the doors unlatching to the white-out at the end of the aisle. */
export const FLIGHT = 6.4;

const W = 2.6;       // width of one door leaf
const SPRING = 6.4;  // height where the arch begins
const FOV = 42;

// small seeded random, so the flowers fall in the same pleasing places every time
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** Half of an arched doorway, seam at x=0 and hinge at x=W, shrunk by `i` on every side. */
function leafShape(i: number, y0: number) {
  const r = W - i, s = new THREE.Shape();
  s.moveTo(i, y0); s.lineTo(r, y0); s.lineTo(r, SPRING);
  s.absarc(0, SPRING, r, 0, Math.acos(i / r), false);
  s.lineTo(i, y0);
  return s;
}
function rectShape(x0: number, y0: number, x1: number, y1: number) {
  const s = new THREE.Shape();
  s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.lineTo(x0, y0);
  return s;
}
const bevel = (depth: number, b = 0.03) => ({ depth, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 28 });
function ring(outer: THREE.Shape, inner: THREE.Shape, depth: number, b = 0.03) {
  outer.holes.push(new THREE.Path(inner.getPoints(28)));
  return new THREE.ExtrudeGeometry(outer, bevel(depth, b));
}

/** The gold scrollwork of the original doors, raised into real relief. */
function carving() {
  const half = "M150 96C150 170 92 150 96 206C100 244 146 232 138 208C132 192 112 200 120 212M150 140C132 200 66 230 70 310C73 372 140 378 138 330C136 300 98 304 102 330M150 290C150 360 90 396 96 446C102 476 148 466 138 444M96 206C70 196 58 168 76 152C92 142 104 158 94 166M70 310C48 296 46 262 66 254M102 420C76 424 56 402 66 386C78 374 92 390 80 396";
  const centre = "M150 84l9 22-9 22-9-22zM150 248c15 20 15 38 0 62-15-24-15-42 0-62zM150 436l10 18-10 24-10-24z";
  const parse = (d: string) => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths[0];
  const parts: THREE.BufferGeometry[] = [];
  for (const sub of parse(half).subPaths) {
    for (const m of [1, -1]) {
      const pts = sub.getPoints(7).map((p) => new THREE.Vector3((p.x - 150) * m, 280 - p.y, 0));
      parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 2, 2.6, 6));
    }
  }
  const leaf = parse("M0 0C9-12 24-13 31-5C20-6 10-2 0 0Z");
  for (const [x, y, r] of [[120,150,-140],[92,238,-100],[116,268,-40],[84,352,-150],[112,394,-60],[126,180,-60]]) {
    for (const m of [1, -1]) {
      const g = new THREE.ExtrudeGeometry(leaf.toShapes(), { ...bevel(1.5, 1), curveSegments: 5 });
      g.rotateX(Math.PI); g.rotateZ((-r * Math.PI) / 180); g.translate(x - 150, 280 - y, 1);
      if (m < 0) g.rotateY(Math.PI).translate(0, 0, 3);
      parts.push(g);
    }
  }
  for (const s of parse(centre).toShapes()) {
    const g = new THREE.ExtrudeGeometry(s, { ...bevel(3, 2), curveSegments: 6 });
    g.rotateX(Math.PI); g.translate(-150, 280, 3); parts.push(g);
  }
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)))!;
}

function woodTexture() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 512;
  const x = c.getContext("2d")!;
  x.fillStyle = "#6b1f24"; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 260; i++) {
    x.strokeStyle = rnd() > 0.5 ? `rgba(20,2,5,${0.1 + rnd() * 0.25})` : `rgba(190,90,70,${rnd() * 0.16})`;
    x.lineWidth = 0.5 + rnd() * 2;
    const px = rnd() * 256, w = rnd() * 10 - 5;
    x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + w, 170, px - w, 340, px + w / 2, 512); x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.4, 0.14);
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const x = c.getContext("2d")!, g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,246,220,1)"); g.addColorStop(0.12, "rgba(255,214,140,.85)");
  g.addColorStop(0.4, "rgba(255,160,70,.2)"); g.addColorStop(1, "rgba(255,140,60,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

/** A rose window over tall panes, jewel colours fading to daylight in the centre. */
function stainedGlass() {
  const c = document.createElement("canvas"); c.width = 320; c.height = 1024;
  const x = c.getContext("2d")!, jewels = ["#a3152f", "#d98a2b", "#7a1d4d", "#e8b04a", "#c4455a", "#f0cf8a"];
  x.fillStyle = "#ffd894"; x.fillRect(0, 0, 320, 1024);
  for (let r = 0; r < 16; r++) for (let k = 0; k < 4; k++) {
    x.fillStyle = jewels[(r * 3 + k * 2) % 6];
    for (const half of [0, 1]) { x.globalAlpha = half ? 0.9 : 0.65; x.beginPath(); x.moveTo(k * 80 + 40, r * 64); x.lineTo(k * 80 + (half ? 80 : 0), r * 64 + 32); x.lineTo(k * 80 + 40, r * 64 + 64); x.fill(); }
  }
  for (let k = 0; k < 12; k++) for (const [r0, r1, o] of [[34, 78, 0], [80, 132, 2]]) {
    x.globalAlpha = 1; x.fillStyle = jewels[(k + o) % 6]; x.beginPath();
    x.arc(160, 330, r1, (k / 12) * 6.283, ((k + 1) / 12) * 6.283); x.arc(160, 330, r0, ((k + 1) / 12) * 6.283, (k / 12) * 6.283, true); x.fill();
  }
  const g = x.createRadialGradient(160, 560, 10, 160, 560, 520);
  g.addColorStop(0, "rgba(255,246,222,.8)"); g.addColorStop(0.35, "rgba(255,232,180,.3)"); g.addColorStop(1, "rgba(255,210,130,0)");
  x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, 320, 1024);
  x.strokeStyle = "#4a1a12"; x.lineWidth = 5;
  for (const r of [33, 79, 133]) { x.beginPath(); x.arc(160, 330, r, 0, 6.3); x.stroke(); }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.283; x.beginPath(); x.moveTo(160 + Math.cos(a) * 33, 330 + Math.sin(a) * 33); x.lineTo(160 + Math.cos(a) * 133, 330 + Math.sin(a) * 133); x.stroke(); }
  x.lineWidth = 7; for (const px of [107, 213]) { x.beginPath(); x.moveTo(px, 463); x.lineTo(px, 1024); x.stroke(); }
  for (let y = 560; y < 1024; y += 116) { x.beginPath(); x.moveTo(0, y); x.lineTo(320, y); x.stroke(); }
  x.lineWidth = 16; x.strokeRect(0, 0, 320, 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function petalGeometry(cup: number, seg = 3) {
  const g = new THREE.PlaneGeometry(1, 1, seg, seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) * 2, v = p.getY(i) + 0.5; // v: 0 at the base, 1 at the lip
    const width = Math.sin(Math.PI * (0.16 + v * 0.62)) * 0.55;
    p.setXYZ(i, u * width, v, (u * u * 0.28 + Math.sin(v * 2.4) * 0.18) * cup);
  }
  g.computeVertexNormals();
  return g;
}

function roseGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 15; i++) {
    const t = i / 14, g = petalGeometry(-1.1);
    const s = 0.42 + t * 0.5;
    g.scale(s * 1.15, s, s);
    g.rotateX(-(0.05 + t * t * 1.15)); g.translate(0, 0, -(0.02 + t * 0.16));
    g.rotateY(i * 2.4);
    const shade = 0.5 + t * 0.55, col = new Float32Array(g.attributes.position.count * 3).fill(shade);
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    parts.push(g);
  }
  return mergeGeometries(parts)!;
}

function curtainGeometry() {
  const g = new THREE.PlaneGeometry(1, 13, 70, 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, y = p.getY(i) + 6.5; // u: 0 at the outer edge
    const d = (y - 3.7) / (y > 3.7 ? 7 : 3.2);
    const gather = 0.3 + 0.7 * Math.min(1, Math.pow(Math.abs(d), 0.75));
    p.setXYZ(i, u * gather, y, (Math.sin(u * 42) * 0.13 + Math.sin(u * 17 + y * 0.25) * 0.09) * (0.6 + gather * 0.6));
  }
  g.computeVertexNormals();
  return g;
}

export type Chapel = { open(onWhite: () => void, onDone: () => void): void; dispose(): void };

export function createChapel(canvas: HTMLCanvasElement): Chapel {
  seed = 7;
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#14020a");
  scene.fog = new THREE.Fog("#3a0d14", 16, 60);
  scene.environment = goldRoom(renderer);
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 90);

  const gold = new THREE.MeshStandardMaterial({ color: "#d9a650", metalness: 1, roughness: 0.27, envMapIntensity: 1.7 });
  const wood = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.5, metalness: 0.1 });
  const plaster = new THREE.MeshStandardMaterial({ color: "#2c0611", roughness: 0.9, envMapIntensity: 0.6 });
  const stone = new THREE.MeshStandardMaterial({ color: "#b8946a", roughness: 0.75 });
  const velvet = new THREE.MeshStandardMaterial({ color: "#7a0f26", roughness: 0.78, side: THREE.DoubleSide });
  const marble = new THREE.MeshStandardMaterial({ color: "#3b1418", roughness: 0.18, metalness: 0.35 });
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = scene) => { const o = new THREE.Mesh(g, m); parent.add(o); return o; };

  /* ---------- doors ---------- */
  const scrolls = carving(); // about 400 units tall
  const hinges: THREE.Group[] = [];
  const goldParts = [
    ring(leafShape(0.1, 0.12), leafShape(0.17, 0.19), 0.04),
    ring(leafShape(0.32, 3.15), leafShape(0.42, 3.25), 0.07),
    ring(rectShape(0.32, 0.35, W - 0.32, 2.9), rectShape(0.42, 0.45, W - 0.42, 2.8), 0.07),
    scrolls.clone().scale(0.0088, 0.0088, 0.0088).translate(W / 2, 5.15, 0),
    scrolls.clone().scale(0.0055, 0.0055, 0.0055).rotateZ(Math.PI / 2).translate(W / 2, 1.62, 0),
  ].map((g) => (g.index ? g.toNonIndexed() : g));
  scrolls.dispose();
  const doorGold = mergeGeometries(goldParts)!.translate(-W, 0, 0.15);
  const slab = new THREE.ExtrudeGeometry(leafShape(0.012, 0.02), bevel(0.26, 0.02)).translate(-W, 0, -0.14);
  const handle = mergeGeometries([
    new THREE.TorusGeometry(0.16, 0.028, 10, 28).translate(0, -0.16, 0.09),
    new THREE.SphereGeometry(0.075, 16, 12).translate(0, 0, 0.06),
    new THREE.CylinderGeometry(0.13, 0.15, 0.05, 20).rotateX(Math.PI / 2),
  ])!.translate(0.2 - W, 3.95, 0.2);
  for (const side of [1, -1]) {
    const mirror = new THREE.Group(); mirror.scale.x = side; scene.add(mirror);
    const hinge = new THREE.Group(); hinge.position.x = W; mirror.add(hinge); hinges.push(hinge);
    add(slab, wood, hinge); add(doorGold, gold, hinge); add(handle, gold, hinge);
  }

  /* ---------- wall around the doors ---------- */
  const arch = (grow: number) => {
    const s = new THREE.Shape(), r = W + grow;
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, SPRING); s.absarc(0, SPRING, r, 0, Math.PI, false); s.lineTo(-r, 0);
    return s;
  };
  const wall = rectShape(-26, 0, 26, 18);
  wall.holes.push(new THREE.Path(arch(0).getPoints(40)));
  add(new THREE.ExtrudeGeometry(wall, { depth: 0.8, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -0.5), plaster);
  add(ring(arch(0.2), arch(0.03), 0.14), gold).position.z = 0.3;
  add(ring(arch(0.62), arch(0.54), 0.06), gold).position.z = 0.3;
  for (const s of [-1, 1]) for (const [x0, x1] of [[4.1, 7.2], [7.7, 10.8]]) {
    add(ring(rectShape(x0, 1, x1, 9.6), rectShape(x0 + 0.08, 1.08, x1 - 0.08, 9.52), 0.04), gold).position.set(s < 0 ? -(x0 + x1) : 0, 0, 0.3);
  }

  /* ---------- floor and aisle ---------- */
  add(new THREE.PlaneGeometry(60, 80).rotateX(-Math.PI / 2).translate(0, 0, -18), marble);
  add(new THREE.PlaneGeometry(2.3, 62).rotateX(-Math.PI / 2).translate(0, 0.02, -9), new THREE.MeshStandardMaterial({ color: "#5e0517", roughness: 1, envMapIntensity: 0.25 }));
  for (const x of [-1.2, 1.2]) add(new THREE.BoxGeometry(0.07, 0.03, 62).translate(x, 0.02, -9), gold);

  /* ---------- nave ---------- */
  const dummy = new THREE.Object3D();
  const scatter = (g: THREE.BufferGeometry, m: THREE.Material, n: number, place: (i: number, o: THREE.Object3D) => void) => {
    const inst = new THREE.InstancedMesh(g, m, n);
    for (let i = 0; i < n; i++) { dummy.position.set(0, 0, 0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); place(i, dummy); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix); }
    inst.frustumCulled = false; scene.add(inst); return inst;
  };
  const BAYS = 8, bayZ = (i: number) => -3.5 - Math.floor(i / 2) * 4, sideX = (i: number) => (i % 2 ? 1 : -1);
  scatter(new THREE.CylinderGeometry(0.3, 0.34, 6.4, 18).translate(0, 3.2, 0), stone, BAYS * 2, (i, o) => o.position.set(sideX(i) * 4.3, 0, bayZ(i)));
  scatter(mergeGeometries([new THREE.CylinderGeometry(0.52, 0.32, 0.4, 18).translate(0, 6.4, 0), new THREE.CylinderGeometry(0.4, 0.5, 0.35, 18).translate(0, 0.17, 0)])!, gold, BAYS * 2, (i, o) => o.position.set(sideX(i) * 4.3, 0, bayZ(i)));
  // pointed ribs: two arcs that meet above the aisle
  const rib = mergeGeometries([1, -1].map((s) => new THREE.TorusGeometry(6.4, 0.17, 8, 24, Math.acos(2.1 / 6.4)).rotateY(s < 0 ? Math.PI : 0).translate(-2.1 * s, 6.5, 0)))!;
  scatter(rib, stone, BAYS, (i, o) => o.position.set(0, 0, -3.5 - i * 4));
  for (const s of [-1, 1]) add(new THREE.PlaneGeometry(40, 16).rotateY(-s * Math.PI / 2).translate(s * 6.2, 8, -19), plaster);
  // tall glowing windows
  const lancet = new THREE.Shape();
  lancet.moveTo(-0.7, 0); lancet.lineTo(0.7, 0); lancet.lineTo(0.7, 3.4); lancet.quadraticCurveTo(0.6, 4.7, 0, 5.3); lancet.quadraticCurveTo(-0.6, 4.7, -0.7, 3.4);
  const glass = new THREE.MeshBasicMaterial({ color: "#ffcf8a", fog: true });
  scatter(new THREE.ShapeGeometry(lancet), glass, (BAYS - 1) * 2, (i, o) => { o.position.set(sideX(i) * 6.1, 1.9, bayZ(i) - 2); o.rotation.y = -sideX(i) * Math.PI / 2; });
  // pews
  const pew = mergeGeometries([new THREE.BoxGeometry(2.1, 0.1, 0.55).translate(0, 0.55, 0), new THREE.BoxGeometry(2.1, 0.8, 0.09).translate(0, 0.85, 0.27), new THREE.BoxGeometry(0.1, 1.35, 0.7).translate(-1.05, 0.67, 0.03), new THREE.BoxGeometry(0.1, 1.35, 0.7).translate(1.05, 0.67, 0.03)])!;
  scatter(pew, wood, 28, (i, o) => o.position.set(sideX(i) * 2.8, 0, -4.4 - Math.floor(i / 2) * 2));

  /* ---------- roses ---------- */
  const roseMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, side: THREE.DoubleSide });
  const tones = ["#b3122f", "#8c0f28", "#f3dfc4", "#e9b9a6", "#fff3e2", "#6d0d22"].map((c) => new THREE.Color(c));
  const around: [number, number, number, number][] = []; // x, y, z, size
  const legs = SPRING, arc = Math.PI * (W + 0.38), run = legs * 2 + arc;
  for (let i = 0; i < 116; i++) {
    const d = (i / 115) * run, j = () => (rnd() - 0.5) * 0.42, r = W + 0.38;
    let x: number, y: number;
    if (d < legs) { x = -r; y = d; } else if (d > legs + arc) { x = r; y = run - d; } else { const a = Math.PI - (d - legs) / (W + 0.38); x = Math.cos(a) * r; y = SPRING + Math.sin(a) * r; }
    around.push([x + j(), y + j(), 0.42 + rnd() * 0.2, 0.26 + rnd() * 0.2]);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const a = rnd() * 6.3, r = rnd() * 0.75; around.push([s * 3.15 + Math.cos(a) * r, 0.15 + rnd() * 0.9 * (1 - r / 1.2), 0.8 + Math.sin(a) * r * 0.6, 0.3 + rnd() * 0.22]); }
  for (let i = 0; i < 28; i++) for (let k = 0; k < 6; k++) around.push([sideX(i) * (1.66 + rnd() * 0.15), 1.15 + rnd() * 0.45, -4.3 - Math.floor(i / 2) * 2 + (rnd() - 0.5) * 0.5, 0.19 + rnd() * 0.1]);
  const roses = scatter(roseGeometry(), roseMat, around.length, (i, o) => {
    const [x, y, z, s] = around[i];
    o.position.set(x, y, z); o.scale.setScalar(s);
    o.rotation.set(Math.PI / 2 + (rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9, rnd() * 6.3, "ZXY");
  });
  around.forEach((_, i) => roses.setColorAt(i, tones[Math.floor(rnd() * tones.length)]));
  const leafMat = new THREE.MeshStandardMaterial({ color: "#3c4a22", roughness: 0.7, side: THREE.DoubleSide });
  scatter(petalGeometry(0.6), leafMat, 190, (i, o) => {
    const [x, y, z, s] = around[i % 168];
    o.position.set(x, y, z - 0.1); o.scale.set(s * 0.8, s * 1.9, s); o.rotation.set((rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9, rnd() * 6.3);
  });

  /* ---------- candles ---------- */
  const spots: THREE.Vector3[] = [];
  for (let i = 0; i < 14; i++) for (const k of [-1, 0, 1]) spots.push(new THREE.Vector3(sideX(i) * 3.5 + k * 0.17, k ? 2.25 : 2.5, -3.2 - Math.floor(i / 2) * 4));
  for (const s of [-1, 1]) for (const [x, h, z] of [[2.2, 0.75, 1.9], [2.5, 1.15, 1.7], [2.75, 0.55, 2.05], [4.5, 1.3, 1.2], [4.8, 0.8, 1.5]]) spots.push(new THREE.Vector3(s * x, h, z));
  scatter(new THREE.CylinderGeometry(0.055, 0.06, 1, 10).translate(0, -0.5, 0), new THREE.MeshStandardMaterial({ color: "#fff1d6", roughness: 0.5, emissive: "#ff9a4a", emissiveIntensity: 0.25 }), spots.length, (i, o) => { o.position.copy(spots[i]); o.position.y -= 0.07; o.scale.y = i < 42 ? 0.45 : spots[i].y - 0.07; });
  scatter(new THREE.CylinderGeometry(0.035, 0.05, 1.85, 8).translate(0, 0.92, 0), gold, 14, (i, o) => o.position.set(sideX(i) * 3.5, 0, -3.2 - Math.floor(i / 2) * 4));
  const glow = glowTexture();
  const flames = [0, 1, 2].map((k) => {
    const pts = new THREE.Points(new THREE.BufferGeometry().setFromPoints(spots.filter((_, i) => i % 3 === k)),
      new THREE.PointsMaterial({ map: glow, size: 1.1, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    pts.frustumCulled = false; scene.add(pts); return pts;
  });

  /* ---------- the light at the end of the aisle, and the line of light between the doors ---------- */
  const flare = (w: number, h: number, pos: [number, number, number], opacity: number) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    s.scale.set(w, h, 1); s.position.set(...pos); scene.add(s); return s;
  };
  const stained = stainedGlass(), opening = new THREE.ShapeGeometry(lancet, 20);
  { // map the picture onto the window shape
    const p = opening.attributes.position, uv = opening.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 0.7) / 1.4, p.getY(i) / 5.3);
  }
  const glassPicture = new THREE.MeshBasicMaterial({ map: stained, fog: false, toneMapped: false, color: "#ffe9d0" });
  add(opening.clone().scale(2.5, 1.75, 1), glassPicture).position.set(0, 0.6, -36);
  for (const s of [-1, 1]) add(opening.clone().scale(1.4, 1.3, 1), glassPicture).position.set(s * 3.3, 0.8, -36.1);
  opening.dispose();
  add(new THREE.PlaneGeometry(14, 18).translate(0, 8, -36.6), plaster);
  const halo = flare(22, 22, [0, 5, -34], 0.34);
  const seam = flare(0.9, 15, [0, 4.4, 0.25], 0.5);

  /* ---------- curtains ---------- */
  const curtainGeo = curtainGeometry();
  const tie = new THREE.TorusGeometry(0.24, 0.07, 8, 20).rotateX(Math.PI / 2);
  const curtains = [1, -1].map((s) => {
    const g = new THREE.Group(); g.scale.x = s; g.position.z = 2.6; scene.add(g);
    add(curtainGeo, velvet, g); const t = add(tie, gold, g); t.position.set(0.17, 3.7, 0); return g;
  });

  /* ---------- petals ---------- */
  const petalMat = new THREE.MeshStandardMaterial({ color: "#c2183a", roughness: 0.6, side: THREE.DoubleSide });
  const petals = Array.from({ length: 130 }, (_, i) => ({ x: (rnd() - 0.5) * 9, y: rnd() * 11, z: i < 45 ? 1 + rnd() * 8 : -rnd() * 30, s: 0.1 + rnd() * 0.12, v: 0.35 + rnd() * 0.5, p: rnd() * 6.3 }));
  const petalMesh = scatter(petalGeometry(1.2), petalMat, petals.length, () => {});

  /* ---------- lights ---------- */
  const key = new THREE.DirectionalLight("#ffe2b8", 2.1); key.position.set(-5, 11, 12); scene.add(key);
  const fill = new THREE.PointLight("#ff8a4a", 26, 14, 1.6); fill.position.set(0, 2, 5); scene.add(fill);
  const inner = new THREE.PointLight("#ffc27a", 62, 30, 1.35); inner.position.set(0, 5, -7); scene.add(inner);
  const far = new THREE.PointLight("#ffc98a", 70, 40, 1.35); far.position.set(0, 7, -25); scene.add(far);

  /* ---------- camera and loop ---------- */
  let startZ = 14, raf = 0, started = 0, white = false, finished = false;
  let onWhite = () => {}, onDone = () => {};
  const look = new THREE.Vector3(), aim = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  const tan = Math.tan((FOV * Math.PI) / 360);
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    startZ = Math.max(13.6, 6.3 / camera.aspect / 2 / tan);
    const half = (startZ - 2.6) * tan * camera.aspect;
    curtains.forEach((c, i) => { const s = i ? -1 : 1; c.scale.x = -s * Math.min(4.2, half * 0.62); c.position.x = s * (half + 0.05); c.userData.x = c.position.x; });
  };
  const onMove = (e: PointerEvent) => { aim.x = (e.clientX / innerWidth) * 2 - 1; aim.y = (e.clientY / innerHeight) * 2 - 1; };
  const onTilt = (e: DeviceOrientationEvent) => { if (e.gamma != null && e.beta != null) { aim.x = Math.max(-1, Math.min(1, e.gamma / 28)); aim.y = Math.max(-1, Math.min(1, (e.beta - 45) / 35)); } };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000, f = started ? (now - started) / 1000 : 0;
    eased.x += (aim.x - eased.x) * 0.05; eased.y += (aim.y - eased.y) * 0.05;
    const swing = smooth((f - 0.25) / 2.7), walk = smooth((f - 0.5) / (FLIGHT - 0.1)), calm = 1 - walk;
    // leaves settle with a tiny overshoot, like heavy doors on old hinges
    hinges.forEach((h) => { h.rotation.y = -(swing * 1.72 + Math.sin(clamp01((f - 2.6) / 1.4) * Math.PI) * 0.045); });
    curtains.forEach((c, i) => { c.position.x = c.userData.x + (i ? -1 : 1) * swing * 2.4; c.rotation.y = Math.sin(t * 0.7 + i) * 0.02; });
    camera.position.set(
      (eased.x * 0.75 + Math.sin(t * 0.35) * 0.22) * calm + Math.sin(f * 2.1) * 0.05 * Math.sin(walk * Math.PI),
      4.9 - walk * 1.7 - eased.y * 0.4 * calm + Math.abs(Math.sin(f * 2.1)) * 0.05 * Math.sin(walk * Math.PI),
      startZ + Math.sin(t * 0.28) * 0.25 * calm - walk * (startZ + 27));
    look.set(eased.x * 0.1, 4.75 + walk * 0.4, camera.position.z - 14); camera.lookAt(look);
    flames.forEach((p, i) => { const m = p.material as THREE.PointsMaterial; m.opacity = 0.78 + Math.sin(t * (7 + i * 2.3) + i) * 0.12; m.size = 1.1 + Math.sin(t * (9 - i) + i * 2) * 0.07; });
    (seam.material as THREE.SpriteMaterial).opacity = (0.5 + Math.sin(t * 1.3) * 0.12) * (1 - clamp01((f - 0.4) * 1.2)) + Math.sin(clamp01(f / 1.2) * Math.PI) * 0.5;
    halo.scale.setScalar(22 + walk * 24);
    fill.intensity = 24 + Math.sin(t * 8) * 1.6 + Math.sin(t * 13) * 1.1;
    petals.forEach((p, i) => {
      const y = (((p.y - t * p.v) % 11) + 11) % 11;
      dummy.position.set(p.x + Math.sin(t * 0.8 + p.p) * 0.45, y, p.z); dummy.scale.setScalar(p.s);
      dummy.rotation.set(t * p.v * 2.2 + p.p, t * 0.9 + p.p, Math.sin(t + p.p)); dummy.updateMatrix(); petalMesh.setMatrixAt(i, dummy.matrix);
    });
    petalMesh.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    if (started && f > FLIGHT - 1.5 && !white) { white = true; onWhite(); }
    if (started && f > FLIGHT && !finished) { finished = true; onDone(); }
  };

  resize();
  addEventListener("resize", resize); addEventListener("pointermove", onMove); addEventListener("deviceorientation", onTilt);
  renderer.compile(scene, camera);
  raf = requestAnimationFrame(frame);
  return {
    open(w, d) { onWhite = w; onDone = d; started = performance.now(); },
    dispose() {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize); removeEventListener("pointermove", onMove); removeEventListener("deviceorientation", onTilt);
      disposeScene(scene, renderer);
    },
  };
}

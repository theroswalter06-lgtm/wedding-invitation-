import * as THREE from "three";

/** Warm "candle-lit studio" used for reflections, so gold looks like metal rather than yellow paint. */
export function goldRoom(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  const disposables: { dispose(): void }[] = [];
  const panel = (w: number, h: number, pos: [number, number, number], color: string, power: number) => {
    const g = new THREE.PlaneGeometry(w, h);
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide });
    const p = new THREE.Mesh(g, m);
    p.position.set(...pos); p.lookAt(0, 0, 0); room.add(p); disposables.push(g, m);
  };
  const g = new THREE.SphereGeometry(20, 16, 12), m = new THREE.MeshBasicMaterial({ color: "#2a0d10", side: THREE.BackSide });
  room.add(new THREE.Mesh(g, m)); disposables.push(g, m);
  panel(9, 4, [0, 9, 3], "#fff0d0", 7);
  panel(2.5, 9, [-9, 2, 4], "#ffd9a0", 6);
  panel(2.5, 9, [9, 2, 2], "#ffe9c8", 5);
  panel(6, 2, [2, -2, 10], "#ffb37a", 2.5);
  panel(7, 3, [0, 3, -10], "#ffc27a", 3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.03);
  pmrem.dispose(); disposables.forEach((d) => d.dispose());
  return target.texture;
}

/** Throws when the device has no WebGL; callers fall back to the CSS version. */
export function makeRenderer(canvas: HTMLCanvasElement, maxRatio = 1.75) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(devicePixelRatio, maxRatio));
  r.toneMapping = THREE.ACESFilmicToneMapping;
  return r;
}

export function disposeScene(scene: THREE.Scene, renderer: THREE.WebGLRenderer) {
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    mesh.geometry?.dispose();
    for (const m of [mesh.material].flat().filter(Boolean) as THREE.MeshStandardMaterial[]) { m.map?.dispose(); m.dispose(); }
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
  });
  scene.environment?.dispose();
  renderer.dispose(); renderer.forceContextLoss();
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => { const t = clamp01(v); return t * t * t * (t * (t * 6 - 15) + 10); };

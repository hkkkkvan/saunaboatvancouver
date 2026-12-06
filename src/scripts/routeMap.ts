// Stylised 3D route map: Port Moody → Burrard Inlet → Indian Arm.
// Geography is approximate (hand-traced centrelines), for illustration only.
import * as THREE from 'three';
import gsap from 'gsap';
import type { Voyage } from '../data/site';

type LL = [number, number];
const LAT0 = 49.36, LON0 = -122.9;
const KX = 111.32 * Math.cos((LAT0 * Math.PI) / 180), KZ = 111.2;
const toXZ = ([lat, lon]: LL) => new THREE.Vector2((lon - LON0) * KX, -(lat - LAT0) * KZ);

// Water centrelines with half-widths in km.
const ARM: [number, number, number][] = [
  [49.2812, -122.83, 0.28], [49.2835, -122.85, 0.32], [49.2875, -122.866, 0.38], [49.2925, -122.885, 0.45], [49.2965, -122.902, 0.55],
  [49.2995, -122.92, 0.7], [49.301, -122.94, 0.8], [49.3, -122.96, 0.9], [49.297, -122.985, 1.0], [49.293, -123.02, 1.1],
];
const INDIAN: [number, number, number][] = [
  [49.2995, -122.925, 0.6], [49.31, -122.927, 0.6], [49.32, -122.925, 0.65], [49.33, -122.93, 0.6], [49.345, -122.925, 0.55],
  [49.36, -122.91, 0.5], [49.375, -122.898, 0.5], [49.39, -122.89, 0.45], [49.405, -122.885, 0.45], [49.42, -122.882, 0.5],
  [49.435, -122.874, 0.45], [49.45, -122.866, 0.4], [49.46, -122.861, 0.3],
];
const COVE: [number, number, number][] = [[49.325, -122.928, 0.3], [49.327, -122.944, 0.35], [49.329, -122.952, 0.3]];
const ISLANDS: [number, number, number][] = [[49.3238, -122.9145, 0.14], [49.3385, -122.9215, 0.12], [49.3368, -122.9238, 0.1], [49.4275, -122.8755, 0.22]];
const FALLS = new Set(['v6', 'v8']);

const lines = [ARM, INDIAN, COVE].map(l => l.map(([la, lo, w]) => ({ p: toXZ([la, lo]), w })));
const isl = ISLANDS.map(([la, lo, r]) => ({ p: toXZ([la, lo]), r }));

function sdf(x: number, z: number) {
  let d = Infinity;
  const q = new THREE.Vector2(x, z);
  for (const l of lines) for (let i = 0; i < l.length - 1; i++) {
    const a = l[i].p, b = l[i + 1].p, ab = b.clone().sub(a);
    const t = THREE.MathUtils.clamp(q.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1);
    const dist = q.distanceTo(a.clone().addScaledVector(ab, t)) - THREE.MathUtils.lerp(l[i].w, l[i + 1].w, t);
    if (dist < d) d = dist;
  }
  for (const s of isl) d = Math.max(d, s.r - q.distanceTo(s.p));
  return d;
}
const hash = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x: number, y: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(hash(xi, yi), hash(xi + 1, yi), u), THREE.MathUtils.lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), u), v);
};
const fbm = (x: number, y: number) => { let a = 0, f = 1, s = 0.5; for (let i = 0; i < 5; i++) { a += s * vnoise(x * f, y * f); f *= 2.03; s *= 0.5; } return a; };

export function createRouteMap(el: HTMLElement, labelsEl: HTMLElement, voyages: Voyage[], dock: LL) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  el.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd9e6e3);
  scene.fog = new THREE.Fog(0xd9e6e3, 14, 34);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.05, 100);
  scene.add(new THREE.HemisphereLight(0xfff4e0, 0x2f5d63, 1.1));
  const sun = new THREE.DirectionalLight(0xffe8c8, 2.2); sun.position.set(-6, 8, 6); scene.add(sun);

  // Terrain
  const W = 30, D = 36, cx = -0.6, cz = -0.4, SX = 200, SZ = 290;
  const g = new THREE.PlaneGeometry(W, D, SX, SZ); g.rotateX(-Math.PI / 2); g.translate(cx, 0, cz);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color(), forest = new THREE.Color(0x2f5a3c), forest2 = new THREE.Color(0x4a7a4a), rock = new THREE.Color(0x8b8d86), snow = new THREE.Color(0xf2f2ee), shore = new THREE.Color(0x9a8f74);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), s = sdf(x, z);
    let h: number;
    if (s < 0) h = -0.12;
    else {
      const n = fbm(x * 0.32 + 3, z * 0.32 + 7);
      const north = 1 + Math.max(0, -z) * 0.05;
      h = THREE.MathUtils.smoothstep(s, 0, 1.2) * (0.12 + 1.5 * n * n) * north + 0.015;
    }
    pos.setY(i, h);
    if (h < 0.05) c.copy(shore);
    else if (h > 1.3) c.copy(snow);
    else if (h > 0.95) c.copy(rock);
    else c.copy(forest).lerp(forest2, fbm(x * 1.3, z * 1.3));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true })));
  const water = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: 0x3c7c86, roughness: 0.25, metalness: 0.1 }));
  water.rotation.x = -Math.PI / 2; water.position.set(cx, 0, cz); scene.add(water);

  // Points
  const dockP = toXZ(dock);
  const pin = (p: THREE.Vector2, color: number, r = 0.07) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshStandardMaterial({ color })); m.position.set(p.x, 0.06, p.y); scene.add(m); return m; };
  pin(dockP, 0x3f1d3b, 0.1);
  const pins = new Map(voyages.map(v => [v.id, pin(toXZ(v.at), 0xfffaf1)]));
  for (const v of voyages) if (FALLS.has(v.id)) {
    const p = toXZ(v.at); const f = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.45, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    f.position.set(p.x + 0.38, 0.22, p.y); scene.add(f);
  }

  // Labels
  const mk = (txt: string, cls: string) => { const d = document.createElement('span'); d.className = 'lab ' + cls; d.textContent = txt; labelsEl.append(d); return d; };
  const labs: { el: HTMLElement; p: THREE.Vector3; id?: string }[] = [
    { el: mk('Port Moody dock', 'dock'), p: new THREE.Vector3(dockP.x, 0.1, dockP.y) },
    ...voyages.map(v => { const p = toXZ(v.at); return { el: mk(`${v.destination} · ${v.hours}h`, ''), p: new THREE.Vector3(p.x, 0.1, p.y), id: v.id }; }),
  ];
  const reg = (t: string, ll: LL) => { const p = toXZ(ll); labs.push({ el: mk(t, 'region'), p: new THREE.Vector3(p.x, 0.02, p.y) }); };
  reg('Indian Arm', [49.356, -122.906]); reg('Burrard Inlet', [49.2985, -122.975]);

  // Route
  const routeFor = (v: Voyage) => {
    const pts: THREE.Vector2[] = [dockP];
    const ind = v.at[0] > 49.305;
    for (const [la, lo] of ARM.slice(1)) {
      if (ind ? lo < -122.921 : lo <= v.at[1] + 0.004) break;
      pts.push(toXZ([la, lo]));
    }
    if (ind) for (const [la, lo] of INDIAN) { if (la >= v.at[0] - 0.004) break; pts.push(toXZ([la, lo])); }
    pts.push(toXZ(v.at));
    return new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x, 0.035, p.y)), false, 'centripetal');
  };
  const routeMat = new THREE.MeshBasicMaterial({ color: 0xc2185b });
  let route: THREE.Mesh | null = null;
  const boat = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 10), new THREE.MeshStandardMaterial({ color: 0xc2185b }));
  boat.rotation.x = Math.PI / 2; const boatG = new THREE.Group(); boatG.add(boat); scene.add(boatG);

  const look = new THREE.Vector3(); const st = { t: 0 };
  let curve: THREE.CatmullRomCurve3 | null = null, selId = '';

  function select(id: string) {
    const v = voyages.find(x => x.id === id); if (!v) return;
    selId = id;
    if (route) { scene.remove(route); route.geometry.dispose(); }
    curve = routeFor(v);
    const box = new THREE.Box3().setFromPoints(curve.getPoints(40)); const ctr = box.getCenter(new THREE.Vector3()); const sz = box.getSize(new THREE.Vector3());
    const asp = el.clientWidth / el.clientHeight;
    const span = Math.max(sz.x / Math.min(asp, 1.6) * 1.2, sz.z * 0.85, 3.2);
    const tg = new THREE.TubeGeometry(curve, 240, 0.009 * span + 0.01, 8, false);
    boatG.scale.setScalar(0.25 + span * 0.09);
    route = new THREE.Mesh(tg, routeMat); scene.add(route);
    const total = tg.index!.count;
    pins.forEach((m, k) => (m.material as THREE.MeshStandardMaterial).color.set(k === id ? 0xc2185b : 0xfffaf1));
    // Frame the route
    const camTo = new THREE.Vector3(ctr.x + span * 0.3, span * 1.05 + 0.8, ctr.z + span * 0.8 + 0.8);
    const dist = camTo.distanceTo(ctr);
    gsap.to(scene.fog as THREE.Fog, { near: dist * 1.1, far: dist * 2.6, duration: reduce ? 0 : 1.2 });
    pins.forEach(m => m.scale.setScalar(0.5 + span * 0.12));
    const dur = reduce ? 0 : 1.2;
    gsap.to(cam.position, { x: camTo.x, y: camTo.y, z: camTo.z, duration: dur, ease: 'power2.inOut' });
    gsap.to(look, { x: ctr.x, y: 0, z: ctr.z, duration: dur, ease: 'power2.inOut' });
    st.t = 0;
    gsap.killTweensOf(st);
    gsap.to(st, { t: 1, duration: reduce ? 0 : 0.8 + v.hours * 0.25, ease: 'power1.inOut', delay: reduce ? 0 : 0.3,
      onUpdate: () => { tg.setDrawRange(0, Math.floor(total * st.t / 3) * 3); } });
    tg.setDrawRange(0, reduce ? total : 0);
    labs.forEach(l => { if (!l.id) return; l.el.classList.toggle('on', l.id === id); l.el.classList.toggle('dim', l.id !== id); });
  }

  const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  let lastW = 0;
  const ro = new ResizeObserver(() => { size(); if (selId && Math.abs(el.clientWidth - lastW) > 40) select(selId); lastW = el.clientWidth; }); ro.observe(el); size();
  cam.position.set(1, 9, 9); look.set(-1, 0, 0);
  let visible = true; const vis = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); vis.observe(el);
  const v3 = new THREE.Vector3(), tan = new THREE.Vector3();
  const loop = (time: number) => {
    requestAnimationFrame(loop);
    if (!visible) return;
    if (curve) {
      const t = Math.max(0.0001, st.t); curve.getPointAt(t, v3); curve.getTangentAt(t, tan);
      boatG.position.set(v3.x, 0.06 + (reduce ? 0 : Math.sin(time / 400) * 0.01), v3.z);
      boatG.lookAt(v3.x + tan.x, 0.06, v3.z + tan.z);
    }
    cam.lookAt(look);
    renderer.render(scene, cam);
    const w = el.clientWidth, h = el.clientHeight;
    for (const l of labs) { v3.copy(l.p).project(cam); const off = v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05; l.el.style.display = off ? 'none' : ''; l.el.style.left = ((v3.x + 1) / 2) * w + 'px'; l.el.style.top = ((1 - v3.y) / 2) * h + 'px'; }
  };
  requestAnimationFrame(loop);
  return { select };
}

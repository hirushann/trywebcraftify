// The track: one orange ball is one customer. It rides through everything WebCraftify builds, and ends where it began.
// Made for WebCraftify. Only needs "three".
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const back = (t) => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** @param {HTMLCanvasElement} canvas @param {{ mobile?: boolean, reduced?: boolean }} o */
export function createTrack(canvas, o = {}) {
  const C = { navy: "#1e356a", orange: "#f26a21", white: "#ffffff", ice: "#c9d9ff", sky: "#5b8dff", sun: "#ffc23d", mint: "#35c7a0" };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.62;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const sun = new THREE.DirectionalLight("#fff3e4", 2.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight("#ffffff", "#b9c8ee", 0.7));
  const std = (c, r = 0.42, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const M = { navy: std(C.navy, 0.38), orange: std(C.orange, 0.3), white: std(C.white, 0.5), ice: std(C.ice, 0.5), sky: std(C.sky, 0.36), sun: std(C.sun, 0.36), mint: std(C.mint, 0.36) };
  const mesh = (g, m, x = 0, y = 0, z = 0, p = scene) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; p.add(k); return k; };
  const rbox = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

  // ---- the ride, as points with a name for every stretch
  const pts = [], tag = [], push = (p, t) => { pts.push(p); tag.push(t); };
  const F = V(-10, 10.4, 0), BR = 0.42; // the bowl
  for (let i = 0; i <= 260; i++) { const t = i / 260, r = mix(2.55, 0.12, Math.pow(t, 1.25)), a = -Math.PI * 0.55 + t * Math.PI * 7; push(V(F.x + Math.cos(a) * r, F.y + 0.75 * Math.pow(r / 2.55, 2) - 0.55 * (1 - r / 2.55) + 0.42, F.z + Math.sin(a) * r), "bowl"); }
  for (let i = 1; i <= 26; i++) { const t = i / 26; push(V(F.x, mix(F.y - 0.12, 8.0, t * t), 0), "drop"); }
  const spline = (list, t, n) => { const c = new THREE.CatmullRomCurve3(list, false, "centripetal"); for (let i = 1; i <= n; i++) push(c.getPointAt(i / n), t); };
  spline([V(-10, 8.0, 0), V(-9.9, 7.55, 1.5), V(-8.6, 7.25, 4), V(-5.5, 6.95, 5.4), V(-2, 6.65, 5.5), V(2.4, 6.2, 5.5), V(6.6, 5.6, 5.2), V(9.4, 4.8, 3.2), V(9.6, 3.9, 0.4), V(7.2, 3.1, -1.6), V(3.8, 2.5, -2.4), V(1.6, 2.05, -3.9), V(3, 1.72, -5.55), V(6, 1.6, -5.6), V(7.4, 1.58, -5.6)], "rail", 620);
  const W = V(7.4, 4.88, -5.6), WR = 3.3; for (let i = 1; i <= 150; i++) { const a = -Math.PI / 2 + i / 150 * Math.PI; push(V(W.x + Math.cos(a) * WR, W.y + Math.sin(a) * WR, W.z), "wheel"); }
  spline([V(7.4, 8.18, -5.6), V(5.4, 7.95, -5.6), V(1, 7.55, -5.6), V(-3.2, 7.2, -5.6)], "rail2", 200);
  const BARS = 7, bar = (i) => V(-4.6 - i * 0.82, 7.35 + i * 0.52, -5.5 + i * 0.44); let from = V(-3.2, 7.2, -5.6);
  for (let i = 0; i <= BARS; i++) { const to = i < BARS ? bar(i).add(V(0, BR, 0)) : V(F.x + Math.cos(-Math.PI * 0.55) * 2.55, F.y + 1.17, Math.sin(-Math.PI * 0.55) * 2.55), hop = i === BARS ? 2.1 : 0.95; for (let k = 1; k <= 40; k++) { const t = k / 40; push(V(mix(from.x, to.x, t), mix(from.y, to.y, t) + 4 * hop * t * (1 - t), mix(from.z, to.z, t)), "hop"); } from = to; }
  const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + pts[i].distanceTo(pts[i - 1])); const L = len[len.length - 1];
  const start = (t) => len[tag.indexOf(t)] / L, end = (t) => len[tag.lastIndexOf(t)] / L;
  const find = (u) => { const d = clamp(u) * L; let a = 0, b = len.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (len[m] > d) b = m; else a = m; } return [a, b, (d - len[a]) / (len[b] - len[a] || 1)]; };
  const at = (u, out = V()) => { const [a, b, t] = find(u); return out.copy(pts[a]).lerp(pts[b], t); };
  const near = (x, z, t) => { let q = 0, d = 1e9; pts.forEach((p, i) => { if (tag[i] !== t) return; const e = Math.hypot(p.x - x, p.z - z); if (e < d) { d = e; q = i; } }); return len[q] / L; };

  // ---- rails, sleepers and posts
  const railOf = (a, b, m = M.navy, dz = 0, spread = null) => { for (const s of [-1, 1]) { const list = []; for (let i = a; i <= b; i += 5) { const p = pts[i], q = pts[Math.min(i + 1, b)], r = pts[Math.max(i - 1, a)], dir = V(q.x - r.x, 0, q.z - r.z).normalize(), w = (i - a) / (b - a); list.push(V(p.x - dir.z * 0.27 * s, p.y - 0.34, p.z + dir.x * 0.27 * s + dz * (spread ? spread(w) : 1))); } mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list), list.length * 2, 0.065, 8), m); } };
  const r0 = tag.indexOf("rail"), r1 = tag.lastIndexOf("rail"), q0 = tag.indexOf("rail2"), q1 = tag.lastIndexOf("rail2"); railOf(r0, r1);
  { let last = 0; for (let i = r0 + 6; i < r1; i++) { if (len[i] - last < 0.62) continue; last = len[i]; const p = pts[i], d = V().subVectors(pts[i + 2] || p, p), k = mesh(rbox(0.13, 0.07, 0.78, 0.03), M.white, p.x, p.y - 0.42, p.z); k.rotation.y = -Math.atan2(d.z, d.x); } }
  const post = (x, y, z, m = M.navy, r = 0.1) => { mesh(new THREE.CylinderGeometry(r, r, y, 14), m, x, y / 2, z); mesh(new THREE.CylinderGeometry(r * 3.4, r * 3.8, 0.12, 24), m, x, 0.06, z); };
  for (let d = 2.2; d < len[r1] - len[r0] - 1; d += 3.1) { const p = at((len[r0] + d) / L); post(p.x, p.y - 0.46, p.z); }

  // ---- 1 marketing: the bowl that catches people
  { const prof = []; for (let i = 0; i <= 30; i++) { const r = mix(0.52, 3.05, i / 30); prof.push(new THREE.Vector2(r, 0.75 * Math.pow(r / 2.55, 2) - 0.55 * (1 - Math.min(1, r / 2.55)))); } for (let i = 30; i >= 0; i--) { const r = mix(0.62, 3.15, i / 30); prof.push(new THREE.Vector2(r, 0.75 * Math.pow(r / 2.55, 2) - 0.55 * (1 - Math.min(1, r / 2.55)) - 0.13)); }
    const b = mesh(new THREE.LatheGeometry(prof, 96), new THREE.MeshStandardMaterial({ color: C.white, roughness: 0.35, side: THREE.DoubleSide }), F.x, F.y, F.z); mesh(new THREE.TorusGeometry(3.1, 0.11, 14, 96).rotateX(Math.PI / 2), M.orange, 0, 1.1, 0, b); mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.5, 32, 1, true), new THREE.MeshStandardMaterial({ color: C.navy, side: THREE.DoubleSide, roughness: 0.4 }), 0, -1.25, 0, b);
    for (const a of [0.9, 3.0, 5.1]) post(F.x + Math.cos(a) * 2.3, F.y + 0.3, Math.sin(a) * 2.3); }
  // ---- 2 website: a browser window you ride through
  const pops = [], pop = (k, u, y = 1.4) => { pops.push({ k, u, y: k.position.y, dy: y }); return k; };
  const frame = (w, h, hx, hy, hw, hh, d, m) => { const s = new THREE.Shape(), r = 0.32; s.moveTo(-w / 2 + r, 0); s.lineTo(w / 2 - r, 0); s.quadraticCurveTo(w / 2, 0, w / 2, r); s.lineTo(w / 2, h - r); s.quadraticCurveTo(w / 2, h, w / 2 - r, h); s.lineTo(-w / 2 + r, h); s.quadraticCurveTo(-w / 2, h, -w / 2, h - r); s.lineTo(-w / 2, r); s.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0); const p = new THREE.Path(); p.absellipse(hx, hy, hw, hh, 0, Math.PI * 2, true); s.holes.push(p); return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 40 }), m); };
  const uWeb = near(-3.6, 5.5, "rail"), uShop = near(2.6, 5.5, "rail");
  { const p = at(uWeb), g = new THREE.Group(); g.position.set(p.x, p.y - 1.55, p.z); g.rotation.y = Math.PI / 2; scene.add(g); const f = frame(6.6, 4.5, 0, 1.55, 1.05, 1.05, 0.34, M.white); f.castShadow = f.receiveShadow = true; g.add(f);
    mesh(rbox(6.62, 0.62, 0.46, 0.2), M.navy, 0, 4.25, 0.17, g); ["orange", "sun", "mint"].forEach((c, i) => mesh(new THREE.SphereGeometry(0.12, 20, 16), M[c], 2.9 - i * 0.36, 4.25, -0.08, g)); mesh(rbox(2.9, 0.26, 0.1, 0.12), M.white, -0.4, 4.25, -0.06, g);
    mesh(new THREE.TorusGeometry(1.1, 0.09, 14, 60), M.orange, 0, 1.55, -0.06, g);
    [[2.25, 3.2, 1.5, 0.3, "navy"], [2.45, 2.75, 1.1, 0.16, "ice"], [2.45, 2.48, 1.1, 0.16, "ice"], [2.5, 1.95, 1.0, 0.42, "orange"], [-2.2, 2.45, 1.7, 1.75, "sky"], [-2.6, 1.0, 0.8, 0.72, "sun"], [-1.72, 1.0, 0.72, 0.72, "mint"], [2.25, 0.95, 1.5, 0.9, "ice"], [0, 3.3, 1.7, 0.34, "ice"]].forEach(([x, y, w, h, c], i) => pop(mesh(rbox(w, h, 0.22, 0.09), M[c], x, y, -0.17, g), uWeb - 0.035 + i * 0.003, 0)); post(p.x, p.y - 1.5, p.z - 2.6, M.navy, 0.13); post(p.x, p.y - 1.5, p.z + 2.6, M.navy, 0.13); }
  // ---- 3 online shop: awning, counter and parcels
  { const p = at(uShop), g = new THREE.Group(); g.position.set(p.x, p.y - 1.5, p.z); g.rotation.y = Math.PI / 2; scene.add(g); const f = frame(5.4, 3.5, 0, 1.5, 1.05, 1.05, 0.5, M.sky); f.castShadow = f.receiveShadow = true; g.add(f); mesh(new THREE.TorusGeometry(1.1, 0.09, 14, 60), M.white, 0, 1.5, -0.06, g);
    const n = 9, w = 5.9 / n; for (let i = 0; i < n; i++) { const a = new THREE.Group(); a.position.set(-2.95 + w * (i + 0.5), 3.62, 0.2); a.rotation.x = -0.72; g.add(a); const m = i % 2 ? M.white : M.orange; mesh(new THREE.BoxGeometry(w, 0.1, 1.5), m, 0, 0, -0.72, a); mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.1, 20).rotateX(0), m, 0, 0, -1.47, a); }
    [[2.05, 0.42, 0.85, "sun"], [2.2, 1.12, 0.55, "orange"], [-1.95, 0.5, 1.0, "white"], [-2.1, 1.32, 0.62, "mint"], [-1.45, 1.2, 0.38, "sun"]].forEach(([x, y, s, c], i) => { const b = pop(mesh(rbox(s, s, s, 0.06), M[c], x, y, -0.62, g), uShop - 0.03 + i * 0.004, 2.2); mesh(new THREE.BoxGeometry(s * 1.01, s * 0.14, s * 1.01), M.navy, 0, 0, 0, b); }); mesh(rbox(5.4, 0.16, 1.7, 0.06), M.navy, 0, -0.02, -0.55, g);
    post(p.x - 0.4, p.y - 1.55, p.z - 2.1, M.navy, 0.13); post(p.x - 0.4, p.y - 1.55, p.z + 2.1, M.navy, 0.13); }
  // ---- 4 custom software: the wheel that does the lifting
  const wheel = new THREE.Group(); wheel.position.copy(W); scene.add(wheel);
  { for (const z of [-0.62, 0.62]) { mesh(new THREE.TorusGeometry(WR + 0.55, 0.13, 14, 120), M.orange, 0, 0, z, wheel); mesh(new THREE.TorusGeometry(1.1, 0.1, 12, 60), M.navy, 0, 0, z, wheel); } for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, q = new THREE.Group(); q.rotation.z = a; wheel.add(q); for (const z of [-0.62, 0.62]) mesh(new THREE.CylinderGeometry(0.055, 0.055, WR + 0.4, 10).rotateZ(Math.PI / 2), M.navy, (WR + 0.4) / 2, 0, z, q); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 1.16, 26, 1, true, -Math.PI * 0.32, Math.PI * 1.08).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: i % 2 ? C.white : C.ice, side: THREE.DoubleSide, roughness: 0.4 })); cup.position.set(WR, 0, 0); cup.castShadow = true; q.add(cup); } mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.9, 32).rotateX(Math.PI / 2), M.navy, 0, 0, 0, wheel); mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.1, 6).rotateX(Math.PI / 2), M.orange, 0, 0, 0, wheel);
    for (const z of [-1.15, 1.15]) for (const s of [-1, 1]) { const h = W.y + 0.1, a = mesh(new THREE.CylinderGeometry(0.13, 0.16, h * 1.06, 14), M.navy, W.x + s * h * 0.17, h / 2, W.z + z); a.rotation.z = s * 0.33; } mesh(rbox(5.4, 0.18, 3.4, 0.08), M.navy, W.x, 0.09, W.z); }
  // ---- 5 ERP: five departments, one beam that keeps them together
  const LANE = 1.02, fan = (w) => ss(0, 0.2, w) * (1 - ss(0.8, 1, w)), lanes = [-2, -1, 0, 1, 2]; lanes.forEach((k) => railOf(q0, q1, k ? M.navy : M.orange, k * LANE, k ? fan : () => 1));
  for (const w of [0.3, 0.5, 0.7]) { const p = pts[Math.round(mix(q0, q1, w))]; mesh(rbox(0.26, 0.2, 5.4, 0.08), M.white, p.x, p.y - 0.5, p.z); for (const z of [-2.4, 2.4]) post(p.x, p.y - 0.6, p.z + z); }
  const ballTex = (c) => { const k = document.createElement("canvas"); k.width = 512; k.height = 256; const g = k.getContext("2d"); g.fillStyle = c; g.fillRect(0, 0, 512, 256); g.fillStyle = "#fff"; g.fillRect(0, 112, 512, 32); g.fillRect(118, 0, 20, 256); g.fillRect(374, 0, 20, 256); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const mkBall = (c, r = BR) => mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ map: ballTex(c), roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12 }));
  const hero = mkBall(C.orange), mates = lanes.filter(Boolean).map((k, i) => ({ k, b: mkBall([C.sky, C.mint, C.sun, C.navy][i]) }));
  const beam = new THREE.Group(); scene.add(beam); mesh(rbox(0.3, 0.3, 5.7, 0.12), M.orange, 0, 0.98, 0, beam); lanes.forEach((k) => { mesh(new THREE.TorusGeometry(0.52, 0.06, 10, 40), M.white, 0, 0, k * LANE, beam); mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 8), M.white, 0, 0.72, k * LANE, beam); });
  // ---- 6 reports: bars that throw it higher every time
  const bars = Array.from({ length: BARS }, (_, i) => { const p = bar(i), g = new THREE.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = 0.49; scene.add(g); const c = mesh(rbox(0.66, p.y - 0.12, 1.5, 0.1), i === BARS - 1 ? M.orange : [M.navy, M.sky, M.ice][i % 3], 0, (p.y - 0.12) / 2, 0, g), pad = mesh(rbox(0.72, 0.14, 1.56, 0.06), M.white, 0, p.y - 0.07, 0, g); return { pad, y: p.y - 0.07, u: 0, c }; });
  { let n = 0, i = tag.indexOf("hop"); for (; n < BARS; n++) { i += 40; bars[n].u = len[Math.min(i - 1, len.length - 1)] / L; } }
  // ---- the crowd for the last picture
  const crowd = Array.from({ length: 15 }, (_, i) => ({ b: mkBall([C.orange, C.orange, C.sky, C.sun, C.mint][i % 5]), u: i / 15 })); crowd.forEach((c) => { c.b.visible = false; });

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: C.navy, opacity: 0.2 })); ground.receiveShadow = true; scene.add(ground);
  // ---- where the ride is at every scroll position, and where the camera stands
  const uLift0 = start("wheel"), uLift1 = end("wheel"), uE0 = start("rail2"), uE1 = end("rail2"), uH = start("hop"), uRail = start("rail");
  // scroll p, ride u, camera (x, y, z), looks at (x, y, z), background, text side (-1 left, 1 right, 0 none)
  const K = [
    [0.00, 0.0005, [-16.5, 19.2, 15.0], [-9.6, 9.7, 0.2], "#c4d6ff", -1], [0.10, end("bowl") * 0.8, [-13.5, 17.2, 9.5], [-9.9, 10.2, 0], "#c4d6ff", -1], [0.135, uRail + 0.02, [-15.6, 9.6, 11.5], [-9.2, 7.9, 1.6], "#c4d6ff", 0],
    [0.20, uWeb - 0.045, [-12.4, 9.4, 14.2], [-4.6, 6.9, 5.4], "#dfe9ff", 1], [0.29, uWeb + 0.012, [-10.8, 8.6, 13.4], [-3.4, 6.9, 5.4], "#dfe9ff", 1],
    [0.35, uShop - 0.03, [-4.6, 8.9, 14.2], [2.2, 6.4, 5.4], "#ffd9bd", 1], [0.42, uShop + 0.012, [-3.8, 8.2, 13.6], [2.7, 6.3, 5.4], "#ffd9bd", 1], [0.48, mix(uShop, uLift0, 0.6), [16.4, 7.8, 9.4], [6.0, 3.0, -2.4], "#ffe9a8", -0.4],
    [0.54, uLift0 + 0.004, [15.2, 7.6, 8.8], [7.0, 4.3, -5.4], "#ffe9a8", -1], [0.63, uLift1 - 0.002, [13.4, 9.4, 9.0], [6.6, 5.6, -5.6], "#ffe9a8", -1],
    [0.68, mix(uE0, uE1, 0.24), [9.8, 14.2, 3.4], [2.4, 7.6, -5.7], "#9db9ff", 1], [0.76, mix(uE0, uE1, 0.78), [6.6, 13.6, 4.2], [-0.4, 7.4, -5.6], "#9db9ff", 1],
    [0.80, uH + 0.004, [1.6, 12.4, 8.6], [-6.0, 8.8, -4.4], "#bdeedd", 1], [0.885, bars[BARS - 1].u, [0.4, 13.8, 10.2], [-7.6, 9.9, -3.0], "#bdeedd", 1], [0.915, 1, [-4.5, 19, 15], [-9, 10.2, -0.6], "#c4d6ff", 0], [0.97, 1, [-19.5, 18.5, 27.5], [-0.6, 5.2, -0.6], "#c4d6ff", -1], [1, 1, [-16.5, 17.5, 28.5], [-0.6, 5.2, -0.6], "#c4d6ff", -1],
  ].map(([p, u, c, l, b, s]) => ({ p, u, c: V(...c), l: V(...l), b: new THREE.Color(b), s }));
  const seg = (p) => { let i = 0; while (i < K.length - 2 && p > K[i + 1].p) i++; const a = K[i], b = K[i + 1]; return [a, b, clamp((p - a.p) / (b.p - a.p))]; };
  let progress = 0, shown = 0, running = false, raf = 0, t0 = 0, roll = 0, lastU = 0; const pos = V(), prev = V(), cam = V(), look = V(), tmp = V(), ax = V(), dq = new THREE.Quaternion(), bg = new THREE.Color(), ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  const rollBall = (b, from, to, r) => { tmp.subVectors(to, from); const d = tmp.length(); if (d < 1e-5) return; ax.set(tmp.z, 0, -tmp.x); if (ax.lengthSq() < 1e-8) return; b.quaternion.premultiply(dq.setFromAxisAngle(ax.normalize(), Math.min(d, 1.2) / r)); };
  function place(time) {
    const p = shown, [a, b, t] = seg(p), e = t * t * (3 - 2 * t), u = mix(a.u, b.u, mix(t, e, 0.35)); at(u, pos);
    rollBall(hero, prev, pos, BR); prev.copy(pos); hero.position.copy(pos); const fin = ss(0.915, 0.955, p); hero.visible = fin < 0.5;
    wheel.rotation.z = u <= uLift0 ? (u - uLift0) * L / WR * 0.6 : u >= uLift1 ? Math.PI + (u - uLift1) * L / WR * 0.6 : (u - uLift0) / (uLift1 - uLift0) * Math.PI; if (fin > 0) wheel.rotation.z += time * 0.0004;
    const w = clamp((u - uE0) / (uE1 - uE0)), inE = ss(0.02, 0.09, w) * (1 - ss(0.9, 0.98, w)); mates.forEach(({ k, b: m }) => { m.visible = u > uE0 - 0.002 && u < uE1; if (m.visible) { tmp.copy(pos); tmp.z += k * LANE * fan(w); const s = clamp(inE * 1.4); m.scale.setScalar(Math.max(0.001, s)); m.quaternion.copy(hero.quaternion); m.position.copy(tmp); } });
    beam.visible = inE > 0.01 && fan(w) > 0.98; beam.position.set(pos.x, pos.y, pos.z); if (!beam.visible && p < 0.64) { beam.visible = false; }
    pops.forEach((q) => { const s = fin > 0 ? 1 : clamp((u - q.u) / 0.018); q.k.visible = s > 0; q.k.scale.setScalar(Math.max(0.001, back(s))); q.k.position.y = q.y + q.dy * (1 - ss(0, 1, s)); });
    bars.forEach((q) => { const d = (u - q.u) * L; q.pad.position.y = q.y - (d > -0.15 && d < 1.2 && !fin ? 0.13 * Math.exp(-Math.max(0, d) * 3) : 0); });
    crowd.forEach((c) => { c.b.visible = fin > 0; if (!fin) return; const n = (c.u + time * 0.000022) % 1; at(n, tmp); if (c.b.position.lengthSq()) { const o2 = c.b.position.clone(); rollBall(c.b, o2, tmp.clone(), BR); at(n, tmp); } c.b.position.copy(tmp); c.b.scale.setScalar(Math.max(0.001, back(fin))); });
    const asp = camera.aspect, tall = asp < 0.8, far = tall ? mix(1.62, 1.95, ss(0.92, 0.97, p)) : asp < 1.3 ? 1.3 : 1; cam.copy(a.c).lerp(b.c, e); look.copy(a.l).lerp(b.l, e); if (p < 0.9) look.lerp(pos, 0.16); cam.sub(look).multiplyScalar(far).add(look);
    cam.x += ptr.x * 0.7; cam.y -= ptr.y * 0.5; camera.position.copy(cam); camera.lookAt(look); const sh = tall ? 0 : mix(a.s, b.s, e), W2 = canvas.width, H2 = canvas.height; camera.setViewOffset(W2, H2, sh * W2 * 0.17, tall ? H2 * mix(0.17, 0.1, ss(0.92, 0.97, p)) : 0, W2, H2);
    sun.position.set(look.x - 9, look.y + 17, look.z + 9); sun.target.position.copy(look); const z = p > 0.9 ? mix(9, 21, ss(0.9, 0.97, p)) : 9; Object.assign(sun.shadow.camera, { left: -z, right: z, top: z, bottom: -z, near: 1, far: 60 }); sun.shadow.camera.updateProjectionMatrix();
    scene.background = bg.copy(a.b).lerp(b.b, e); if (!a.b.equals(b.b)) bg.lerp(M.white.color, Math.sin(e * Math.PI) * 0.45);
  }
  function loop(now) { raf = 0; if (!running) return; const dt = Math.min(50, now - t0 || 16); t0 = now; const k = 1 - Math.exp(-dt / 130); shown += (progress - shown) * k; ptr.x += (ptr.tx - ptr.x) * k * 0.6; ptr.y += (ptr.ty - ptr.y) * k * 0.6; place(now); renderer.render(scene, camera); raf = requestAnimationFrame(loop); }
  const api = {
    /** stations with the scroll stretch in which their text should show, and the side that is free for it */
    stations: [["found", 0, 0.11, "left"], ["site", 0.185, 0.305, "right"], ["shop", 0.335, 0.435, "right"], ["software", 0.52, 0.64, "left"], ["erp", 0.665, 0.775, "right"], ["reports", 0.795, 0.895, "right"], ["all", 0.945, 1, "left"]].map(([id, from2, to, side]) => ({ id, from: from2, to, side })),
    setProgress(p) { progress = clamp(p); if (o.reduced) api.renderOnce(progress); },
    /** -1..1 from the middle of the screen: the camera leans a little */
    setPointer(x, y) { ptr.tx = clamp(x, -1, 1); ptr.ty = clamp(y, -1, 1); },
    /** the colour behind the scene now, for the page around it */
    background() { return `#${bg.getHexString(THREE.SRGBColorSpace)}`; },
    resize() { const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, o.mobile ? 1.5 : 1.8)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 36 : 30; camera.updateProjectionMatrix(); api.renderOnce(); },
    renderOnce(p) { if (p != null) shown = progress = p; place(4e4); renderer.render(scene, camera); },
    start() { if (!running && !o.reduced) { running = true; t0 = performance.now(); raf = requestAnimationFrame(loop); } },
    stop() { running = false; cancelAnimationFrame(raf); },
    info() { return renderer.info.render; },
    dispose() { api.stop(); scene.traverse((n) => { n.geometry?.dispose(); if (n.material) { n.material.map?.dispose(); n.material.dispose(); } }); pm.dispose(); renderer.dispose(); },
  };
  return api;
}

// Night shift: December 2026. You're the scrub tech. Three.js draws the room, cannon-es runs the physics.
// 1 unit = 10 cm, so gravity is 98.1 units per second squared. The top of your tray is y = 0.
{
const cv = document.getElementById('or3'), panel = document.getElementById('orPanel'), tag = document.getElementById('orTag'), vitBox = document.getElementById('orVit'), $ = s => panel.querySelector(s);
const T = THREE, C = CANNON, I = Instruments, still = matchMedia('(prefers-reduced-motion:reduce)').matches, V = (x, y, z) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const SKINS = ['#f3d3b8', '#e0ac85', '#c68b61', '#a06a44', '#7a4c34', '#56351f'], CAPS = ['#c24a14', '#7a4fa3', '#24557a', '#d9a441', '#2f8f77', '#c9517a'];
const you = store.get('ms-you', { skin: SKINS[3], cap: CAPS[0] }), YOU = () => ({ name: 'You', role: 'Scrub tech', job: 'Sets up the sterile field, passes every instrument and keeps the count with Renee.', skin: you.skin, cap: you.cap, female: true });
let level = store.get('ms-level', 'learn'), done = store.get('ms-done', {}), K = null, S = null, renderer;

try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { panel.innerHTML = '<p>This piece needs 3D graphics (WebGL), and this browser has it turned off. The instrument list below still works.</p>'; throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .84;
const scene = new T.Scene(); scene.background = new T.Color(0x9fc4c4); scene.environment = I.environment(renderer); scene.fog = new T.Fog(0x9fc4c4, 40, 75);
const cam = new T.PerspectiveCamera(42, 2, .1, 120);

// ---- materials and little helpers
const std = (c, r = .8, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: .55, ...o });
const add = (g, m, x = 0, y = 0, z = 0, p = scene) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const bx = (w, h, d, m, x, y, z, p) => add(new T.BoxGeometry(w, h, d), m, x, y, z, p), cyl = (r, h, m, x, y, z, p, r2 = r) => add(new T.CylinderGeometry(r2, r, h, 28), m, x, y, z, p), sph = (r, m, x, y, z, p) => add(new T.SphereGeometry(r, 28, 20), m, x, y, z, p);
const canvasTex = (w, h, draw) => { const e = document.createElement('canvas'); e.width = w; e.height = h; const x = e.getContext('2d'); draw(x, w, h); const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { x, w, h }; return t; };
const weave = canvasTex(128, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { x.fillStyle = `rgba(0,30,50,${Math.random() * .1})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 1 + Math.random() * 3); } }); weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(5, 4);
const F = -9.5;

// ---- the room
{
  const tile = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#a9cccb'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8fb8b8'; x.lineWidth = 3; x.strokeRect(0, 0, w, h); }); tile.wrapS = tile.wrapT = T.RepeatWrapping; tile.repeat.set(16, 6);
  const flo = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#6f9498'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '10,40,45'},${Math.random() * .12})`; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, Math.random() * 2.4, 0, 7); x.fill(); } }); flo.wrapS = flo.wrapT = T.RepeatWrapping; flo.repeat.set(8, 8);
  const f = add(new T.PlaneGeometry(90, 70), std(0xffffff, .35, 0, { map: flo }), 0, F, 0); f.rotation.x = -Math.PI / 2; f.castShadow = false;
  const w = add(new T.PlaneGeometry(90, 34), std(0xffffff, .5, 0, { map: tile }), 0, F + 17, -24); w.castShadow = false; for (const s of [-1, 1]) { const q = add(new T.PlaneGeometry(70, 34), w.material, s * 27, F + 17, 0); q.rotation.y = -s * Math.PI / 2; q.castShadow = false; }
  const frame = std(0xdfe8e8, .35, .6), glass = std(0xbfe0e6, .1, .1, { transparent: true, opacity: .35 }), dk = std(0x2b3b40, .5);
  bx(12, 14, 1.6, frame, 12, F + 11, -23, scene); for (let r = 0; r < 4; r++) { bx(11.2, .15, 1.5, frame, 12, F + 5.6 + r * 3.1, -22.6); for (let i = 0; i < 8; i++) { const h = 1 + (i * 7 + r * 5) % 4 * .42; bx(1.05, h, 1, std([0x3f86a6, 0xf3f6f5, 0xd97a4c, 0x73b2b5][(i + r * 3) % 4], .7), 7.4 + i * 1.32, F + 5.7 + r * 3.1 + h / 2, -22.3); } } bx(11.4, 13, .08, glass, 12, F + 11, -21.9).castShadow = false;
  for (const x of [-15.2, -10.8]) { bx(4.2, 17, .5, std(0xd9e6e5, .5), x, F + 8.5, -23.6); const o = cyl(.95, .2, std(0x1f4d5d, .2, .3), x, F + 12.5, -23.3); o.rotation.x = Math.PI / 2; bx(3.6, 1.1, .1, frame, x, F + 6, -23.3); }
  // anesthesia machine
  const a = new T.Group(); a.position.set(16.5, F, -9); a.rotation.y = -.9; scene.add(a); bx(5, 8.5, 4, std(0xe7eeee, .5), 0, 5, 0, a); bx(5.4, .3, 4.6, frame, 0, 9.3, .2, a); for (let i = 0; i < 3; i++) bx(4.4, 1.3, .15, std(0xc8d6d6, .5), 0, 2.4 + i * 1.7, 2.05, a); bx(4.4, 3.2, .5, dk, 0, 12, -.4, a); for (const x of [-1.2, 1.2]) cyl(.55, 2, std(x < 0 ? 0xe8c23c : 0x7a4fa3, .4), x, 10.6, 1.2, a);
}
// monitors on arms
const mon = canvasTex(640, 400, () => {}), scopeTex = canvasTex(640, 400, () => {}), screens = [[mon, -9.5, 6.6, -19, .28], [scopeTex, 1.5, 8, -20.5, -.02]].map(([t, x, y, z, r]) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.set(.04, r, 0); scene.add(g); bx(8.4, 5.4, .35, std(0x1d2a2e, .4), 0, 0, 0, g); const s = add(new T.PlaneGeometry(8, 5), new T.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 0, .19, g); s.castShadow = false; cyl(.2, 9, std(0xdbe5e5, .3, .6), 0, 7, -.2, g); return g; });
// lights
const hemi = new T.HemisphereLight(0xeaf6f7, 0x5a7a80, 1.05); scene.add(hemi);
const spot = new T.SpotLight(0xfff4e2, 950, 60, .62, .55, 1.75); spot.position.set(-2.5, 17, 1.5); spot.target.position.set(0, 0, -3.4); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -.0004; spot.shadow.normalBias = .02; spot.shadow.camera.near = 5; spot.shadow.camera.far = 40; scene.add(spot, spot.target);
const fill = new T.DirectionalLight(0xdcecff, .9); fill.position.set(8, 12, 14); scene.add(fill);
{ // two surgical lamps
  for (const [x, z, s] of [[-3.4, -5.5, 1], [5.4, -9.5, .78]]) { const g = new T.Group(); g.position.set(x, 11.6, z); g.scale.setScalar(s); g.rotation.set(.22, 0, -x * .035); scene.add(g); const shell = add(new T.SphereGeometry(3.6, 40, 16, 0, 7, 0, .95), std(0xf0f4f4, .3, .25), 0, -2.1, 0, g); shell.castShadow = false; const lit = new T.MeshBasicMaterial({ color: 0xfffbe8, toneMapped: false }); for (const [n, r] of [[1, 0], [6, 1.2], [12, 2.25]]) for (let i = 0; i < n; i++) { const o = cyl(.4, .1, lit, r * Math.cos(i / n * 6.283), .0, r * Math.sin(i / n * 6.283), g); o.castShadow = false; } const p = cyl(2.95, .08, std(0xc9d6d6, .3, .5), 0, .08, 0, g); p.castShadow = false; cyl(.16, 1.3, std(0xffffff, .4), 0, -.7, 0, g); cyl(.22, 9, std(0xdbe5e5, .3, .6), 0, 6, 0, g).castShadow = false; }
}
// ---- people. Everyone is masked and capped, so the eyes do the talking.
const GLOVE = std(0xf2ead6, .45), limb = (m, r1, r2) => { const o = add(new T.CylinderGeometry(r2, r1, 1, 18), m); return o; }, UP = V(0, 1, 0);
const span = (o, a, b) => { o.position.copy(a).add(b).multiplyScalar(.5); const d = b.clone().sub(a); o.scale.set(1, d.length(), 1); o.quaternion.setFromUnitVectors(UP, d.normalize()); };
function hand(m, side = 1, curl = .35) { // palm at the origin facing +y, fingers toward +z
  const g = new T.Group(); const p = add(new T.SphereGeometry(.5, 20, 14), m, 0, 0, 0, g); p.scale.set(.88, .36, 1); const cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 12);
  g.userData.f = []; [[-.31, .4, .92], [-.1, .47, 1], [.11, .46, .97], [.31, .38, .8]].forEach(([x, z, L]) => { const a = new T.Group(); a.position.set(x * side, 0, z); g.add(a); const p1 = add(cap(.115, .34 * L), m, 0, 0, .2 * L, a); p1.rotation.x = Math.PI / 2; const b = new T.Group(); b.position.z = .42 * L; a.add(b); const p2 = add(cap(.102, .32 * L), m, 0, 0, .19 * L, b); p2.rotation.x = Math.PI / 2; g.userData.f.push([a, b]); });
  const th = new T.Group(); th.position.set(-.38 * side, .02, .02); th.rotation.set(-.25, -.95 * side, 0); g.add(th); const t1 = add(cap(.13, .5), m, 0, 0, .3, th); t1.rotation.x = Math.PI / 2; g.userData.curl = k => g.userData.f.forEach(([a, b]) => { a.rotation.x = -k; b.rotation.x = -k * 1.3; }); g.userData.curl(curl); return g;
}
function person(p, sterile) {
  const g = new T.Group(), fem = p.female, h = fem ? .955 : 1, skin = std(p.skin, .6), gown = std(sterile ? 0x4a97ab : fem ? 0x3f76ab : 0x35699c, .9, 0, { map: weave }), dk = std(0x26363b, .7), P = new T.Group(); P.scale.setScalar(h); g.add(P); scene.add(g);
  const y0 = 0, prof = sterile ? [[2.05, 2.6], [1.95, 5], [fem ? 1.5 : 1.68, 8.4], [fem ? 1.62 : 1.82, 10.6], [fem ? 1.62 : 1.9, 12], [1.25, 13.1], [.6, 13.6]] : [[1.62, 7.2], [fem ? 1.68 : 1.6, 8], [fem ? 1.34 : 1.55, 9.4], [fem ? 1.55 : 1.78, 11.2], [fem ? 1.55 : 1.85, 12.2], [1.2, 13.1], [.58, 13.5]];
  const crv = new T.SplineCurve(prof.map(q => new T.Vector2(...q))), body = add(new T.LatheGeometry(crv.getPoints(36), 40), gown, 0, 0, 0, P); body.scale.z = .66;
  if (sterile) { const sash = add(new T.TorusGeometry(1.6, .1, 8, 40), std(0x3a8092, .9), 0, 8.5, 0, P); sash.rotation.x = Math.PI / 2; sash.scale.y = .68; }
  for (const s of [-1, 1]) { cyl(.62, 7, std(sterile ? 0x3f76ab : gown.color.getHex(), .9), s * .75, 4, 0, P, .72); const sh = sph(.62, dk, s * .78, .32, .32, P); sh.scale.set(.85, .52, 1.55); }
  cyl(.52, 1.4, skin, 0, 14, 0, P);
  const H = new T.Group(); H.position.set(0, 15.1, .12); P.add(H); const skull = sph(1.08, skin, 0, 0, 0, H); skull.scale.set(.88, 1.13, .98); for (const s of [-1, 1]) { const e = sph(.24, skin, s * .95, -.05, -.05, H); e.scale.set(.45, 1, .7); }
  const capM = std(p.cap, .9, 0, { map: weave }), cap = add(new T.SphereGeometry(fem ? 1.24 : 1.13, 36, 20, 0, 7, 0, 1.45), capM, 0, .22, -.07, H); cap.scale.set(.93, fem ? 1.02 : 1.0, 1.0); cap.rotation.x = -.2; const band = add(new T.TorusGeometry(1.01, .075, 10, 44), capM, 0, .42, -.02, H); band.scale.set(.92, .98, 1); band.rotation.x = Math.PI / 2 - .16; if (fem) { const bun = sph(.62, capM, 0, .3, -1.05, H); bun.scale.set(1, .85, .75); }
  const mk = add(new T.SphereGeometry(1.1, 34, 18, Math.PI * .1, Math.PI * .8, 1.5, 1.05), std(0xbfe0ea, .9, 0, { side: T.DoubleSide }), 0, -.02, .05, H); mk.scale.set(.88, 1.1, 1.06); for (let i = 0; i < 3; i++) { const r = add(new T.TorusGeometry(1.075 - i * .05, .014, 6, 40, Math.PI * .7), std(0x93c2d0, .9), 0, -.32 - i * .22, .06, H); r.rotation.set(Math.PI / 2, 0, Math.PI * .15); r.scale.set(.88, 1.08, 1); }
  const lids = []; for (const s of [-1, 1]) { const E = new T.Group(); E.position.set(s * .36, .17, .84); E.rotation.y = s * .28; H.add(E); const wh = sph(.19, std(0xfdfdfb, .25), 0, 0, 0, E); wh.scale.set(1.15, fem ? .8 : .7, .55); const ir = sph(.1, std(0x3a2416, .15), 0, 0, .075, E); ir.scale.z = .5; const pu = sph(.05, std(0x080605, .1), 0, 0, .118, E); pu.scale.z = .4; const lid = add(new T.SphereGeometry(.215, 20, 10, 0, 7, 0, 1.05), skin, 0, .015, -.01, E); lid.scale.set(1.12, .82, .64); lid.rotation.x = .1; lids.push(lid); if (fem) { const l = add(new T.TorusGeometry(.205, .022, 6, 18, Math.PI * .8), std(0x1a100b, .6), 0, .035, .06, E); l.rotation.z = .1 * Math.PI; l.scale.set(1.1, .72, 1); } const br = add(new T.CapsuleGeometry(.032, .28, 4, 8), std(0x2a1a12, .9), s * .02, .28, .05, E); br.rotation.z = Math.PI / 2 - s * .14; E.userData.ir = [ir, pu]; H.userData[s] = E; }
  // arms: shoulder, elbow and wrist, solved so the hand reaches a point
  const sl = sterile ? gown : skin, arms = [-1, 1].map(s => { const a = { s, up: limb(gown, .7, .56), lo: limb(sl, .47, .36), el: sph(sterile ? .5 : .42, sl, 0, 0, 0), sh: sph(.74, gown, 0, 0, 0), cuff: limb(std(0xf5f5f0, .9), .38, .34), h: hand(sterile ? GLOVE : skin, s), t: V(0, 0, 0) }; a.h.scale.setScalar(.92 * h); scene.add(a.h); if (!sterile) a.cuff.visible = false; return a; });
  const o = { g, H, lids, arms, p, look: V(0, 0, 0), rest: [], reach: 0, t: Math.random() * 9, vis(v) { g.visible = v; arms.forEach(a => { for (const k of ['up', 'lo', 'el', 'sh', 'h']) a[k].visible = v; a.cuff.visible = v && sterile; }); }, tint() { skin.color.set(p.skin); capM.color.set(p.cap); } };
  o.update = (time, dt) => {
    const b = still ? 0 : Math.sin(time * 1.5 + o.t) * .05; g.position.y = F + b; H.position.y = 15.1; g.updateMatrixWorld(true);
    const e = H.getWorldPosition(V(0, 0, 0)), l = g.worldToLocal(o.look.clone()).sub(g.worldToLocal(e.clone())), yaw = clamp(Math.atan2(l.x, l.z), -1, 1), pit = clamp(-Math.atan2(l.y, Math.hypot(l.x, l.z)), -.5, .75), f = still ? 1 : 1 - Math.exp(-dt * 5); H.rotation.y += (yaw * .85 - H.rotation.y) * f; H.rotation.x += (pit * .7 - H.rotation.x) * f; const cl = !still && (time + o.t) % 4.1 < .13; lids.forEach(q => { q.rotation.x = cl ? 1.0 : .1 + pit * .3; });
    arms.forEach((a, i) => { const S0 = P.localToWorld(V(a.s * (fem ? 1.28 : 1.52), 12.2, 0)), W = a.t.clone(), d = W.clone().sub(S0), L1 = 3.05 * h, L2 = 3.0 * h, r = Math.min(d.length(), (L1 + L2) * .985); d.normalize(); W.copy(S0).addScaledVector(d, r); const x = (L1 * L1 - L2 * L2 + r * r) / (2 * r), y = Math.sqrt(Math.max(0, L1 * L1 - x * x)), side = V(a.s * .75, -.8, -.25).applyQuaternion(g.quaternion), n = side.sub(d.clone().multiplyScalar(side.dot(d))).normalize(), E = S0.clone().addScaledVector(d, x).addScaledVector(n, y); span(a.up, S0, E); span(a.lo, E, W); a.el.position.copy(E); a.sh.position.copy(S0); const v = W.clone().sub(E).normalize(); span(a.cuff, W.clone().addScaledVector(v, -.5), W.clone().addScaledVector(v, .06)); a.h.position.copy(W).addScaledVector(v, .42); const palm = a.palm || V(0, 1, 0), z = a.dir || v, xx = V(0, 0, 0).crossVectors(palm, z).normalize(), yy = V(0, 0, 0).crossVectors(z, xx).normalize(); a.h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xx, yy, z)); });
  };
  return o;
}
const crew = {}; let me;

const HANDAT = V(-1.1, 1.5, -3.5);
// ---- physics
const world = new C.World({ gravity: new C.Vec3(0, -98.1, 0) }); world.allowSleep = true; world.solver.iterations = 14; world.defaultContactMaterial.friction = .3;
const mSteel = new C.Material('steel'), mCloth = new C.Material('cloth'), mFloor = new C.Material('floor');
world.addContactMaterial(new C.ContactMaterial(mSteel, mSteel, { friction: .18, restitution: .28 })); world.addContactMaterial(new C.ContactMaterial(mSteel, mCloth, { friction: .55, restitution: .08 })); world.addContactMaterial(new C.ContactMaterial(mSteel, mFloor, { friction: .3, restitution: .35 }));
const wall = (w, h, d, x, y, z, m = mCloth) => { const b = new C.Body({ mass: 0, material: m }); b.addShape(new C.Box(new C.Vec3(w / 2, h / 2, d / 2))); b.position.set(x, y, z); world.addBody(b); return b; };
const floorB = wall(120, 2, 120, 0, F - 1, 0, mFloor); wall(17, 1.2, 5, 0, -.75, -7.6);
let tray = null, items = [], TW = 7, TD = 5.1;
const trayM = std(0xc3cbce, .32, 1), towel = std(0x216a86, .95, 0, { map: weave });
function buildTray(w, D = 5.1) { // a Mayo stand: steel tray, blue cover, one leg
  if (tray) { scene.remove(tray.g); tray.b.forEach(b => world.removeBody(b)); } TW = w; TD = D; HANDAT.z = -D / 2 - .95; const g = new T.Group(); scene.add(g);
  const geo = new T.PlaneGeometry(w, D, 60, 40); geo.rotateX(-Math.PI / 2); const a = geo.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, .012 * Math.sin(x * 2.1 + z) * Math.sin(z * 1.7 + 1) + .008 * Math.sin(x * 5 - z * 3)); } geo.computeVertexNormals(); add(geo, towel, 0, -.015, 0, g).castShadow = false;
  bx(w + .3, .12, D + .3, trayM, 0, -.12, 0, g); for (const [x, z, ww, d] of [[0, D / 2 + .1, w + .4, .14], [0, -D / 2 - .1, w + .4, .14], [w / 2 + .1, 0, .14, D + .3], [-w / 2 - .1, 0, .14, D + .3]]) { const o = add(new T.CapsuleGeometry(.09, Math.max(ww, d), 6, 12), trayM, x, .06, z, g); o.rotation.set(ww > d ? 0 : Math.PI / 2, 0, ww > d ? Math.PI / 2 : 0); }
  cyl(.22, -F - .3, std(0xdbe5e5, .3, .8), w / 2 - .4, F / 2 - .3, D / 2 - .6, g); bx(5, .3, .5, std(0xdbe5e5, .3, .8), w / 2 - 2.4, F + .3, D / 2 - .6, g);
  tray = { g, b: [wall(w + .3, 1, D + .3, 0, -.5, 0), wall(w + .4, .24, .14, 0, .06, D / 2 + .1, mSteel), wall(w + .4, .24, .14, 0, .06, -D / 2 - .1, mSteel), wall(.14, .24, D, w / 2 + .1, .06, 0, mSteel), wall(.14, .24, D, -w / 2 - .1, .06, 0, mSteel)] };
}
const HEAVY = { richardson: .4, deaver: .4, balfour: 1.3, malleable: .3, drill: 1.2, endostapler: .5, lap: .06, mesh: .02, penrose: .02, plate: .05 };
function spawn(id, home) {
  const g = I.make(id); scene.add(g); const u = g.userData, m = HEAVY[id] || .12 + u.size.z * .05, b = new C.Body({ mass: m, material: mSteel, linearDamping: .12, angularDamping: .35, allowSleep: true, sleepSpeedLimit: .5, sleepTimeLimit: .35 });
  u.boxes.forEach(([x, y, z, w, h, d]) => b.addShape(new C.Box(new C.Vec3(w / 2, h / 2, d / 2)), new C.Vec3(x, y, z))); world.addBody(b);
  const hit = new T.Mesh(new T.BoxGeometry(Math.max(.46, u.size.x + .08), .4, u.size.z + .12), new T.MeshBasicMaterial({ visible: false })); g.add(hit); const it = { id, g, b, home, hit, state: 'free', m, dropped: 0 }; hit.userData.it = it;
  b.addEventListener('collide', e => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (v > 2.2) clink(v, m, e.body.material === mCloth ? .3 : 1); if (e.body === floorB && it.state !== 'gone') onFloor(it); }); items.push(it); return it;
}
const place = (it, x, y, z, yaw = 0, tilt = 0) => { it.b.type = C.Body.DYNAMIC; it.b.mass = it.m; it.b.updateMassProperties(); it.b.collisionResponse = true; it.b.position.set(x, y, z); it.b.quaternion.setFromEuler(tilt, yaw, tilt * .6); it.b.velocity.set(0, 0, 0); it.b.angularVelocity.set(0, 0, 0); it.b.wakeUp(); it.state = 'free'; };
const freeze = (it, st) => { it.state = st; it.b.type = C.Body.KINEMATIC; it.b.velocity.set(0, 0, 0); it.b.angularVelocity.set(0, 0, 0); it.b.collisionResponse = false; };
const trash = it => { it.state = 'gone'; world.removeBody(it.b); scene.remove(it.g); items = items.filter(q => q !== it); };
function layout(ids) { // wide screens get one row; tall screens get two, with long tools in a full column
  const one = cam.aspect > 1.45;
  const sz = ids.map(id => { const g = I.make(id); return { id, x: g.userData.size.x, z: g.userData.size.z }; }), long = sz.filter(s => s.z > 2.18), short = sz.filter(s => s.z <= 2.18).sort((a, b) => b.x - a.x), cols = [];
  for (let i = 0; i < short.length; i += one ? 1 : 2) cols.push([short[i], one ? 0 : short[i + 1]].filter(Boolean)); long.forEach(l => cols.push([l])); const w = c => Math.max(...c.map(s => s.x), .22) + .24, tot = cols.reduce((a, c) => a + w(c), 0); let x = -tot / 2; const out = [];
  cols.forEach(c => { const cx = x + w(c) / 2; x += w(c); c.forEach((s, i) => out.push([s.id, cx, c.length > 1 ? (i ? 1.22 : -1.22) : 0])); }); return { out, w: Math.max(5.4, tot + .5), d: one ? 3.15 : 5.1 };
}

// ---- the drape: a cloth of small weights joined by springs
const CX = 46, CZ = 30; let cloth = null;
function buildCloth(kind, scale) {
  if (cloth) scene.remove(cloth.m); const W = 17.5, D = 11.5, geo = new T.PlaneGeometry(W, D, CX, CZ), n = (CX + 1) * (CZ + 1), hole = { lap: [3.1, 2.7], hernia: [2.7, 2.2], ankle: [4.4, 2.4], open: [2.9, 3.9] }[kind];
  const al = canvasTex(1024, 672, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; const a = hole[0] / W * w, b = hole[1] / D * h; x.beginPath(); x.roundRect(w / 2 - a / 2, h / 2 - b / 2, a, b, 14); x.fill(); }); al.colorSpace = T.NoColorSpace;
  const col = canvasTex(1024, 672, (x, w, h) => { x.fillStyle = '#2f7f9f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(0,30,50,${Math.random() * .09})`; x.fillRect(Math.random() * w, Math.random() * h, 1, 3); } const a = (hole[0] + 1.3) / W * w, b = (hole[1] + 1.3) / D * h; x.fillStyle = '#6fb6cf'; x.fillRect(w / 2 - a / 2, h / 2 - b / 2, a, b); });
  const m = add(geo, std(0xffffff, .92, 0, { map: col, alphaMap: al, alphaTest: .5, side: T.DoubleSide })); m.frustumCulled = false; const p = new Float32Array(n * 3), q = new Float32Array(n * 3), dx = W / CX, dz = D / CZ;
  for (let j = 0; j <= CZ; j++) for (let i = 0; i <= CX; i++) { const k = (j * (CX + 1) + i) * 3; p[k] = -W / 2 + i * dx; p[k + 1] = 3.4 + .05 * Math.sin(i * 1.3 + j); p[k + 2] = -1.9 - (j < 2 ? 0 : 0) + (j % 2 ? -.35 : 0) - j * .035; q.set(p.subarray(k, k + 3), k); }
  // body shapes the cloth rests on: ellipsoids [x, y, z, rx, ry, rz]
  const B = SHAPES(kind, scale).map(s => s.map((v, i) => i > 2 ? v + .07 : v)); cloth = { m, p, q, dx, dz, B, lead: 0, free: false, set: false, age: 0 }; clothMesh();
}
const SHAPES = (kind, k) => kind === 'ankle' ? [[8.2, -.55, -7.5, 5.2, 1.5, 2.3], [2.4, -.2, -7.5, 4.4, .72, .85], [-1.1, .12, -7.5, 1.9, .5, .52], [-2.5, .35, -7.5, .62, .95, .5], [2.4, -.5, -9, 5.4, .6, .75]] : [[.2, -.45, -7.5, 4.6 * k, kind === 'open' ? 1.45 : 1.3 * k, 2.2 * k], [-4.8 * k, -.45, -6.75, 4.4 * k, .85 * k, .95 * k], [-4.8 * k, -.45, -8.25, 4.4 * k, .85 * k, .95 * k]];
function clothStep(dt) {
  const c = cloth; if (!c || c.set) return; const { p, q, dx, dz, B } = c, N = CX + 1, z0 = -7.5, D = dz * CZ, g = -98.1 * dt * dt * .55, drag = c.free ? .955 : .975;
  for (let k = 0; k < p.length; k += 3) for (let a = 0; a < 3; a++) { const v = (p[k + a] - q[k + a]) * drag; q[k + a] = p[k + a]; p[k + a] += clamp(v, -.16, .16) + (a === 1 ? g : 0); }
  const pin = (i, x, y, z, s = 1) => { const k = i * 3; p[k] += (x - p[k]) * s; p[k + 1] += (y - p[k + 1]) * s; p[k + 2] += (z - p[k + 2]) * s; };
  const tie = (a, b, L) => { a *= 3; b *= 3; const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6; let f = (l - L) / l * .5; if (l < L * .97 && l > L * .72) f *= .25; p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; };
  const soft = (a, b, L) => { a *= 3; b *= 3; const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (l >= L) return; const f = (l - L) / l * .11; p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; }; // resists folding
  const diag = Math.hypot(dx, dz);
  for (let it = 0; it < 7; it++) {
    for (let j = 0; j <= CZ; j++) for (let i = 0; i <= CX; i++) { const a = j * N + i; if (i < CX) tie(a, a + 1, dx); if (j < CZ) tie(a, a + N, dz); if (i < CX && j < CZ) { tie(a, a + N + 1, diag); tie(a + 1, a + N, diag); } if (i < CX - 1) soft(a, a + 2, dx * 2); if (j < CZ - 1) soft(a, a + 2 * N, dz * 2); }
    if (!c.free) { const lz = -1.9 - c.lead * (D / 2 + 7.5 - 1.9), y = 3.3 + Math.sin(c.lead * Math.PI) * .7; for (const i of [0, 6, 12, 18, 23, 28, 34, 40, CX]) { pin(CZ * N + i, -CX * dx / 2 + i * dx, y, lz); pin(i, -CX * dx / 2 + i * dx, 2.6, z0 + D / 2 - .1); } }
    if (c.free && c.age < 1.25) { const u = ease(c.age / 1.15), y = 3 + (-1.75 - 3) * u, hz = D / 2 - .1 - (D / 2 - 4.35) * u; for (let i = 0; i <= CX; i += 2) { const x = (-CX * dx / 2 + i * dx) * (1 - .03 * u); pin(i, x, y, z0 + hz, .5); pin(CZ * N + i, x, y, z0 - hz, .5); } } // the team walks the edges down
    for (let k = 0; k < p.length; k += 3) { const x = p[k], z = p[k + 2]; if (Math.abs(x) < 8.6 && z > -10 && z < -5 && p[k + 1] < -.12) p[k + 1] = -.12; for (const b of B) { const X = (x - b[0]) / b[3], Y = (p[k + 1] - b[1]) / b[4], Z = (z - b[2]) / b[5], r = X * X + Y * Y + Z * Z; if (r < 1) { const s = 1 / Math.sqrt(r || 1e-6); p[k] = b[0] + X * s * b[3]; p[k + 1] = b[1] + Y * s * b[4]; p[k + 2] = b[2] + Z * s * b[5]; q[k] = p[k]; q[k + 2] = p[k + 2]; } } if (p[k + 1] < F + .1) p[k + 1] = F + .1; }
  }
  if (c.free) { c.age += dt; const N2 = (CZ / 2) * N + CX / 2, mx = p[N2 * 3], mz = p[N2 * 3 + 2]; for (let k = 0; k < p.length; k += 3) { p[k] -= mx * .04; p[k + 2] -= (mz - z0) * .04; } if (c.age > 2.3) { c.set = true; clothDone?.(); } }
}
let clothDone = null;
const clothMesh = () => { const a = cloth.m.geometry.attributes.position; a.array.set(cloth.p); a.needsUpdate = true; cloth.m.geometry.computeVertexNormals(); };

// ---- the patient: only what the drape leaves open is ever seen up close
let pat = null;
function buildPatient(c) {
  if (pat) scene.remove(pat.g); const g = new T.Group(); scene.add(g); const skin = std(c.skin, .55), prep = std(new T.Color(c.skin).lerp(new T.Color('#d9853b'), .32), .42), B = SHAPES(c.kind, c.body);
  bx(17, .7, 4.6, std(0x26363b, .6), 0, -.95, -7.5, g); cyl(.9, 7, std(0xc9d6d6, .3, .6), 0, F + 4.6, -7.5, g); bx(6, .8, 4, std(0x33474d, .5), 0, F + .5, -7.5, g);
  // always covered by a blanket. Skin exists only inside the small surgical window.
  const blanket = std(0xe9f1f2, .95, 0, { map: weave }), win = { lap: [1.7, 1.45], hernia: [1.5, 1.25], ankle: [2.35, 1.35], open: [1.6, 2.1] }[c.kind];
  B.forEach(([x, y, z, a, b, d]) => { const o = sph(1, blanket, x, y, z, g); o.scale.set(a, b, d); const q = new T.SphereGeometry(1.004, 96, 64), v = q.attributes.position, ix = q.index.array, keep = []; for (let i = 0; i < ix.length; i += 3) { const mx = (v.getX(ix[i]) + v.getX(ix[i + 1]) + v.getX(ix[i + 2])) / 3 * a + x, mz = (v.getZ(ix[i]) + v.getZ(ix[i + 1]) + v.getZ(ix[i + 2])) / 3 * d + z; if (Math.abs(mx) < win[0] && Math.abs(mz + 7.5) < win[1]) keep.push(ix[i], ix[i + 1], ix[i + 2]); } if (keep.length) { q.setIndex(keep); const k = add(q, prep, x, y, z, g); k.scale.set(a, b, d); k.visible = false; k.userData.skin = 1; } });
  bx(2.6, .7, 2.6, std(0xf4f7f7, .95), 6.9 * c.body, -.45, -7.5, g);
  const hx = c.kind === 'ankle' ? 14.6 : 6.6 * c.body + .6; if (hx < 9) { const h = sph(.98, skin, hx, .35, -7.5, g); h.scale.set(1.1, .95, .88); const cp = add(new T.SphereGeometry(1.05, 24, 14, 0, 7, 0, 1.5), std(0x8fc3dd, .9), hx + .12, .38, -7.5, g); cp.rotation.z = -1.35; const mk = sph(.42, std(0xcfeaf0, .2, 0, { transparent: true, opacity: .6 }), hx - .55, 1.05, -7.5, g); mk.scale.set(1, .7, .9); }
  bx(.12, 4.2, 6, std(0x3f8fae, .9, 0, { map: weave }), c.kind === 'ankle' ? 7.4 : hx - 1.75, 1.75, -7.5, g); // screen between the field and anesthesia
  const top = c.kind === 'ankle' ? .62 : B[0][1] + B[0][4]; const w = new T.Group(); w.position.set(c.kind === 'ankle' ? -.6 : .2, top, -7.5); g.add(w);
  if (c.kind !== 'ankle') { const n = add(new T.TorusGeometry(.13, .05, 10, 24), prep, 0, -.01, c.kind === 'open' ? 0 : -.1, w); n.rotation.x = Math.PI / 2; n.visible = false; n.userData.skin = 1; if (c.kind === 'hernia') n.position.x = 1; }
  // a simple opening: a dark lens shape with a soft rim. No blood or detail.
  const lens = new T.Shape(); lens.moveTo(-1, 0); lens.quadraticCurveTo(0, .5, 1, 0); lens.quadraticCurveTo(0, -.5, -1, 0); const cutg = new T.ShapeGeometry(lens, 20); cutg.rotateX(-Math.PI / 2); const rim = add(cutg, std(0xe7a58c, .6), 0, .035, 0, w), cut = add(cutg, std(0x6b2523, .6), 0, .045, 0, w); rim.castShadow = cut.castShadow = false; rim.scale.set(.001, 1, .001); cut.scale.copy(rim.scale); if (c.kind === 'open') { rim.rotation.y = cut.rotation.y = 0; } if (c.kind === 'hernia') { rim.rotation.y = cut.rotation.y = .45; rim.position.set(-.3, .02, .35); cut.position.set(-.3, .03, .35); }
  pat = { g, w, rim, cut, open: [0, 0], goal: [0, 0], kind: c.kind, put: 0 };
}
const OPENING = { knife11: [.16, .12], knife10: { hernia: [.85, .3], open: [1.25, .35] }, knife15: [1.35, .3], weitlaner: [.85, .8], mayoC: [1.28, .75], balfour: [1.25, 1.7], hohmann: [1.35, .62] };
const STAYS = { trocar: 1, laparoscope: 1, weitlaner: 1, balfour: 1, mesh: 1, plate: 1, lap: 1, penrose: 1, retrievalbag: 0 };

// ---- sound
let ac, out; const audio = () => { if (!ac) { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createGain(); out.gain.value = .9; out.connect(ac.destination); } ac.resume().catch(() => {}); };
let lastClink = 0; function clink(v, m, k) { if (!ac || !snd || ac.currentTime - lastClink < .025) return; lastClink = ac.currentTime; const n = ac.currentTime, f = 2600 / (1 + m * 1.6) * (.9 + Math.random() * .2), a = clamp(v / 45) ** .8 * .16 * k; [1, 2.32, 3.87, 5.4].forEach((r, i) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * r; g.gain.setValueAtTime(a / (i + 1), n); g.gain.exponentialRampToValueAtTime(.00001, n + (.34 - i * .06) * (k < 1 ? .35 : 1)); o.connect(g).connect(out); o.start(n); o.stop(n + .36); }); }
function buzz(f, len, vol, type = 'sawtooth') { if (!ac || !snd) return; const n = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 1500; o.type = type; o.frequency.setValueAtTime(f, n); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(vol, n + .06); g.gain.setValueAtTime(vol, n + len - .1); g.gain.linearRampToValueAtTime(0, n + len); o.connect(l).connect(g).connect(out); o.start(n); o.stop(n + len); }
const TOOLSOUND = { drill: () => buzz(210, 1.3, .05), bovie: () => buzz(480, .9, .02, 'square'), laphook: () => buzz(480, .9, .02, 'square') };
let snd = true, musicOn = store.get('ms-music', true), voices = store.get('ms-voice', false), mt, mstep = 0, mnext = 0, mctx, playing = false;
function music() { clearInterval(mt); if (!musicOn || !playing || !window.nightShift) { if (mctx) mctx.suspend(); return; } if (!mctx) { mctx = new (window.AudioContext || webkitAudioContext)(); nightShift.useAudio(mctx); } mctx.resume().catch(() => {}); mnext = mctx.currentTime + .1; mt = setInterval(() => { if (document.hidden) return; if (mnext < mctx.currentTime - .3) mnext = mctx.currentTime + .05; const pr = S ? S.i / K.steps.length : 0; while (mnext < mctx.currentTime + .15) { nightShift.play16(mstep, mnext, { lamp: 1, monitor: pr > .12, bed: pr > .3, table: pr > .45, scrub: pr > .6, doors: pr > .85 }); mstep = (mstep + 1) % 64; mnext += 60 / nightShift.BPM / 4; } }, 40); }
function speak(t, p) { if (!voices || !window.speechSynthesis) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.pitch = p?.female ? 1.12 : .85; speechSynthesis.speak(u); } catch {} }

// ---- the screens in the room
let beepT = 0, vit = { hr: 80, bp: '118/72', o2: 99 }, vNow = 80;
function drawMon(t) { const { x, w, h } = mon.userData; x.fillStyle = '#05181d'; x.fillRect(0, 0, w, h); vNow += (vit.hr - vNow) * .02; const g = (u, m, s) => Math.exp(-(((u - m) / s) ** 2)), sp = 60 / vNow, tr = (y, c, f) => { x.strokeStyle = c; x.lineWidth = 4; x.beginPath(); const sw = t / 4 % 1 * 430; for (let i = 0; i < 430; i += 2) { const gp = (i - sw + 430) % 430; if (gp < 22) { x.moveTo(i + 16, y); continue; } const u = ((t - gp / 430 * 4 + 4 + (i > sw ? 0 : 0)) / sp % 1 + 1) % 1; const Y = y - f(u); i ? x.lineTo(16 + i, Y) : x.moveTo(16 + i, Y); } x.stroke(); }; tr(110, '#7df0b0', u => 12 * g(u, .2, .03) + 70 * g(u, .36, .013) - 18 * g(u, .39, .012) + 18 * g(u, .62, .05)); tr(250, '#6fd0ff', u => 44 * g(u, .52, .11) + 16 * g(u, .76, .07)); tr(355, '#ffe08a', u => 0); x.font = '700 66px "Schibsted Grotesk",sans-serif'; x.textAlign = 'right'; x.fillStyle = '#7df0b0'; x.fillText(Math.round(vNow), w - 18, 104); x.fillStyle = '#6fd0ff'; x.fillText(vit.o2, w - 18, 238); x.font = '700 50px "Schibsted Grotesk",sans-serif'; x.fillStyle = '#ffb0a8'; x.fillText(vit.bp, w - 18, 356); mon.needsUpdate = true; }
let scopeStage = -1;
function drawScope(t) { const { x, w, h } = scopeTex.userData; if (!K || K.kind !== 'lap' || scopeStage < 1) { if (scopeTex.userData.idle && scopeTex.userData.k === K?.id) return; scopeTex.userData.idle = 1; scopeTex.userData.k = K?.id; x.fillStyle = '#0a2730'; x.fillRect(0, 0, w, h); x.fillStyle = '#cfe6e6'; x.font = '700 40px "Schibsted Grotesk",sans-serif'; x.textAlign = 'center'; x.fillText(K ? K.title + ', ' + K.age : 'Night shift', w / 2, h / 2 - 14); x.font = '500 28px "Schibsted Grotesk",sans-serif'; x.fillText(K ? K.op : 'Who needs you tonight?', w / 2, h / 2 + 32); scopeTex.needsUpdate = true; return; }
  scopeTex.userData.idle = 0; const s = scopeStage, m = Math.sin(t * 1.3) * 5; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.arc(w / 2, h / 2, 196, 0, 7); x.clip(); const g = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, 210); g.addColorStop(0, '#f0a48f'); g.addColorStop(1, '#8e4038'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.lineCap = 'round'; const L = (p, c, lw) => { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) x.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); x.stroke(); };
  L([130, 330, 250, 250, 330, 330, 430, 400, 540, 320], '#c9705f', 96); L([130, 322, 250, 242, 330, 322, 430, 392, 540, 312], '#e79a86', 74); x.fillStyle = '#eda492'; x.beginPath(); x.ellipse(236, 236, 92, 78, .3, 0, 7); x.fill(); if (s < 6) { if (s < 4) { x.fillStyle = '#f0c46a88'; x.beginPath(); x.moveTo(300, 250); x.quadraticCurveTo(390, 300, 440, 190 + m); x.lineTo(310, 214); x.fill(); } L([300, 226, 360, 220, 390, 180, 420, 140 + m, 452, 160 + m], '#a8443a', 40); L([300, 222, 360, 216, 390, 176, 420, 136 + m, 452, 156 + m], '#d9695a', 27); } else { x.strokeStyle = '#dfe6e8'; x.lineWidth = 5; x.setLineDash([7, 5]); x.beginPath(); x.moveTo(304, 206); x.lineTo(310, 246); x.stroke(); x.setLineDash([]); }
  const tip = { 2: [452, 160], 3: [340, 238], 4: [380, 226], 5: [312, 226], 6: [420, 200], 7: [320, 250] }[s]; if (tip) { L([640, 60, 540, 100, tip[0] + m, tip[1] + 4], '#23292c', 20); L([tip[0] + 34 + m, tip[1] - 12, tip[0] + 20, tip[1] - 4, tip[0] + m, tip[1] + 4], '#dbe3e6', 12); } x.restore(); scopeTex.needsUpdate = true; }
const SCOPE = { laparoscope: 1, lapgrasper: 2, maryland: 3, laphook: 4, endostapler: 5, retrievalbag: 6, suctionirrigator: 7 };

// ---- camera
const view = { pos: V(-11, 6, 13), at: V(1, 2.5, -7) }, goal = { pos: view.pos.clone(), at: view.at.clone() };
function shot(k) { const a = cam.aspect, tv = Math.tan(cam.fov / 2 * Math.PI / 180), fit = (w, d) => Math.max(d, w / 2 / (tv * a)); S0 = k; if (k === 'work') { const d = fit(TW + .9, (TD + 1.95) / (2 * tv)); goal.at.set(0, 0, a < 1 ? -1.1 : -.78); goal.pos.copy(goal.at).addScaledVector(V(0, .86, .5).normalize(), d); } else if (k === 'team') { const d = fit(13, 19); goal.at.set(.4, 3.1, -9.5); goal.pos.copy(goal.at).addScaledVector(V(0, .2, .98).normalize(), d); } else if (k === 'use') { const d = fit(6.4, 10); goal.at.set(0, 1.5, -7.3); goal.pos.copy(goal.at).addScaledVector(V(.05, .5, .86).normalize(), d); } else if (k === 'field') { const d = fit(9, 12.5); goal.at.set(0, .8, -7); goal.pos.copy(goal.at).addScaledVector(V(0, .72, .7).normalize(), d); } else { const d = fit(22, 27); goal.at.set(1.2, 1.6, -5.5); goal.pos.copy(goal.at).addScaledVector(V(-.42, .2, .88).normalize(), d); } }
let S0 = 'wide';

// ---- the interface under the picture
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const face = p => `<svg class="face" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#d6ebea"/><path d="M10 50q0-12 14-12t14 12z" fill="#4a97ab"/><ellipse cx="24" cy="25" rx="11.5" ry="13.5" fill="${p.skin}"/><path d="M11 21Q10 7 24 7t13 14q-13-5-26 0z" fill="${p.cap}"/>${p.female ? `<circle cx="37" cy="16" r="4.5" fill="${p.cap}"/>` : ''}<circle cx="19.5" cy="24" r="1.7" fill="#1a100b"/><circle cx="28.5" cy="24" r="1.7" fill="#1a100b"/><path d="M13 28q11-3 22 0-1 11-11 11T13 28z" fill="#bfe0ea"/></svg>`;
const who = k => k === 'you' ? YOU() : K.team[k];
const LV = { learn: ['Learn', 'Names are shown, and the right instrument glows.'], practice: ['Practice', 'You hear the name and find it yourself.'], test: ['Test', 'The surgeon says what she’s doing, and you choose.'] };
const opts = () => `<div class="row small"><button data-a="music" aria-pressed="${musicOn}">Music</button><button data-a="voice" aria-pressed="${voices}">Voices</button><button data-a="quit">All cases</button></div>`;
const bar = () => `<div class="prog" role="img" aria-label="Step ${S.i} of ${K.steps.length}"><i style="width:${S.i / K.steps.length * 100}%"></i></div>`;
function talk(k, text, extra = '', voice = true) { const p = who(k); if (voice) speak(text.replace(/[“”]/g, ''), p); panel.innerHTML = `${bar()}<div class="line" >${face(p)}<div><b>${esc(p.name)}</b> <span class="role">${esc(p.role)}</span><p class="say" aria-live="polite">${esc(text)}</p></div></div>${extra}${opts()}`; }
const btnNext = (t = 'Next') => `<div class="row"><button class="go" data-a="next">${t}</button></div>`;

function home() {
  playing = false; music(); K = S = null; clearRoom(); tag.hidden = vitBox.hidden = true; shot('wide'); buildCrew(CASES[0]); buildPatient(CASES[0]); buildTray(7); scopeStage = -1; vit = { hr: 78, bp: '118/72', o2: 99 };
  panel.innerHTML = `<h3>Who needs you tonight?</h3><p>You’re the scrub tech. Read the chart, meet your team, and pass every instrument from the first cut to the last stitch.</p><div class="cases">${CASES.map(c => `<button data-case="${c.id}"><b>${c.title}, ${c.age}</b><span>${c.op}</span><em>${c.hook}</em>${done[c.id] != null ? `<small>Best: ${done[c.id]}% right the first time</small>` : ''}</button>`).join('')}</div>`;
}
function clearRoom() { items.slice().forEach(trash); if (cloth) { scene.remove(cloth.m); cloth = null; } hold = null; extras.forEach(e => { scene.remove(e.g); world.removeBody(e.b); }); extras = []; }
let extras = [];
function buildCrew(c) {
  for (const k in crew) { const o = crew[k]; scene.remove(o.g); o.arms.forEach(a => ['up', 'lo', 'el', 'sh', 'cuff', 'h'].forEach(q => scene.remove(a[q]))); delete crew[k]; }
  const at = { surgeon: [-1.7, -11.9, 0, 1], assist: [3.1, -11.9, 0, 1], circ: [-11.5, -5.2, 1.15, 0], anes: [11.2, -9.6, -1.15, 0], extra: [-7.6, -14.6, .4, 0], you: [0, 5.2, Math.PI, 1] };
  for (const k in at) { const p = k === 'you' ? YOU() : c.team[k]; if (!p) continue; const [x, z, r, st] = at[k], o = crew[k] = person(p, st); o.g.position.set(x, F, z); o.g.rotation.y = r; o.k = k; o.look.set(0, 1, -7); restArms(o); } me = crew.you;
}
function restArms(o) { const m = V(0, 0, 0); o.arms.forEach(a => { const st = o.k === 'surgeon' || o.k === 'assist' || o.k === 'you', l = V(a.s * (st ? .95 : .85), st ? 11.3 : 8.7, st ? 2.5 : 1.7); a.home = o.g.localToWorld((o.g.position.y = F, o.g.updateMatrixWorld(true), l)).clone(); a.t.copy(a.home); a.palm = st ? V(a.s * .5, .3, 0).applyQuaternion(o.g.quaternion).add(V(0, .6, 0)).normalize() : null; a.dir = null; }); }

function chart(id) {
  K = CASES.find(c => c.id === id); clearRoom(); buildCrew(K); buildPatient(K); scopeStage = -1; shot('wide'); vit = { ...K.vit };
  const c = K.chart, t = ['you', 'surgeon', 'assist', 'circ', 'anes', 'extra'].filter(k => k === 'you' || K.team[k]);
  panel.innerHTML = `<div class="chart"><div><h3>${K.title}: ${K.op}</h3><dl><dt>Patient</dt><dd>${c.who}</dd><dt>Why they’re here</dt><dd>${c.why}</dd><dt>What the team found</dt><dd>${c.found}</dd><dt>Diagnosis</dt><dd>${c.dx}</dd><dt>Plan</dt><dd>${c.plan}</dd><dt>Room setup</dt><dd>${c.setup}</dd></dl></div>
  <div><h4>Your team</h4><ul class="team">${t.map(k => { const p = who(k); return `<li>${face(p)}<div><b>${esc(p.name)}</b> <span class="role">${p.role}</span><br>${p.job}</div></li>`; }).join('')}</ul>
  <div class="you"><span>Your look</span><div class="row sw" role="group" aria-label="Skin tone">${SKINS.map((s, i) => `<button data-skin="${s}" aria-label="Skin tone ${i + 1}" aria-pressed="${s === you.skin}" style="background:${s}"></button>`).join('')}</div><div class="row sw" role="group" aria-label="Cap color">${CAPS.map((s, i) => `<button data-cap="${s}" aria-label="Cap color ${i + 1}" aria-pressed="${s === you.cap}" style="background:${s}"></button>`).join('')}</div></div></div></div>
  <div class="row lv" role="group" aria-label="Level">${Object.keys(LV).map(l => `<button data-level="${l}" aria-pressed="${l === level}">${LV[l][0]}</button>`).join('')}<span id="lvNote">${LV[level][1]}</span></div><div class="row"><button class="go" data-a="start">Scrub in</button><button data-a="quit">All cases</button></div>`;
}
function start() {
  audio(); playing = true; music(); S = { i: 0, right: 0, asks: 0, miss: {}, drops: 0, hint: 0, tries: 0, wait: null }; vitBox.hidden = false; showVit();
  const L = layout(K.tray.concat(K.big || [])); buildTray(L.w, L.d); shot('work'); me.vis(false);
  L.out.forEach(([id, x, z], n) => setTimeout(() => { if (!S) return; const it = spawn(id, [x, z]); place(it, x + (Math.random() - .5) * .04, .55 + Math.random() * .25, z, (Math.random() - .5) * .16, (Math.random() - .5) * .25); }, still ? 0 : 250 + n * 170));
  const cav = K.kind === 'lap' || K.kind === 'open'; talk('circ', cav ? 'Let’s do the first count together, out loud: sponges, then sharps, then instruments. I’ll write it down.' : 'Let’s do the first count together, out loud: sponges, then sharps. I’ll write it down.', btnNext('Count is correct')); S.wait = 'next'; S.i = 0; S.pre = true; say2('circ');
}
const showVit = () => { vitBox.innerHTML = `<b>${vit.hr}</b> heart rate <b>${vit.bp}</b> blood pressure <b>${vit.o2}%</b> oxygen`; };
function say2(k) { for (const q in crew) { const o = crew[q], p = crew[k]; if (!p) continue; if (q === k) o.look.copy(cam.position); else { p.H.getWorldPosition(o.look); } } }

function step() {
  if (!S) return; const s = K.steps[S.i]; S.hint = 0; S.tries = 0; S.wait = null; if (!s) return finish();
  if (s.vit) { vit = { ...s.vit }; showVit(); S.i++; return step(); }
  if (s.say) { shot('team'); say2(s.say); talk(s.say, s.t, btnNext()); S.wait = 'next'; return; }
  if (s.q) { shot('team'); say2(s.q); talk(s.q, s.t, `<div class="opts">${s.opts.map((o, i) => o).map((o, i) => [o, i]).sort((a, b) => (a[0][0].length * 7 + S.i) % 5 - (b[0][0].length * 7 + S.i) % 5).map(([o, i]) => `<button data-o="${i}">${esc(o[0])}</button>`).join('')}</div>`); return; }
  if (s.act === 'drape') { shot('field'); buildCloth(K.kind, K.body); say2('surgeon'); talk('surgeon', 'Let’s drape. Keep it folded until it’s over the right spot. Once it lands, we never slide it.', '<p class="tip">Drag up across the picture to carry the drape over, then let go.</p><div class="row"><button data-a="drape">Drape for me</button></div>'); S.wait = 'drape'; return; }
  if (s.act) return count(s.act);
  // the surgeon asks for an instrument
  shot('work'); const w = crew[s.who], call = level === 'test' ? s.need : `“${s.call}”`; S.asks++; say2(s.who); crew.surgeon.look.set(0, .8, -7); reach(s.who, true);
  const inf = I.get(s.ask); talk(s.who, call, level === 'learn' ? `<p class="tip"><b>${inf[0]}.</b> ${inf[4]}</p>` : `<p class="tip" id="tip">Tap an instrument to pass it, or drag it to the open hand.</p><div class="row"><button data-a="hint">Hint</button></div>`); S.wait = 'pass'; if (s.ask === 'balfour' && !items.some(i => i.id === 'balfour')) { const it = spawn('balfour', [0, .2]); place(it, 0, 1.8, .4, .1, .05); }
}
function reach(k, on) { for (const q of ['surgeon', 'assist']) { const o = crew[q], a = o.arms[q === 'surgeon' ? 1 : 0]; o.reach = on && q === k; if (o.reach) { a.goal = V(q === 'surgeon' ? HANDAT.x : 1.2, HANDAT.y, HANDAT.z - .6); a.palm = V(0, 1, .15).normalize(); a.dir = V(0, -.05, 1).normalize(); a.h.userData.curl(.22); } else { a.goal = null; a.dir = null; a.palm = V(0, 1, 0); a.h.userData.curl(.4); } } }
const handPos = () => { const s = K.steps[S.i], o = crew[s.who], a = o.arms[s.who === 'surgeon' ? 1 : 0]; return V(a.goal?.x ?? 0, HANDAT.y + .35, HANDAT.z + .35); };

function give(it) { // it has reached the open hand
  const s = K.steps[S.i]; if (it.id !== s.ask) {
    S.tries++; S.miss[s.ask] = 1; window.Drill?.miss(s.ask); window.Drill?.miss(it.id); const a = I.get(it.id), b = I.get(s.ask); back(it); const near = (a[5] || []).includes(s.ask) || (b[5] || []).includes(it.id);
    const t = level === 'test' && S.tries < 2 ? `That’s the ${a[0]}. ${near ? 'They look alike, so look closer.' : 'I need something else.'}` : `That’s the ${a[0]}. I need the ${b[0]}. ${b[4]}`; talk(s.who, t, `<p class="tip">${esc(a[0])}: ${esc(a[4])}</p><div class="row"><button data-a="hint">Hint</button></div>`); S.wait = 'pass'; return; }
  if (!S.tries && S.hint < 2) { S.right++; window.Drill?.hit(s.ask); } S.wait = 'use'; it.use = 0; freeze(it, 'use'); it.from = { p: it.g.position.clone(), q: it.g.quaternion.clone() }; TOOLSOUND[it.id]?.(); reach(s.who, false); shot('use'); crew.surgeon.look.set(0, 1, -7);
  const op = OPENING[it.id], o = op && (Array.isArray(op) ? op : op[K.kind]); if (o) pat.goal = o; if (SCOPE[it.id] && K.kind === 'lap') scopeStage = SCOPE[it.id]; if (K.kind === 'lap') hemi.intensity = scopeStage > 0 ? .5 : 1.05;
  const f = I.get(s.ask); talk(s.who, 'Thank you.', `<p class="say after">${esc(s.then)}</p><p class="tip"><b>${f[0]}</b>${f[1] && f[1] !== f[0] ? ` (${esc(f[1])})` : ''}. ${f[3]} <i>${f[4]}</i></p>${btnNext()}`, false); setTimeout(() => { if (S && S.wait === 'use') S.wait = 'next'; }, still ? 0 : 500);
}
const back = it => { const [x, z] = it.home; it.fly = { p: it.g.position.clone(), q: it.g.quaternion.clone(), to: V(x, .6, z), t: 0, end: () => place(it, x, .5, z, (Math.random() - .5) * .3, .08) }; freeze(it, 'fly'); };
function onFloor(it) { if (!S || it.state === 'gone' || it.fell) return; it.fell = true; S.drops++; const id = it.id, h = it.home; setTimeout(() => { if (!S) return; trash(it); const n = spawn(id, h); place(n, h[0], 1.4, h[1], .2, .2); }, 1500); note(`The ${I.get(id)[0]} fell. The floor isn’t sterile, so nobody hands it back. Renee opens a new one, and both stay in the count.`); }
function note(t) { let n = $('.note2'); if (!n) { n = document.createElement('p'); n.className = 'note2'; n.setAttribute('role', 'status'); panel.prepend(n); } n.textContent = t; }

// ---- counting sponges, one at a time
function count(kind) {
  shot('work'); say2('circ'); S.cnt = 0; S.kind = kind; S.wait = 'count'; const cav = K.kind === 'lap' || K.kind === 'open'; talk('circ', `Before we close${cav ? ' the belly' : ''}, let’s count. I see ten on the board.`, `<p class="tip">Look at each sponge and count it out loud with Renee.</p><div class="row"><button class="go" data-a="count">Count one</button><span class="cnt" aria-live="polite">0</span></div>`);
}
function countOne() {
  if (S.wait !== 'count') return; const max = S.kind === 'short' ? 9 : 10; if (S.cnt < max) { S.cnt++; const g = new T.Group(), o = I.make('lap'); o.scale.setScalar(.62); g.add(o); scene.add(g); const b = new C.Body({ mass: .05, material: mCloth, linearDamping: .4, angularDamping: .6 }); b.addShape(new C.Box(new C.Vec3(.23, .045, .23))); const n = S.cnt - 1; b.position.set(TW / 2 + .75, 1.2, 1.6 - (n % 5) * .62); b.quaternion.setFromEuler(.2, Math.random(), .2); world.addBody(b); extras.push({ g, b }); if (!S.shelf) { S.shelf = wall(1.7, .3, 3.6, TW / 2 + 1.1, -.2, .35); const s = bx(1.7, .3, 3.6, std(0x9fb9bd, .5), TW / 2 + 1.1, -.2, .35); extras.push({ g: s, b: S.shelf, fixed: 1 }); } if (n > 4) b.position.x += .72; if (ac) { const q = ac.currentTime, a = ac.createOscillator(), e = ac.createGain(); a.frequency.value = 392 + n * 32; e.gain.setValueAtTime(.05, q); e.gain.exponentialRampToValueAtTime(.0001, q + .2); a.connect(e).connect(out); a.start(q); a.stop(q + .2); } $('.cnt').textContent = S.cnt; speak(String(S.cnt)); }
  if (S.cnt === max) { S.wait = null; setTimeout(() => { if (!S) return; if (S.kind === 'short') { shot('team'); talk('circ', 'I count nine. The board says ten. What do you do?', `<div class="opts"><button data-s="0">Nine is close enough. Keep closing.</button><button data-s="1">Tell the surgeon right now: “We’re short one lap.”</button><button data-s="2">Wait until the skin is closed, then mention it.</button></div>`); } else { talk('circ', K.kind === 'lap' ? 'Ten. Sharps match, and instruments match. Doctor, the count is correct.' : 'Ten. Sharps match. Doctor, the count is correct.', btnNext()); S.wait = 'next'; } }, still ? 0 : 600); }
}
function shortAnswer(i) { if (i !== 1) { S.miss.count = 1; talk('circ', i ? 'By then she’d have to be opened again. Speak up the moment the number is wrong.' : 'A sponge left inside can make her very sick. The number has to match.', `<div class="opts"><button data-s="1">Tell the surgeon right now: “We’re short one lap.”</button></div>`); return; } say2('surgeon'); talk('surgeon', 'Stop. Nobody closes. Tom, check the left side. I’ll check behind the liver. Renee, check the floor and the trash.', btnNext('Keep looking')); S.wait = 'found'; }
function found() { S.kind = 'ok'; S.cnt = 9; S.wait = 'count'; shot('work'); say2('surgeon'); talk('surgeon', 'Found it, tucked up under the ribs. Good catch. If we hadn’t, she’d get an X-ray before leaving this table.', `<div class="row"><button class="go" data-a="count">Count number ten</button><span class="cnt">9</span></div>`); }

function finish() {
  const pc = Math.round(S.right / S.asks * 100), m = Object.keys(S.miss).filter(k => I.INFO[k]); done[K.id] = Math.max(done[K.id] ?? 0, pc); store.set('ms-done', done); shot('team'); say2('surgeon'); playing = false; music();
  panel.innerHTML = `<h3>${K.title} is safe</h3><p>${K.after}</p><div class="score"><div><b>${S.right} of ${S.asks}</b><span>passed right the first time</span></div><div><b>${S.drops}</b><span>dropped</span></div></div>${m.length ? `<p><b>Look at these again:</b> ${m.map(k => I.INFO[k][0]).join(', ')}. They’ll come up first in the instrument drill.</p>` : '<p>No mix-ups. Try the next level.</p>'}<div class="row"><button class="go" data-a="again">Do ${K.title}’s case again</button><button data-a="quit">All cases</button><a class="btn" href="#instruments">Drill instruments</a></div>`;
}
function next() { if (!S) return; if (S.wait === 'found') return found(); if (S.wait !== 'next') return; items.filter(i => i.state === 'use').forEach(endUse); if (S.pre) { S.pre = false; return step(); } S.i++; step(); }
function endUse(it) { if (STAYS[it.id] && !(it.id === 'penrose')) { const n = pat.put++; it.state = 'in'; it.scaleTo = { balfour: .92, lap: .8, mesh: .55, weitlaner: .8 }[it.id] || .9; const P = { balfour: [0, .3, .1, 0, 0], weitlaner: [-.2, .25, .7, .3, 0], lap: [.2, .06, -.6, .4, 0], mesh: [-.3, .1, .35, .5, 0], plate: [0, .12, 0, 1.571, 0], trocar: [-.05, .55, -.1, .2, -1.05], laparoscope: [.1, 1.35, .15, .2, -1.05] }[it.id] || [0, .2, 0, 0, 0]; it.fly = { p: it.g.position.clone(), q: it.g.quaternion.clone(), to: pat.w.localToWorld(V(P[0], P[1], P[2])), tq: new T.Quaternion().setFromEuler(new T.Euler(P[4], P[3], 0, 'YXZ')), t: 0, end() {} }; } else back(it); }

// ---- picking up
let hold = null; const ray = new T.Raycaster(), pt = new T.Vector2(), plane = new T.Plane(V(0, 1, 0), 0), jb = new C.Body({ mass: 0, type: C.Body.KINEMATIC }); jb.collisionFilterMask = 0; jb.addShape(new C.Sphere(.01)); world.addBody(jb);
const aim = e => { const r = cv.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(pt, cam); };
const under = () => { const h = ray.intersectObjects(items.filter(i => i.state === 'free').map(i => i.hit)); if (!h.length) return null; let b = null; for (const q of h) { const it = q.object.userData.it, l = it.g.worldToLocal(q.point.clone()), off = Math.abs(l.x) / Math.max(.23, it.g.userData.size.x / 2); if (!b || off < b.off) b = { it, off, p: q.point }; } return b; };
const at = y => { plane.constant = -y; return ray.ray.intersectPlane(plane, V(0, 0, 0)); };
cv.addEventListener('pointerdown', e => { if (!S) return; audio(); aim(e); if (S.wait === 'drape') { S.dz = e.clientY; S.l0 = cloth.lead; cv.setPointerCapture(e.pointerId); return; } if (S.wait === 'count') return countOne(); const u = under(); if (!u) return; const it = u.it; try { cv.setPointerCapture(e.pointerId); } catch {} it.b.wakeUp(); const l = it.b.pointToLocalFrame(new C.Vec3(u.p.x, it.b.position.y, u.p.z)); hold = { it, l, p: u.p.clone(), x: e.clientX, y: e.clientY, t: performance.now(), moved: 0, lift: 0, yaw: 0 }; jb.position.set(u.p.x, it.b.position.y, u.p.z); hold.j = new C.PointToPointConstraint(it.b, l, jb, new C.Vec3(0, 0, 0), it.m * 4200); world.addConstraint(hold.j); it.b.allowSleep = false; it.state = 'held'; });
cv.addEventListener('pointermove', e => { aim(e); if (S?.wait === 'drape' && S.dz != null) { cloth.lead = clamp(S.l0 + (S.dz - e.clientY) / (cv.clientHeight * .5), 0, 1); return; } if (hold) { hold.moved = Math.max(hold.moved, Math.hypot(e.clientX - hold.x, e.clientY - hold.y)); return; } const u = S && under(); cv.style.cursor = u ? 'grab' : ''; hov = u?.it || null; });
cv.addEventListener('pointerleave', () => { if (!hold) hov = null; }); let hov = null;
function letGo(cancel) { if (S?.wait === 'drape' && S.dz != null) { S.dz = null; if (cloth.lead > .72) dropDrape(); return; } if (!hold) return; const h = hold, it = h.it; hold = null; world.removeConstraint(h.j); it.b.allowSleep = true; it.state = 'free'; if (cancel) return; const tap = h.moved < 9 && performance.now() - h.t < 1500; if (S.wait === 'pass') { const p = handPos(); if (tap) return carry(it); if (Math.hypot(it.b.position.x - p.x, it.b.position.z - p.z) < 1.75 && it.b.position.y > .3) return carry(it, true); } else if (tap) hov = it; }
cv.addEventListener('pointerup', () => letGo()); cv.addEventListener('pointercancel', () => letGo(true));
function carry(it, quick) { S.wait = 'carry'; const p = handPos(); freeze(it, 'fly'); it.fly = { p: V(it.b.position.x, it.b.position.y, it.b.position.z), q: it.g.quaternion.clone(), to: p, tq: new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI, 0)), t: 0, sp: quick ? 3.2 : 1.7, arc: quick ? .2 : 1.1, hand: true, end: () => { S && give(it); } }; if (still) it.fly.t = .99; }
function dropDrape() { if (!cloth || cloth.free) return; cloth.lead = 1; S.wait = 'falling'; clothDone = () => { clothDone = null; if (!S) return; pat.g.traverse(o => { if (o.userData.skin) o.visible = true; }); talk('surgeon', 'Perfect. Nice and square.', btnNext()); S.wait = 'next'; }; setTimeout(() => { if (cloth) cloth.free = true; }, still ? 0 : 450); if (still) { cloth.free = true; for (let i = 0; i < 260 && cloth && !cloth.set; i++) clothStep(1 / 60); clothMesh(); } }
function hint() { const s = K.steps[S.i], f = I.get(s.ask); S.hint++; const t = $('#tip') || $('.tip'); t.textContent = S.hint === 1 ? (level === 'test' ? `She’d call it: “${s.call}”` : f[4]) : S.hint === 2 ? f[4] : 'It’s glowing on your tray.'; if (level !== 'test' && S.hint === 2) S.hint = 3; if (S.hint >= 3) t.textContent = 'It’s glowing on your tray.'; }

panel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.case) return chart(d.case); if (d.level) { level = d.level; store.set('ms-level', level); panel.querySelectorAll('[data-level]').forEach(q => q.setAttribute('aria-pressed', q.dataset.level === level)); $('#lvNote').textContent = LV[level][1]; return; }
  if (d.skin || d.cap) { if (d.skin) you.skin = d.skin; else you.cap = d.cap; store.set('ms-you', you); panel.querySelectorAll(d.skin ? '[data-skin]' : '[data-cap]').forEach(q => q.setAttribute('aria-pressed', (q.dataset.skin || q.dataset.cap) === (d.skin || d.cap))); me.p.skin = you.skin; me.p.cap = you.cap; me.tint(); panel.querySelector('.team .face').outerHTML = face(YOU()); return; }
  if (d.o != null) { const s = K.steps[S.i], o = s.opts[d.o]; if (o[2]) { talk(s.q, o[1], btnNext()); S.wait = 'next'; } else { talk(s.q, o[1], `<div class="opts">${s.opts.map((q, i) => i == d.o ? '' : `<button data-o="${i}">${esc(q[0])}</button>`).join('')}</div>`); } return; }
  if (d.s != null) return shortAnswer(+d.s);
  ({ next, start, again: () => chart(K.id), quit: home, hint, drape: () => { if (!cloth) return; let t = 0; const go = () => { if (!cloth) return; t += .03; cloth.lead = ease(t); t < 1 ? requestAnimationFrame(go) : dropDrape(); }; still ? dropDrape() : go(); }, count: countOne, music: () => { musicOn = !musicOn; store.set('ms-music', musicOn); b.setAttribute('aria-pressed', musicOn); music(); }, voice: () => { voices = !voices; store.set('ms-voice', voices); b.setAttribute('aria-pressed', voices); if (!voices) window.speechSynthesis?.cancel(); else speak('Voices on.'); } })[d.a]?.();
  if (['start', 'quit', 'again'].includes(d.a) || cv.getBoundingClientRect().bottom < cv.clientHeight * .6) document.getElementById('stage').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  if (d.a === 'next' || d.a === 'start') (panel.querySelector('.go') || panel).focus?.({ preventScroll: true });
});

// ---- your gloved hand, shown while you hold something
const mine = hand(GLOVE, 1, .75); mine.scale.setScalar(.62); mine.visible = false; scene.add(mine); const sleeve = limb(std(0x4a97ab, .9, 0, { map: weave }), .5, .3), cuff = limb(std(0xf5f5f0, .9), .28, .24); sleeve.visible = cuff.visible = false;
function myHand(p) { const on = !!p; mine.visible = sleeve.visible = cuff.visible = on; if (!on) return; mine.position.set(p.x + .12, p.y + .2, p.z + .5); mine.rotation.set(Math.PI - .55, Math.PI, 0); mine.rotation.order = 'YXZ'; const w = V(p.x + .14, p.y + .33, p.z + .78); span(cuff, w.clone().add(V(.06, .1, .45)), w); span(sleeve, w.clone().add(V(.9, .5, 5)), w.clone().add(V(.05, .06, .3))); }
const glow = new T.PointLight(0xffc36b, 0, 3.2, 1.4); scene.add(glow); const halo = add(new T.RingGeometry(.9, 1, 48), new T.MeshBasicMaterial({ color: 0xffb04f, transparent: true, opacity: .9, depthWrite: false, toneMapped: false })); halo.rotation.x = -Math.PI / 2; halo.castShadow = halo.receiveShadow = false; halo.visible = false;

// ---- every frame
let last = 0, acc = 0, seen = true, tt = 0; const tv = V(0, 0, 0), tq = new T.Quaternion();
function frame(now) {
  requestAnimationFrame(frame); const raw = Math.min(.05, (now - last) / 1000); last = now; if (!seen || document.hidden) return; const dt = raw; tt += dt;
  const W = cv.clientWidth, H = cv.clientHeight, PR = Math.min(devicePixelRatio || 1, maxPR); if (renderer.getPixelRatio() !== PR) renderer.setPixelRatio(PR); if (cv.width !== Math.round(W * renderer.getPixelRatio()) || cv.height !== Math.round(H * renderer.getPixelRatio())) { renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.aspect < 1 ? 50 : 42; cam.updateProjectionMatrix(); shot(S0); }
  const f = still ? 1 : 1 - Math.exp(-dt * 2.6); view.pos.lerp(goal.pos, f); view.at.lerp(goal.at, f); cam.position.copy(view.pos); if (!still && S0 === 'wide') cam.position.x += Math.sin(tt * .12) * 1.6; cam.lookAt(view.at);
  sim(dt, f, W, H);
  if (now - (frame.m || 0) > 60) { frame.m = now; drawMon(tt); drawScope(tt); }
  slow = slow * .97 + raw * .03; if (tt > 4 && slow > .034 && quality) { quality--; slow = .02; if (quality === 1) maxPR = 1; else { renderer.shadowMap.autoUpdate = false; spot.castShadow = false; } }
  renderer.render(scene, cam);
}
let slow = .016, quality = 2, maxPR = 2;
function sim(dt, f, W, H) {
  if (hold) { hold.lift = Math.min(1, hold.lift + dt * 5); const y = .12 + ease(hold.lift) * (hold.moved > 6 ? 1.25 : .15), p = at(y); if (p) { p.x = clamp(p.x, -TW / 2 - 4, TW / 2 + 4); p.z = clamp(p.z, -6, 5); hold.p.lerp(p, 1 - Math.exp(-dt * 22)); hold.p.y = y; } }
  acc = Math.min(acc + dt, .05); while (acc >= 1 / 120) { acc -= 1 / 120; if (hold) { const b = hold.it.b; jb.position.set(hold.p.x, hold.p.y, hold.p.z); const up = b.quaternion.vmult(new C.Vec3(0, 1, 0)), k = 90 / (1 + b.mass * 2.2) / 120, ax = up.cross(new C.Vec3(0, 1, 0)); b.angularVelocity.x += ax.x * k * 12; b.angularVelocity.z += ax.z * k * 12; b.angularVelocity.y += ax.y * k * 12; b.angularVelocity.scale(.95, b.angularVelocity); } world.step(1 / 120); if (cloth && !cloth.set) clothStep(1 / 120); }
  if (cloth && !cloth.set) clothMesh(); else if (cloth && !cloth.done) { cloth.done = 1; clothMesh(); }
  for (const it of items) {
    if (it.state === 'free' || it.state === 'held') { it.g.position.copy(it.b.position); it.g.quaternion.copy(it.b.quaternion); if (it.b.position.y < F - 3) onFloor(it); }
    else if (it.fly) { const y = it.fly; y.t = Math.min(1, y.t + dt * (y.sp || 1.8)); const k = ease(y.t); it.g.position.lerpVectors(y.p, y.to, k); it.g.position.y += Math.sin(k * Math.PI) * (y.arc ?? .8); if (y.tq) it.g.quaternion.slerpQuaternions(y.q, y.tq, ease(y.t * 1.4)); else it.g.quaternion.slerpQuaternions(y.q, tq.identity(), k); if (it.scaleTo) it.g.scale.setScalar(1 + (it.scaleTo - 1) * k); it.b.position.copy(it.g.position); it.b.quaternion.copy(it.g.quaternion); if (y.t >= 1) { it.fly = null; y.end(); } }
    else if (it.state === 'use') { it.use += dt; const k = ease(it.use / .8), w = pat.w.localToWorld(tv.set(0, .75, 0)).clone(); w.z += .55; if (!still) w.add(V(Math.sin(tt * 5) * .06, Math.sin(tt * 7) * .05, 0)); it.g.position.lerpVectors(it.from.p, w, k); it.g.quaternion.slerpQuaternions(it.from.q, tq.setFromEuler(new T.Euler(-.75, Math.PI, 0, 'YXZ')), k); I.setOpen(it.g, still ? .5 : .5 + .5 * Math.sin(tt * 6)); }
    if (it.state !== 'use' && it.g.userData.halves && it.g.userData.shown !== it.state) { it.g.userData.shown = it.state; I.setOpen(it.g, .02); }
  }
  extras.forEach(e => { if (!e.fixed) { e.g.position.copy(e.b.position); e.g.quaternion.copy(e.b.quaternion); } });
  if (pat) { pat.open[0] += (pat.goal[0] - pat.open[0]) * f; pat.open[1] += (pat.goal[1] - pat.open[1]) * f; pat.cut.scale.set(Math.max(.001, pat.open[0]), 1, Math.max(.001, pat.open[1])); pat.rim.scale.set(Math.max(.001, pat.open[0] * 1.07), 1, Math.max(.001, pat.open[1] * 1.25)); }
  // the surgeon's hand follows whatever she is using
  for (const k in crew) { const o = crew[k]; o.arms.forEach((a, i) => { let g = a.goal || a.home; const used = items.find(q => q.state === 'use'); if (!a.goal && used && S && K.steps[S.i]?.who === k && i === (k === 'surgeon' ? 1 : 0)) { g = used.g.position.clone().add(V(0, .5, -.9)); a.dir = V(0, -.6, 1).normalize(); a.palm = V(0, -1, -.6).normalize(); } else if (!a.goal) { a.dir = null; } a.t.lerp(g, still ? 1 : 1 - Math.exp(-dt * 6)); }); o.update(tt, dt); }
  const carryIt = items.find(i => i.fly?.hand); const gp = hold && hold.it.b.pointToWorldFrame(hold.l); myHand(hold ? V(gp.x, gp.y, gp.z) : carryIt ? carryIt.g.position : null);
  // glow and name tag
  const st = S && S.wait === 'pass' && K.steps[S.i], tgt = st && (level === 'learn' || S.hint >= 3) && items.find(i => i.id === st.ask && (i.state === 'free' || i.state === 'held')); glow.intensity = tgt ? 5 + 2 * Math.sin(tt * 4) : 0; halo.visible = !!tgt; if (tgt) { glow.position.copy(tgt.g.position).add(tv.set(0, .7, 0)); const z = tgt.g.userData.size; halo.position.set(tgt.g.position.x, .035, tgt.g.position.z); halo.scale.set(z.x / 2 + .2, z.z / 2 + .2, 1); halo.material.opacity = .55 + .35 * Math.sin(tt * 4); }
  const nm = level !== 'test' && S && (hold?.it || hov); if (nm && nm.state !== 'gone' && S0 === 'work' && (level === 'learn' || nm === hold?.it)) { tv.copy(nm.g.position); tv.z -= nm.g.userData.size.z / 2; tv.project(cam); tag.hidden = false; tag.textContent = I.get(nm.id)[0]; tag.style.left = clamp((tv.x + 1) / 2 * W, 70, W - 70) + 'px'; tag.style.top = clamp((1 - tv.y) / 2 * H - 8, 34, H) + 'px'; } else tag.hidden = true;
  if (playing && ac && snd && musicOn === false && tt > beepT) { beepT = tt + 60 / vit.hr; const n = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(.02, n); g.gain.exponentialRampToValueAtTime(.0001, n + .09); o.connect(g).connect(out); o.start(n); o.stop(n + .1); }
}
const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(cv);
document.addEventListener('visibilitychange', () => { if (document.hidden) mctx?.suspend(); else if (playing && musicOn) mctx?.resume(); });
home(); view.pos.copy(goal.pos); view.at.copy(goal.at); requestAnimationFrame(frame);
window.OR = { skip(sec) { for (let i = 0; i < sec * 60; i++) { tt += 1 / 60; const f = 1 - Math.exp(-2.6 / 60); view.pos.lerp(goal.pos, f); view.at.lerp(goal.at, f); sim(1 / 60, f, cv.clientWidth, cv.clientHeight); } cam.position.copy(view.pos); cam.lookAt(view.at); scene.updateMatrixWorld(); cam.updateMatrixWorld(); }, still: () => { seen = false; }, draw: () => { drawMon(tt); drawScope(tt); renderer.render(scene, cam); }, pass(id) { const it = items.find(i => i.id === id && i.state === 'free'); if (it) carry(it); return !!it; }, get state() { return S && { i: S.i, wait: S.wait, need: K.steps[S.i]?.ask }; }, items: () => items.map(i => [i.id, i.state, +i.b.position.x.toFixed(2), +i.b.position.y.toFixed(2), +i.b.position.z.toFixed(2)]), screen(id) { const it = items.find(i => i.id === id); if (!it) return null; const v = it.g.position.clone().project(cam), r = cv.getBoundingClientRect(); return [(v.x + 1) / 2 * r.width + r.left, (1 - v.y) / 2 * r.height + r.top]; } };
}

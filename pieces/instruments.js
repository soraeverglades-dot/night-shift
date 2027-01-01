// Surgical instruments: what each one is, how to tell it apart, and a 3D model built in code.
// 1 unit = 10 cm. Tips point toward -z, handles toward +z, and instruments lie flat (y is up).
{
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);

// id: [name, other names, group, what it's for, how to spot it, looks like]
const INFO = {
  knife10: ['#10 blade on a #3 handle', 'Skin knife', 'Cutting', 'Large skin incisions.', 'A wide blade with a full, curved belly.', ['knife15', 'knife11']],
  knife11: ['#11 blade on a #3 handle', 'Stab knife', 'Cutting', 'Stab incisions, such as for ports and drains.', 'A straight edge that comes to a sharp point, like a triangle.', ['knife15', 'knife10']],
  knife15: ['#15 blade on a #3 handle', 'Fifteen', 'Cutting', 'Short, precise incisions.', 'Shaped like a #10, but much smaller.', ['knife10', 'knife11']],
  metz: ['Metzenbaum scissors', 'Metz', 'Cutting', 'Cutting and spreading delicate tissue. Never suture, because it dulls them.', 'Long, thin shanks with short, fine blades.', ['mayoC', 'mayoS', 'tonsil']],
  mayoC: ['Curved Mayo scissors', 'Heavy scissors', 'Cutting', 'Cutting heavy tissue such as fascia and muscle.', 'Thick, wide blades that curve up at the tips.', ['mayoS', 'metz']],
  mayoS: ['Straight Mayo scissors', 'Suture scissors', 'Cutting', 'Cutting suture and dressings.', 'Thick, wide blades that are perfectly straight.', ['mayoC', 'metz']],
  bovie: ['Electrosurgical pencil', 'Bovie, cautery', 'Cutting', 'Cutting tissue and sealing small vessels with electric current. Keep it in its holster when it’s not in use.', 'A plastic pencil with a cord, buttons and a flat metal tip.', ['laphook', 'yankauer']],
  mosquito: ['Mosquito clamp', 'Halsted mosquito, snap', 'Clamping', 'Clamping very small vessels and tagging fine suture.', 'The smallest clamp, with a fine, short tip.', ['crile', 'kelly']],
  crile: ['Crile clamp', 'Hemostat, snap, stat', 'Clamping', 'Clamping small vessels and spreading tissue.', 'Grooves run the full length of the jaw.', ['kelly', 'mosquito']],
  kelly: ['Kelly clamp', 'Kelly', 'Clamping', 'Clamping larger vessels and tissue.', 'Grooves cover only the half of the jaw nearest the tip.', ['crile', 'tonsil']],
  tonsil: ['Tonsil clamp', 'Schnidt, tonsil', 'Clamping', 'Clamping and passing ties deep in a wound.', 'Long, slim shanks with a short, gently curved tip.', ['rightangle', 'kelly', 'metz']],
  rightangle: ['Right-angle clamp', 'Mixter, right angle', 'Clamping', 'Reaching behind a vessel or duct to pass a tie.', 'The tip turns a full 90 degrees.', ['tonsil', 'kelly']],
  kocher: ['Kocher clamp', 'Ochsner', 'Clamping', 'Gripping tough tissue such as fascia.', 'Long grooved jaws with teeth at the very tip.', ['kelly', 'allis']],
  allis: ['Allis clamp', 'Allis', 'Grasping', 'Holding tissue, often tissue that will be removed.', 'Jaws bow apart, then meet in a row of small teeth.', ['babcock', 'kocher']],
  babcock: ['Babcock clamp', 'Babcock', 'Grasping', 'Holding delicate tubes such as bowel or appendix without crushing them.', 'Rounded, open jaws with smooth ends and no teeth.', ['allis', 'spongestick']],
  spongestick: ['Sponge forceps', 'Foerster, ring forceps, sponge stick', 'Grasping', 'Holding a folded sponge to blot or prep skin.', 'Long, with an oval ring at each tip.', ['babcock', 'allis']],
  towelclip: ['Towel clip', 'Backhaus', 'Grasping', 'Fastening drapes and cords to the field.', 'Short, with curved points that cross like claws.', ['reduction', 'mosquito']],
  adson: ['Adson forceps with teeth', 'Adsons, pickups', 'Grasping', 'Holding skin edges while closing.', 'Short, with a wide thumb grip that narrows to a fine toothed tip.', ['debakey', 'rattooth']],
  debakey: ['DeBakey forceps', 'DeBakeys', 'Grasping', 'Holding vessels and delicate tissue without damage.', 'Long and slim, with fine parallel rows and no teeth.', ['russian', 'adson', 'rattooth']],
  russian: ['Russian forceps', 'Russians', 'Grasping', 'Holding thick tissue over a wide area.', 'Round, cupped tips with a starburst pattern.', ['debakey', 'rattooth']],
  rattooth: ['Rat-tooth forceps', 'Tissue forceps with teeth', 'Grasping', 'Holding fascia and other tough tissue.', 'Medium length, even width, with teeth at the tip.', ['adson', 'debakey']],
  armynavy: ['Army-Navy retractor', 'U.S. Army, Army-Navys', 'Retracting', 'Holding back skin and shallow tissue.', 'A flat bar bent at both ends, with openings in the handle.', ['senn', 'richardson']],
  senn: ['Senn retractor', 'Cat’s paw', 'Retracting', 'Holding small, shallow incisions open.', 'Small, with three prongs on one end and a flat blade on the other.', ['armynavy', 'weitlaner']],
  richardson: ['Richardson retractor', 'Rich', 'Retracting', 'Pulling back the abdominal wall.', 'A long handle with one broad blade at a right angle.', ['deaver', 'armynavy']],
  deaver: ['Deaver retractor', 'Deaver', 'Retracting', 'Holding back organs deep in the abdomen.', 'A flat strap curved like a question mark.', ['richardson', 'malleable']],
  malleable: ['Malleable retractor', 'Ribbon', 'Retracting', 'Bends to any shape. It also protects the bowel during closing.', 'A plain, flat metal strip with rounded ends.', ['deaver', 'armynavy']],
  weitlaner: ['Weitlaner retractor', 'Wheatlander, self-retainer', 'Retracting', 'Holding a small incision open by itself.', 'Ring handles with a ratchet, and arms ending in outward rakes.', ['balfour', 'senn']],
  balfour: ['Balfour retractor', 'Balfour', 'Retracting', 'Holding the abdomen open by itself.', 'A sliding frame with two open side blades and one solid center blade.', ['weitlaner', 'richardson']],
  hohmann: ['Hohmann retractor', 'Hohmann', 'Retracting', 'Levering muscle away from bone.', 'A flat handle that narrows to a blunt, pointed beak.', ['elevator', 'malleable']],
  yankauer: ['Yankauer suction', 'Tonsil tip', 'Suction', 'General suction in the wound or mouth.', 'A curved tube with a rounded, bulb-like tip.', ['poole', 'frazier']],
  poole: ['Poole suction', 'Abdominal suction', 'Suction', 'Clearing large amounts of fluid from the abdomen.', 'A straight tube inside a sleeve covered in holes.', ['yankauer', 'frazier']],
  frazier: ['Frazier suction', 'Frazier tip', 'Suction', 'Precise suction in small spaces.', 'A thin, angled tube with a thumb hole to control the pull.', ['yankauer', 'poole']],
  needledriver: ['Needle holder', 'Mayo-Hegar, needle driver', 'Suturing', 'Holding a curved needle while sewing.', 'Short, blunt jaws. Gold rings often mean tungsten carbide jaws.', ['kelly', 'mayoS', 'crile']],
  clipapplier: ['Clip applier', 'Hemoclip, Ligaclip', 'Suturing', 'Closing small vessels with metal clips.', 'Colored rings and tiny angled jaws. The color marks the clip size.', ['needledriver', 'rightangle']],
  stapler: ['Skin stapler', 'Skin gun', 'Suturing', 'Closing skin with metal staples.', 'A plastic, gun-shaped handle with a flat nose.', ['endostapler', 'drill']],
  trocar: ['Trocar and port', 'Port, cannula', 'Laparoscopic', 'Making a sealed doorway through the abdominal wall.', 'A clear tube with a wide top, a gas valve and a pointed core.', ['suctionirrigator', 'laparoscope']],
  laparoscope: ['Laparoscope', 'Scope, camera', 'Laparoscopic', 'Carrying light in and a picture out.', 'A plain rod with an eyepiece and a post for the light cord.', ['suctionirrigator', 'lapgrasper']],
  lapgrasper: ['Bowel grasper', 'Atraumatic grasper', 'Laparoscopic', 'Holding bowel gently.', 'A long shaft with long, blunt, open-windowed jaws.', ['maryland', 'laphook']],
  maryland: ['Maryland dissector', 'Maryland', 'Laparoscopic', 'Spreading and separating tissue.', 'A long shaft with short, curved, pointed jaws.', ['lapgrasper', 'laphook']],
  laphook: ['L-hook', 'Hook cautery', 'Laparoscopic', 'Lifting and dividing tissue with electric current.', 'A long shaft with a tiny L-shaped wire and no jaws.', ['maryland', 'suctionirrigator']],
  endostapler: ['Endoscopic stapler', 'Endo GIA', 'Laparoscopic', 'Laying rows of staples and cutting between them.', 'A thick shaft with long, flat, straight jaws.', ['lapgrasper', 'stapler']],
  suctionirrigator: ['Suction irrigator', 'Suction-irrigation', 'Laparoscopic', 'Rinsing with saline and suctioning it back out.', 'A plain hollow tube with two buttons and tubing.', ['laparoscope', 'poole']],
  retrievalbag: ['Specimen retrieval bag', 'Endo Catch, bag', 'Laparoscopic', 'Taking tissue out without letting it touch the wound.', 'A long shaft with a small bag held open by a ring.', ['endostapler', 'lapgrasper']],
  elevator: ['Freer elevator', 'Freer', 'Bone', 'Lifting tissue gently off bone.', 'Slim and double-ended, with a small flat paddle on each end.', ['curette', 'hohmann']],
  curette: ['Bone curette', 'Curette', 'Bone', 'Scooping out clot and soft tissue.', 'A thick handle with a tiny cup at the tip.', ['elevator', 'screwdriver']],
  reduction: ['Pointed reduction forceps', 'Weber clamp, tenaculum', 'Bone', 'Squeezing broken bone pieces together.', 'Like a large towel clip with wide, curved, pointed arms.', ['towelclip', 'kocher']],
  drill: ['Power drill with 2.5 mm bit', 'Drill', 'Bone', 'Making the pilot hole for a 3.5 mm screw.', 'A battery-powered pistol grip with a thin bit.', ['stapler', 'screwdriver']],
  depthgauge: ['Depth gauge', 'Depth gauge', 'Bone', 'Measuring the hole to choose the screw length.', 'A thin hooked wire that slides through a marked sleeve.', ['bonetap', 'screwdriver']],
  bonetap: ['3.5 mm bone tap', 'Tap', 'Bone', 'Cutting threads into the hole for the screw.', 'A T-handle with a threaded end.', ['screwdriver', 'depthgauge']],
  screwdriver: ['Bone screwdriver', 'Driver', 'Bone', 'Turning the screw in by hand.', 'A thick grooved handle with a plain, unthreaded shaft.', ['bonetap', 'curette']] };
// Things you pass that are supplies, not instruments. They aren't in the drills.
const SUPPLY = {
  lap: ['Lap sponges', 'Laps', 'Supplies', 'Packing and soaking up blood. Each has an X-ray thread and is counted.', 'A thick white pad with a blue loop.'],
  penrose: ['Penrose drain', 'Penrose', 'Supplies', 'A soft tube used here as a sling to lift the cord.', 'A flat, floppy tube.'],
  mesh: ['Polypropylene mesh', 'Mesh', 'Supplies', 'Reinforcing a weak spot so it heals without tension.', 'A flexible white net.'],
  plate: ['One-third tubular plate', 'Plate', 'Supplies', 'Holding broken bone in line while it heals.', 'A thin, slightly curved metal strip with a row of holes.'] };

// ---- materials
const M = {}, mat = (k, o) => M[k] ||= new T.MeshStandardMaterial(o);
const steel = () => mat('steel', { color: 0xd5dadd, metalness: 1, roughness: .27 }), satin = () => mat('satin', { color: 0xb9c0c4, metalness: 1, roughness: .46 }), gold = () => mat('gold', { color: 0xe0b04c, metalness: 1, roughness: .3 }), dark = () => mat('dark', { color: 0x22282b, metalness: .2, roughness: .5 }), blueP = () => mat('blueP', { color: 0x2f72b8, metalness: 0, roughness: .4 }), white = () => mat('white', { color: 0xf1f3f2, metalness: 0, roughness: .55 }), clear = () => mat('clear', { color: 0xdff0f4, metalness: 0, roughness: .15, transparent: true, opacity: .55 }), green = () => mat('green', { color: 0x2f9a6a, metalness: .3, roughness: .4 }), orange = () => mat('orange', { color: 0xe0762c, metalness: 0, roughness: .45 }), cotton = () => mat('cotton', { color: 0xfafaf6, metalness: 0, roughness: 1 });

// ---- shape helpers
const mesh = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
// a flat bar following points [x, z, width], h thick
function bar(pts, h = .05, m = steel(), y = 0) {
  const L = [], R = []; pts.forEach(([x, z, w], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; L.push(new T.Vector2(x - dz / l * w / 2, z + dx / l * w / 2)); R.unshift(new T.Vector2(x + dz / l * w / 2, z - dx / l * w / 2)); });
  const e = Math.min(.012, h * .3, ...pts.map(p => p[2] * .3)), g = new T.ExtrudeGeometry(new T.Shape([...L, ...R]), { depth: h - 2 * e, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelOffset: -e, bevelSegments: 2 });
  g.rotateX(Math.PI / 2); g.translate(0, y + h / 2 - e, 0); return mesh(g, m);
}
const smooth = (pts, n = 24) => { const c = new T.CatmullRomCurve3(pts.map(p => V(...p))); return c.getPoints(n).map(p => [p.x, p.y, p.z]); };
const sbar = (pts, h, m, y) => bar(smooth(pts), h, m, y); // same, with smooth curves
const tube = (pts, r, m = steel(), n = 40) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), n, r, 12), m);
const rod = (x, y, z0, z1, r, m = steel(), r2 = r) => { const o = mesh(new T.CylinderGeometry(r2, r, Math.abs(z1 - z0), 20), m); o.rotation.x = Math.PI / 2; o.position.set(x, y, (z0 + z1) / 2); return o; }; // r at z0 end when z0>z1
const box = (x, y, z, w, h, d, m = steel()) => { const o = mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const ball = (x, y, z, r, m = steel()) => { const o = mesh(new T.SphereGeometry(r, 18, 12), m); o.position.set(x, y, z); return o; };
const ring = (x, z, r, t, m = steel(), sz = 1.18) => { const g = new T.TorusGeometry(r, t, 12, 36); g.scale(1, sz, 1); g.rotateX(Math.PI / 2); const o = mesh(g, m); o.position.set(x, 0, z); return o; };
const cone = (x, y, z, r, l, m = steel(), rx = -Math.PI / 2, rz = 0) => { const o = mesh(new T.ConeGeometry(r, l, 10), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); return o; };
// a strap seen from the side: points [z, y], w wide
function strap(pts, w, t = .035, m = steel(), x = 0) { const o = sbar(pts.map(([z, y]) => [z, y, t]), w, m); o.geometry.applyMatrix4(new T.Matrix4().set(0, 1, 0, x, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1)); o.geometry.computeVertexNormals(); return o; }
const G = (...k) => { const g = new T.Group(); k.flat(9).forEach(o => o && g.add(o)); return g; };
const bend = (g, z0, k, p = 2) => { g.traverse(o => { if (!o.geometry || o.userData.bent) return; o.userData.bent = 1; o.updateMatrix(); o.geometry.applyMatrix4(o.matrix); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const d = z0 - a.getZ(i); if (d > 0) a.setY(i, a.getY(i) + k * d ** p); } o.geometry.computeVertexNormals(); }); return g; };

// Ring-handled instruments: two halves that cross at a pivot (0,0) and really open.
function ringed({ jaw, len, w = .055, sw = .05, h = .06, rm, m, tip, curve = 0, ratchet = true, spread = .17, rr = .1, open = .2, p = 2, z0 }) {
  m ||= steel(); rm ||= m; const halves = [1, -1].map(s => {
    const g = G(sbar([[0, -.02, w * 1.5], [s * .05, len * .18, sw * 1.25], [s * spread * .5, len * .55, sw], [s * spread * .62, len - rr * 1.2, sw * 1.05]], h, m), ring(s * spread, len, rr, .02, rm));
    if (ratchet) g.add(box(s * .035, s * .018, len - rr * 2.7, .13, .03, .05, m));
    const j = G(tip(-s, jaw)); if (curve) bend(j, z0 ?? 0, curve, p); g.add(j); return g; });
  const g = G(halves, (() => { const q = mesh(new T.CylinderGeometry(.034, .034, h * 1.5, 16), satin()); return q; })());
  g.userData = { halves, open }; return g;
}
const jawBar = (w0, w1, h, grooves = 0, extra) => (s, L) => { const o = [bar([[s * w1 * .5, -L, w1], [s * w0 * .4, -L * .5, (w0 + w1) / 2], [s * w0 * .32, 0, w0]], h)]; if (grooves) { const n = Math.round(L * grooves / .022); for (let i = 0; i < n; i++) o.push(box(s * .001, 0, -L + .015 + i * .022, .009, h * .8, .009, dark())); } if (extra) o.push(extra(s, L)); return o; };
const teeth = (s, L, n = 3) => Array.from({ length: n }, (_, i) => cone(-s * .004, 0, -L + .012 + i * .018, .008, .026, steel(), 0, s * Math.PI / 2));
const blade = (w, h) => (s, L) => bar([[s * .004, -L, .012], [s * w * .22, -L * .82, w * .62], [s * w * .36, -L * .4, w], [s * w * .3, 0, w * 1.05]], h, steel(), s * h * .42);
function knife(shape) {
  const hd = G(bar([[0, .95, .07], [0, .8, .085], [0, .3, .075], [0, .06, .05], [0, -.12, .035]], .038, satin())); for (let i = 0; i < 9; i++) hd.add(box(0, .021, .26 + i * .028, .06, .006, .01, dark()));
  const s = new T.Shape(shape.map(p => new T.Vector2(...p))), g = new T.ExtrudeGeometry(s, { depth: .008, bevelEnabled: true, bevelSize: .003, bevelThickness: .003, bevelSegments: 1 }); g.rotateX(Math.PI / 2); hd.add(mesh(g, steel())); return hd;
}
function thumb({ L, w, tipW, prof, tip, gap = .07 }) { // tweezers: two springy arms joined at the back
  const arm = s => { const g = G(sbar(prof || [[0, -L / 2, tipW], [0, -L * .22, w * .7], [0, L * .1, w], [0, L * .34, w * .9], [0, L / 2, w * .75]], .022, steel())); if (tip) g.add(G(tip(s, -L / 2))); g.traverse(o => { if (o.geometry) { o.updateMatrix(); o.geometry.applyMatrix4(o.matrix); o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const u = (L / 2 - a.getZ(i)) / L; a.setY(i, a.getY(i) + s * (.012 + gap * Math.sin(Math.min(1, u * 1.15) * Math.PI * .62))); } o.geometry.computeVertexNormals(); } }); return g; };
  const g = G(arm(1), arm(-1)); for (let i = 0; i < 6; i++) g.add(box(0, gap + .02, L * .02 + i * .035, w * .7, .008, .012, dark())); return g;
}
function lapTool(tip, { r = .025, col = blueP(), sm = dark(), kind = 'ring', L = 1.75 } = {}) { // long shaft with a pistol grip
  const g = G(rod(0, 0, .55, .55 - L, r, sm), rod(0, 0, .74, .5, .06, col, .045), G(tip(.55 - L)));
  if (kind === 'ring') g.add(sbar([[0, .66, .07], [.1, .8, .075], [.16, .95, .06]], .06, col), ring(.2, 1.06, .09, .022, col), sbar([[0, .7, .07], [-.05, .86, .07], [-.06, .98, .06]], .06, col), ring(-.06, 1.08, .09, .022, col));
  if (kind === 'grip') g.add(sbar([[0, .62, .16], [.12, .84, .17], [.26, 1.06, .15]], .12, col), sbar([[-.02, .66, .06], [-.06, .82, .06], [.02, .98, .05]], .05, white()));
  return g;
}
const jawsLap = (z, L, w, k = 0, holes) => [1, -1].map(s => { const j = G(sbar([[s * .012, z, w], [s * (.03 + L * .16), z - L * .5, w * .9], [s * (.035 + L * .22), z - L, w * .5]], .035, steel())); if (holes) j.add(box(s * (.03 + L * .15), .019, z - L * .5, w * .4, .004, L * .55, dark())); if (k) j.children[0].geometry.translate(0, 0, 0), bend(j, z, k); return j; });
const clawArms = (R, t) => (s, L) => [sbar([[0, 0, t * 1.6], [s * R * .85, -L * .28, t * 1.4], [s * R, -L * .6, t * 1.15], [s * R * .55, -L * .9, t * .75], [-s * .012, -L, t * .28]], .055)];

const MAKE = {
  knife10: () => knife([[-.032, -.1], [.03, -.1], [.036, -.2], [.036, -.37], [.02, -.46], [-.012, -.5], [-.032, -.49]]),
  knife11: () => knife([[-.028, -.1], [.028, -.1], [.03, -.2], [-.024, -.52], [-.03, -.5]]),
  knife15: () => knife([[-.024, -.1], [.018, -.1], [.018, -.26], [.024, -.31], [.02, -.37], [-.004, -.4], [-.02, -.4], [-.02, -.2]]),
  metz: () => ringed({ jaw: .38, len: 1.42, w: .045, sw: .04, h: .045, tip: blade(.05, .02), curve: .42, ratchet: false, open: .26, spread: .16 }),
  mayoC: () => ringed({ jaw: .62, len: 1.05, w: .085, sw: .066, h: .065, tip: blade(.105, .028), curve: .32, ratchet: false, open: .26 }),
  mayoS: () => ringed({ jaw: .62, len: 1.05, w: .085, sw: .066, h: .065, tip: blade(.105, .028), ratchet: false, open: .26 }),
  bovie: () => G(rod(0, 0, .75, -.35, .05, blueP(), .042), rod(0, 0, -.35, -.5, .04, white(), .018), bar([[0, -.48, .03], [0, -.72, .026]], .012), box(0, .046, -.08, .035, .02, .1, mat('yel', { color: 0xf0c62e, roughness: .5 })), box(0, .046, .08, .035, .02, .1, mat('blu', { color: 0x9fd0ff, roughness: .5 })), tube([[0, 0, .75], [.05, 0, .95], [.2, 0, 1.02], [.32, 0, .9]], .016, dark())),
  mosquito: () => ringed({ jaw: .24, len: .85, w: .04, sw: .038, h: .042, tip: jawBar(.045, .014, .035, 1), curve: .5, spread: .14, rr: .085 }),
  crile: () => ringed({ jaw: .38, len: .98, tip: jawBar(.062, .024, .048, 1), curve: .42 }),
  kelly: () => ringed({ jaw: .38, len: .98, tip: jawBar(.066, .028, .05, .5), curve: .42 }),
  tonsil: () => ringed({ jaw: .34, len: 1.5, w: .045, sw: .036, h: .045, tip: jawBar(.045, .018, .04, .6), curve: .75, spread: .15, open: .14 }),
  rightangle: () => ringed({ jaw: .5, len: 1.35, w: .048, sw: .038, h: .048, tip: (s, L) => { const g = G(jawBar(.05, .03, .042, 0)(s, .36), tube([[s * .015, 0, -.34], [s * .013, .012, -.42], [s * .011, .06, -.46], [s * .008, .15, -.465]], .017)); return g; }, spread: .15, open: .14 }),
  kocher: () => ringed({ jaw: .5, len: 1.08, w: .06, sw: .054, tip: jawBar(.066, .036, .052, .95, (s, L) => [cone(s * .012, .0, -L - .012, .012, .05, steel(), -Math.PI / 2, 0), ...teeth(s, L, 2)]) }),
  allis: () => ringed({ jaw: .5, len: 1.0, w: .045, sw: .045, tip: (s, L) => [sbar([[s * .01, 0, .05], [s * .055, -.18, .026], [s * .058, -.34, .024], [s * .022, -L + .02, .03]], .045), bar([[s * .012, -L, .03], [s * .012, -L + .05, .03]], .14), ...[-1, 0, 1].map(i => { const t = cone(-s * .006, i * .045, -L + .02, .012, .03, steel(), 0, s * Math.PI / 2); return t; })] }),
  babcock: () => ringed({ jaw: .5, len: 1.0, w: .045, sw: .045, tip: (s, L) => [sbar([[s * .01, 0, .05], [s * .05, -.16, .03], [s * .07, -.28, .03]], .045), tube([[s * .07, 0, -.27], [s * .1, .06, -.36], [s * .06, .075, -L], [s * .02, 0, -L - .015], [s * .06, -.075, -L], [s * .1, -.06, -.36], [s * .07, 0, -.27]], .013)] }),
  spongestick: () => ringed({ jaw: .75, len: 1.35, w: .055, sw: .046, tip: (s, L) => [sbar([[s * .015, 0, .05], [s * .035, -.3, .036], [s * .03, -.52, .036]], .045), (() => { const o = ring(s * .024, -L + .1, .075, .019, steel(), 1.6); o.position.y = s * .02; return o; })()], open: .16 }),
  towelclip: () => ringed({ jaw: .34, len: .72, w: .05, sw: .045, tip: clawArms(.1, .04), spread: .15, rr: .09, open: .24 }),
  reduction: () => ringed({ jaw: .62, len: 1.15, w: .075, sw: .065, h: .07, tip: clawArms(.25, .06), rr: .11, open: .16 }),
  needledriver: () => ringed({ jaw: .26, len: 1.15, w: .07, sw: .056, h: .07, rm: gold(), tip: (s, L) => [...jawBar(.075, .05, .06, 0)(s, L), box(s * .008, .0, -L * .55, .014, .052, L * .8, gold())] , open: .12 }),
  clipapplier: () => ringed({ jaw: .5, len: 1.15, w: .05, sw: .046, rm: green(), tip: (s, L) => bend(G(bar([[s * .02, -L, .024], [s * .034, -L + .12, .026], [s * .02, -.2, .04], [s * .014, 0, .055]], .045)), -.28, .9, 1), ratchet: false, open: .1 }),
  adson: () => thumb({ L: 1.2, w: .15, tipW: .022, prof: [[0, -.6, .022], [0, -.42, .028], [0, -.28, .05], [0, -.12, .145], [0, .2, .15], [0, .45, .12], [0, .6, .09]], tip: (s, z) => s > 0 ? cone(0, -.012, z + .012, .009, .035, steel(), Math.PI, 0) : [-.009, .009].map(x => cone(x, .012, z + .012, .008, .035, steel(), 0, 0)), gap: .055 }),
  debakey: () => thumb({ L: 2.0, w: .085, tipW: .02, prof: [[0, -1, .02], [0, -.72, .026], [0, -.4, .05], [0, 0, .085], [0, .6, .085], [0, 1, .07]], tip: (s, z) => [-.006, .006].map(x => box(x, -s * .012, z + .16, .004, .008, .3, dark())) }),
  russian: () => thumb({ L: 1.9, w: .1, tipW: .06, tip: (s, z) => { const o = mesh(new T.CylinderGeometry(.062, .05, .028, 24), steel()); o.position.set(0, 0, z); const r = [0, 1, 2, 3].map(i => { const b = box(0, s * .015, z, .1, .006, .008, dark()); b.rotation.y = i * Math.PI / 4; return b; }); return [o, ...r]; } }),
  rattooth: () => thumb({ L: 1.5, w: .105, tipW: .05, prof: [[0, -.75, .045], [0, -.4, .07], [0, 0, .105], [0, .5, .1], [0, .75, .085]], tip: (s, z) => s > 0 ? cone(0, -.02, z + .015, .013, .05, steel(), Math.PI, 0) : [-.014, .014].map(x => cone(x, .02, z + .015, .012, .05, steel(), 0, 0)) }),
  armynavy: () => { const e = s => strap([[s * .72, 0], [s * .98, .0], [s * 1.06, .035], [s * 1.085, .12], [s * 1.09, .3]], .15); return G(e(1), e(-1), box(-.058, 0, 0, .034, .035, 1.5), box(.058, 0, 0, .034, .035, 1.5), ...[-.72, -.25, .25, .72].map(z => box(0, 0, z, .15, .035, .09))); },
  senn: () => G(strap([[-.5, 0], [.5, 0]], .05, .03), strap([[.48, 0], [.66, 0], [.72, .03], [.735, .16]], .1, .028), box(0, 0, -.52, .13, .028, .05), ...[-.05, 0, .05].map(x => tube([[x, 0, -.52], [x, 0, -.68], [x, .03, -.75], [x, .15, -.735]], .01))),
  richardson: () => G(strap([[-.75, 0], [.55, 0]], .1, .05, satin()), ring(0, .72, .13, .03, satin(), 1.35), strap([[-.72, 0], [-.9, .005], [-.98, .06], [-1, .2], [-.98, .46], [-.93, .5]], .34, .035)),
  deaver: () => strap([[1.3, .02], [1.36, .1], [1.28, .16], [1.05, .06], [.4, 0], [-.3, 0], [-.8, .06], [-1.12, .24], [-1.2, .5], [-1.06, .7]], .25, .035),
  malleable: () => G(bar([[0, -1.3, .16], [0, -1.24, .28], [0, 1.24, .28], [0, 1.3, .16]], .022, satin())),
  weitlaner: () => { const g = ringed({ jaw: .55, len: .95, w: .06, sw: .05, spread: .22, rr: .09, ratchet: false, tip: (s, L) => [sbar([[0, 0, .06], [-s * .1, -.2, .05], [-s * .09, -.42, .05], [-s * .06, -L, .06]], .05), ...[0, 1, 2].map(i => tube([[-s * .06, 0, -L + .05 + i * .07], [-s * .1, .0, -L + .05 + i * .07], [-s * .12, .05, -L + .05 + i * .07], [-s * .15, .12, -L + .05 + i * .07]], .011))], open: .14 }); g.add(sbar([[-.16, .5, .035], [0, .44, .035], [.2, .5, .035]], .03, satin(), .05)); return g; },
  balfour: () => { const g = G(rod(0, 0, 0, 0, .01)), x = (z, l) => { const o = rod(0, 0, -l / 2, l / 2, .035); o.rotation.set(0, 0, Math.PI / 2); o.position.z = z; return o; }; g.clear(); g.add(x(.42, 2.0), x(.62, 2.0)); for (const s of [1, -1]) g.add(box(s * .72, 0, .52, .12, .1, .34, satin()), rod(s * .72, 0, .4, -.35, .035), tube([[s * .72, 0, -.3], [s * .72, -.0, -.75], [s * .74, .32, -.8], [s * .74, .36, -.52], [s * .74, .32, -.25], [s * .72, 0, -.3]], .028)); g.add(box(0, 0, .52, .16, .11, .34, satin()), strap([[.5, .04], [.2, .04], [.06, .08], [0, .3], [.06, .44]], .42, .035), ball(0, .1, .52, .06, satin())); return g; },
  hohmann: () => G(bar([[0, 1.05, .12], [0, .95, .17], [0, 0, .17], [0, -.35, .17], [0, -.7, .13], [0, -.92, .05], [0, -1.05, .022]], .045), (() => { const o = ring(0, .86, .04, .012, dark(), 1); o.position.y = .012; return o; })()),
  yankauer: () => G(tube([[0, 0, .85], [0, 0, .2], [0, .02, -.25], [0, .12, -.6], [0, .28, -.86]], .042, clear()), ball(0, .3, -.89, .062, clear()), rod(0, 0, .95, .15, .066, white(), .058), rod(0, 0, 1.1, .95, .045, white())),
  poole: () => { const g = G(rod(0, 0, .75, -1.05, .052, steel()), rod(0, 0, 1.0, .7, .04, satin()), ball(0, 0, -1.05, .052), rod(0, 0, .8, .72, .085, satin())); for (let i = 0; i < 18; i++) for (let a = 0; a < 4; a++) { const o = ball(.05 * Math.cos(a * 1.571 + i % 2 * .785), .05 * Math.sin(a * 1.571 + i % 2 * .785), .55 - i * .088, .012, dark()); g.add(o); } return g; },
  frazier: () => G(tube([[0, 0, .75], [0, 0, .25], [0, .05, .05], [0, .28, -.35], [0, .6, -.85]], .019, steel()), rod(0, 0, .95, .72, .032, satin()), bar([[0, .2, .06], [0, .34, .15], [0, .5, .06]], .03, satin(), .015), ball(0, .036, .34, .018, dark())),
  stapler: () => G(sbar([[0, -.6, .12], [0, -.2, .16], [.02, .1, .18], [.16, .5, .17], [.3, .9, .14]], .17, white()), sbar([[-.07, -.02, .07], [-.02, .3, .07], [.1, .68, .06]], .1, blueP()), box(0, 0, -.62, .15, .11, .06, steel())),
  trocar: () => { const g = G(rod(0, 0, .25, -.85, .062, clear(), .058), rod(0, 0, .62, .2, .17, blueP(), .15), rod(0, 0, .75, .6, .13, white(), .17), rod(0, 0, .2, -.9, .04, white()), cone(0, 0, -.98, .046, .18, white())); for (let i = 0; i < 9; i++) { const o = mesh(new T.TorusGeometry(.064, .006, 8, 24), clear()); o.position.z = .05 - i * .08; g.add(o); } g.add(tube([[.14, 0, .4], [.3, 0, .4]], .03, white()), box(.27, .05, .4, .04, .06, .12, blueP())); return g; },
  laparoscope: () => G(rod(0, 0, .5, -1.25, .032, steel()), rod(0, 0, .72, .46, .062, satin(), .05), rod(0, 0, 1.0, .72, .045, dark()), rod(0, 0, 1.08, .98, .1, dark(), .085), tube([[0, .03, .62], [0, .2, .62]], .035, satin()), ball(0, 0, -1.25, .03, mat('lens', { color: 0x7fc4e8, metalness: .2, roughness: .05 }))),
  lapgrasper: () => lapTool(z => jawsLap(z, .26, .06, 0, 1)),
  maryland: () => lapTool(z => jawsLap(z, .16, .045, 3.2), { col: dark() }),
  laphook: () => G(rod(0, 0, .5, -1.05, .025, dark()), rod(0, 0, .95, .45, .055, blueP(), .045), rod(0, 0, -1.05, -1.12, .018, white()), tube([[0, 0, -1.1], [0, 0, -1.19], [.012, 0, -1.215], [.07, 0, -1.22]], .009, steel()), tube([[0, 0, .95], [.05, 0, 1.05], [.2, 0, 1.08]], .015, dark())),
  endostapler: () => lapTool(z => [1, -1].map(s => bar([[s * (.028 + .055), z - .5, .035], [s * .03, z, .045]], .075, s > 0 ? steel() : white())), { r: .048, col: white(), sm: satin(), kind: 'grip', L: 1.5 }),
  suctionirrigator: () => G(rod(0, 0, .5, -1.25, .03, steel()), rod(0, 0, .95, .45, .075, blueP(), .06), box(-.03, .075, .66, .05, .03, .1, mat('redb', { color: 0xc8373a, roughness: .5 })), box(-.03, .075, .8, .05, .03, .1, white()), ...[-.035, .035].map(x => tube([[x, 0, .95], [x * 1.6, 0, 1.12], [x * 4, 0, 1.25]], .022, clear())), ...[0, 1, 2].map(i => ball(0, .028, -1.0 - i * .07, .01, dark()))),
  retrievalbag: () => { const b = mesh(new T.SphereGeometry(.16, 24, 14, 0, 7, 0, Math.PI * .5), clear()); b.scale.set(1, 1.25, 1.35); b.rotation.x = Math.PI; b.position.set(0, .06, -1.13); const r = ring(0, -1.13, .16, .012, steel(), 1.35); r.position.y = .06; return G(rod(0, 0, .6, -.9, .04, white()), rod(0, 0, .75, .55, .07, blueP()), rod(0, 0, .98, .75, .025, white()), ring(0, 1.07, .09, .022, blueP(), 1), b, r); },
  elevator: () => G(rod(0, 0, .62, -.62, .034, satin()), bar([[0, -.6, .035], [0, -.82, .04], [0, -.94, .06], [0, -1.0, .035]], .02), bar([[0, .6, .035], [0, .82, .04], [0, .94, .055], [0, 1.0, .02]], .02), ...Array.from({ length: 8 }, (_, i) => { const o = mesh(new T.TorusGeometry(.034, .004, 6, 20), dark()); o.position.z = -.25 + i * .07; return o; })),
  curette: () => { const c = mesh(new T.SphereGeometry(.05, 20, 12, 0, 7, 0, Math.PI / 2), steel()); c.scale.set(.8, .7, 1.3); c.rotation.x = Math.PI; c.position.set(0, .02, -.98); c.material = mat('steel2', { color: 0xd5dadd, metalness: 1, roughness: .27, side: T.DoubleSide }); return G(rod(0, 0, .95, .05, .062, satin(), .05), rod(0, 0, .05, -.92, .022, steel(), .016), c); },
  drill: () => G(rod(0, 0, .45, -.25, .15, white(), .14), rod(0, 0, -.25, -.45, .1, dark(), .06), rod(0, 0, -.45, -1.05, .014, steel()), sbar([[0, .15, .24], [.22, .3, .22], [.5, .42, .2]], .2, white()), sbar([[.55, .32, .3], [.7, .5, .3]], .24, dark()), sbar([[.14, .08, .06], [.2, .13, .06]], .08, blueP())),
  depthgauge: () => { const g = G(rod(0, 0, .3, -.45, .05, satin()), rod(0, 0, -.45, -.62, .035, steel(), .022), rod(0, 0, 1.0, -1.02, .009, steel()), box(.02, 0, -1.02, .045, .01, .01), rod(0, 0, 1.05, .95, .055, satin())); for (let i = 0; i < 12; i++) g.add(box(0, .051, .22 - i * .05, i % 2 ? .035 : .06, .004, .007, dark())); return g; },
  bonetap: () => { const t = rod(0, 0, -.3, .3, .05, satin()); t.rotation.set(0, 0, Math.PI / 2); t.position.set(0, 0, .75); const g = G(t, rod(0, 0, .75, -.55, .028, steel()), rod(0, 0, -.55, -1.0, .02, steel(), .017)); for (let i = 0; i < 16; i++) { const o = mesh(new T.TorusGeometry(.024, .006, 6, 18), steel()); o.position.z = -.56 - i * .026; g.add(o); } return g; },
  screwdriver: () => { const g = G(rod(0, 0, 1.0, .12, .095, dark(), .08), rod(0, 0, .12, .02, .06, satin(), .03), rod(0, 0, .02, -.95, .022, steel()), cone(0, 0, -.98, .014, .05)); for (let a = 0; a < 8; a++) g.add((() => { const o = rod(.09 * Math.cos(a * .785), .09 * Math.sin(a * .785), .92, .2, .012, satin()); return o; })()); return g; },
  lap: () => { const g = new T.Group(); for (let i = 0; i < 4; i++) { const q = new T.BoxGeometry(.72, .035, .72, 12, 1, 12), a = q.attributes.position; for (let j = 0; j < a.count; j++) a.setY(j, a.getY(j) + .01 * Math.sin(a.getX(j) * 13 + i) * Math.cos(a.getZ(j) * 11 + i * 2)); q.computeVertexNormals(); const o = mesh(q, cotton()); o.position.y = -.06 + i * .04; o.rotation.y = (i % 2 - .5) * .05; g.add(o); } g.add(tube([[.28, .07, .3], [.42, .075, .36], [.46, .075, .5], [.34, .075, .5], [.24, .07, .32]], .012, blueP())); return g; },
  penrose: () => G(sbar([[-.05, -.9, .09], [.08, -.4, .1], [-.06, .2, .1], [.05, .8, .09]], .03, mat('pen', { color: 0xe9d9a8, roughness: .5 }))),
  mesh: () => { const g = new T.Group(); for (let i = 0; i <= 14; i++) { g.add(box(-.35 + i * .05, 0, 0, .008, .01, 1.3, white())); } for (let i = 0; i <= 26; i++) g.add(box(0, .004, -.65 + i * .05, .7, .01, .008, white())); return g; },
  plate: () => { const g = G(bar([[0, -.42, .05], [0, -.38, .1], [0, .38, .1], [0, .42, .05]], .022, steel())); for (let i = 0; i < 6; i++) { const o = mesh(new T.CylinderGeometry(.024, .024, .026, 18), dark()); o.position.z = -.31 + i * .124; g.add(o); } return g; } };

// Build one, centered on its own middle. Returns a group with its size, moving halves and simple boxes for physics.
function make(id) {
  const inner = MAKE[id](), b = new T.Box3().setFromObject(inner), mid = b.getCenter(V(0, 0, 0)), size = b.getSize(V(0, 0, 0)), g = new T.Group(); inner.position.sub(mid); g.add(inner);
  const h = Math.max(.07, Math.min(size.y, .16)), low = -size.y / 2 + h / 2, u = inner.userData, boxes = u.halves ? [[0, low, -size.z * .14, Math.min(.2, size.x), h, size.z * .7], [0, low, size.z * .36, size.x, h, size.z * .26]] : id === 'balfour' ? [[0, low, .1, size.x, h, size.z * .8]] : [[0, low, 0, Math.max(.08, Math.min(size.x, .7)), h, size.z]];
  g.userData = { id, size, boxes, halves: u.halves, open: u.open || 0 }; return g;
}
const setOpen = (g, k) => g.userData.halves?.forEach((h, i) => { h.rotation.y = (i ? -1 : 1) * g.userData.open * k; });
window.Instruments = { kit: { T, V, G, mesh, bar, sbar, tube, rod, box, ball, ring, cone, strap, bend, ringed, jawBar, blade, knife, thumb, lapTool, satin, steel, gold, dark, blueP, white, clear, mat, MAKE }, INFO, SUPPLY, make, setOpen, M, ids: Object.keys(INFO), get: id => INFO[id] || SUPPLY[id], GROUPS: ['Cutting', 'Clamping', 'Grasping', 'Retracting', 'Suction', 'Suturing', 'Laparoscopic', 'Bone'] };
// A room of soft light panels, so steel has something to reflect.
window.Instruments.environment = renderer => { const s = new T.Scene(); s.background = new T.Color(0x39474d); const p = (x, y, z, w, h, i, c = 0xffffff) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); }; p(0, 9, 0, 7, 7, 7); p(-8, 4, 3, 4, 6, 2.4, 0xdff4ff); p(8, 3, -2, 3, 7, 2.2, 0xfff0dd); p(0, 2, 9, 9, 2, 1.4); p(0, 1, -9, 10, 3, .9, 0xbfe6e6); p(0, -6, 0, 14, 14, .35, 0x2f7f93); const g = new T.PMREMGenerator(renderer), r = g.fromScene(s, .03).texture; g.dispose(); return r; };
}

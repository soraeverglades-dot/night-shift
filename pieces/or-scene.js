// Night shift: December 2026. Set up an operating room; each job adds a layer of music.
{
// YOUR ART: draw at 1280x720 in Krita, export transparent PNGs, and put the paths here.
// room replaces the wall, floor and cabinet. tech takes three frames of the gowned scrub tech:
// ['art/tech-1.png', 'art/tech-2.png', 'art/tech-3.png']. Anything left as '' uses the code drawing.
const ART = { room: '', tech: ['', '', ''] };
const BPM = 84;
const LAMP = { x: 590, y: 170 };
// Each job: its name, where you tap (an ellipse), and what has to be done first.
// `how` is the gesture: hold, slide (left or right by `far`) or tap (that many times).
const JOBS = {
  lamp: { name: 'Lamp', how: 'hold', ask: 'Hold to light', at: [590, 170, 175, 90], label: [590, 292], done: '“That’s better. He told the nurse he doesn’t like the dark.”' },
  monitor: { name: 'Monitor', how: 'hold', ask: 'Hold to power on', at: [407, 335, 100, 80], label: [407, 246], done: '“Good. That will listen to his heart the whole time.”' },
  bed: { name: 'Bed', how: 'slide', far: 280, dir: 1, ask: 'Slide the sheet over →', at: [635, 480, 185, 95], label: [645, 392], done: '“Warm sheet. It’s cold in here, and kids notice.”' },
  scrub: { name: 'Gown and gloves', how: 'tap', n: 3, ask: 'Tap to gown up', at: [858, 370, 95, 185], label: [858, 168], count: ['Gown.', 'Tie.', 'Gloves.'], done: '“Now I’m sterile. From here I touch the blue, and you don’t.”' },
  table: { name: 'Instruments', how: 'tap', n: 6, ask: 'Tap to count them out', at: [1016, 550, 185, 100], label: [1016, 446], needs: ['scrub'], no: '“Hands off the table! Let me gown up first, so it stays sterile.”', count: ['Drape.', 'One.', 'Two.', 'Three.', 'Four.', 'Five.'], done: '“Five out, and we count five again before we close. Go get the doors.”' },
  doors: { name: 'Doors', how: 'slide', far: 90, dir: 0, ask: '← Pull them open →', at: [153, 350, 130, 195], label: [175, 150], needs: ['lamp', 'monitor', 'bed', 'scrub', 'table'], no: '“Not yet. He should see a room that’s ready.”', done: '' } };
const KEYS = Object.keys(JOBS);

const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const pics = {}, load = (key, src) => { if (!src) return; const i = new Image(); i.onload = () => { pics[key] = i; }; i.src = src; };
for (const k in ART) [].concat(ART[k]).forEach((s, i) => load(k + i, s));

// ---- drawing helpers. With `wire` on, every shape draws as an outline instead.
let c, wire = false;
const ink = () => { c.strokeStyle = '#0d4f5c'; c.lineWidth = 2; c.stroke(); };
const rr = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (wire) return ink(); c.fillStyle = f; c.fill(); };
const box = (x, y, w, h, f) => rr(x, y, w, h, 0, f);
const poly = (f, ...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = f; c.fill(); };
const el = (x, y, a, b, f) => { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); if (wire) return ink(); c.fillStyle = f; c.fill(); };
const path = (d, f, s, w) => { const p = new Path2D(d); if (wire) { c.strokeStyle = '#0d4f5c'; c.lineWidth = 2; return c.stroke(p); } if (f) { c.fillStyle = f; c.fill(p); } if (s) { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } };
const grad = (y0, y1, a, b) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const clamp = x => Math.min(1, Math.max(0, x)), ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const reveal = (x, y, w, h, fn) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); };

function wall() {
  if (!wire) {
    c.fillStyle = grad(0, 540, '#8fc6c6', '#b9dedb'); c.fillRect(-400, 0, 2080, 545);
    c.strokeStyle = '#7db6b7'; c.lineWidth = 2; c.beginPath();
    for (let y = 60; y < 545; y += 80) { c.moveTo(0, y); c.lineTo(1280, y); }
    for (let x = 40; x < 1280; x += 120) { c.moveTo(x, 0); c.lineTo(x, 545); }
    c.stroke(); c.fillStyle = grad(545, 720, '#5b9aa0', '#3f7f89'); c.fillRect(-400, 545, 2080, 175);
  }
  box(0, 537, 1280, 12, '#3a7680');
}
function doors(o) { // o: 0 shut, 1 open
  rr(28, 172, 250, 374, 6, '#4d8f98'); box(38, 182, 230, 364, '#fff3cf'); if (o > 0) { box(38, 470, 230, 76, '#e6d3a0'); box(118, 182, 70, 288, '#f6e3b4'); }
  const w = 112 - 84 * o;
  for (const [x, s] of [[38, 1], [268, -1]]) { const X = s > 0 ? x : x - w, m = X + w / 2; rr(X, 182, w, 364, 3, '#d9ecea'); el(m, 270, 34 * w / 112, 34, '#4d8f98'); el(m, 270, 27 * w / 112, 27, '#17475a'); box(X, 440, w, 44, '#9fc4c5'); }
}
function cabinet() {
  rr(960, 130, 270, 300, 6, '#4d8f98'); rr(970, 140, 250, 280, 3, '#e4f1ef');
  for (const y of [225, 315]) box(970, y, 250, 7, '#4d8f98');
  [[985, 170, 44, 55, '#3f86a6'], [1034, 184, 58, 41, '#f7fbfa'], [1100, 160, 36, 65, '#d97a4c'], [1144, 178, 60, 47, '#73b2b5'], [986, 268, 74, 47, '#f7fbfa'], [1068, 254, 26, 61, '#73b2b5'], [1120, 272, 82, 43, '#3f86a6'], [990, 366, 52, 54, '#73b2b5'], [1050, 352, 42, 68, '#f7fbfa'], [1108, 374, 90, 46, '#d97a4c']].forEach(([x, y, w, h, f]) => { rr(x, y, w, h, 3, f); if (!wire) box(x + w * .68, y, w * .32, h, '#0d4f5c22'); });
  path('M1098 140V420', 0, '#4d8f98', 5);
}
function clock() { // set to the viewer's own time
  const d = new Date(), h = (d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, m = d.getMinutes() * Math.PI / 30;
  el(356, 165, 42, 42, '#0d4f5c'); el(356, 165, 35, 35, '#f7fbfa');
  path(`M356 165L${356 + 18 * Math.sin(h)} ${165 - 18 * Math.cos(h)}`, 0, '#10292e', 5); path(`M356 165L${356 + 27 * Math.sin(m)} ${165 - 27 * Math.cos(m)}`, 0, '#c24a14', 3);
}
const beat = u => { const g = (m, w) => Math.exp(-(((u - m) / w) ** 2)); return .14 * g(.2, .03) - .12 * g(.335, .012) + g(.36, .014) - .25 * g(.39, .013) + .27 * g(.62, .05); };
function monitor() {
  el(405, 632, 84, 14, '#0b3c4744');
  rr(397, 330, 16, 290, 4, '#dbe8e7'); path('M340 630L405 612 470 630', 0, '#dbe8e7', 11);
  for (const x of [340, 405, 470]) el(x, 634, 9, 9, '#24434a');
  rr(362, 468, 88, 96, 8, '#eef6f5'); rr(372, 480, 68, 22, 4, '#73b2b5'); rr(372, 510, 68, 40, 4, '#c9dedc'); el(406, 530, 11, 11, '#3f86a6');
  rr(312, 262, 190, 146, 12, '#eef6f5'); rr(320, 398, 174, 10, 4, '#c9dedc'); rr(324, 274, 166, 114, 6, '#05252c');
}
function screen(t, v) {
  if (v <= 0) { el(482, 403, 3, 3, '#e0683a'); return; }
  const u = t / 60000 * BPM, w = 158, amp = ease(v * 2 - 1);
  c.save(); c.beginPath(); c.rect(326, 276, 162, 110); c.clip(); c.lineWidth = 3; c.lineJoin = 'round';
  const flash = clamp(1 - v) * .8; c.fillStyle = `rgba(190,255,230,${flash})`; c.fillRect(326, 331 - 55 * ease(v * 2), 162, 110 * ease(v * 2));
  const sweep = (u / 3 % 1) * w;
  const trace = (y, col, f) => { c.strokeStyle = col; c.beginPath(); let pen = false; for (let x = 0; x < w; x += 1) { const gap = (x - sweep + w) % w; if (gap < 14) { pen = false; continue; } const q = Math.floor(u / 3) * 3 + x / w * 3, Y = y - amp * f((q % 1 + 1) % 1); pen ? c.lineTo(328 + x, Y) : c.moveTo(328 + x, Y); pen = true; } c.stroke(); };
  trace(322, '#7df0b0', p => beat(p) * 32); trace(370, '#6fd0ff', p => 20 * Math.exp(-(((p - .55) / .14) ** 2)) + 7 * Math.exp(-(((p - .8) / .08) ** 2)));
  c.restore();
  if (v > .5) { c.font = '700 20px "Schibsted Grotesk",sans-serif'; c.fillStyle = '#7df0b0'; c.textAlign = 'right'; c.fillText(BPM, 484, 294); }
}
function bed(o) {
  el(640, 640, 190, 18, '#0b3c4744');
  rr(600, 480, 60, 152, 4, '#c9dedc'); if (!wire) box(638, 480, 22, 152, '#9dbbbb'); rr(550, 622, 170, 18, 8, '#24434a');
  rr(462, 452, 350, 16, 6, '#c9dedc'); rr(470, 428, 334, 26, 12, '#24434a'); rr(470, 428, 334, 9, 5, '#3c626a');
  if (o <= 0) return;
  const e = ease(o); reveal(455, 400, 365 * e + 2, 180, () => {
    path('M462 446Q466 424 500 424H770Q802 424 806 446L812 548Q790 562 770 548 744 536 720 552 694 568 668 550 642 534 614 552 588 568 560 550 534 536 510 552 482 566 458 548Z', '#2f82a3');
    path('M700 424H770Q802 424 806 446L812 548Q790 562 770 548 744 536 720 552Z', '#256f8d');
    path('M520 452L510 540M610 452L614 540M668 452L668 538', 0, '#256f8d', 5);
    path('M462 446Q466 424 500 424H770Q802 424 806 446Q640 456 462 446Z', '#57a8c2'); });
  if (o > .6) { const d = 1 - ease(o * 2.5 - 1.5); rr(490, 408 - 40 * d, 74, 24, 10, '#f7fbfa'); if (!wire) rr(490, 422 - 40 * d, 74, 10, 5, '#c9dedc'); }
}
// One head drawing, used by both people. (0,0) is the chin.
function head(x, y, tilt, p, blink, look) {
  c.save(); c.translate(x, y); c.rotate(tilt); c.translate(-858, -330);
  el(806, 268, 9, 14, p.skin2);
  path('M808 250Q808 326 858 328 908 326 908 250Z', p.skin); path('M880 250H908Q908 326 862 328 884 300 880 250Z', p.skin2);
  path('M806 256Q800 188 858 186 916 188 910 256Q858 236 806 256Z', p.cap); path('M876 188Q916 194 910 256 898 249 886 247 896 212 876 188Z', p.cap2);
  if (p.dots) for (const [a, b] of [[828, 218], [850, 206], [846, 232], [872, 226]]) el(a, b, 4, 4, p.dots);
  if (blink) path('M826 270q8 5 16 0M866 270q8 5 16 0', 0, '#2a1710', 4);
  else for (const q of [834, 874]) { const lx = look[0] * 3.5, ly = look[1] * 3.5; el(q, 268, 8, 9, '#fff'); el(q + lx, 269 + ly, 5, 6, '#2a1710'); el(q + lx - 2, 266 + ly, 2, 2, '#fff'); }
  path('M824 253q9-6 18-1M866 252q9-5 18 1', 0, '#2a1710', 4);
  path('M810 284Q858 274 906 284Q904 326 858 332 812 326 810 284Z', '#e6f3f2'); path('M818 296Q858 288 898 296M822 308Q858 302 894 308', 0, '#aecfce', 3); path('M810 286L806 262M906 286L910 262', 0, '#e6f3f2', 3);
  c.restore();
}
const TECH = { skin: '#b87551', skin2: '#9c6040', cap: '#c24a14', cap2: '#9d3a0e', dots: '#ffd9c3' }, SURGEON = { skin: '#7d4f38', skin2: '#653c29', cap: '#24557a', cap2: '#1a4160' };
function legs(x, a, b) { rr(x - 46, 596, 34, 50, 6, a); rr(x + 12, 596, 34, 50, 6, b); rr(x - 56, 634, 48, 18, 9, '#10292e'); rr(x + 10, 634, 48, 18, 9, '#10292e'); }
function tech(f, blink, o, look, shake) { // f: animation frame 0-2, o: how far the gown is on
  const y = [0, 4, 8][f], tilt = [0, .025, .05][f];
  el(858, 654, 92, 14, '#0b3c4744'); legs(858, '#3f7fae', '#33698f');
  c.save(); c.translate(0, y);
  if (o < 1) { // scrubs, arms down
    path('M806 384Q786 440 796 508', 0, TECH.skin, 27); path('M912 384Q934 440 922 508', 0, TECH.skin2, 27); el(797, 520, 15, 18, TECH.skin); el(921, 520, 15, 18, TECH.skin2);
    path('M806 374Q812 342 858 340 906 342 912 374L916 ' + (606 - y) + 'H802Z', '#4c8fc0'); path('M880 342Q906 346 912 374L916 ' + (606 - y) + 'H886Z', '#3f7fae');
    path('M808 372Q794 392 794 420M910 372Q926 392 926 420', 0, '#4c8fc0', 38); path('M838 340L858 366 878 340Z', TECH.skin2); path('M820 486H896', 0, '#3f7fae', 4);
  }
  if (o > 0) reveal(740, 330, 300, 310 * ease(o), () => {
    path('M800 372Q806 340 858 338 910 340 918 372L934 ' + (616 - y) + 'Q858 632 784 ' + (616 - y) + 'Z', '#3f9aa3');
    path('M872 338Q912 342 918 372L934 ' + (616 - y) + 'Q912 624 884 ' + (623 - y) + 'Z', '#2f838d');
    path('M797 474Q858 486 925 474L927 492Q858 504 795 492Z', '#2f838d'); path('M906 486q14 18 8 42M906 486q24 10 26 34', 0, '#2f838d', 5);
    path('M842 342Q858 358 874 342L870 324H846Z', TECH.skin2); });
  else path('M844 346Q858 356 872 346L870 324H846Z', TECH.skin2);
  head(858 + shake, 330, tilt, TECH, blink, look);
  if (o >= 1) { // sleeves and gloves reach to the table
    const lift = [0, -9, -16][f], gy = 484 + lift;
    path('M812 384Q790 440 834 468', 0, '#3f9aa3', 42); path('M906 384Q944 430 936 ' + (462 + lift), 0, '#2f838d', 42);
    path('M834 468L880 478', 0, '#3f9aa3', 34); el(896, 480, 19, 15, '#f4e7c8'); path('M902 474l18 4M900 484l18 6', 0, '#f4e7c8', 9);
    el(938, gy, 18, 17, '#f4e7c8'); path(`M944 ${gy - 6}l16-10M946 ${gy + 4}l18-6`, 0, '#f4e7c8', 9);
  }
  c.restore();
}
function surgeon(o, f, blink) { // walks in with washed hands held up, away from everything
  if (o < .35) return; const w = ease((o - .35) / .65), k = .8 + .22 * w, x = 153 + 58 * w, step = w < 1 ? Math.abs(Math.sin(w * 14)) * 7 : [0, 3, 6][f];
  c.save(); c.translate(x, 650 - 30 * (1 - w)); c.scale(k, k); c.translate(-858, -650);
  el(858, 654, 84, 13, '#0b3c4744'); legs(858, '#3f7fae', '#33698f'); c.translate(0, step);
  path('M806 374Q812 342 858 340 906 342 912 374L916 606H802Z', '#4c8fc0'); path('M880 342Q906 346 912 374L916 606H886Z', '#3f7fae'); path('M838 338L858 366 878 338Z', SURGEON.skin2); path('M846 322H870V348H846Z', SURGEON.skin2);
  for (const [s, col, sl] of [[-1, SURGEON.skin, '#4c8fc0'], [1, SURGEON.skin2, '#3f7fae']]) { const X = q => 858 + s * q; path(`M${X(50)} 376L${X(68)} 424`, 0, sl, 40); path(`M${X(68)} 446L${X(74)} 372`, 0, col, 25); el(X(75), 352, 14, 17, col); path(`M${X(68)} 344V324M${X(76)} 342V320M${X(84)} 346V328`, 0, col, 7); }
  head(858, 330, 0, SURGEON, blink, [.8, .1]); c.restore();
}
// Leo walks in beside the surgeon, climbs up and sits on the bed. o: 0 to 1
function leo(o, b, wave) {
  if (o <= 0) return; const w = ease(o / .75), up = ease((o - .72) / .28), x = 230 + 372 * w, hop = o < .75 ? Math.abs(Math.sin(o * 34)) * 7 : 0, y = 622 - 196 * up - hop + (up >= 1 ? 2 * Math.sin(b * Math.PI * 2) : 0);
  const S = '#d9a27c', S2 = '#c18860', G = '#f3d36b', G2 = '#dcb846';
  c.save(); c.translate(x, y); if (up < .5) el(0, 24, 40, 8, '#0b3c4744');
  if (up < .5) { path('M-12 -30V14M12 -30V14', 0, S, 15); path('M-14 20h8M10 20h8', 0, '#c24a14', 12); } else { path('M-17 2V40M17 2V40', 0, S, 15); path('M-20 46h9M16 46h9', 0, '#c24a14', 13); rr(-38, -22, 76, 32, 14, G2); }
  path('M-24 -92Q0 -104 24 -92L33 -4Q0 6 -33 -4Z', G); path('M8 -98Q20 -97 24 -92L33 -4 14 1Z', G2);
  for (const [p, q] of [[-10, -66], [-14, -30], [2, -48], [0, -16]]) el(p, q, 3, 3, '#fff');
  el(-27, -118, 6, 9, S2); el(0, -124, 29, 31, S); path('M-30 -126Q-32 -162 2 -160 32 -158 29 -126 18 -146 -4 -143 -22 -143 -30 -126Z', '#3a241a');
  el(-9, -122, 4.5, 5.5, '#2a1710'); el(12, -122, 4.5, 5.5, '#2a1710'); el(-10, -124, 1.5, 1.5, '#fff'); el(11, -124, 1.5, 1.5, '#fff');
  path(up >= 1 ? 'M-9 -109Q2 -98 13 -109' : 'M-5 -106Q2 -109 8 -106', 0, '#8a4a33', 3.5);
  const a = wave ? Math.sin(b * Math.PI * 4) * 9 : 0; path(wave ? `M21 -82Q48 -88 ${50 + a} -124` : 'M21 -82Q36 -62 18 -48', 0, S2, 13); if (wave) el(50 + a, -130, 8, 9, S2);
  // his bear
  el(-20, -30, 15, 17, '#9a6a45'); el(-20, -54, 13, 12, '#9a6a45'); el(-30, -64, 5, 5, '#9a6a45'); el(-10, -64, 5, 5, '#9a6a45'); el(-20, -50, 6, 5, '#c79b74'); el(-24, -56, 1.8, 1.8, '#2a1710'); el(-16, -56, 1.8, 1.8, '#2a1710'); path('M-22 -82Q-42 -58 -26 -36', 0, S, 13);
  c.restore();
}
function table(o) {
  el(1010, 660, 210, 16, '#0b3c4744');
  for (const x of [880, 1150]) { rr(x, 520, 12, 136, 3, '#dbe8e7'); el(x + 6, 660, 9, 9, '#24434a'); }
  path('M885 610H1152', 0, '#b4cccc', 7); path('M862 494H1166L1190 524H842Z', '#eef6f5'); path('M842 524H1190V534H842Z', '#b4cccc');
  if (o < .3) { const s = 1 - o / .3; rr(1016 - 52 * s, 510 - 48 * s, 104 * s, 48 * s, 5, '#2f82a3'); path(`M${1016 - 50 * s} ${510 - 24 * s}H${1016 + 50 * s}M1016 ${510 - 47 * s}V510`, 0, '#57a8c2', 6 * s); }
  if (o <= 0) return;
  const e = ease(o / .5), W = 190 * e; reveal(1016 - W, 480, 2 * W, 170, () => {
    path('M846 520H1186L1204 626Q1176 640 1150 626 1122 612 1094 628 1064 642 1036 627 1008 612 980 628 950 642 922 627 890 612 830 630Z', '#2f82a3');
    path('M1100 520H1186L1204 626Q1176 640 1150 626 1122 612 1094 628Z', '#256f8d'); path('M930 540L922 616M1010 540L1008 610M1060 540L1064 620', 0, '#256f8d', 5);
    path('M862 494H1166L1190 524Q1016 534 842 524Z', '#7cc0d2'); });
  // each thing drops in after the one before it
  const drop = (i, fn) => { const q = clamp((o - .45 - i * .09) / .14); if (q <= 0) return; c.save(); c.globalAlpha = wire ? 1 : q; c.translate(0, -70 * (1 - ease(q))); fn(); c.restore(); };
  drop(0, () => { path('M1088 474H1160Q1156 512 1124 512 1092 512 1088 474Z', '#eef6f5'); path('M1130 474H1160Q1156 512 1124 512 1136 500 1130 474Z', '#b4cccc'); el(1124, 474, 36, 8, '#c9dedc'); el(1124, 475, 29, 5, '#c24a14'); });
  [964, 994, 1024].forEach((x, i) => drop(i + 1, () => { path(`M${x} 516l10-24`, 0, '#f7fbfa', 5); path(`M${x + 9} 516l3-24`, 0, '#d3e3e2', 5); c.strokeStyle = wire ? '#0d4f5c' : '#f7fbfa'; c.lineWidth = 3; for (const q of [-3, 12]) { c.beginPath(); c.ellipse(x + q, 519, 6, 3.5, 0, 0, 7); c.stroke(); } }));
  drop(4, () => { rr(1050, 500, 26, 18, 3, '#fff'); rr(1054, 494, 26, 18, 3, '#e4f1ef'); });
}
function lamp() {
  path('M700 -10V54Q700 78 676 84L616 104', 0, '#dbe8e7', 18); path('M707 -10V54Q707 82 682 90L616 110', 0, '#a9c5c5', 5); el(700, 46, 17, 17, '#c9dedc');
  rr(570, 92, 46, 34, 8, '#a9c5c5');
  el(LAMP.x, LAMP.y - 10, 150, 58, '#a9c5c5'); el(LAMP.x - 4, LAMP.y - 16, 142, 50, '#eef6f5'); el(LAMP.x, LAMP.y + 8, 140, 46, '#24434a');
}
function bulbs(v) {
  const cells = [[0, 0], ...[0, 1, 2, 3, 4, 5].map(i => [66 * Math.cos(i * 1.0472 + .5), 21 * Math.sin(i * 1.0472 + .5)]), ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [114 * Math.cos(i * .6283), 35 * Math.sin(i * .6283)])];
  for (const [x, y] of cells) { el(LAMP.x + x, LAMP.y + 10 + y, 17, 6.5, '#55757b'); c.globalAlpha = v.lamp; el(LAMP.x + x, LAMP.y + 10 + y, 17, 6.5, '#fffbe6'); c.globalAlpha = 1; }
  rr(LAMP.x - 8, LAMP.y + 40, 16, 34, 7, '#eef6f5');
}


// Paints the whole room into any canvas. v holds how finished each job is, 0 to 1.
// stage (0-5) is for the "how it was made" steps: outlines, room, furniture, person, light, motion.
function paint(ctx, W, H, o) {
  c = ctx; const { t, v, stage = 5, cam = 650, next, hover, look = [-.2, .2], shake = 0, px = 1, live = true, ay = .62 } = o;
  const s = Math.max(W / 1280, H / 720), view = { s, x: Math.min(0, Math.max(W - 1280 * s, W / 2 - cam * s)), y: (H - 720 * s) * ay };
  c.setTransform(px, 0, 0, px, 0, 0); c.fillStyle = stage === 0 ? '#eef6f5' : '#8fc6c6'; c.fillRect(0, 0, W, H);
  c.setTransform(px * s, 0, 0, px * s, px * view.x, px * view.y);
  const b = t / 60000 * BPM, f = !live || stage < 5 ? 0 : v.scrub >= 1 ? [0, 2, 1, 0][Math.floor(b * 4 % 4)] : [0, 1][Math.floor(b / 2 % 2)], blink = live && stage === 5 && t % 4300 < 150;
  wire = stage === 0;
  if (pics.room0 && stage > 1) c.drawImage(pics.room0, 0, 0, 1280, 720); else wall();
  if (stage !== 1) { doors(ease(v.doors * 2)); if (!pics.room0) cabinet(); clock(); monitor(); bed(v.bed); }
  if (stage === 0 || stage > 2) { surgeon(v.doors, f, blink); v.scrub >= 1 && pics['tech' + f] ? c.drawImage(pics['tech' + f], 0, 0, 1280, 720) : tech(f, blink, v.scrub, look, shake); }
  if (v.leo) leo(v.leo, b, v.leo >= 1 && o.wave !== false);
  if (stage !== 1) { table(v.table); lamp(); }
  if (stage < 4) { wire = false; if (stage > 1) bulbs({ lamp: 0 }); return view; }
  // night: one multiply wash that fades out as the lamp comes up
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = 1 - v.lamp * .88; c.fillStyle = '#2c5c80'; c.fillRect(-400, 0, 2080, 720);
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  c.globalAlpha = v.lamp * .42; let g = c.createLinearGradient(0, 180, 0, 620); g.addColorStop(0, '#fff7d6'); g.addColorStop(1, '#fff7d600');
  poly(g, [LAMP.x - 92, LAMP.y + 48], [LAMP.x + 92, LAMP.y + 48], [LAMP.x + 330, 640], [LAMP.x - 135, 640]);
  c.globalAlpha = (1 - v.lamp) * .5 * v.monitor; g = c.createRadialGradient(407, 330, 40, 407, 330, 330); g.addColorStop(0, '#5fe3b8aa'); g.addColorStop(1, '#5fe3b800'); c.fillStyle = g; c.fillRect(60, 0, 700, 680);
  c.globalAlpha = 1; screen(live ? t : 1500, v.monitor); bulbs(v);
  if (next) { // a ring marks the next job
    const [x, y, a, h] = JOBS[next].at, [lx, ly] = JOBS[next].label, p = live ? (t / 1600) % 1 : 0;
    c.strokeStyle = v.lamp > .5 ? '#c24a14' : '#ffd9a0'; c.lineWidth = 4; c.globalAlpha = hover ? 1 : 1 - p * .8; c.beginPath(); c.ellipse(x, y, a * .9 + (hover ? 6 : p * 14), h * .88 + (hover ? 6 : p * 14), 0, 0, 7); c.stroke(); c.globalAlpha = 1;
    if (o.part > 0) { c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.ellipse(x, y, a * .9, h * .88, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * o.part); c.stroke(); }
    c.font = '700 25px "Schibsted Grotesk",sans-serif'; c.textAlign = 'center'; const w = c.measureText(JOBS[next].ask).width + 28; rr(lx - w / 2, ly - 21, w, 40, 8, '#c24a14'); c.fillStyle = '#fff'; c.fillText(JOBS[next].ask, lx, ly + 8);
  }
  return view;
}

// ---- music: an original four-bar loop. Each finished job lets its own notes through.
let ac, bus, noise;
const CH = [[146.83, 220, 261.63, 329.63], [98, 246.94, 293.66, 329.63], [130.81, 196, 246.94, 329.63], [110, 196, 261.63, 329.63]];
const LEAD = { 4: 659.26, 10: 587.33, 20: 587.33, 27: 493.88, 36: 523.25, 42: 587.33, 52: 440 };
function tone(f, t, len, vol, type = 'sine') { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(bus); o.start(t); o.stop(t + len + .02); return o; }
function hiss(t, len, vol, hz) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; f.type = 'highpass'; f.frequency.value = hz; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(f).connect(g).connect(bus); s.start(t); s.stop(t + len); }
function wire_up(ctx) { ac = ctx; bus = ac.createGain(); const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; bus.connect(lp).connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
function play16(n, t, on) { // n: which sixteenth note of the loop (0-63)
  const bar = n >> 4, q = n & 15;
  if (on.lamp && (q === 0 || q === 10)) CH[bar].forEach((f, i) => { tone(f, t + i * .012, q ? .9 : 2.3, i ? .055 : .08); if (i) tone(f * 2, t + i * .012, .5, .012, 'triangle'); });
  if (on.monitor) { if (q === 0 || q === 6 || q === 11) tone(CH[bar][0] / (CH[bar][0] > 140 ? 2 : 1), t, .42, .17, 'triangle'); if (q % 4 === 0) tone(1318.5, t, .07, .012); }
  if (on.scrub) { if (q === 0 || q === 7 || q === 8) { const o = tone(110, t, .22, .34); o.frequency.exponentialRampToValueAtTime(44, t + .09); } if (q === 4 || q === 12) { hiss(t, .15, .1, 1600); tone(190, t, .08, .08, 'triangle'); } }
  if (on.table) { if (q % 2 === 0) hiss(t + (q % 4 ? .025 : 0), .04, q % 4 ? .045 : .028, 7000); if (q === 14) tone(2637, t, .12, .012, 'triangle'); }
  if (on.bed && LEAD[n]) tone(LEAD[n], t, .9, .06, 'triangle');
  if (on.doors) { if (LEAD[n]) tone(LEAD[n] * 1.5, t, .9, .025, 'triangle'); if (q === 0) CH[bar].slice(1).forEach(f => tone(f * 2, t, 2.6, .02)); }
}
window.nightShift = { paint, JOBS, KEYS, BPM, play16, useAudio: wire_up }; // used by making.js

// ---- the piece on the page
const cv = document.getElementById('or'), ctx = cv?.getContext('2d');
if (cv) {
  const say = document.getElementById('orSay'), row = document.getElementById('jobs'), muteBtn = document.getElementById('mute'), again = document.getElementById('again');
  let done = {}, v = {}, goal = {}, mix = {}, taps = {}, drag = null, view = { s: 1, x: 0, y: 0 }, hover = null, seen = true, look = [-.2, .2], cam = 650, aim = 650, shake = 0, t0 = 0, muted = false, live, timer, step = 0, nextT = 0, over = false;
  const SPEED = { lamp: 1.6, monitor: 1.2, bed: 1.3, scrub: 1.1, table: .75, doors: .5 };
  const PART = { lamp: 'Chords', monitor: 'Bass', bed: 'Melody', scrub: 'Drums', table: 'Hi-hats', doors: 'Strings' };
  row.innerHTML = KEYS.map(k => `<button data-k="${k}" aria-pressed="false">${JOBS[k].name}</button>`).join('');
  const btn = k => row.querySelector(`[data-k=${k}]`), next = () => KEYS.find(k => !done[k]);
  const pump = () => { if (nextT < live.currentTime - .3) { nextT = live.currentTime + .05; } while (nextT < live.currentTime + .15) { ac = live; play16(step, nextT, mix); step = (step + 1) % 64; nextT += 60 / BPM / 4; } };
  function audio() { if (!live) { live = new (window.AudioContext || webkitAudioContext)(); wire_up(live); bus.gain.value = muted ? 0 : .8; } live.resume().catch(() => {}); }
  function startMusic() { audio(); clearInterval(timer); step = 0; nextT = live.currentTime + .06; t0 = performance.now() + 60; pump(); timer = setInterval(pump, 40); }
  const pluck = i => { try { audio(); ac = live; tone([523.25, 587.33, 659.26, 783.99, 880, 1046.5][i % 6], live.currentTime, .5, .09, 'triangle'); } catch (e) { console.warn('No audio here', e); } };
  const missing = k => (JOBS[k].needs || []).filter(q => !done[q]);
  function allowed(k) { aim = JOBS[k].at[0]; if (!missing(k).length) return true; say.textContent = JOBS[k].no; shake = 1; return false; }
  function finish(k) {
    if (done[k]) return; const first = !Object.keys(done).length; done[k] = mix[k] = true; goal[k] = 1; drag = null;
    if (first) try { startMusic(); } catch (e) { console.warn('No audio here', e); }
    btn(k).setAttribute('aria-pressed', 'true'); if (k !== 'doors') say.textContent = JOBS[k].done;
    if (k === 'doors') { over = true; aim = 420; say.textContent = 'The surgeon walks in with clean hands up. Leo is right behind, holding his bear.'; setTimeout(() => { if (!over) return; aim = 620; say.textContent = 'Leo looks around. “Can the music stay on?” It can. Tap anything to turn its part off or on, and make him a mix.'; row.setAttribute('aria-label', 'Music parts'); KEYS.forEach(q => { btn(q).textContent = PART[q]; }); again.hidden = false; }, still ? 0 : 6500); }
    if (still) { KEYS.forEach(q => { v[q] = goal[q]; }); if (over) v.leo = 1; aim = next() ? JOBS[next()].at[0] : 620; frame(performance.now()); } else if (next()) setTimeout(() => { if (next() && !drag) aim = JOBS[next()].at[0]; }, 1500);
  }
  function tapOn(k) { // one tap of a counted job
    const j = JOBS[k]; taps[k] = (taps[k] || 0) + 1; pluck(taps[k] - 1); say.textContent = '“' + j.count.slice(0, taps[k]).join(' ') + '”';
    goal[k] = k === 'table' ? Math.min(.99, .42 + .09 * taps[k]) : taps[k] / j.n * .99; if (still) { v[k] = goal[k]; frame(performance.now()); } if (taps[k] >= j.n) setTimeout(() => finish(k), still ? 0 : 500);
  }
  function toggle(k) { mix[k] = !mix[k]; btn(k).setAttribute('aria-pressed', mix[k]); if (k === 'lamp') goal.lamp = mix[k] ? 1 : .35; pluck(KEYS.indexOf(k)); if (still) { v.lamp = goal.lamp; frame(0); } }
  const settled = () => over && !again.hidden;
  function act(k) { if (settled()) return toggle(k); if (done[k] || !allowed(k)) return; pluck(0); finish(k); } // the buttons do the whole job in one press
  function reset() { over = false; done = {}; mix = {}; taps = {}; drag = null; KEYS.forEach(k => { v[k] = goal[k] = 0; btn(k).textContent = JOBS[k].name; }); v.leo = 0; row.setAttribute('aria-label', 'Jobs'); clearInterval(timer); row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false')); again.hidden = true; aim = 650; say.textContent = 'Leo is nine. His appendix has to come out tonight, he’s on his way up, and he’s scared. Get the room ready for him. Start with the lamp.'; if (still) frame(0); }
  let last = 0;
  function frame(n) {
    const dt = Math.min(.05, (n - last) / 1000); last = n;
    if (drag?.how === 'hold') { goal[drag.k] = v[drag.k] = Math.min(1, v[drag.k] + dt / 1.1); if (v[drag.k] >= 1) finish(drag.k); }
    for (const k of KEYS) { const d = goal[k] - v[k], q = dt * (drag?.k === k ? 9 : SPEED[k]); v[k] += Math.max(-q, Math.min(q, d)); }
    if (over && v.doors > .6) v.leo = Math.min(1, v.leo + dt / 4.2);
    shake = Math.max(0, shake - dt * 1.8); cam += (aim - cam) * (still ? 1 : Math.min(1, dt * 3.5));
    const r = devicePixelRatio > 1.5 ? 2 : 1, W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W * r || cv.height !== H * r) { cv.width = W * r; cv.height = H * r; }
    const k = next(); view = paint(ctx, W, H, { t: Math.max(0, n - t0), v, cam, next: k, part: k ? JOBS[k].how === 'tap' ? (taps[k] || 0) / JOBS[k].n : goal[k] : 0, wave: !!mix.bed, hover: hover && hover === k, look, shake: Math.sin(shake * 22) * 7 * shake, px: r, live: !still });
  }
  const where = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left - view.x) / view.s, (e.clientY - b.top - view.y) / view.s]; };
  const spot = e => { const [x, y] = where(e); look = [Math.max(-1, Math.min(1, (x - 858) / 260)), Math.max(-1, Math.min(1, (y - 270) / 220))]; return KEYS.filter(k => settled() || !done[k]).find(k => { const [a, d, w, h] = JOBS[k].at; return ((x - a) / w) ** 2 + ((y - d) / h) ** 2 < 1; }); };
  cv.addEventListener('pointerdown', e => {
    const k = spot(e); if (!k) return; if (settled()) return toggle(k); if (!allowed(k)) return; const j = JOBS[k];
    if (j.how === 'tap') { if ((taps[k] || 0) < j.n) tapOn(k); return; }
    drag = { k, how: j.how, x: where(e)[0], from: goal[k], moved: false }; try { cv.setPointerCapture(e.pointerId); } catch {}
    if (j.how === 'hold') { pluck(0); if (still) finish(k); }
  });
  cv.addEventListener('pointermove', e => {
    if (drag?.how === 'slide') { const j = JOBS[drag.k], dx = where(e)[0] - drag.x; if (Math.abs(dx) > 8) drag.moved = true; goal[drag.k] = Math.max(goal[drag.k], Math.min(1, drag.from + (j.dir ? dx : Math.abs(dx)) / j.far)); if (still) { v[drag.k] = goal[drag.k]; frame(0); } if (goal[drag.k] >= .97) finish(drag.k); return; }
    hover = spot(e); cv.style.cursor = hover ? 'pointer' : '';
  });
  const drop = () => { if (drag?.how === 'slide' && !drag.moved) { const k = drag.k; goal[k] = Math.min(1, goal[k] + .25); pluck(Math.round(goal[k] * 4)); if (goal[k] >= .97) finish(k); else if (still) { v[k] = goal[k]; frame(0); } } drag = null; if (live) live.resume().catch(() => {}); };
  cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', () => { drag = null; }); cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerleave', () => { hover = null; look = [-.2, .2]; });
  row.addEventListener('click', e => { const b = e.target.closest('button'); if (b) act(b.dataset.k); });
  again.addEventListener('click', reset);
  muteBtn.addEventListener('click', () => { muted = !muted; muteBtn.setAttribute('aria-pressed', muted); muteBtn.textContent = muted ? 'Unmute' : 'Mute'; if (live) bus.gain.setTargetAtTime(muted ? 0 : .8, live.currentTime, .02); });
  document.addEventListener('visibilitychange', () => { if (live) document.hidden ? live.suspend() : live.resume(); });
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(cv);
  const ro = new ResizeObserver(() => frame(performance.now())); ro.observe(cv);
  reset(); cam = aim = 650;
  if (!still) { const tick = n => { if (seen) frame(n); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  document.fonts?.ready.then(() => frame(performance.now()));
}
}

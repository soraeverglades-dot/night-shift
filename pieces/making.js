// How it was made: the drawing code of the first 2D room, stopped at different steps.
{
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const ROOM = [
  ['Sketch with simple shapes', 'Everything in the room is a rectangle, an ellipse or a curved outline. Each one is placed by its x and y on a board 1280 wide and 720 tall.',
`// a rounded box: x, y, width, height, corner
rr(312, 262, 190, 146, 12, '#eef6f5')
// an ellipse: center x, y, then two radii
el(356, 165, 42, 42, '#0d4f5c')`],
  ['Paint the wall and floor', 'The back layer goes down first, because a canvas works like real paint: whatever comes later covers what came before.',
`c.fillStyle = grad(0, 540, '#8fc6c6', '#b9dedb')
c.fillRect(-400, 0, 2080, 545)      // wall
c.fillStyle = grad(545, 720, '#5b9aa0', '#3f7f89')
c.fillRect(-400, 545, 2080, 175)    // floor`],
  ['Bring in the furniture', 'Each object is its own function. Its number runs from 0 (not done) to 1 (finished), which is how the sheet slides on and the instruments drop in.',
`doors(ease(v.doors * 2))
cabinet(); clock(); monitor()
bed(v.bed)       // 0 = bare, 1 = made up
table(v.table)   // 0 = wrapped pack, 1 = laid out`],
  ['Build the scrub tech', 'The person is about 40 shapes: cap, mask, eyes, sleeves, gloves. There are three poses, and the only differences are a few pixels of height, head tilt and arm lift.',
`const y    = [0, 4, 8][f]          // f is the pose
const tilt = [0, .025, .05][f]
const lift = [0, -9, -16][f]`],
  ['Turn day into night', 'One blue sheet covers the whole picture in “multiply” mode, which darkens it like tinted glass. The lamp fades that sheet away and adds a cone of warm light.',
`c.globalCompositeOperation = 'multiply'
c.globalAlpha = 1 - v.lamp * .88
c.fillStyle = '#2c5c80'
c.fillRect(-400, 0, 2080, 720)`],
  ['Put it on the beat', 'One count of beats chooses the pose and moves the heart trace, and it starts with the music. Each job you finish unlocks one part of the loop.',
`const b = t / 60000 * BPM            // beats so far
const f = [0, 2, 1, 0][Math.floor(b * 4 % 4)]
if (on.scrub) { /* drums */ }
if (on.table) { /* hi-hats */ }`]];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
function maker(id, steps, ratio, paint) {
  const box = document.getElementById(id), cv = box.querySelector('canvas'), x = cv.getContext('2d'), ol = box.querySelector('.steps'), out = box.querySelector('.why');
  let at = 0, seen = false;
  ol.innerHTML = steps.map((s, i) => `<button id="${id}-${i}" aria-pressed="false">${s[0]}</button>`).join('');
  const draw = n => { const r = devicePixelRatio > 1.5 ? 2 : 1, W = cv.clientWidth, H = Math.round(W * ratio); if (!W) return; if (cv.width !== W * r) { cv.width = W * r; cv.height = H * r; } paint(x, W, H, r, at, n); };
  const show = i => { at = i; [...ol.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); out.innerHTML = `<p>${steps[i][1]}</p><pre tabindex="0"><code>${esc(steps[i][2])}</code></pre>`; draw(performance.now()); };
  ol.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show([...ol.children].indexOf(b)); });
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; }); io.observe(cv);
  const ro = new ResizeObserver(() => draw(performance.now())); ro.observe(cv);
  show(0); const tick = n => { if (seen && !still) draw(n); requestAnimationFrame(tick); }; requestAnimationFrame(tick);
  return () => seen;
}
maker('makeRoom', ROOM, 720 / 1280, (x, W, H, r, stage, n) => {
  const glow = stage === 4 ? .5 - .5 * Math.cos(n / 1100) : 1;
  nightShift.paint(x, W, H, { t: n, stage, px: r, live: !still, v: { lamp: still ? 1 : glow, monitor: 1, bed: 1, scrub: 1, table: 1, doors: 0 } });
});
}

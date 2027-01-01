// Original music: a four-bar loop at 84 BPM. Parts join in as the operation goes on.
{
const BPM = 84;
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
window.nightShift = { duck(v) { if (bus) bus.gain.setTargetAtTime(v ? .32 : 1, ac.currentTime, .12); }, BPM, play16, useAudio: wire_up };
}

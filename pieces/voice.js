// Spoken lines. Each clip was made ahead of time with Kokoro, a computer voice, and packed by night in voice/.
// A clip is found by the speaker's name plus the exact words on screen, so the captions and the voice always match.
{
const packs = {}, asked = {}, clips = {}, H = s => { let h = 0x811c9dc5; for (const c of new TextEncoder().encode(s)) { h ^= c; h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
let ctx, gain, an, buf, cur = null, on = true, lv = 0, tok = 0, log = null;
window.VOICE = (name, index, b64) => { packs[name] = index; clips[name] = b64; waiting.splice(0).forEach(f => f()); }; const waiting = [];
const SHARED = 5; // lines heard on more than one night come in parts, earliest first
const load = (name, n = 1) => { if (name === 'common') { for (let i = 1; i <= SHARED; i++) load('common' + i); return; } if (asked[name] || !on) return; asked[name] = 1; const s = document.createElement('script'); s.src = `voice/${name}.js`; s.onerror = () => { asked[name] = 0; }; document.head.append(s); };
const bytes = (name, [o, n]) => { const a = Math.floor(o / 3) * 4, e = Math.ceil((o + n) / 3) * 4, s = atob(clips[name].slice(a, e)), k = o % 3, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = s.charCodeAt(i + k); return u.buffer; };
function stop() { tok++; if (cur) { try { cur.src.stop(); } catch {} cur = null; window.nightShift?.duck(0); } lv = 0; }
window.Voice = {
  H, load, stop, get on() { return on; }, set on(v) { on = v; if (!v) stop(); },
  use(c, out) { ctx = c; gain = c.createGain(); gain.gain.value = 1.15; an = c.createAnalyser(); an.fftSize = 512; buf = new Float32Array(512); gain.connect(an); an.connect(out); },
  // remembers every line that could be spoken, so the clips can be made (only used by the tools that build voice/)
  want(name, t) { if (log && name && t) log[H(name + '|' + t)] = [name, t]; }, record() { return log ||= {}; },
  has(name, t) { const k = H(name + '|' + t); return Object.values(packs).some(p => p[k]); },
  say(name, t) { stop(); this.want(name, t); if (!on || !ctx || !name) return false; const k = H(name + '|' + t), me = tok, go = () => { const p = Object.keys(packs).find(q => packs[q][k]); if (!p || me !== tok) return !!p; ctx.decodeAudioData(bytes(p, packs[p][k])).then(b => { if (me !== tok) return; const src = ctx.createBufferSource(); src.buffer = b; src.connect(gain); cur = { src, name }; window.nightShift?.duck(1); src.onended = () => { if (cur?.src === src) { cur = null; window.nightShift?.duck(0); } }; src.start(); }).catch(() => {}); return true; }; if (!go()) waiting.push(go); return true; },
  // how open the speaker's mouth is right now, from the loudness of the clip
  level(name) { return cur && cur.name === name ? lv : 0; }, get talking() { return cur?.name || null; },
  tick() { if (!cur || !an) { lv = 0; return; } an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < 512; i++) s += buf[i] * buf[i]; lv = Math.min(1, Math.sqrt(s / 512) * 5.2); } };
}

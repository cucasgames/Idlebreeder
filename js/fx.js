// Pokemoon — efeitos visuais, sons, mapa e gráficos
const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
export const sprA = (s, sh, back) => `${SPR}versions/generation-v/black-white/animated/${back ? 'back/' : ''}${sh ? 'shiny/' : ''}${s}.gif`;
export const sprS = (s, sh, back) => `${SPR}${back ? 'back/' : ''}${sh ? 'shiny/' : ''}${s}.png`;
// imagem animada com reserva estática
export const animImg = (s, sh, back, cls = '', id = '') => `<img ${id ? `id="${id}"` : ''} class="${cls}" src="${sprA(s, sh, back)}" alt="" onerror="this.onerror=null;this.src='${sprS(s, sh, back)}'">`;

/* ---------- efeitos de golpe por tipo ---------- */
const FX = { fire: '🔥', water: '💧', electric: '⚡', grass: '🍃', ice: '❄️', psychic: '🌀', ghost: '👻', poison: '☠️', rock: '🪨', ground: '💥', flying: '🌪️', bug: '🐛', dragon: '🐉', dark: '🌑', steel: '⚙️', fairy: '✨', fighting: '👊', normal: '💥' };
export function moveFx(container, side, type) {
  if (!container || !type) return;
  const el = document.createElement('div'); el.className = `mfx ${side} t-${type}`;
  el.innerHTML = [0, 1, 2].map(i => `<i style="--d:${i * 90}ms;--x:${(i - 1) * 26}px">${FX[type] || '💥'}</i>`).join('');
  container.appendChild(el); setTimeout(() => el.remove(), 900);
}

/* ---------- clima por rota ---------- */
export function weatherOf(routeName, th, night) {
  if (/Gelo|Seafoam|Redemoinhos/.test(routeName)) return 'snow';
  if (/Torre/.test(routeName)) return 'fog';
  if (th === 'mar') return 'rain';
  if (night) return 'stars';
  return '';
}

/* ---------- hexágono de IV ---------- */
const HL = ['HP', 'Atq', 'Def', 'Vel', 'DfE', 'AtE']; // ordem horária: HP, Atq, Def, Vel, DfE, AtE
export function ivHex(iv) {
  const ord = [0, 1, 2, 5, 4, 3], R = 70, C = 90, pt = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
  const ring = f => ord.map((_, i) => pt(i, R * f).join(',')).join(' ');
  const poly = ord.map((k, i) => pt(i, R * Math.max(.04, iv[k] / 31)).join(',')).join(' ');
  return `<svg viewBox="0 0 180 180" class="hex" role="img" aria-label="IVs em hexágono">
    ${[1, .66, .33].map(f => `<polygon points="${ring(f)}" fill="none" stroke="var(--line)" stroke-width="1.5"/>`).join('')}
    ${ord.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" stroke="var(--line)"/>`; }).join('')}
    <polygon points="${poly}" fill="color-mix(in srgb, var(--blue) 35%, transparent)" stroke="var(--blue)" stroke-width="2.5" stroke-linejoin="round"/>
    ${ord.map((k, i) => { const [x, y] = pt(i, R + 14); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="800" fill="${iv[k] === 31 ? 'var(--gold)' : 'var(--mut)'}">${HL[i]} ${iv[k]}</text>`; }).join('')}
  </svg>`;
}

/* ---------- mapa das regiões ---------- */
const POS = {
  kanto: { Pewter: [22, 30], Cerulean: [62, 22], Vermilion: [64, 62], Celadon: [42, 44], Fuchsia: [48, 84], Saffron: [62, 44], Cinnabar: [18, 88], Viridian: [20, 56], 'Liga Pokémon': [8, 38] },
  johto: { Violet: [52, 34], Azalea: [40, 74], Goldenrod: [28, 60], Ecruteak: [32, 30], Cianwood: [8, 52], Olivine: [16, 34], Mahogany: [66, 28], Blackthorn: [84, 22], 'Liga de Johto': [92, 52] },
};
export function regionMap(journey, reg, curGi) {
  const cs = journey.map((c, ci) => ({ ...c, ci })).filter(c => c.reg === reg), P = POS[reg] || {};
  const pts = cs.map(c => ({ c, p: P[c.n] || [50, 50] }));
  const path = pts.map(({ p }) => `${p[0] * 3.2},${p[1] * 2.2}`).join(' ');
  return `<svg viewBox="0 0 320 220" class="rmap" role="img" aria-label="Mapa de ${reg === 'johto' ? 'Johto' : 'Kanto'}">
    <rect x="0" y="0" width="320" height="220" rx="18" fill="var(--map-sea)"/>
    <path d="M30 40 C60 10 140 12 190 30 S300 30 300 90 S280 200 200 205 S60 210 30 170 S10 70 30 40Z" fill="var(--map-land)" stroke="var(--map-edge)" stroke-width="3"/>
    <polyline points="${path}" fill="none" stroke="var(--map-road)" stroke-width="5" stroke-dasharray="2 9" stroke-linecap="round"/>
    ${pts.map(({ c, p }) => { const open = c.routes[0].open, here = c.routes.some(r => r.gi === curGi), x = p[0] * 3.2, y = p[1] * 2.2;
      return `<g class="mnode" data-mapcity="${c.ci}" style="cursor:${open ? 'pointer' : 'default'}"><circle cx="${x}" cy="${y}" r="${here ? 13 : 10}" fill="${c.beat ? 'var(--gold)' : open ? 'var(--red)' : 'var(--map-lock)'}" stroke="var(--dark)" stroke-width="3"/>${here ? `<circle cx="${x}" cy="${y}" r="18" fill="none" stroke="var(--red)" stroke-width="2.5" class="pulse"/>` : ''}<text x="${x}" y="${y + 24}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink)">${c.league ? '🏆' : ''}${c.n.replace('Liga de Johto', 'Liga').replace('Liga Pokémon', 'Liga')}</text></g>`; }).join('')}
  </svg>`;
}

/* ---------- sons (gerados pelo app) ---------- */
let AC = null, musicT = null, prefs = { sfx: false, music: false };
try { prefs = Object.assign(prefs, JSON.parse(localStorage.getItem('pkm-sound') || '{}')); } catch {}
export const soundPrefs = () => prefs;
export function setSound(k, v) { prefs[k] = v; try { localStorage.setItem('pkm-sound', JSON.stringify(prefs)); } catch {} if (k === 'music') v ? startMusic() : stopMusic(); }
function ctx() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, dur, type = 'square', vol = .06, at = 0) {
  const c = ctx(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .02);
}
export function sfx(kind) {
  if (!prefs.sfx) return;
  if (kind === 'hit') { tone(180, .08, 'square', .05); tone(90, .1, 'sawtooth', .04, .03); }
  else if (kind === 'catch') [523, 659, 784, 1047].forEach((f, i) => tone(f, .12, 'square', .05, i * .09));
  else if (kind === 'shake') tone(330, .06, 'triangle', .06);
  else if (kind === 'miss') [392, 311, 262].forEach((f, i) => tone(f, .12, 'square', .045, i * .08));
  else if (kind === 'shiny') [988, 1319, 1568, 1976, 2637].forEach((f, i) => tone(f, .16, 'triangle', .05, i * .07));
  else if (kind === 'evo') [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'square', .04, i * .12));
  else if (kind === 'win') [523, 523, 523, 659, 784].forEach((f, i) => tone(f, .14, 'square', .05, i * .11));
}
// música de fundo: melodia original simples em loop
const MEL = [[392, 1], [440, 1], [494, 1], [587, 2], [494, 1], [440, 1], [392, 2], [330, 1], [392, 1], [440, 2], [392, 1], [330, 1], [294, 2], [330, 1], [392, 1], [494, 2], [440, 2], [392, 4]];
const BASS = [196, 196, 165, 165, 147, 147, 196, 196];
function startMusic() {
  stopMusic(); if (!prefs.music || !ctx()) return;
  const beat = .22; let total = MEL.reduce((a, [, d]) => a + d, 0) * beat;
  const play = () => { let t = 0; MEL.forEach(([f, d]) => { tone(f, d * beat * .9, 'square', .025, t); t += d * beat; }); BASS.forEach((f, i) => tone(f, total / BASS.length * .9, 'triangle', .035, i * total / BASS.length)); };
  play(); musicT = setInterval(play, total * 1000);
}
function stopMusic() { clearInterval(musicT); musicT = null; }
export function resumeAudio() { if (prefs.sfx || prefs.music) ctx(); if (prefs.music && !musicT) startMusic(); }

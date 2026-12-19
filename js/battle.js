// Pokemoon — tela de batalha (líderes, rivais, desafiantes, torre, PvP e raids)
import { animImg, moveFx, sfx, badgeSvg } from './fx.js';

let D = null; // dependências vindas do app
export function initBattle(deps) { D = deps; }

const KLAB = { leader: 'Líder de Ginásio', champ: 'Campeão', elite: 'Elite 4', rival: 'Seu rival', tr: 'Treinador' };
const KCOL = { leader: '#e3352f', champ: '#f2b10f', elite: '#7a3fd0', rival: '#3d7ffd', tr: '#2fa84f' };
const bSpeedKey = 'pkm-bspeed', bChooseKey = 'pkm-bchoose';
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
export const chooseOn = () => ls(bChooseKey, true);

/* ---------- preparação ---------- */
export async function battlePrep(kind, ref) {
  const r = await D.api('bprev', { kind, ref }); if (!r.ok || !r.preview) return;
  const P = r.preview, me = D.team().filter(m => m.obey !== false), myTypes = new Set(me.flatMap(m => (m.mv || []).map(x => x.t)));
  const trs = P.list.map((t, ti) => `<div class="pv-tr ${t.boss ? 'boss' : ''}"><div class="pv-h"><span class="pv-k" style="--k:${KCOL[t.kind]}">${KLAB[t.kind]}</span><b>${D.esc(t.n)}</b></div>
    <p class="pv-say">“${D.esc(t.say)}”</p>
    <div class="pv-mons">${t.mons.map((m, i) => { const ace = t.boss && i === t.mons.length - 1, hit = m.wk.filter(x => myTypes.has(x));
      return `<div class="pv-m ${ace ? 'ace' : ''}"><img src="${D.spr(m.s)}" alt=""><b>${D.esc(m.n)}</b><small>Nv ${m.lv}${ace ? ' · Ás' : ''}</small><div>${D.types(m.t)}</div>
      <small class="pv-wk">Fraco a: ${m.wk.length ? m.wk.map(x => `<span class="${hit.includes(x) ? 'yes' : ''}">${D.TPT[x] || x}</span>`).join(' ') : '—'}</small></div>`; }).join('')}</div></div>`).join('<div class="pv-arr">↓</div>');
  const maxLv = Math.max(...P.list.flatMap(t => t.mons.map(m => m.lv))), myMax = Math.max(0, ...me.map(m => m.lv));
  D.modal(`<h2>${D.esc(P.title)}</h2>
  <p class="muted">${P.list.length > 1 ? (P.heal ? 'Seu time é curado entre cada luta.' : 'Sem cura entre as lutas: guarde energia pro líder.') : ''} O último Pokémon do líder é o <b>Ás</b>: vem mais forte. Tipos <span class="pv-yes">destacados</span> são golpes que seu time tem.</p>
  ${myMax < maxLv - 5 ? `<p class="warn">Seu Pokémon mais forte está no Nv ${myMax} e o adversário chega a Nv ${maxLv}. Vai ser difícil!</p>` : ''}
  ${trs}
  <label class="opt" for="bChoose"><input type="checkbox" id="bChoose" ${chooseOn() ? 'checked' : ''}><span><b>Eu escolho quem entra</b><small>Quando um Pokémon seu desmaiar, a batalha pausa pra você escolher. Desmarcado, o jogo escolhe sozinho.</small></span></label>
  <div class="row"><button id="bGo">Batalhar!</button><button class="sec" data-close>Agora não</button></div>`, async e => {
    if (e.target.id === 'bChoose') lsSet(bChooseKey, e.target.checked);
    if (e.target.id === 'bGo') { D.closeM(); const r2 = await D.api('battle', { op: 'start', kind, ref, auto: !chooseOn() }); if (r2.ok && r2.bt) play(r2.bt, true); }
  });
}

/* ---------- tela de batalha ---------- */
let S = null; // estado da tela
const el = id => document.getElementById(id);
const hpCol = r => r > .5 ? 'var(--ok)' : r > .2 ? 'var(--warn)' : 'var(--bad)';
function balls(arr) { return (arr || []).map(r => `<i class="${r <= 0 ? 'ko' : ''}"></i>`).join(''); }

function open(title) {
  let root = el('bscreen'); if (!root) { root = document.createElement('div'); root.id = 'bscreen'; document.body.appendChild(root); }
  root.innerHTML = `<div class="bs" role="dialog" aria-modal="true" aria-label="Batalha">
    <div class="bs-top"><b>${D.esc(title || 'Batalha')}</b><button class="bs-btn" id="bsSpd"></button><button class="bs-btn" id="bsSkip">Pular ⏭</button></div>
    <div class="bs-field arena" id="bsField">
      <div class="bs-foe"><div class="bs-info"><div class="bs-nm"><b id="bsFn"></b><small id="bsFl"></small></div><div class="bs-hp"><span>HP</span><div class="bar"><i id="bsFh"></i></div></div><div class="bs-balls" id="bsFb"></div></div>
        <div class="bs-plat foe"><div class="bs-spr" id="bsFs"></div></div></div>
      <div class="bs-me"><div class="bs-plat me"><div class="bs-spr" id="bsMs"></div></div>
        <div class="bs-info"><div class="bs-nm"><b id="bsMn"></b><small id="bsMl"></small></div><div class="bs-hp"><span>HP</span><div class="bar"><i id="bsMh"></i></div></div><div class="bs-num" id="bsMnum"></div><div class="bs-balls" id="bsMb"></div></div></div>
      <div class="bs-pop" id="bsPop"></div><div class="bs-intro" id="bsIntro" hidden></div>
    </div>
    <div class="bs-box"><p id="bsTxt"></p></div>
    <div class="bs-panel" id="bsPanel" hidden></div>
  </div>`;
  document.body.classList.add('bs-open');
  el('bsSpd').onclick = () => { const v = ls(bSpeedKey, 1), n = v === 1 ? 2 : v === 2 ? 4 : 1; lsSet(bSpeedKey, n); spdLbl(); };
  el('bsSkip').onclick = () => { if (S) S.skip = true; };
  spdLbl();
}
function spdLbl() { const b = el('bsSpd'); if (b) b.textContent = `Velocidade ${ls(bSpeedKey, 1)}×`; }
export function closeBattle() { const r = el('bscreen'); if (r) r.innerHTML = ''; document.body.classList.remove('bs-open'); S = null; }

function setSide(side, x, ratios) {
  const P = side === 'a' ? 'bsM' : 'bsF';
  const spr = el(P + 's'), key = x ? x.s + ':' + x.sh : '';
  if (!x) { spr.innerHTML = ''; spr.dataset.k = ''; el(P + 'n').textContent = ''; el(P + 'l').textContent = ''; el(P + 'h').style.width = '0%'; if (side === 'a') el('bsMnum').textContent = ''; }
  else {
    if (spr.dataset.k !== key) { spr.innerHTML = animImg(x.s, x.sh, side === 'a', 'bs-img'); spr.dataset.k = key; spr.classList.remove('faint', 'send'); void spr.offsetWidth; spr.classList.add('send'); }
    el(P + 'n').textContent = (x.sh ? '✨' : '') + x.n; el(P + 'l').textContent = 'Nv ' + x.lv;
    const r = Math.max(0, x.hp) / x.max, h = el(P + 'h'); h.style.width = Math.round(r * 100) + '%'; h.style.background = hpCol(r);
    if (side === 'a') el('bsMnum').textContent = `${Math.max(0, x.hp)}/${x.max}`;
  }
  if (ratios) el(P + 'b').innerHTML = balls(ratios);
}
function pop(txt, cls) { const p = el('bsPop'); if (!p) return; p.className = 'bs-pop ' + cls; p.textContent = txt; void p.offsetWidth; p.classList.add('go'); }
function typeText(t, ms) {
  const p = el('bsTxt'); if (!p) return; p.textContent = ''; let i = 0; clearInterval(S.tw);
  const step = Math.max(6, Math.min(22, ms / Math.max(1, t.length) / 2));
  S.tw = setInterval(() => { i += 2; p.textContent = t.slice(0, i); if (i >= t.length) clearInterval(S.tw); }, step);
}
function intro(f) {
  const b = el('bsIntro'); const k = f.wk || 'tr';
  b.innerHTML = `<div class="bi-card" style="--k:${KCOL[k]}"><div class="bi-emb">${D.esc((f.who || '?').replace(/^(Líder|Campeão|Campeã|Treinador(a)? Elite|Elite 4)\s+/, '')[0] || '?')}</div><div><small>${KLAB[k]}</small><b>${D.esc(f.who)}</b></div></div>`;
  b.hidden = false; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
}

const DUR = { intro: 2200, say: 1900, send: 900, hit: 950, eff: 800, faint: 1100, ace: 2000, beat: 1300, win: 1600, lose: 1600 };
function show(f) {
  const field = el('bsField'); if (!field) return;
  el('bsIntro').hidden = f.k !== 'intro' && f.k !== 'say' && f.k !== 'ace';
  if (f.k === 'intro' || f.k === 'say') intro(f);
  if (f.k === 'ace') { intro(f); field.classList.remove('flash'); void field.offsetWidth; field.classList.add('flash'); }
  setSide('a', f.a, f.pa); setSide('b', f.b, f.pb);
  if (f.k === 'hit' || (!f.k && f.fx)) {
    const tgt = (f.h || (f.fx && f.fx.on === 'b' ? 'b' : 'a')) === 'b' ? 'bsFs' : 'bsMs', s = el(tgt);
    if (f.fx) { moveFx(field, tgt === 'bsFs' ? 'w' : 'p', f.fx.t); }
    if (!f.miss && s) { s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit'); sfx('hit'); }
    if (f.crit) { field.classList.remove('flash'); void field.offsetWidth; field.classList.add('flash'); }
  }
  if (f.k === 'eff') { if (f.miss) pop('Errou!', 'miss'); else if (f.e > 1) pop('Super efetivo!', 'sup'); else if (f.e === 0) pop('Não afetou…', 'low'); else if (f.e < 1) pop('Pouco efetivo…', 'low'); if (f.crit) pop(f.e > 1 ? 'Crítico + super efetivo!' : 'Golpe crítico!', 'crit'); }
  if (f.k === 'faint') { const s = el(f.h === 'b' ? 'bsFs' : 'bsMs'); if (s) { s.classList.remove('send'); s.classList.add('faint'); } sfx('miss'); }
  if (f.k === 'send') sfx('shake');
  typeText(f.t || '', DUR[f.k] || 950);
}

function wait(ms) { return new Promise(res => { const t0 = Date.now(), tick = () => { if (!S || S.skip || Date.now() - t0 >= ms) return res(); requestAnimationFrame(tick); }; tick(); }); }

// toca os quadros; ao fim mostra escolha ou resultado
export async function play(bt, fresh) {
  if (fresh || !S) { open(bt.title); S = { tw: 0, skip: false, busy: false }; }
  const my = S; my.busy = true; el('bsPanel').hidden = true;
  const L = bt.log || [];
  for (let i = 0; i < L.length; i++) {
    if (S !== my) return;
    if (my.skip) { const last = L[L.length - 1]; show(last); break; }
    show(L[i]); await wait((DUR[L[i].k] || 950) / ls(bSpeedKey, 1));
  }
  if (S !== my) return; my.skip = false; my.busy = false;
  if (bt.choose) return choosePanel(bt);
  endPanel(bt);
}

function choosePanel(bt) {
  const P = el('bsPanel'); const best = Math.max(...bt.choose.map(c => c.adv));
  P.innerHTML = `<h3>Quem entra contra ${D.esc(bt.foe ? bt.foe.n : '')}? <span class="muted">${D.types(bt.foeT)}</span></h3>
  <div class="bs-pick">${bt.choose.map(c => { const r = c.hp / c.max, tag = c.adv >= 2 ? ['good', 'Vantagem'] : c.adv < .9 ? ['bad', 'Desvantagem'] : ['', 'Neutro'];
    return `<button class="bs-c ${c.adv === best ? 'best' : ''}" data-bpick="${D.esc(c.id)}"><img src="${D.spr(c.s, c.sh)}" alt=""><b>${D.esc(c.n)}</b><small>Nv ${c.lv} · ${c.hp}/${c.max}</small><div class="bar"><i style="width:${r * 100}%;background:${hpCol(r)}"></i></div><div>${D.types(c.t)}</div><span class="bs-tag ${tag[0]}">${tag[1]}</span></button>`; }).join('')}</div>
  <div class="row"><button class="sec sm" id="bsAuto">Deixar o jogo escolher até o fim</button><button class="ghost sm" id="bsQuit">Desistir</button></div>`;
  P.hidden = false; typeText('Escolha o próximo Pokémon!', 600); setTimeout(() => P.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  P.onclick = async e => {
    if (S && S.busy) return;
    const b = e.target.closest('[data-bpick]');
    if (b) { P.hidden = true; const r = await D.api('battle', { op: 'pick', id: b.dataset.bpick }); if (r.ok && r.bt) play(r.bt); else P.hidden = false; return; }
    if (e.target.id === 'bsAuto') { P.hidden = true; const r = await D.api('battle', { op: 'auto' }); if (r.ok && r.bt) play(r.bt); return; }
    if (e.target.id === 'bsQuit') { P.innerHTML = `<p>Desistir conta como derrota. Tem certeza?</p><div class="row"><button id="bsQuitY">Desistir</button><button class="sec" id="bsQuitN">Voltar</button></div>`; return; }
    if (e.target.id === 'bsQuitY') { await D.api('battle', { op: 'forfeit' }); closeBattle(); return; }
    if (e.target.id === 'bsQuitN') return choosePanel(bt);
  };
}

function endPanel(bt) {
  const P = el('bsPanel'), w = bt.win === 1, rw = bt.reward || {};
  let h = `<h2 class="bs-res ${w ? 'win' : 'lose'}">${bt.dmg != null ? 'Dano total: ' + D.fmt(bt.dmg) : w ? 'Vitória! 🏆' : 'Derrota…'}${bt.elo != null ? ` <span class="pill">${bt.elo >= 0 ? '+' : ''}${bt.elo} pts</span>` : ''}</h2>`;
  if (w && rw.badge) h += `<div class="bs-badge">${badgeSvg(rw.badge.reg, rw.badge.i, true, 'big')}<b>${D.esc(rw.badge.n)}</b></div>`;
  if (w && rw.champ) h += `<div class="bs-badge"><div class="bs-trophy">🏆</div><b>Hall da Fama</b></div>`;
  if (w && (rw.coins || (rw.got && rw.got.length))) h += `<p class="muted" style="text-align:center">${rw.coins ? '+' + D.fmt(rw.coins) + '₽' : ''}${rw.got && rw.got.length ? ' · ' + rw.got.map(D.esc).join(' · ') : ''}</p>`;
  if (!w && bt.reward) h += '<p class="muted" style="text-align:center">Dica: veja na preparação os tipos que o time dele teme e leve Pokémon com esses golpes.</p>';
  h += '<div class="row"><button id="bsClose">Continuar</button></div>';
  P.innerHTML = h; P.hidden = false; sfx(w ? 'win' : 'miss'); setTimeout(() => P.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 50);
  P.onclick = e => { if (e.target.id === 'bsClose') { closeBattle(); D.refresh && D.refresh(); } };
}

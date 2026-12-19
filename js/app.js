import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { animImg, moveFx, weatherOf, ivHex, regionMap, sfx, setSound, soundPrefs, resumeAudio, badgeSvg } from './fx.js';
import { initBattle, battlePrep, play as playBattle } from './battle.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });

/* ================= constantes ================= */
const TC = {normal:'#9a9a78',fire:'#ee7b30',water:'#5a8ef0',electric:'#d9b000',grass:'#5fb846',ice:'#6ec2c2',fighting:'#c03028',poison:'#9a40a0',ground:'#c09848',flying:'#8f80e8',psychic:'#f05080',bug:'#98a820',rock:'#b09838',ghost:'#6a5898',dragon:'#6a38f0',dark:'#6a5848',steel:'#9090b0',fairy:'#e08cb0'};
const TPT = {normal:'Normal',fire:'Fogo',water:'Água',electric:'Elétrico',grass:'Planta',ice:'Gelo',fighting:'Lutador',poison:'Veneno',ground:'Terra',flying:'Voador',psychic:'Psíquico',bug:'Inseto',rock:'Pedra',ghost:'Fantasma',dragon:'Dragão',dark:'Sombrio',steel:'Aço',fairy:'Fada'};
const NAT = ['Hardy','Lonely','Brave','Adamant','Naughty','Bold','Docile','Relaxed','Impish','Lax','Timid','Hasty','Serious','Jolly','Naive','Modest','Mild','Quiet','Bashful','Rash','Calm','Gentle','Sassy','Careful','Quirky'];
const NO = [1, 2, 5, 3, 4]; const natMod = n => { const u = NO[Math.floor(n / 5)], d = NO[n % 5]; return u === d ? [-1, -1] : [u, d]; };
const SL = ['HP', 'Ataque', 'Defesa', 'Atq. Esp', 'Def. Esp', 'Veloc.'];
const BALLS = [{ k: 'poke', n: 'Pokébola', p: 20, m: 1 }, { k: 'great', n: 'Grande Bola', p: 60, m: 1.5 }, { k: 'ultra', n: 'Ultra Bola', p: 120, m: 2 }];
const ITEMS = { stone: { n: 'Pedra da Evolução', d: 'Evolui quem não evolui por nível', p: 500, stack: true }, ever: { n: 'Pedra Eterna', d: 'Na creche, o filhote herda a natureza do Pai 1', p: 3000, b: 1 }, knot: { n: 'Laço do Destino', d: 'Na creche, o filhote herda 5 IVs em vez de 3', p: 0, b: 1 }, ticket: { n: 'Ticket de Raid', d: 'Entrada pra uma raid (preço provisório)', p: 1500, stack: true, b: 8 } };
const SPR = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
const spr = (s, sh, back) => `${SPR}${back ? 'back/' : ''}${sh ? 'shiny/' : ''}${s}.png`;
const LAY_MS = 5 * 60e3, HATCH_MS = 20 * 60e3, EGG_FEE = 200, FRAG_PER_TICKET = 10;

/* ================= utilidades ================= */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Number(n || 0).toLocaleString('pt-BR');
const types = t => (t || []).map(x => `<span class="t" style="background:${TC[x] || '#888'}">${TPT[x] || esc(x)}</span>`).join('');
const tierOf = p => p === 100 ? ['Perfeito', '#d4a00a'] : p >= 95 ? ['Quase perfeito', '#c0398f'] : p >= 80 ? ['Ótimo', '#6a38f0'] : p >= 60 ? ['Bom', '#2f8ad8'] : ['Comum', '#7a8190'];
const tierB = p => { const [t, c] = tierOf(p); return `<span class="tier" style="color:${c}">${t} ${p}%</span>`; };
const gS = g => g === 'F' ? '<span class="fem">♀</span>' : g === 'M' ? '<span class="mal">♂</span>' : '';
const shS = sh => sh ? '<span class="star">★</span> ' : '';
const mmss = ms => { ms = Math.max(0, ms); const m = Math.floor(ms / 60000), s = Math.floor(ms % 60000 / 1000); return m + ':' + String(s).padStart(2, '0'); };
const ago = t => { const s = Math.round((Date.now() - new Date(t).getTime()) / 1000); return s < 60 ? 'agora' : s < 3600 ? Math.floor(s / 60) + ' min' : s < 86400 ? Math.floor(s / 3600) + ' h' : Math.floor(s / 86400) + ' d'; };
let toastT; function toast(t, err) { const e = $('toast'); e.textContent = t; e.className = 'show' + (err ? ' err' : ''); clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 3200); }
function modal(h, onClick) { $('modal').innerHTML = `<div class="ov" id="ov"><div class="dlg" role="dialog" aria-modal="true">${h}</div></div>`; $('ov').onclick = e => { if (e.target.id === 'ov' || e.target.closest('[data-close]')) return closeM(); onClick && onClick(e); }; }
function closeM() { $('modal').innerHTML = ''; if (replayT) { clearInterval(replayT); replayT = null; } }
const theme = () => { try { return localStorage.getItem('pkm-theme') || 'auto'; } catch { return 'auto'; } };
function applyTheme(t) { if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.dataset.theme = t; }
applyTheme(theme());

/* ================= estado ================= */
let ST = null, session = null, tab = 'jornada', busy = false, queue = Promise.resolve(), offset = 0, lastScene = 0, playT = null, dexNames = {};
const mons = () => ST ? ST.mons : [];
const byId = id => mons().find(m => m.id === id);
const team = () => mons().filter(m => m.loc === 'team').sort((a, b) => a.pos - b.pos);
const owned = () => mons().filter(m => ['team', 'box', 'dc'].includes(m.loc));
const badges = () => ST ? ST.me.badges : 0;
const ballCount = () => ST ? BALLS.reduce((a, b) => a + (ST.me.balls[b.k] || 0), 0) : 0;
const nowS = () => Date.now() + offset;

/* ================= API ================= */
function api(action, body = {}, quiet) {
  const run = async () => {
    const { data, error } = await sb.functions.invoke('game', { body: { action, ...body } });
    let res = data;
    if (error) { try { res = await error.context.json(); } catch { res = { ok: false, error: 'Sem conexão com o servidor.' }; } }
    if (!res || !res.ok) { if (!quiet) toast((res && res.error) || 'Algo deu errado.', true); if (res && /login/i.test(res.error || '')) await sb.auth.signOut(); return res || { ok: false }; }
    if (res.needsTrainer) { ST = null; renderCreate(); return res; }
    if (res.me) { ST = res; offset = res.now - Date.now(); render(); }
    if (res.summary) showSummary(res.summary);
    if (res.battle) replay(res.battle);
    return res;
  };
  queue = queue.then(run, run); return queue;
}

/* ================= login ================= */
const GSVG = '<svg viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"/><path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.8-6A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>';
const DSVG = '<svg viewBox="0 0 24 24" fill="#fff"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9 0 13.6.3 18.1a19.9 19.9 0 0 0 6 3l1.3-2c-.7-.3-1.4-.6-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.8-13.7zM8.5 15.4c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm7 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"/></svg>';
function renderLogin(info) {
  $('app').innerHTML = `<div class="hero"><div class="card"><h1><span class="ball"></span>Pokemoon</h1>
  <div class="mascots"><img src="${spr(1)}" alt=""><img src="${spr(4)}" alt=""><img src="${spr(7)}" alt=""></div>
  <p class="muted">Capture, crie e batalhe com seus amigos. O jogo continua treinando mesmo com o app fechado.</p>
  <div class="oauth"><button id="guest">${guestCreds() ? 'Continuar como convidado' : 'Jogar como convidado'}</button></div>
  <div class="or">ou entre com uma conta</div>
  <div class="oauth"><button class="g" data-oauth="google">${GSVG}Entrar com Google</button><button class="d" data-oauth="discord">${DSVG}Entrar com Discord</button></div>
  <div class="or">ou receba um link por e-mail</div>
  <form id="mail"><input type="email" id="email" required placeholder="seu@email.com" autocomplete="email"><div class="row"><button>Enviar link de acesso</button></div></form>
  ${info ? `<p class="ok">${esc(info)}</p>` : ''}
  <details style="margin-top:12px;text-align:left"><summary class="muted">Tenho um código de convidado</summary><textarea id="gin" placeholder="Cole o código do backup"></textarea><div class="row"><button class="sec" id="gres">Entrar com o código</button></div></details>
  <p class="muted small">Projeto de fã, sem fins lucrativos. Pokémon é marca da Nintendo/Game Freak.</p></div></div>`;
  document.querySelectorAll('[data-oauth]').forEach(b => b.onclick = async () => { const { error } = await sb.auth.signInWithOAuth({ provider: b.dataset.oauth, options: { redirectTo: location.origin + location.pathname } }); if (error) toast(error.message, true); });
  $('guest').onclick = guestLogin;
  $('gres').onclick = () => { try { const c = JSON.parse(atob($('gin').value.trim())); if (!c.email || !c.password) throw 0; localStorage.setItem('pkm-guest', JSON.stringify(c)); guestLogin(); } catch { toast('Código inválido.', true); } };
  $('mail').onsubmit = async e => { e.preventDefault(); const { error } = await sb.auth.signInWithOtp({ email: $('email').value.trim(), options: { emailRedirectTo: location.origin + location.pathname } }); if (error) toast(error.message, true); else renderLogin('Pronto! Abra o link que chegou no seu e-mail.'); };
}
const guestCreds = () => { try { return JSON.parse(localStorage.getItem('pkm-guest') || 'null'); } catch { return null; } };
async function guestLogin() {
  const b = $('guest'); if (b) { b.disabled = true; b.textContent = 'Entrando…'; }
  try {
    let c = guestCreds();
    if (!c) {
      const { data, error } = await sb.functions.invoke('guest', { body: {} });
      let r = data; if (error) { try { r = await error.context.json(); } catch { r = null; } }
      if (!r || !r.ok) throw new Error((r && r.error) || 'Não deu pra criar o convidado.');
      c = { email: r.email, password: r.password }; try { localStorage.setItem('pkm-guest', JSON.stringify(c)); } catch {}
    }
    const { error } = await sb.auth.signInWithPassword(c);
    if (error) { try { localStorage.removeItem('pkm-guest'); } catch {} throw error; }
  } catch (e) { toast(e.message || 'Falhou.', true); if (b) { b.disabled = false; b.textContent = 'Jogar como convidado'; } }
}
async function renderCreate() {
  $('app').innerHTML = `<div class="hero"><div class="card"><h1><span class="ball"></span>Novo treinador</h1>
  <p class="muted">Escolha seu nome e seu primeiro parceiro. IVs, natureza e chance de shiny (1/4096) são sorteados agora.</p>
  <label class="f" for="tn">Nome de treinador</label><input id="tn" maxlength="16" placeholder="Ex.: Cuca" autocomplete="nickname">
  <div class="starters">${[[1, 'Bulbasaur', 'grass'], [4, 'Charmander', 'fire'], [7, 'Squirtle', 'water']].map(([s, n, t]) => `<button class="mon" data-st="${s}"><img src="${spr(s)}" alt=""><b>${n}</b>${types([t])}</button>`).join('')}</div>
  <div class="row"><button id="mk" disabled>Começar jornada</button></div><div class="row"><button class="ghost sm" id="out">Sair</button></div></div></div>`;
  let st = 0;
  document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { st = +b.dataset.st; document.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('sel', x === b)); $('mk').disabled = false; });
  $('mk').onclick = async () => { $('mk').disabled = true; const r = await api('create', { name: $('tn').value, starter: st }); if (!r.ok) $('mk').disabled = false; };
  $('out').onclick = () => sb.auth.signOut();
}

/* ================= layout ================= */
const TABS = [
  ['jornada', 'Jornada', 0], ['time', 'Time', 0], ['caixa', 'Caixa', 0], ['dex', 'Pokédex', 0], ['creche', 'Creche', 1], ['loja', 'Loja', 0],
  ['mercado', 'Mercado', 2], ['trocas', 'Trocas', 2], ['pvp', 'PvP', 2], ['raid', 'Raids', 8], ['torre', 'Torre', 1], ['ranking', 'Ranking', 0], ['chat', 'Chat', 0], ['perfil', 'Perfil', 0], ['config', 'Ajustes', 0]];
const ICON = { jornada: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>', time: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><circle cx="12" cy="12" r="3"/>', loja: '<path d="M4 7h16l-1.5 12h-13z"/><path d="M9 7a3 3 0 0 1 6 0"/>', social: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.5 3-6 6-6s6 2.5 6 6M15 20c0-2.5 1.5-4.5 4-4.5"/>', mais: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>' };
const BOTTOM = [['jornada', 'Jornada'], ['time', 'Time'], ['loja', 'Loja'], ['social', 'Social'], ['mais', 'Mais']];
const GROUP = { social: ['mercado', 'trocas', 'pvp', 'raid', 'torre', 'ranking', 'chat'], mais: ['dex', 'creche', 'caixa', 'perfil', 'config'] };
function shell() {
  $('app').innerHTML = `<header class="top"><h1 id="home"><span class="ball"></span>Pokemoon</h1><span class="chip" id="hC"></span><span class="chip" id="hB"></span><span class="chip" id="hF" title="Fragmentos Lendários"></span><span class="chip" id="hN"></span><button class="chip hbtn" id="hSnd" aria-label="Som"></button><button class="chip hbtn" id="hMe" aria-label="Cartão de treinador">👤</button></header>
  <main><div class="layout"><section class="stage"><div class="scene" id="scene"></div><div class="msg" id="msg"></div>
  <div class="act" id="balls"></div><button class="sec filt" id="filt"></button><div class="routes" id="routes"></div></section>
  <section><div class="tabs" id="tabs"></div><div id="tabc"></div></section></div></main>
  <nav class="bottom" id="bnav"></nav>`;
  $('home').onclick = () => go('jornada');
  const sndIco = () => { const p = soundPrefs(), on = p.sfx || p.music; $('hSnd').textContent = on ? '🔊' : '🔇'; $('hSnd').title = on ? 'Som ligado (toque pra desligar)' : 'Som desligado (toque pra ligar)'; };
  sndIco(); $('hSnd').onclick = () => { const p = soundPrefs(), on = !(p.sfx || p.music); setSound('sfx', on); setSound('music', on); resumeAudio(); if (on) sfx('catch'); sndIco(); toast(on ? 'Som e música ligados. Ajuste em Mais → Ajustes.' : 'Som desligado.'); if (tab === 'config') renderTab(true); };
  $('hMe').onclick = () => go('perfil');
  $('filt').onclick = () => ST.me.zone === 'safari' ? safariLeaveModal() : filterModal();
  $('balls').onclick = e => { const b = e.target.closest('[data-ball]'); if (b) api('ball', { ball: b.dataset.ball }); };
  $('routes').onclick = e => { if (e.target.closest('#safariB')) return ST.me.zone === 'safari' ? safariLeaveModal() : safariModal(); const b = e.target.closest('[data-r]'); if (b && !b.disabled) { if (ST.me.zone === 'safari') api('safariLeave').then(() => api('route', { route: +b.dataset.r })); else api('route', { route: +b.dataset.r }); } };
  $('tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) go(b.dataset.tab); };
  $('bnav').onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; const k = b.dataset.b; go(GROUP[k] ? (GROUP[k].includes(tab) ? tab : GROUP[k][0]) : k); };
  $('tabc').onclick = onTabClick;
  $('tabc').onsubmit = onTabSubmit;
  $('tabc').oninput = onTabInput;
}
function go(t) { tab = t; renderTab(true); const tb = document.querySelector(`[data-tab="${t}"]`); tb && tb.scrollIntoView({ inline: 'center', block: 'nearest' }); if (t === 'chat') loadChat(); }
const locked = n => n >= 8 ? (ST ? ST.me.kantoBadges : 0) < 8 : badges() < n;
function render() {
  if (!ST) return; if (!$('scene')) shell();
  const me = ST.me;
  $('hC').textContent = '₽ ' + fmt(me.coins); $('hB').innerHTML = '<span class="ball"></span>' + ballCount(); $('hF').textContent = '✦ ' + me.frag; $('hN').textContent = me.night ? '🌙 Noite' : '☀️ Dia'; $('hN').title = me.night ? 'Das 18h às 6h aparecem Pokémon noturnos' : 'Durante o dia';
  $('balls').innerHTML = BALLS.map(b => `<button class="${me.ball === b.k ? 'pick' : ''}" data-ball="${b.k}" aria-pressed="${me.ball === b.k}"><span class="ball ${b.k}"></span>${me.balls[b.k]}<small>×${b.m}</small></button>`).join('');
  $('filt').textContent = me.zone === 'safari' ? `Zona Safari: ${me.safari} Bolas Safari · toque pra sair` : me.hunt ? `Corrente: ${(byDex(me.hunt))} ×${me.chain}${me.chain >= 11 ? ` (chance de shiny ×${me.chain >= 31 ? 4 : me.chain >= 21 ? 3 : 2})` : ''} · toque pra mudar` : filtTxt();
  const J = ST.journey.flatMap(c => c.routes); let shown = false;
  $('routes').innerHTML = (me.weekend && badges() >= 2 ? `<button class="sec sm ${me.zone === 'safari' ? 'on' : ''}" id="safariB">🦒 Zona Safari${me.zone === 'safari' ? ' · ' + me.safari : ''}</button>` : '') + J.map(r => { if (!r.open && shown) return ''; if (!r.open) shown = true; return `<button class="sec sm ${r.gi === me.route && me.zone !== 'safari' ? 'on' : ''}" data-r="${r.gi}" ${r.open ? '' : 'disabled'}>${r.open ? '' : '🔒 '}${esc(r.n)} · ${r.min}-${r.max}</button>`; }).join('');
  $('tabs').innerHTML = TABS.map(([k, n, b]) => `<button class="sec sm ${k === tab ? 'on' : ''} ${locked(b) ? 'lock' : ''}" data-tab="${k}">${locked(b) ? '🔒 ' : ''}${n}</button>`).join('');
  $('bnav').innerHTML = BOTTOM.map(([k, n]) => `<button data-b="${k}" class="${(GROUP[k] ? GROUP[k].includes(tab) : tab === k) ? 'cur' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>${n}</button>`).join('');
  if (me.scene && me.scene.at !== lastScene) { lastScene = me.scene.at; playScene(me.scene); } else if (!me.scene) staticScene();
  const evo = (me.log || []).filter(l => l.k === 'evo' && l.s1 && l.at > lastEvo).sort((a, b) => a.at - b.at);
  if (lastEvo === 0) lastEvo = Math.max(1, ...(me.log || []).map(l => l.at)); else if (evo.length) { lastEvo = evo[evo.length - 1].at; if (!$('ov')) evoAnim(evo[evo.length - 1]); }
  renderTab(false);
}

/* ================= cena ================= */
const TH = (r, night) => { const R = ST.journey.flatMap(c => c.routes).find(x => x.gi === r); return (r === -1 ? 'safari' : R ? R.th : 'campo') + (night ? ' noite' : ''); };
const byDex = id => { const m = mons().find(x => x.s === id); return m ? m.n : dexNames[id] ? dexNames[id].n : '#' + id; };
function sceneHtml(f, th, label) {
  const hp = (a, b) => { const p = Math.max(0, Math.round(a / b * 100)); return `<div class="bar"><i style="width:${p}%;background:${p > 50 ? 'var(--ok)' : p > 20 ? 'var(--warn)' : 'var(--bad)'}"></i></div>`; };
  const W = f.w || f.b, P = f.p || f.a, wx = weatherOf(label, th.split(' ')[0], th.includes('noite'));
  const B = f.ball ? `<span class="capball ${f.ball.ok ? 'ok' : 'no'}"><span class="ball big ${esc(f.ball.k)}"></span>${f.ball.ok ? `<i class="stars ${f.ball.sh ? 'gold' : ''}">✦ ✦ ✦</i>` : ''}</span>` : '';
  return `${wx ? `<div class="wx ${wx}"></div>` : ''}<div class="plat w"></div><div class="plat p"></div>
  ${W ? `${f.ball ? B : animImg(W.s, W.sh, false, 'spr w', 'sW')}${W.sh && !f.ball ? '<div class="spark"><i>✦</i><i>✦</i><i>✦</i><i>✦</i></div>' : ''}<div class="box w"><b>${shS(W.sh)}${esc(W.n)}</b><span class="lv">Nv ${W.lv}</span>${hp(W.hp, W.max)}</div>` : ''}
  ${P ? `${animImg(P.s, P.sh, true, 'spr p', 'sP')}<div class="box p"><b>${shS(P.sh)}${esc(P.n)}</b><span class="lv">Nv ${P.lv} · ${Math.max(0, P.hp)}/${P.max}</span>${hp(P.hp, P.max)}</div>` : ''}
  <span class="rname">${esc(label)}</span>`;
}
function setScene(f, th, label, live) { const sc = $('scene'); if (!sc) return; sc.className = 'scene ' + th; sc.innerHTML = sceneHtml(f, th, label); $('msg').textContent = f.t || '';
  if (!live) return;
  if (f.fx) { moveFx(sc, f.fx.on === 'p' ? 'p' : 'w', f.fx.t); sfx('hit'); }
  if (f.ball) { sfx('shake'); setTimeout(() => sfx('shake'), 350); setTimeout(() => sfx(f.ball.ok ? (f.ball.sh ? 'shiny' : 'catch') : 'miss'), 750); }
  if (/SHINY apareceu/.test(f.t || '')) sfx('shiny'); }
function staticScene() { const L = team()[0], sf = ST.me.zone === 'safari'; const r = ST.journey.flatMap(c => c.routes).find(x => x.gi === ST.me.route); setScene({ t: sf ? 'Andando pela Zona Safari…' : ST.me.rest > nowS() ? 'Descansando no Centro Pokémon…' : 'Procurando Pokémon na rota…', p: !sf && L ? { s: L.s, sh: L.sh, n: L.n, lv: L.lv, hp: L.hp, max: L.max } : null }, TH(sf ? -1 : ST.me.route, ST.me.night), sf ? 'Zona Safari' : r ? r.n : ''); }
function playScene(sc) {
  clearInterval(playT); let i = 0; const fr = sc.frames, r = ST.journey.flatMap(c => c.routes).find(x => x.gi === sc.route), th = TH(sc.route, sc.night), lab = sc.route === -1 ? 'Zona Safari' : r ? r.n : '';
  const step = () => { if (i >= fr.length) { clearInterval(playT); return; } const prev = fr[i - 1], f = fr[i++]; setScene(f, th, lab, true);
    if (prev && prev.w && f.w && f.w.hp < prev.w.hp) { const e = $('sW'); e && e.classList.add('hit'); } if (prev && prev.p && f.p && f.p.hp < prev.p.hp) { const e = $('sP'); e && e.classList.add('hit'); } };
  step(); playT = setInterval(step, Math.max(450, Math.min(900, 7000 / fr.length)));
}
let replayT = null;
function replay(b) { playBattle({ ...b, log: b.log || [] }, true); }
let lastEvo = 0;
function evoAnim(l) {
  modal(`<div class="evo"><h2>O quê? Está evoluindo!</h2><div class="evobox">${animImg(l.s1, l.sh, false, 'evo1')}${animImg(l.s2, l.sh, false, 'evo2')}</div><p id="evoT" class="muted">…</p><div class="row"><button data-close>Fechar</button></div></div>`);
  sfx('evo'); setTimeout(() => { const t = $('evoT'); if (t) { t.textContent = l.txt; t.className = 'ok'; } }, 2600);
}
function showSummary(s) {
  const h = Math.floor(s.ms / 3600e3), m = Math.floor(s.ms % 3600e3 / 60e3);
  modal(`<h2>Enquanto você estava fora</h2><p class="muted">Seu time treinou por ${h ? h + 'h ' : ''}${m}min.</p>
  <div class="list"><div class="li"><div class="grow"><b>${fmt(s.wins)} vitórias</b><span class="muted">+${fmt(s.coins)}₽ · +${fmt(s.xp)} XP${s.frag ? ' · +' + s.frag + ' fragmentos' : ''}</span></div></div>
  ${s.caught.length ? `<div class="li"><div class="grow"><b>${s.caught.length} capturas</b><div>${s.caught.slice(0, 24).map(c => `<img src="${spr(c.s, c.sh)}" alt="" style="width:40px;height:40px" title="IV ${c.iv}%">`).join('')}</div></div></div>` : ''}
  ${s.hatched.length ? `<div class="li"><div class="grow"><b>${s.hatched.length} ovos chocaram</b><div>${s.hatched.map(c => `<img src="${spr(c.s, c.sh)}" alt="" style="width:40px;height:40px">`).join('')}</div></div></div>` : ''}
  ${s.faints ? `<div class="li"><div class="grow muted">O time desmaiou ${s.faints}× e descansou.</div></div>` : ''}</div>
  <div class="row"><button data-close>Bora!</button></div>`);
}

/* ================= safari e corrente ================= */
function safariModal() {
  modal(`<h2>🦒 Zona Safari</h2><p>Aberta aos sábados e domingos. Aparecem Pokémon raros como Chansey, Kangaskhan, Tauros, Scyther, Pinsir e, com muita sorte, Dratini.</p>
  <p class="muted">Não tem batalha: você joga Bolas Safari direto e o Pokémon pode fugir. A entrada custa 500₽ e dá 30 Bolas Safari. Quando acabarem, você volta pra rota.</p>
  <div class="row"><button id="go" ${ST.me.coins < 500 ? 'disabled' : ''}>Entrar (500₽)</button><button class="sec" data-close>Agora não</button></div>`, e => { if (e.target.id === 'go') { closeM(); api('safari'); } });
}
function safariLeaveModal() {
  modal(`<h2>Sair da Zona Safari?</h2><p>Você ainda tem ${ST.me.safari} Bolas Safari. Se sair agora, elas são perdidas.</p><div class="row"><button id="go">Sair</button><button class="sec" data-close>Continuar na Safari</button></div>`, e => { if (e.target.id === 'go') { closeM(); api('safariLeave'); } });
}

/* ================= filtro ================= */
function filtTxt() { const f = ST.me.filter; if (!f.on) return 'Filtro de captura: só shinies'; if (f.todos) return 'Filtro de captura: todos'; const p = []; if (f.novos) p.push('novos'); if (f.iv > 0) p.push('IV ' + f.iv + '%+'); if (f.raros) p.push('raros'); if (f.nat >= 0) p.push(NAT[f.nat]); return 'Filtro de captura: ' + (p.join(', ') || 'só shinies'); }
function filterModal() {
  const f = ST.me.filter, o = (id, lab, sub, ck) => `<label class="opt" for="${id}"><input type="checkbox" id="${id}" ${ck ? 'checked' : ''}><span><b>${lab}</b><small>${sub}</small></span></label>`;
  const hn = ST.me.hunt ? `<div class="card" style="margin-top:0"><b>Corrente ativa: ${esc(byDex(ST.me.hunt))} ×${ST.me.chain}</b><p class="muted">Enquanto caça, o time só captura essa espécie (e shinies). A cada 10 capturas seguidas a chance de shiny dela aumenta, até ×4 com 31 ou mais. Se um deles fugir, a corrente quebra.</p><button class="sec sm" id="hStop">Parar a corrente</button></div>` : '<p class="muted">Dica: pra caçar shiny, abra um Pokémon e toque em "Caçar esta espécie" pra começar uma corrente.</p>';
  modal(`<h2>Filtro de captura</h2>${hn}<p class="muted">Shinies e lendários são sempre capturados com a melhor bola. Pro resto, o time enfraquece sem derrubar e lança a bola escolhida com o HP abaixo de 30%.</p>
  ${o('fOn', 'Captura automática', 'Desligado: só shinies', f.on)}${o('fNovos', 'Espécies novas', 'Que ainda não estão na sua Pokédex', f.novos)}${o('fRaros', 'Raros da rota', 'Os marcados com estrela, mesmo repetidos', f.raros)}${o('fTodos', 'Pegar todos', 'Ignora as outras regras', f.todos)}
  <label class="opt" for="fIv" style="display:block"><b>IV mínimo: <span id="fIvV">${f.iv ? f.iv + '%' : 'desligado'}</span></b><small class="muted">Pega qualquer um com IV igual ou maior</small><input type="range" id="fIv" min="0" max="100" step="5" value="${f.iv}"></label>
  <label class="f" for="fNat">Natureza específica</label><select id="fNat"><option value="-1">Qualquer</option>${NAT.map((n, i) => `<option value="${i}" ${f.nat === i ? 'selected' : ''}>${n}${natMod(i)[0] > 0 ? ` (+${SL[natMod(i)[0]]}, −${SL[natMod(i)[1]]})` : ''}</option>`).join('')}</select>
  <div class="row"><button id="fOk">Salvar</button><button class="sec" data-close>Cancelar</button></div>`);
  const hs = $('hStop'); if (hs) hs.onclick = () => { closeM(); api('hunt', { species: null }); };
  $('fIv').oninput = e => $('fIvV').textContent = +e.target.value ? e.target.value + '%' : 'desligado';
  $('fOk').onclick = () => { api('filter', { filter: { on: $('fOn').checked, novos: $('fNovos').checked, raros: $('fRaros').checked, todos: $('fTodos').checked, iv: +$('fIv').value, nat: +$('fNat').value } }); closeM(); };
}

/* ================= cartões ================= */
function monCard(m, o = {}) {
  const tag = m.loc === 'dc' ? 'creche' : m.loc === 'market' ? 'à venda' : m.loc === 'trade' ? 'em troca' : m.loc === 'team' && m.obey === false ? 'não obedece' : o.lead ? 'líder' : '';
  const ic = `${m.fav ? '<span class="mi fav" title="Favorito">♥</span>' : ''}${m.lk ? '<span class="mi" title="Com cadeado">🔒</span>' : ''}${m.pk > Date.now() ? '<span class="mi pk" title="Pokérus: XP em dobro">PKRS</span>' : ''}`;
  return `<button class="mon ${m.sh ? 'sh' : ''} ${o.lead ? 'lead' : ''} ${o.sel ? 'sel' : ''}" data-${o.act || 'mon'}="${esc(m.id)}">${o.ord ? `<span class="ord">${o.ord}</span>` : ''}${tag ? `<span class="tag">${tag}</span>` : ''}${ic ? `<span class="mis">${ic}</span>` : ''}<img src="${spr(m.s, m.sh)}" alt="" loading="lazy"><b>${shS(m.sh)}${esc(m.nk || m.n)} ${gS(m.g)}</b><small>${m.nk ? esc(m.n) + ' · ' : ''}Nv ${m.lv} · PdP ${m.pdp}</small>${tierB(m.ivp)}</button>`;
}
function monDetail(id) {
  const m = byId(id); if (!m) return; const [nu, nd] = natMod(m.nat), inT = m.loc === 'team', canMove = ['team', 'box'].includes(m.loc);
  modal(`${animImg(m.s, m.sh, false, 'big')}<h2 style="text-align:center">${shS(m.sh)}${esc(m.nk || m.n)} ${gS(m.g)} ${m.fav ? '<span class="fav">♥</span>' : ''}${m.lk ? ' 🔒' : ''}</h2>${m.nk ? `<p class="muted" style="text-align:center;margin:0">${esc(m.n)}</p>` : ''}
  <p style="text-align:center;margin:4px 0">Nv ${m.lv} · PdP <b>${m.pdp}</b><br>${types(m.t)} ${tierB(m.ivp)}</p>
  <p class="muted" style="text-align:center;margin:0">Natureza ${NAT[m.nat]}${nu > 0 ? ` (+${SL[nu]}, −${SL[nd]})` : ' (neutra)'} · Treinador original: ${esc(m.otn || '?')}${m.ot !== ST.me.uid ? ' (recebido)' : ''}</p>
  <div class="bar xp" title="XP"><i style="width:${Math.min(100, Math.round((m.xp - m.px) / Math.max(1, m.nx - m.px) * 100))}%"></i></div>
  ${m.pk > Date.now() ? '<p class="ok" style="text-align:center;margin:4px 0">Pokérus ativo: XP em dobro</p>' : ''}
  <div class="hexwrap">${ivHex(m.iv)}</div>
  <div class="stats"><span></span><span class="muted">Valor</span><span class="muted">IV</span><span></span>${m.st.map((v, i) => `<span class="${i === nu ? 'up' : i === nd ? 'dn' : ''}">${SL[i]}</span><b>${v}</b><div class="bar"><i style="width:${m.iv[i] / 31 * 100}%;background:${m.iv[i] === 31 ? 'var(--gold)' : 'var(--blue)'}"></i></div><span>${m.iv[i]}/31</span>`).join('')}</div>
  <div class="moves">${m.mv.map(x => `<div><b>${esc(x.n)}</b>${(m.egm || []).map(e => e.replace(/-/g, ' ').toLowerCase()).includes(x.n.toLowerCase()) ? ' <span class="pill" title="Golpe de ovo">ovo</span>' : ''}<br>${types([x.t])} <span class="muted">Poder ${x.p || '?'}</span></div>`).join('')}</div>
  <div class="row"><button class="sec sm" data-a="nick">${m.nk ? 'Mudar apelido' : 'Dar apelido'}</button><button class="sec sm" data-a="fav">${m.fav ? '♥ Desfavoritar' : '♡ Favoritar'}</button><button class="sec sm" data-a="lock">${m.lk ? '🔓 Tirar cadeado' : '🔒 Cadeado'}</button></div>
  <div class="row">${inT && m.pos !== team()[0].pos ? '<button data-a="lead">Tornar líder</button>' : ''}
  ${inT && team().length > 1 ? '<button class="sec" data-a="toBox">Mandar pra caixa</button>' : ''}${m.loc === 'box' && team().length < 6 ? '<button data-a="toTeam">Colocar no time</button>' : ''}
  ${canMove && !locked(1) ? '<button class="sec" data-a="dcPut">Deixar na creche</button>' : ''}${m.loc === 'dc' ? '<button data-a="dcTake">Tirar da creche</button>' : ''}
  ${canMove && (ST.me.items.stone || 0) > 0 ? `<button class="sec" data-a="stone">Usar Pedra (${ST.me.items.stone})</button>` : ''}
  ${canMove && !locked(2) ? '<button class="sec" data-a="sell">Anunciar no mercado</button><button class="sec" data-a="offer">Oferecer em troca</button>' : ''}
  ${ST.me.hunt !== m.s ? '<button class="sec" data-a="hunt">Caçar esta espécie (corrente)</button>' : ''}
  ${canMove && !locked(2) ? '<button class="sec" data-a="wonder">Troca surpresa</button>' : ''}
  ${canMove ? '<button class="ghost" data-a="release">Soltar</button>' : ''}<button class="sec" data-close>Fechar</button></div>`,
  async e => { const a = e.target.closest('[data-a]'); if (!a) return; const k = a.dataset.a;
    if (k === 'sell') return sellModal(m); if (k === 'offer') return offerModal(m);
    if (k === 'hunt') { closeM(); return api('hunt', { species: m.s }).then(r => r.ok && toast(`Corrente de ${m.n} começou!`)); }
    if (k === 'wonder') return wonderModal(m);
    if (k === 'nick') { modal(`<h2>Apelido</h2><input id="nk" maxlength="12" value="${esc(m.nk || '')}" placeholder="${esc(m.n)}"><p class="muted small">Até 12 letras. Deixe vazio pra voltar ao nome da espécie.</p><div class="row"><button id="go">Salvar</button><button class="sec" data-close>Cancelar</button></div>`, async ev => { if (ev.target.id === 'go') { const v = $('nk').value; closeM(); await api('nick', { id: m.id, name: v }); } }); return; }
    if (k === 'fav' || k === 'lock') { await api(k, { id: m.id }); return monDetail(m.id); }
    if (k === 'release') { modal(`<h2>Soltar ${esc(m.n)}?</h2><p>Ele vai embora pra sempre e você recebe ${10 + m.lv * 2}₽. Não dá pra desfazer.</p><div class="row"><button id="yes">Soltar</button><button class="sec" data-close>Cancelar</button></div>`, async ev => { if (ev.target.id === 'yes') { closeM(); await api('release', { id: m.id }); } }); return; }
    closeM(); await api(k, { id: m.id }); });
}

/* ================= abas ================= */
function lockedCard(n, what) { return `<div class="card empty"><span class="ball big"></span><h3>${what}</h3><p class="muted">${n >= 8 ? 'Abre quando você conquistar todas as 8 insígnias de Kanto. Mais cidades chegam nas próximas atualizações.' : `Abre com ${n} insígnia${n > 1 ? 's' : ''}. Vença ${n === 1 ? 'o Brock em Pewter' : 'a Misty em Cerulean'} na aba Jornada.`}</p></div>`; }
let tabCache = '';
function renderTab(force) {
  const tc = $('tabc'); if (!tc || !ST) return;
  const ae = document.activeElement; if (!force && ae && tc.contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName)) return;
  const fn = T[tab] || T.jornada; const h = fn(); if (h == null) return;
  if (force || h !== tabCache) { tabCache = h; tc.innerHTML = h; afterTab(); }
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
}
const T = {};
T.jornada = () => {
  const curReg = (ST.journey.find(c => c.routes.some(r => r.gi === ST.me.route)) || ST.journey[0]).reg;
  let h = `<div class="seg"><button class="sec sm ${jView === 'lista' ? 'on' : ''}" data-jview="lista">Lista</button><button class="sec sm ${jView === 'mapa' ? 'on' : ''}" data-jview="mapa">Mapa</button></div>`;
  if (jView === 'mapa') { const regs = ['kanto', ...(ST.me.johtoOpen ? ['johto'] : [])]; return h + regs.map(rg => `<div class="card"><h3>${rg === 'johto' ? 'Johto' : 'Kanto'}</h3>${regionMap(ST.journey, rg, ST.me.route)}<p class="muted small">Dourado: concluída · vermelho: aberta · cinza: trancada. Toque numa cidade pra ver as rotas.</p></div>`).join(''); }
  if (ST.me.bt) h += `<div class="card btpend"><b>⚔️ Batalha em andamento</b><p class="muted" style="margin:4px 0">${esc(ST.me.bt.title)}${ST.me.bt.who ? ' · contra ' + esc(ST.me.bt.who) : ''}. Ela esperou você escolher o próximo Pokémon.</p><div class="row"><button id="btResume">Continuar</button><button class="ghost sm" id="btQuit">Desistir</button></div></div>`;
  h += '<p class="muted">Capture todos os comuns de uma rota pra chamar o desafiante. Vencendo, a próxima rota abre. Depois das rotas da cidade, o ginásio (sem cura entre as lutas).</p>';
  let lastReg = '';
  const regDone = reg => ST.journey.some(c => c.reg === reg && c.league && c.beat);
  ST.journey.forEach((c, ci) => {
    if (c.reg !== lastReg) { lastReg = c.reg; const done = regDone(c.reg), open = openReg.has(c.reg);
      h += `<div class="spread" style="margin-top:18px"><h2>${c.reg === 'johto' ? 'Johto' : 'Kanto'}${done ? ' <span class="badge">🏆 Campeão</span>' : ''}</h2>${done ? `<button class="sec sm" data-reg="${c.reg}">${open ? 'Recolher' : 'Ver cidades'}</button>` : ''}</div>`;
      if (c.reg === 'johto' && ST.me.johtoOpen) { h += `<p class="muted">Teto de obediência: Pokémon de outras regiões só lutam aqui até o Nv ${ST.region === 'johto' ? ST.cap : 20 + 10 * ST.journey.filter(x => x.reg === 'johto' && x.beat).length}. Ele sobe 10 a cada insígnia de Johto.</p>`;
        if (!ST.me.elm) h += `<div class="card"><h3>Professor Elm</h3><p class="muted">Bem-vindo a Johto! Escolha seu parceiro desta região. Ele sempre obedece aqui.</p><div class="starters">${[[152, 'Chikorita', 'grass'], [155, 'Cyndaquil', 'fire'], [158, 'Totodile', 'water']].map(([x, n, ty]) => `<button class="mon" data-elm="${x}"><img src="${spr(x)}" alt=""><b>${n}</b>${types([ty])}</button>`).join('')}</div></div>`; } if (!c.routes[0].open && c.reg !== 'kanto') h += '<div class="card empty"><span class="ball big"></span><p class="muted">Abre quando você se tornar Campeão de Kanto.</p></div>'; }
    if (!c.routes[0].open) return;
    if (regDone(c.reg) && !openReg.has(c.reg) && !c.routes.some(r => r.gi === ST.me.route)) return;
    if (c.beat && !openCity.has(ci)) { const all = c.routes.flatMap(r => [...r.c, ...r.r, ...(r.nt || [])]), uniq = [...new Set(all)], got = uniq.filter(i => ST.me.caught.includes(i)).length, here = c.routes.find(r => r.gi === ST.me.route);
      h += `<button class="card city spread" data-city="${ci}" style="width:100%;text-align:left;cursor:pointer;color:inherit;font:inherit;min-height:0"><span><b>${esc(c.n)}</b> <span class="badge">${c.league ? '' : badgeSvg(c.reg, ST.journey.filter(x => x.reg === c.reg && !x.league).indexOf(c), true, 'mini')}${esc(c.badge)}</span>${here ? ` <span class="pill">📍 ${esc(here.n)}</span>` : ''}<br><span class="muted small">Concluída · ${got}/${uniq.length} espécies${got === uniq.length ? ' ✦' : ''}</span></span><span class="muted">▸</span></button>`; return; }
    h += `<div class="card city"><h3><span>${esc(c.n)}</span>${c.beat ? `<span class="badge">${c.league ? '' : badgeSvg(c.reg, ST.journey.filter(x => x.reg === c.reg && !x.league).indexOf(c), true, 'mini')}${esc(c.badge)}</span> <button class="sec sm" data-city="${ci}">Recolher</button>` : ''}</h3>`;
    for (const r of c.routes) {
      if (!r.open) { h += `<div class="rt muted">🔒 ${esc(r.n)}</div>`; break; }
      const cc = r.c.filter(i => ST.me.caught.includes(i)).length, rc = r.r.filter(i => ST.me.caught.includes(i)).length;
      const ic = (i, rare) => `<span class="${ST.me.caught.includes(i) ? '' : 'no'} ${rare ? 'rare' : ''}" title="${esc(dexNames[i] ? dexNames[i].n : '')}"><img src="${spr(i)}" alt="" loading="lazy"></span>`;
      h += `<div class="rt ${r.gi === ST.me.route ? 'cur' : ''}"><b>${esc(r.n)}</b> <span class="muted">Nv ${r.min}-${r.max} · comuns ${cc}/${r.c.length}${r.r.length ? ` · raros ${rc}/${r.r.length}` : ''}</span><div class="sp">${r.c.map(i => ic(i, 0)).join('')}${r.r.map(i => ic(i, 1)).join('')}${(r.nt || []).filter(i => !r.c.includes(i) && !r.r.includes(i)).map(i => ic(i, 0).replace('<span class="', '<span title="Aparece à noite" class="night ')).join('')}</div>
      <div class="row">${r.beat ? `<span class="ok">✓ ${esc(r.tr)} vencido</span><button class="sec sm" data-fight="${r.gi}">Revanche</button>` : `<button data-fight="${r.gi}" ${r.ready ? '' : 'disabled'}>${r.ready ? 'Desafiar ' + esc(r.tr) : 'Pegue todos os comuns pra desafiar'}</button>`}${r.gi !== ST.me.route ? `<button class="sec" data-r="${r.gi}">Ir pra rota</button>` : ''}</div></div>`;
    }
    if (c.gymOpen) h += `<div class="rt"><b>${c.league ? '🏆 Elite 4 e Campeão' : 'Ginásio de ' + esc(c.n)}</b><p class="muted" style="margin:4px 0">${c.gym.tr.map(esc).join(' → ')} → <b>${esc(c.gym.leader)}</b>${c.league ? ' · seu time é curado entre cada luta' : ''}${c.beat ? ` · revanche com Nv +${c.beat * 10}` : ''}</p><div class="row"><button data-gym="${ci}">${c.beat ? 'Revanche ' + c.beat : c.league ? 'Desafiar a Elite 4' : 'Entrar no ginásio'}</button></div></div>`;
    h += '</div>';
  });
  if (badges() >= 8) h += `<div class="card spread"><div><h3>Lendários</h3><p class="muted" style="margin:4px 0 0">Agora eles aparecem nas Raids. Você tem ${ST.me.items.ticket || 0} ticket(s).</p></div><button class="sm" data-tab="raid">Ir pras Raids</button></div>`;
  if (ST.journey.every(c => c.beat)) h += '<div class="card"><b>Você zerou tudo o que existe até agora!</b><p class="muted">Mais cidades de Kanto chegam nas próximas atualizações. Até lá: revanches (+10 níveis cada), caça de shiny, IV perfeito na creche, raids e PvP.</p></div>';
  h += `<div class="card log"><h3>Diário</h3><ul>${ST.me.log.map(l => `<li class="k-${esc(l.k)}">${esc(l.txt)} <span class="muted small">· ${ago(l.at)}</span></li>`).join('') || '<li class="muted">Nada ainda.</li>'}</ul></div>`;
  return h;
};
let tSel = null, pcQ = { q: '', sort: 'pdp', mode: 'move' };
T.time = () => {
  const t = team(), dis = t.filter(m => m.obey === false).length, sel = tSel && t.find(m => m.id === tSel) ? tSel : (tSel = null);
  let pc = mons().filter(m => m.loc === 'box'); const nBox = pc.length;
  if (pcQ.q) pc = pc.filter(m => (m.nk || m.n).toLowerCase().includes(pcQ.q.toLowerCase()) || m.n.toLowerCase().includes(pcQ.q.toLowerCase()));
  pc.sort((a, b) => pcQ.sort === 'iv' ? b.ivp - a.ivp : pcQ.sort === 'lv' ? b.lv - a.lv : pcQ.sort === 'dex' ? a.s - b.s : pcQ.sort === 'sh' ? (b.sh - a.sh) || b.pdp - a.pdp : b.pdp - a.pdp);
  const slots = Array.from({ length: 6 }, (_, i) => { const m = t[i]; if (!m) return `<div class="slot empty"><span>+</span><small>vazio</small></div>`;
    return `<button class="slot ${m.sh ? 'sh' : ''} ${sel === m.id ? 'sel' : ''} ${m.obey === false ? 'dis' : ''}" data-tslot="${esc(m.id)}">${i === 0 ? '<span class="lead">líder</span>' : ''}<img src="${spr(m.s, m.sh)}" alt=""><b>${esc(m.nk || m.n)}</b><small>Nv ${m.lv}</small></button>`; }).join('');
  const sm = sel && byId(sel), si = sel ? t.findIndex(m => m.id === sel) : -1;
  return `<div class="card teamb"><div class="spread"><h3>Seu time <span class="muted">${t.length}/6</span></h3><button class="sec sm" id="tBest" title="Coloca os 6 de maior PdP que obedecem">⚡ Melhor time</button></div>
  <div class="tslots">${slots}</div>
  ${sm ? `<div class="tbar"><b>${esc(sm.nk || sm.n)}</b><div class="row"><button class="sec sm" data-tmv="-1" ${si <= 0 ? 'disabled' : ''} aria-label="Mover pra esquerda">◀</button><button class="sec sm" data-tmv="1" ${si >= t.length - 1 ? 'disabled' : ''} aria-label="Mover pra direita">▶</button>${si > 0 ? '<button class="sec sm" id="tLead">Líder</button>' : ''}<button class="sec sm" id="tOut" ${t.length <= 1 ? 'disabled' : ''}>Pro PC</button><button class="sec sm" id="tInfo">Detalhes</button></div><p class="muted small">Toque num Pokémon do PC abaixo pra trocar com ${esc(sm.nk || sm.n)}.</p></div>`
    : `<p class="muted small" style="margin:8px 0 0">Toque num do time pra mover, tornar líder ou mandar pro PC. Toque num do PC pra ${t.length < 6 ? 'colocar no time' : 'escolher quem sai'}.</p>`}
  ${dis ? `<p class="muted small" style="margin:6px 0 0"><b>${dis} não obedece${dis > 1 ? 'm' : ''} aqui</b> (riscado): Pokémon de outra região acima do Nv ${ST.cap} ficam de fora. O teto sobe 10 níveis por insígnia desta região.</p>` : ''}</div>
  <div class="card"><div class="spread"><h3>PC <span class="muted">${nBox}</span></h3><div class="seg"><button class="sec sm ${pcQ.mode === 'move' ? 'on' : ''}" data-pcm="move">Tocar = mover</button><button class="sec sm ${pcQ.mode === 'info' ? 'on' : ''}" data-pcm="info">Tocar = ver</button></div></div>
  <div class="toolbar"><input id="pq" placeholder="Buscar no PC" value="${esc(pcQ.q)}"><select id="ps">${[['pdp', 'Maior PdP'], ['iv', 'Maior IV'], ['lv', 'Maior nível'], ['dex', 'Nº da Pokédex'], ['sh', 'Shinies primeiro']].map(([k, n]) => `<option value="${k}" ${pcQ.sort === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
  ${nBox ? `<div class="grid">${pc.map(m => monCard(m, { act: pcQ.mode === 'move' ? 'pcmon' : 'mon' })).join('') || '<p class="muted">Nada encontrado.</p>'}</div>` : '<p class="muted">O PC está vazio. Capturas com o time cheio vêm pra cá.</p>'}</div>`;
};
async function setTeam(ids) {
  const before = mons().map(m => [m, m.loc, m.pos]);
  mons().forEach(m => { if (m.loc === 'team' && !ids.includes(m.id)) m.loc = 'box'; }); ids.forEach((id, i) => { const m = byId(id); if (m) { m.loc = 'team'; m.pos = i; } });
  renderTab(true);
  const r = await api('setTeam', { ids }); if (!r.ok) { before.forEach(([m, l, p]) => { m.loc = l; m.pos = p; }); renderTab(true); }
  return r;
}
function bestTeam() {
  const pool = mons().filter(m => ['team', 'box'].includes(m.loc) && m.obey !== false && !(m.rg && m.rg !== ST.region && m.lv > ST.cap)).sort((a, b) => b.pdp - a.pdp).slice(0, 6);
  if (!pool.length) return toast('Nenhum Pokémon disponível.', true);
  const cur = team()[0], ids = pool.map(m => m.id); if (cur && ids.includes(cur.id)) { ids.splice(ids.indexOf(cur.id), 1); ids.unshift(cur.id); }
  setTeam(ids).then(r => r.ok && toast('Time montado com os mais fortes!'));
}
let boxQ = { q: '', sort: 'pdp', sh: false }, dexReg = 'kanto', openCity = new Set(), openReg = new Set(), selMode = false, selIds = new Set(), jView = 'lista';
T.caixa = () => {
  let l = mons().filter(m => m.loc !== 'team'); const all = l.length;
  if (boxQ.q) l = l.filter(m => m.n.toLowerCase().includes(boxQ.q.toLowerCase())); if (boxQ.sh) l = l.filter(m => m.sh);
  l.sort((a, b) => boxQ.sort === 'iv' ? b.ivp - a.ivp : boxQ.sort === 'lv' ? b.lv - a.lv : boxQ.sort === 'dex' ? a.s - b.s : b.pdp - a.pdp);
  return `<p class="muted">${owned().length} Pokémon · ${owned().filter(m => m.sh).length} shiny</p><div class="toolbar"><input id="bq" placeholder="Buscar espécie" value="${esc(boxQ.q)}"><select id="bs"><option value="pdp">Maior PdP</option><option value="iv" ${boxQ.sort === 'iv' ? 'selected' : ''}>Maior IV</option><option value="lv" ${boxQ.sort === 'lv' ? 'selected' : ''}>Maior nível</option><option value="dex" ${boxQ.sort === 'dex' ? 'selected' : ''}>Nº da Pokédex</option></select><label class="opt" style="border:0;padding:0"><input type="checkbox" id="bsh" ${boxQ.sh ? 'checked' : ''}><span>Só shinies</span></label></div>
  <div class="row">${selMode ? `<button id="selAll" class="sec sm">Selecionar todos da busca</button><button id="selGo" class="sm" ${selIds.size ? '' : 'disabled'}>Soltar ${selIds.size} (+${fmt([...selIds].map(byId).filter(Boolean).reduce((a, m) => a + 10 + m.lv * 2, 0))}₽)</button><button id="selOff" class="ghost sm">Cancelar</button>` : '<button id="selOn" class="sec sm">Soltar vários</button>'}</div>
  ${selMode ? '<p class="muted small">Toque nos Pokémon pra marcar. Favoritos (♥), com cadeado (🔒) e do time de PvP não são soltos.</p>' : ''}
  ${all ? `<div class="grid">${l.map(m => monCard(m, selMode ? { act: 'pickrel', sel: selIds.has(m.id) } : {})).join('') || '<p class="muted">Nada encontrado.</p>'}</div>` : '<div class="card empty"><span class="ball big"></span><p>Sua caixa está vazia. Capturas com o time cheio vêm pra cá.</p></div>'}`;
};
T.dex = () => {
  if (!Object.keys(dexNames).length && !T.dex.asked) { T.dex.asked = 1; api('dex', {}, true).then(r => { if (r.dex) { dexNames = r.dex; renderTab(true); } }); }
  const c = ST.me.caught, s = ST.me.seen, J = dexReg === 'johto' && ST.me.johtoOpen, a0 = J ? 152 : 1, a1 = J ? 251 : 151, got = J ? ST.me.johto : ST.me.kanto, tot = J ? 99 : 150;
  let h = `${ST.me.johtoOpen ? `<div class="seg"><button class="sec sm ${!J ? 'on' : ''}" data-dexr="kanto">Kanto</button><button class="sec sm ${J ? 'on' : ''}" data-dexr="johto">Johto</button></div>` : ''}<p class="muted">${J ? 'Johto' : 'Kanto'}: <b>${got}/${tot}</b> capturados${got >= tot ? ' · Shiny Charm ativo (+2/4096)' : ` · capture ${tot} pra ganhar o Shiny Charm (${J ? 'Celebi' : 'Mew'} é de evento e não conta)`}</p><div class="bar big xp"><i style="width:${got / tot * 100}%"></i></div><div class="dex">`;
  for (let i = a0; i <= a1; i++) { const k = c.includes(i) ? 'c' : s.includes(i) ? 'seen' : 'no'; h += `<div class="${k}" data-dex="${k === 'no' ? '' : i}" style="cursor:${k === 'no' ? 'default' : 'pointer'}"><img src="${spr(i)}" alt="" loading="lazy"><br>#${String(i).padStart(3, '0')}<br><b>${k === 'no' ? '???' : esc(dexNames[i] ? dexNames[i].n : '…')}</b></div>`; }
  return h + '</div>';
};
T.creche = () => {
  if (locked(1)) return lockedCard(1, 'Creche');
  const dc = mons().filter(m => m.loc === 'dc').sort((a, b) => a.pos - b.pos), now = nowS(), eggs = ST.me.eggs || [];
  const slot = m => m ? monCard(m) : '<div class="mon"><p class="muted" style="margin:36px 0">Vazio</p></div>';
  let st = 'Coloque um macho e uma fêmea do mesmo grupo de ovo, ou qualquer um com um Ditto. Toque num Pokémon da caixa e escolha "Deixar na creche".';
  if (dc.length === 2) st = eggs.length >= 4 ? 'Incubadora cheia: o próximo ovo espera vaga.' : ST.me.coins < EGG_FEE ? `Faltam moedas: cada ovo custa ${EGG_FEE}₽.` : ST.me.dcNext ? `Próximo ovo em ${mmss(ST.me.dcNext - now)}${dc[0].ot !== dc[1].ot ? ' · Masuda ativo ✨' : ''}` : 'Esses dois não estão se entendendo (veja sexo e grupo de ovo).';
  return `<div class="card"><h3>Creche</h3><p class="muted">A cada ${LAY_MS / 60000} min sai um ovo (${EGG_FEE}₽ cada). O filhote herda ${ST.me.items.knot ? 5 : 3} IVs dos pais${ST.me.items.ever ? ' e a natureza do Pai 1' : ''}. Pais de treinadores diferentes ativam o Método Masuda (shiny ×6).</p>
  <div class="pair">${slot(dc[0])}${slot(dc[1])}</div><div class="msg">${esc(st)}</div>
  ${dc.length < 2 ? `<label class="f" for="dcSel">Escolher da caixa ou do time</label><select id="dcSel">${owned().filter(m => m.loc !== 'dc').sort((a, b) => b.ivp - a.ivp).map(m => `<option value="${esc(m.id)}">${m.sh ? '★ ' : ''}${esc(m.n)} ${m.g === 'F' ? '♀' : m.g === 'M' ? '♂' : ''} Nv ${m.lv} · IV ${m.ivp}%</option>`).join('')}</select><div class="row"><button id="dcIn">Deixar na creche</button></div>` : ''}</div>
  <div class="card"><h3>Incubadora (${eggs.length}/4)</h3><p class="muted">Cada ovo leva ${HATCH_MS / 60000} minutos pra chocar, mesmo com o app fechado.</p>
  ${eggs.length ? eggs.map(e => `<div class="egg"><div class="e"></div><div style="flex:1"><b>Ovo de ${esc(e.par.join(' + '))}</b><div class="muted">Choca em ${mmss(e.ready - now)}${e.masuda ? ' · Masuda ' + e.rolls + '/4096' : ''}</div><div class="bar xp"><i style="width:${Math.min(100, Math.round((1 - (e.ready - now) / HATCH_MS) * 100))}%"></i></div></div></div>`).join('') : '<p class="muted">Nenhum ovo ainda.</p>'}</div>`;
};
T.loja = () => `<p class="muted">Você tem <b>${fmt(ST.me.coins)}₽</b>.</p>` + BALLS.map(b => `<div class="card shop"><div><span class="ball ${b.k}"></span><div><b>${b.n}</b><div class="muted">Você tem ${ST.me.balls[b.k]} · chance ×${b.m}</div></div></div><div class="row" style="margin:0;flex:none">${[1, 10].map(q => `<button class="sm" data-buy="${b.k}" data-q="${q}" ${ST.me.coins < b.p * q ? 'disabled' : ''}>${q}× ${fmt(b.p * q)}₽</button>`).join('')}</div></div>`).join('')
  + Object.entries(ITEMS).map(([k, it]) => { const have = ST.me.items[k] || 0; return `<div class="card shop"><div><div><b>${it.n}</b><div class="muted">${it.d}${it.stack ? ' · você tem ' + have : have ? ' · você já tem' : ' · item permanente'}</div></div></div>${!it.stack && have ? '<span class="ok">✓</span>' : !it.p ? '<span class="pill">Raríssimo: só em raids</span>' : `<button class="sm" data-buy="${k}" data-q="1" ${ST.me.coins < it.p || (it.b && locked(it.b)) ? 'disabled' : ''}>${fmt(it.p)}₽</button>`}</div>`; }).join('')
  + `<div class="card"><b>Fragmentos Lendários: ${ST.me.frag}</b><div class="muted">Caem às vezes ao vencer nas rotas e nas raids. ${FRAG_PER_TICKET} viram 1 Ticket de Raid (aba Raids).</div></div>`;

/* ---- multijogador (dados lidos direto do banco) ---- */
const cache = {}; const stale = (k, ms) => !cache[k] || Date.now() - cache[k].at > ms;
async function q(k, fn, ms = 15000) { if (!stale(k, ms)) return cache[k].v; const v = await fn(); cache[k] = { at: Date.now(), v }; return v; }
function lazy(key, loader, view, ms) { if (stale(key, ms)) { (cache[key] ? Promise.resolve() : Promise.resolve()).then(() => q(key, loader, ms)).then(() => tab && renderTab(true)).catch(e => toast(e.message, true)); if (!cache[key]) return '<div class="card empty"><span class="ball big spin"></span><p class="muted">Carregando…</p></div>'; } return view(cache[key].v); }
const inval = (...k) => k.forEach(x => delete cache[x]);
let mk = { q: '', sh: false, sort: 'new' };
T.mercado = () => {
  if (locked(2)) return lockedCard(2, 'Mercado');
  return lazy('market', async () => { const { data, error } = await sb.from('market').select('*').eq('status', 'open').order('id', { ascending: false }).limit(200); if (error) throw error; const { data: hist } = await sb.from('market').select('*').neq('status', 'open').or(`seller.eq.${ST.me.uid},buyer.eq.${ST.me.uid}`).order('id', { ascending: false }).limit(20); return { open: data, hist: hist || [] }; }, d => {
    let l = d.open.filter(x => x.seller !== ST.me.uid); const mine = d.open.filter(x => x.seller === ST.me.uid);
    if (mk.q) l = l.filter(x => x.snapshot.n.toLowerCase().includes(mk.q.toLowerCase())); if (mk.sh) l = l.filter(x => x.shiny);
    l.sort((a, b) => mk.sort === 'price' ? a.price - b.price : mk.sort === 'iv' ? b.ivp - a.ivp : mk.sort === 'pdp' ? b.pdp - a.pdp : b.id - a.id);
    const row = (x, own) => `<div class="li"><img src="${spr(x.species, x.shiny)}" alt=""><div class="grow"><b>${shS(x.shiny)}${esc(x.snapshot.n)} ${gS(x.snapshot.g)} · Nv ${x.snapshot.lv}</b><span class="muted small">${tierB(x.ivp)} PdP ${x.pdp} · ${NAT[x.snapshot.nat]} · ${own ? 'seu anúncio' : 'de ' + esc(x.seller_name)}</span></div>${own ? `<button class="sec sm" data-unlist="${x.id}">Retirar</button>` : `<button class="sm" data-buylist="${x.id}" ${ST.me.coins < x.price ? 'disabled' : ''}>${fmt(x.price)}₽</button>`}</div>`;
    return `<p class="muted">Compre e venda Pokémon com moedas do jogo. O vendedor recebe o valor menos 7% de taxa. Pra anunciar, toque num Pokémon seu e escolha "Anunciar no mercado".</p>
    <div class="toolbar"><input id="mq" placeholder="Buscar espécie" value="${esc(mk.q)}"><select id="ms"><option value="new">Mais recentes</option><option value="price" ${mk.sort === 'price' ? 'selected' : ''}>Menor preço</option><option value="iv" ${mk.sort === 'iv' ? 'selected' : ''}>Maior IV</option><option value="pdp" ${mk.sort === 'pdp' ? 'selected' : ''}>Maior PdP</option></select><label class="opt" style="border:0;padding:0"><input type="checkbox" id="msh" ${mk.sh ? 'checked' : ''}><span>Só shinies</span></label></div>
    ${mine.length ? `<div class="card"><h3>Seus anúncios</h3><div class="list">${mine.map(x => row(x, 1)).join('')}</div></div>` : ''}
    <div class="card"><div class="spread"><h3>À venda (${l.length})</h3><button class="sec sm" data-refresh="market">Atualizar</button></div><div class="list">${l.map(x => row(x)).join('') || '<p class="muted">Nada à venda agora.</p>'}</div></div>
    ${d.hist.length ? `<div class="card"><h3>Seu histórico</h3><div class="list">${d.hist.map(x => `<div class="li"><img src="${spr(x.species, x.shiny)}" alt=""><div class="grow"><b>${esc(x.snapshot.n)}</b><span class="muted small">${x.status === 'sold' ? (x.seller === ST.me.uid ? `vendido pra ${esc(x.buyer_name)} por ${fmt(x.price)}₽` : `comprado de ${esc(x.seller_name)} por ${fmt(x.price)}₽`) : 'anúncio retirado'} · ${ago(x.closed_at || x.created_at)}</span></div></div>`).join('')}</div></div>` : ''}`;
  }, 20000);
};
function sellModal(m) {
  modal(`<h2>Anunciar ${esc(m.n)}</h2><p class="muted">${tierB(m.ivp)} PdP ${m.pdp}. Você recebe o valor menos 7% quando alguém comprar. Pode retirar o anúncio quando quiser.</p><label class="f" for="pr">Preço (₽)</label><input id="pr" type="number" inputmode="numeric" min="10" value="${Math.max(100, m.pdp * 5 + (m.sh ? 20000 : 0))}"><div class="row"><button id="go">Anunciar</button><button class="sec" data-close>Cancelar</button></div>`,
    async e => { if (e.target.id !== 'go') return; const price = +$('pr').value; closeM(); const r = await api('list', { id: m.id, price }); if (r.ok) { inval('market'); toast('Anunciado!'); } });
}
T.trocas = () => {
  if (locked(2)) return lockedCard(2, 'Trocas');
  return lazy('trades', async () => { const { data, error } = await sb.from('trades').select('*').order('id', { ascending: false }).limit(50); if (error) throw error; return data; }, d => {
    const inc = d.filter(t => t.status === 'open' && t.to_user === ST.me.uid), out = d.filter(t => t.status === 'open' && t.from_user === ST.me.uid), old = d.filter(t => t.status !== 'open').slice(0, 15);
    const mini = s => s ? `<span class="pill"><img src="${spr(s.s, s.sh)}" alt="" style="width:28px;height:28px;image-rendering:pixelated">${shS(s.sh)}${esc(s.n)} Nv ${s.lv} · IV ${s.ivp}%</span>` : '<span class="muted">você escolhe</span>';
    const wd = cache.wonder ? cache.wonder.v : null; if (!wd) q('wonder', async () => { const { data } = await sb.from('wonder').select('*').order('id', { ascending: false }).limit(20); return data || []; }, 15000).then(() => renderTab(true));
    const wcard = `<div class="card"><h3>Troca surpresa</h3><p class="muted">Mande um Pokémon e receba um aleatório de outro treinador. Abra um Pokémon e toque em "Troca surpresa".</p>${(wd || []).filter(x => x.status === 'open').map(x => `<div class="li"><img src="${spr(x.snap.s, x.snap.sh)}" alt=""><div class="grow"><b>${esc(x.snap.n)} na fila</b><span class="muted small">esperando outro treinador · ${ago(x.created_at)}</span></div><button class="sec sm" data-wcancel="${x.id}">Tirar</button></div>`).join('')}${(wd || []).filter(x => x.status === 'done').slice(0, 8).map(x => `<div class="li"><img src="${spr(x.got_snap.s, x.got_snap.sh)}" alt=""><div class="grow"><b>Recebeu ${shS(x.got_snap.sh)}${esc(x.got_snap.n)}</b><span class="muted small">de ${esc(x.partner_name)} em troca de ${esc(x.snap.n)} · ${ago(x.closed_at)}</span></div></div>`).join('')}</div>`;
    return wcard + `<p class="muted">Troque Pokémon direto com um amigo. Pokémon recebidos guardam o treinador original e ativam o Método Masuda na creche. Pra oferecer, toque num Pokémon seu e escolha "Oferecer em troca".</p>
    <div class="card"><div class="spread"><h3>Recebidas (${inc.length})</h3><button class="sec sm" data-refresh="trades">Atualizar</button></div>${inc.map(t => `<div class="rt"><b>${esc(t.from_name)}</b> oferece ${mini(t.offer_snap)}<div class="muted small">em troca de ${mini(t.want_snap)}</div><div class="row"><button class="sm" data-accept="${t.id}" data-want="${t.want_id ? 1 : 0}">Aceitar</button><button class="sec sm" data-decline="${t.id}">Recusar</button></div></div>`).join('') || '<p class="muted">Nenhuma proposta.</p>'}</div>
    <div class="card"><h3>Enviadas (${out.length})</h3>${out.map(t => `<div class="rt">Pra <b>${esc(t.to_name)}</b>: ${mini(t.offer_snap)} por ${mini(t.want_snap)}<div class="row"><button class="sec sm" data-tcancel="${t.id}">Cancelar</button></div></div>`).join('') || '<p class="muted">Nenhuma.</p>'}</div>
    ${old.length ? `<div class="card"><h3>Histórico</h3>${old.map(t => `<div class="rt small">${esc(t.from_name)} → ${esc(t.to_name)}: ${esc(t.offer_snap.n)} · <b>${({ done: 'concluída', declined: 'recusada', cancelled: 'cancelada' })[t.status]}</b> · ${ago(t.closed_at || t.created_at)}</div>`).join('')}</div>` : ''}`;
  }, 15000);
};
async function trainers() { return q('trainers', async () => { const { data } = await sb.from('profiles').select('id,name,elo,pvp_w,pvp_l,shinies,dex,best_pdp,badges,avatar,defense,created_at,tower').order('elo', { ascending: false }).limit(200); return data || []; }, 30000); }
async function offerModal(m) {
  const list = (await trainers()).filter(t => t.id !== ST.me.uid);
  if (!list.length) return toast('Ainda não tem outros treinadores.', true);
  modal(`<h2>Oferecer ${esc(m.n)}</h2><label class="f" for="tTo">Pra quem</label><select id="tTo">${list.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select>
  <label class="f" for="tW">O que você quer em troca (opcional)</label><select id="tW"><option value="">Deixar o amigo escolher</option></select>
  <div class="row"><button id="go">Enviar proposta</button><button class="sec" data-close>Cancelar</button></div>`, async e => {
    if (e.target.id !== 'go') return; const to = $('tTo').value, want = $('tW').value || null; closeM(); const r = await api('tradeOffer', { id: m.id, to, want }); if (r.ok) { inval('trades'); toast('Proposta enviada!'); } });
  const fill = async () => { const { data } = await sb.from('pokemon').select('id,species,data,pdp,ivp,shiny,loc').eq('owner', $('tTo').value).in('loc', ['team', 'box']).order('pdp', { ascending: false }).limit(120); $('tW').innerHTML = '<option value="">Deixar o amigo escolher</option>' + (data || []).map(p => `<option value="${p.id}">${p.shiny ? '★ ' : ''}${esc(dexNames[p.species] ? dexNames[p.species].n : '#' + p.species)} Nv ${p.data.lv} · IV ${p.ivp}%</option>`).join(''); };
  $('tTo').onchange = fill; fill();
}
function wonderModal(m) {
  modal(`<h2>Troca surpresa</h2><p>Você manda <b>${esc(m.n)}</b> e recebe um Pokémon aleatório de outro treinador. Se ninguém estiver na fila agora, ele espera até alguém mandar um.</p><p class="muted">Pokémon recebidos são de outro treinador, então ativam o Método Masuda na creche. Não dá pra escolher o que vem.</p>
  <div class="row"><button id="go">Mandar ${esc(m.n)}</button><button class="sec" data-close>Cancelar</button></div>`, async e => {
    if (e.target.id !== 'go') return; closeM(); const r = await api('wonder', { id: m.id }); if (!r.ok) return; inval('wonder');
    const w = r.wonder || {}; if (w.got) modal(`<div style="text-align:center"><h2>Você recebeu!</h2><img class="big" src="${spr(w.got.s, w.got.sh)}" alt=""><h2>${shS(w.got.sh)}${esc(w.got.n)} ${gS(w.got.g)}</h2><p>Nv ${w.got.lv} · ${tierB(w.got.ivp)} · Treinador original: ${esc(w.got.otn)}</p></div><div class="row"><button data-close>Oba!</button></div>`);
    else toast(`${m.n} entrou na fila da troca surpresa.`); });
}
function giveModal(tid) {
  modal(`<h2>O que você dá em troca?</h2><select id="gv">${owned().filter(m => m.loc !== 'dc').sort((a, b) => b.pdp - a.pdp).map(m => `<option value="${m.id}">${m.sh ? '★ ' : ''}${esc(m.n)} Nv ${m.lv} · IV ${m.ivp}%</option>`).join('')}</select><div class="row"><button id="go">Trocar</button><button class="sec" data-close>Cancelar</button></div>`,
    async e => { if (e.target.id !== 'go') return; const give = $('gv').value; closeM(); const r = await api('tradeAnswer', { trade: tid, accept: true, give }); if (r.ok) { inval('trades'); toast('Troca feita!'); } });
}
let pvpPick = [], pvpTarget = null;
T.pvp = () => {
  if (locked(2)) return lockedCard(2, 'PvP');
  const def = ST.me.defense.map(byId).filter(Boolean);
  return lazy('trainers', trainers, list => {
    const opp = list.filter(t => t.id !== ST.me.uid && (t.defense || []).length >= 4);
    let h = `<div class="card"><div class="spread"><h3>Seu time de defesa (${def.length}/6)</h3><span class="pill">${ST.me.elo} pts · ${ST.me.pvp[0]}V ${ST.me.pvp[1]}D</span></div><p class="muted">Quem te desafia vê esses 6 e escolhe 4; os seus 4 são escolhidos por vantagem de tipo.</p>${def.length ? `<div class="grid">${def.map(m => monCard(m)).join('')}</div>` : ''}<div class="row"><button class="sec" id="defEdit">Escolher os 6</button></div></div>`;
    h += `<div class="card"><div class="spread"><h3>Desafiar</h3><button class="sec sm" data-refresh="trainers">Atualizar</button></div>${opp.map(t => `<div class="rank"><span class="n">${t.elo}</span><img src="${spr(t.avatar)}" alt=""><div><b data-prof="${t.id}" style="cursor:pointer">${esc(t.name)}</b><div class="muted small">${t.pvp_w}V ${t.pvp_l}D · ${t.badges} insígnias</div></div><button class="sm" data-chal="${t.id}">Desafiar</button></div>`).join('') || '<p class="muted">Ninguém montou um time de defesa ainda.</p>'}</div>`;
    h += `<div class="card"><h3>Últimas batalhas</h3><div id="bhist" class="list"><p class="muted">Carregando…</p></div></div>`;
    return h;
  }, 30000);
};
async function challenge(tid) {
  const t = (await trainers()).find(x => x.id === tid); if (!t) return;
  const { data } = await sb.from('pokemon').select('id,species,data,pdp,ivp,shiny').in('id', t.defense || []).eq('owner', tid);
  pvpPick = []; pvpTarget = tid;
  const draw = () => modal(`<h2>Desafiar ${esc(t.name)}</h2><p class="muted">Time de defesa dele:</p><div class="sp">${(data || []).map(p => `<span title="Nv ${p.data.lv}"><img src="${spr(p.species, p.shiny)}" alt=""></span>`).join('')}</div>
    <p class="muted">Escolha 4 dos seus, na ordem de entrada:</p><div class="grid">${owned().filter(m => m.loc !== 'dc').sort((a, b) => b.pdp - a.pdp).slice(0, 30).map(m => { const k = pvpPick.indexOf(m.id); return monCard(m, { act: 'pk', sel: k >= 0, ord: k >= 0 ? k + 1 : 0 }); }).join('')}</div>
    <div class="row"><button id="go" ${pvpPick.length === 4 ? '' : 'disabled'}>Batalhar!</button><button class="sec" data-close>Cancelar</button></div>`, async e => {
    const b = e.target.closest('[data-pk]'); if (b) { const id = b.dataset.pk; pvpPick = pvpPick.includes(id) ? pvpPick.filter(x => x !== id) : pvpPick.length < 4 ? [...pvpPick, id] : pvpPick; return draw(); }
    if (e.target.id === 'go') { closeM(); const r = await api('pvp', { target: tid, pick: pvpPick }); if (r.ok) inval('trainers', 'battles'); } });
  draw();
}
function defenseModal() {
  let sel = [...ST.me.defense];
  const draw = () => modal(`<h2>Time de defesa</h2><p class="muted">Escolha de 4 a 6 (${sel.length}/6).</p><div class="grid">${owned().filter(m => m.loc !== 'dc').sort((a, b) => b.pdp - a.pdp).slice(0, 40).map(m => monCard(m, { act: 'ds', sel: sel.includes(m.id) })).join('')}</div><div class="row"><button id="go" ${sel.length >= 4 ? '' : 'disabled'}>Salvar</button><button class="sec" data-close>Cancelar</button></div>`, async e => {
    const b = e.target.closest('[data-ds]'); if (b) { const id = b.dataset.ds; sel = sel.includes(id) ? sel.filter(x => x !== id) : sel.length < 6 ? [...sel, id] : sel; return draw(); }
    if (e.target.id === 'go') { closeM(); const r = await api('defense', { ids: sel }); if (r.ok) { inval('trainers'); toast('Time de defesa salvo!'); } } });
  draw();
}
T.raid = () => {
  if (locked(8)) return lockedCard(8, 'Raids');
  const t = ST.me.items.ticket || 0, fr = ST.me.frag;
  const stars = n => '★'.repeat(n);
  const card = R => `<div class="li"><img src="${spr(R.id)}" alt=""><div class="grow"><b>${esc(dexNames[R.id] ? dexNames[R.id].n : R.k[0].toUpperCase() + R.k.slice(1))} ${R.leg ? '<span class="badge">Lendário</span>' : ''}</b><span class="muted small"><span class="star">${stars(R.tier)}</span> · Nv ${R.lv}${R.open ? '' : ' · precisa das 8 insígnias de ' + (R.reg === 'johto' ? 'Johto' : 'Kanto')}</span></div>${R.open ? `<button class="sm" data-raid="${R.k}" ${t ? '' : 'disabled'}>Enfrentar</button>` : '<span class="muted">🔒</span>'}</div>`;
  return `<div class="card"><div class="spread"><div><h3>Raids</h3><p class="muted" style="margin:4px 0 0">Enfrente um chefe forte com o seu time. Vencendo, você tem 5 Bolas de Raid pra tentar a captura. Shiny na chance normal.</p></div></div>
  <div class="row"><span class="pill">🎟️ ${t} ticket${t === 1 ? '' : 's'}</span><span class="pill">✦ ${fr} fragmentos</span></div>
  <div class="row"><button class="sec sm" id="fragT" ${fr >= FRAG_PER_TICKET ? '' : 'disabled'}>Trocar ${FRAG_PER_TICKET} fragmentos por 1 ticket</button><button class="sec sm" data-tab="loja">Comprar tickets</button></div></div>
  <div class="card"><h3>Lendários</h3><p class="muted">Bem mais fortes. Chance de captura baixa por bola.</p><div class="list">${ST.raids.filter(R => R.leg).map(card).join('')}</div></div>
  <div class="card"><h3>Chefes</h3><p class="muted">Mais fáceis, boas pra moedas, fragmentos e pra tentar o raríssimo Laço do Destino.</p><div class="list">${ST.raids.filter(R => !R.leg).map(card).join('')}</div></div>`;
};
let rk = 'elo';
T.ranking = () => lazy('trainers', trainers, list => {
  const K = { elo: ['PvP', t => t.elo + ' pts'], shinies: ['Shinies', t => t.shinies + ' ★'], dex: ['Pokédex Kanto', t => t.dex + '/151'], best_pdp: ['Maior PdP', t => fmt(t.best_pdp)], badges: ['Insígnias', t => t.badges], tower: ['Torre', t => 'andar ' + (t.tower || 0)] };
  const l = [...list].sort((a, b) => b[rk] - a[rk]);
  return `<div class="seg">${Object.entries(K).map(([k, [n]]) => `<button class="sec sm ${k === rk ? 'on' : ''}" data-rk="${k}">${n}</button>`).join('')}</div>
  <div class="card">${l.map((t, i) => `<div class="rank ${t.id === ST.me.uid ? 'me' : ''}"><span class="n">${i + 1}</span><img src="${spr(t.avatar)}" alt=""><b data-prof="${t.id}" style="cursor:pointer">${esc(t.name)}</b><span>${K[rk][1](t)}</span></div>`).join('')}</div>
  <div class="card"><div class="spread"><h3>Acontecendo agora</h3><button class="sec sm" data-refresh="feed">Atualizar</button></div><div id="feedl" class="list"><p class="muted">Carregando…</p></div></div>`;
}, 30000);
let chatMsgs = [], chatSub = null;
async function loadChat() {
  const { data } = await sb.from('chat').select('*').order('id', { ascending: false }).limit(60); chatMsgs = (data || []).reverse(); renderTab(true);
  if (!chatSub) chatSub = sb.channel('chat').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat' }, p => { chatMsgs.push(p.new); chatMsgs = chatMsgs.slice(-100); if (tab === 'chat') { const box = document.querySelector('.msgs'); if (box) { box.insertAdjacentHTML('beforeend', chatLine(p.new)); box.scrollTop = box.scrollHeight; } } }).subscribe();
}
const chatLine = m => `<div class="m ${m.user_id === ST.me.uid ? 'mine' : ''}"><b data-prof="${m.user_id}">${esc(m.name)}</b><time>${ago(m.at)}</time><div>${esc(m.text)}</div></div>`;
T.chat = () => `<div class="card chat"><div class="msgs">${chatMsgs.map(chatLine).join('') || '<p class="muted">Ninguém falou nada ainda. Diga oi!</p>'}</div><form id="chatF"><input id="chatIn" maxlength="240" placeholder="Mensagem pro grupo" autocomplete="off"><button>Enviar</button></form></div>`;
T.perfil = () => {
  const me = ST.me, own = owned(), best = [...own].sort((a, b) => b.pdp - a.pdp).slice(0, 6);
  const L0 = team()[0], champ = ST.journey.filter(c => c.league && c.beat).map(c => c.reg === 'johto' ? 'Campeão de Johto' : 'Campeão de Kanto');
  const BC = { kanto: ['#9a9a9a', '#3d8bfd', '#f2c014', '#4caf50', '#c03eaa', '#e0b24a', '#e3352f', '#2e9e6a'], johto: ['#8fb6d9', '#5a9e3a', '#c9c9c9', '#7a5aa8', '#a0522d', '#9aa0a6', '#7ec8e3', '#4a3a8a'] };
  return `<div class="tcard"><div class="tc-top"><span class="ball"></span> CARTÃO DE TREINADOR</div><div class="tc-body">${L0 ? animImg(L0.s, L0.sh, false, 'tc-mon') : ''}<div><h2>${esc(me.name)}</h2><p>ID ${esc(me.tid)}</p><p>${champ.length ? '🏆 ' + champ.join(' · ') : me.badges + ' insígnias'}</p><p>Pokédex ${me.kanto + (me.johto || 0)} · Shinies ${own.filter(m => m.sh).length} · Torre ${(me.tower || {}).best || 0}</p></div></div>
  ${['kanto', 'johto'].map(rg => { const cs = ST.journey.filter(c => c.reg === rg && !c.league); return `<div class="bcase"><span class="bl">${rg === 'johto' ? 'Johto' : 'Kanto'}</span>${cs.map((c, i) => `<span class="bdgw" title="${esc(c.badge)}${c.beat ? '' : ' (ainda não conquistada)'}">${badgeSvg(rg, i, !!c.beat)}</span>`).join('')}</div>`; }).join('')}</div>
  <div class="card"><div class="list">
  ${[['Pokédex de Kanto', me.kanto + '/151'], ['Pokémon', own.length], ['Shinies', own.filter(m => m.sh).length], ['Vitórias nas rotas', fmt(me.stats.wins)], ['Capturas', fmt(me.stats.caught)], ['Ovos chocados', fmt(me.stats.hatched)], ['PvP', `${me.elo} pts · ${me.pvp[0]}V ${me.pvp[1]}D`], ['Lendários', own.filter(m => [144, 145, 146, 150, 151].includes(m.s)).length]].map(([a, b]) => `<div class="li"><div class="grow"><b>${a}</b></div><span>${b}</span></div>`).join('')}</div></div>
  <div class="card"><h3>Mais fortes</h3><div class="grid">${best.map(m => monCard(m)).join('')}</div></div>`;
};
async function profileModal(uid) {
  if (uid === ST.me.uid) { closeM(); return go('perfil'); }
  const t = (await trainers()).find(x => x.id === uid); if (!t) return;
  const { data } = await sb.from('pokemon').select('species,data,pdp,ivp,shiny').eq('owner', uid).in('loc', ['team', 'box']).order('pdp', { ascending: false }).limit(6);
  modal(`<div style="text-align:center"><img src="${spr(t.avatar)}" alt="" style="width:110px;height:110px;image-rendering:pixelated"><h2>${esc(t.name)}</h2><p class="muted">${t.badges} insígnias · Pokédex ${t.dex}/151 · ${t.shinies} shinies · PvP ${t.elo} pts</p></div>
  <h3>Mais fortes</h3><div class="sp" style="justify-content:center">${(data || []).map(p => `<span title="Nv ${p.data.lv} · IV ${p.ivp}% · PdP ${p.pdp}"><img src="${spr(p.species, p.shiny)}" alt=""></span>`).join('')}</div>
  <div class="row">${!locked(2) && (t.defense || []).length >= 4 ? `<button data-chal="${t.id}">Desafiar no PvP</button>` : ''}<button class="sec" data-close>Fechar</button></div>`, e => { const b = e.target.closest('[data-chal]'); if (b) challenge(b.dataset.chal); });
}
T.torre = () => {
  if (locked(1)) return lockedCard(1, 'Torre de Batalha');
  const T0 = ST.me.tower || { floor: 0, best: 0 }, next = T0.floor + 1, lv = Math.min(100, 20 + next * 2), n = next >= 50 ? 6 : next >= 20 ? 5 : next >= 10 ? 4 : 3;
  return `<div class="card tower"><div class="spread"><div><h2>Torre de Batalha</h2><p class="muted" style="margin:4px 0 0">Andares sem fim, cada um mais forte. Perdeu, a sequência volta pro térreo.</p></div><span class="ball big"></span></div>
  <div class="tstats"><div><b>${T0.floor}</b><span>andar atual</span></div><div><b>${T0.best}</b><span>seu recorde</span></div></div>
  <p class="muted">Próximo: <b>andar ${next}</b> · ${n} Pokémon aleatórios nível ${lv}${next > 40 ? ` com +${(next - 40) * 2}% de força` : ''}. Seu time entra curado.</p>
  <div class="row"><button data-tower>Desafiar o andar ${next}</button></div>
  <p class="muted small">Prêmios: 40₽ × andar a cada vitória, Fragmento Lendário a cada 10 andares e Ticket de Raid a cada 25.</p></div>
  <div class="card"><div class="spread"><h3>Mais alto da Torre</h3><button class="sec sm" data-refresh="trainers">Atualizar</button></div><div id="towerRank"><p class="muted">Carregando…</p></div></div>`;
};
const pokeJ = {}; const pj = u => pokeJ[u] || (pokeJ[u] = fetch('https://pokeapi.co/api/v2/' + u).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(e => { delete pokeJ[u]; throw e; }));
const SN = ['HP', 'Ataque', 'Defesa', 'At. Esp.', 'Def. Esp.', 'Velocidade'];
async function dexModal(id, shiny = false) {
  const mine = owned().filter(x => x.s === id), caught = ST.me.caught.includes(id), best = [...mine].sort((a, b) => b.ivp - a.ivp)[0];
  const where = ST.journey.flatMap(c => c.routes.filter(r => [...r.c, ...r.r, ...(r.nt || [])].includes(id)).map(r => `${r.n}${r.nt && r.nt.includes(id) && !r.c.includes(id) && !r.r.includes(id) ? ' 🌙' : r.r.includes(id) ? ' ★' : ''}`));
  const raid = (ST.raids || []).find(R => R.id === id), tp = (dexNames[id] && dexNames[id].t) || (mine[0] && mine[0].t) || [], nm = dexNames[id] ? dexNames[id].n : byDex(id);
  const c1 = TC[tp[0]] || '#888', c2 = TC[tp[1] || tp[0]] || c1, seenOk = n => ST.me.caught.includes(n) || ST.me.seen.includes(n);
  modal(`<div class="dcard" style="--c1:${c1};--c2:${c2}"><div class="dc-top"><span class="dc-no">#${String(id).padStart(3, '0')}</span><button class="dc-sh ${shiny ? 'on' : ''}" id="dcSh" title="Ver versão shiny">✨</button>${animImg(id, shiny, false, 'dc-img')}</div>
  <div class="dc-body"><h2>${esc(nm)}</h2><p class="muted" id="dcGen" style="margin:0">&nbsp;</p><div>${types(tp)}</div>
  <p class="dc-flav" id="dcFlav">Carregando…</p>
  <div class="dc-facts"><div><b id="dcH">–</b><span>altura</span></div><div><b id="dcW">–</b><span>peso</span></div><div><b id="dcCr">–</b><span>captura</span></div></div>
  <h3>Atributos base</h3><div class="dc-st" id="dcSt"><p class="muted">Carregando…</p></div>
  <h3>Habilidades</h3><p id="dcAb" class="muted">–</p>
  <h3>Evoluções</h3><div class="dc-evo" id="dcEvo"><p class="muted">Carregando…</p></div>
  <h3>Onde encontrar</h3><p class="muted">${where.length ? esc(where.join(' · ')) : raid ? 'Raid' : 'Por evolução, creche ou troca.'}${raid && where.length ? ' · Raid' : ''}</p>
  <h3>Os seus</h3>${mine.length ? `<p class="muted">${mine.length} no total · ${mine.filter(x => x.sh).length} shiny · melhor IV ${best.ivp}%</p><div class="sp">${mine.slice(0, 8).map(x => `<span data-dmon="${esc(x.id)}" title="Nv ${x.lv} · IV ${x.ivp}%"><img src="${spr(x.s, x.sh)}" alt=""></span>`).join('')}</div>` : `<p class="muted">${caught ? 'Capturado antes, mas nenhum com você agora.' : 'Visto, ainda não capturado.'}</p>`}
  <div class="row">${caught && ST.me.hunt !== id ? '<button class="sec" id="dexHunt">Caçar esta espécie</button>' : ''}<button class="sec" data-close>Fechar</button></div></div></div>`,
  e => { const t = e.target; if (t.id === 'dexHunt') { closeM(); return api('hunt', { species: id }); } if (t.closest('#dcSh')) return dexModal(id, !shiny);
    const ev = t.closest('[data-dexev]'); if (ev && ev.dataset.dexev) return dexModal(+ev.dataset.dexev); const dm = t.closest('[data-dmon]'); if (dm) return monDetail(dm.dataset.dmon); });
  const set = (k, v) => { const el = $(k); if (el) el.textContent = v; };
  try {
    const [sp, pk] = await Promise.all([pj('pokemon-species/' + id), pj('pokemon/' + id)]);
    const fl = sp.flavor_text_entries.find(f => f.language.name === 'es') || sp.flavor_text_entries.find(f => f.language.name === 'en');
    set('dcFlav', fl ? fl.flavor_text.replace(/[\f\n\r]+/g, ' ') : 'Sem descrição.');
    set('dcGen', (sp.genera.find(x => x.language.name === 'es') || sp.genera.find(x => x.language.name === 'en') || {}).genus || '');
    set('dcH', (pk.height / 10).toLocaleString('pt-BR') + ' m'); set('dcW', (pk.weight / 10).toLocaleString('pt-BR') + ' kg'); set('dcCr', Math.round(sp.capture_rate / 255 * 100) + '%');
    set('dcAb', pk.abilities.map(a => a.ability.name.replace(/-/g, ' ').replace(/\b\w/g, x => x.toUpperCase()) + (a.is_hidden ? ' (oculta)' : '')).join(' · '));
    const st = pk.stats.map(x => x.base_stat), tot = st.reduce((a, b) => a + b, 0), S = $('dcSt');
    if (S) S.innerHTML = st.map((v, i) => `<span>${SN[i]}</span><b>${v}</b><div class="bar"><i style="width:${Math.min(100, v / 180 * 100)}%;background:${v >= 100 ? 'var(--gold)' : v >= 70 ? '#4caf50' : v >= 50 ? '#e0b24a' : '#e3352f'}"></i></div>`).join('') + `<span><b>Total</b></span><b>${tot}</b><span></span>`;
    const ch = await pj('evolution-chain/' + sp.evolution_chain.url.split('/').filter(Boolean).pop());
    const stages = []; (function walk(n, d) { const sid = +n.species.url.split('/').filter(Boolean).pop(); (stages[d] = stages[d] || []).push(sid); n.evolves_to.forEach(x => walk(x, d + 1)); })(ch.chain, 0);
    const E = $('dcEvo'); if (E) E.innerHTML = stages.map(g => `<div class="dc-stg">${g.filter(n => n <= 251).map(n => { const ok = seenOk(n); return `<button class="dc-ev ${n === id ? 'cur' : ''}" data-dexev="${ok ? n : ''}" ${ok ? '' : 'disabled'}><img src="${spr(n)}" alt="" style="${ok ? '' : 'filter:brightness(0);opacity:.35'}"><small>${ok ? esc(dexNames[n] ? dexNames[n].n : byDex(n)) : '???'}</small></button>`; }).join('')}</div>`).join('<span class="dc-arr">›</span>') || '<p class="muted">Não evolui.</p>';
    if (E && stages.length === 1 && stages[0].length === 1) E.innerHTML = '<p class="muted">Não evolui.</p>';
  } catch { set('dcFlav', 'Não deu pra carregar os dados agora. Tente de novo em instantes.'); }
}
T.config = () => `<div class="card"><h3>Som</h3><label class="opt" for="sSfx"><input type="checkbox" id="sSfx" ${soundPrefs().sfx ? 'checked' : ''}><span><b>Efeitos sonoros</b><small>Golpes, capturas, shinies e evoluções</small></span></label><label class="opt" for="sMus"><input type="checkbox" id="sMus" ${soundPrefs().music ? 'checked' : ''}><span><b>Música 8-bit</b><small>Melodia original em loop</small></span></label></div>
<div class="card"><h3>Notificações no celular</h3><p class="muted" id="pushInfo">${pushInfo()}</p><div class="row"><button id="pushOn">Ativar avisos</button><button class="sec" id="pushOff">Desativar</button></div><p class="muted"><small>Avisa quando um ovo fica pronto, alguém te oferece troca, aceita sua troca, compra seu Pokémon no mercado ou sai sua troca surpresa. No iPhone, primeiro adicione o Pokemoon à tela inicial e abra por lá.</small></p></div>
<div class="card"><h3>Aparência</h3><div class="seg">${[['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([k, n]) => `<button class="sec sm ${theme() === k ? 'on' : ''}" data-theme="${k}">${n}</button>`).join('')}</div></div>
<div class="card"><h3>Conta</h3><p class="muted">${session && session.user && session.user.user_metadata?.guest ? 'Conta de convidado: o acesso fica salvo neste aparelho e neste navegador. Se limpar os dados do navegador ou trocar de aparelho, use o Backup abaixo.' : 'Logado como ' + esc(session && session.user ? session.user.email || '' : '')}</p><div class="row"><button class="sec" id="logout">Sair</button></div></div>
${session && session.user && session.user.user_metadata?.guest ? `<div class="card"><h3>Backup do convidado</h3><p class="muted">Guarde esse código num lugar seguro. Pra entrar em outro aparelho, cole ele lá na tela de login.</p><textarea readonly id="gcode">${esc(btoa(JSON.stringify(guestCreds() || {})))}</textarea></div><div class="card"><h3>Vincular ao Google</h3><p class="muted">Liga seu treinador de convidado a uma conta Google, sem perder nada. Depois é só entrar com o Google em qualquer aparelho.</p><button id="linkG">Vincular conta Google</button></div>` : ''}
<div class="card"><h3>Sobre</h3><p class="muted">Pokemoon é um projeto de fã, sem fins lucrativos, feito pra jogar entre amigos. Dados e imagens da PokéAPI. Pokémon é marca da Nintendo, Creatures e Game Freak.</p><p class="muted">Instale como app: no celular, use "Adicionar à tela inicial" no menu do navegador.</p></div>`;

/* ================= NOTIFICAÇÕES ================= */
const PUSH_FN = SUPABASE_URL + '/functions/v1/push';
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
function pushInfo() {
  if (!pushOk()) return 'Este navegador não aceita notificações. No iPhone, instale o app na tela inicial primeiro.';
  if (Notification.permission === 'denied') return 'As notificações estão bloqueadas nas configurações do navegador para este site.';
  return Notification.permission === 'granted' ? 'Permissão dada. Toque em Ativar se ainda não recebeu nenhum aviso neste aparelho.' : 'Desativadas neste aparelho.';
}
const b64ToU8 = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - s.length % 4) % 4); return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
async function pushOn() {
  if (!pushOk()) return toast('Este navegador não aceita notificações.', true);
  try {
    if (await Notification.requestPermission() !== 'granted') return toast('Permissão negada.', true);
    const reg = await navigator.serviceWorker.ready;
    const { publicKey } = await (await fetch(PUSH_FN)).json();
    let sub = await reg.pushManager.getSubscription();
    if (sub) { try { await sub.unsubscribe(); } catch {} }
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(publicKey) });
    const r = await api('pushSub', { sub: sub.toJSON() }); if (r.ok) toast('Notificações ativadas neste aparelho!');
  } catch (e) { toast('Não deu pra ativar: ' + (e.message || e), true); }
  renderTab(true);
}
async function pushOff() {
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) { await api('pushUnsub', { endpoint: sub.endpoint }, true); await sub.unsubscribe(); } toast('Notificações desativadas.'); } catch { toast('Não deu pra desativar.', true); }
  renderTab(true);
}

async function afterTab() {
  if (tab === 'torre' && !locked(1)) { const l = (await trainers()).filter(x => x.tower > 0).sort((a, b) => b.tower - a.tower).slice(0, 20); const el = $('towerRank'); if (el) el.innerHTML = l.map((x, i) => `<div class="rank ${x.id === ST.me.uid ? 'me' : ''}"><span class="n">${i + 1}</span><img src="${spr(x.avatar)}" alt=""><b>${esc(x.name)}</b><span>andar ${x.tower}</span></div>`).join('') || '<p class="muted">Ninguém subiu ainda. Seja o primeiro!</p>'; }
  if (tab === 'chat') { const b = document.querySelector('.msgs'); if (b) b.scrollTop = b.scrollHeight; }
  if (tab === 'ranking') { const { data } = await sb.from('feed').select('*').order('id', { ascending: false }).limit(30); const el = $('feedl'); if (el) el.innerHTML = (data || []).map(f => `<div class="li">${f.species ? `<img src="${spr(f.species, f.shiny)}" alt="">` : ''}<div class="grow"><span>${esc(f.text)}</span><span class="muted small"> · ${ago(f.at)}</span></div></div>`).join('') || '<p class="muted">Nada ainda.</p>'; }
  if (tab === 'pvp' && !locked(2)) { const { data } = await sb.from('battles').select('id,a,b,a_name,b_name,winner,elo_delta,created_at,log').or(`a.eq.${ST.me.uid},b.eq.${ST.me.uid}`).order('id', { ascending: false }).limit(15); const el = $('bhist'); if (el) { cache.battles = data || []; el.innerHTML = (data || []).map(b => { const att = b.a === ST.me.uid, won = (b.winner === 1) === att; return `<div class="li"><div class="grow"><b>${att ? 'Você desafiou ' + esc(b.b_name) : esc(b.a_name) + ' te desafiou'}</b><span class="muted small">${won ? '<span class="ok">vitória</span>' : '<span class="bad">derrota</span>'} · ${ago(b.created_at)}</span></div><button class="sec sm" data-replay="${b.id}">Ver</button></div>`; }).join('') || '<p class="muted">Nenhuma batalha ainda.</p>'; } }
}
async function onTabClick(e) {
  const t = e.target, c = s => t.closest(s);
  let b;
  if ((b = c('[data-mon]'))) return monDetail(b.dataset.mon);
  if ((b = c('[data-tslot]'))) { tSel = tSel === b.dataset.tslot ? null : b.dataset.tslot; return renderTab(true); }
  if ((b = c('[data-pcm]'))) { pcQ.mode = b.dataset.pcm; return renderTab(true); }
  if ((b = c('[data-tmv]'))) { const ids = team().map(m => m.id), i = ids.indexOf(tSel), j = i + +b.dataset.tmv; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; return setTeam(ids); }
  if (t.id === 'tLead') { const ids = team().map(m => m.id).filter(x => x !== tSel); ids.unshift(tSel); return setTeam(ids); }
  if (t.id === 'tOut') { const ids = team().map(m => m.id).filter(x => x !== tSel); tSel = null; return setTeam(ids); }
  if (t.id === 'tInfo') return monDetail(tSel);
  if (t.id === 'tBest') return bestTeam();
  if ((b = c('[data-pcmon]'))) { const id = b.dataset.pcmon, ids = team().map(m => m.id), m = byId(id);
    if (tSel && ids.includes(tSel)) { ids[ids.indexOf(tSel)] = id; tSel = id; const r = await setTeam(ids); if (r.ok) toast(`${m.nk || m.n} entrou no time.`); return; }
    if (ids.length < 6) { ids.push(id); const r = await setTeam(ids); if (r.ok) toast(`${m.nk || m.n} entrou no time.`); return; }
    return toast('Time cheio: toque primeiro em quem vai sair do time.'); }
  if ((b = c('[data-fight]'))) return battlePrep('route', +b.dataset.fight);
  if ((b = c('[data-gym]'))) return battlePrep('gym', +b.dataset.gym);
  if (t.id === 'btResume') { const r = await api('battle', { op: 'resume' }); if (r.ok && r.bt) playBattle(r.bt, true); return; }
  if (t.id === 'btQuit') return modal('<h2>Desistir da batalha?</h2><p>Conta como derrota.</p><div class="row"><button id="yes">Desistir</button><button class="sec" data-close>Voltar</button></div>', async ev => { if (ev.target.id === 'yes') { closeM(); await api('battle', { op: 'forfeit' }); } });
  if ((b = c('[data-leg]'))) return api('legend', { i: +b.dataset.leg });
  if ((b = c('[data-r]'))) return api('route', { route: +b.dataset.r });
  if ((b = c('[data-buy]'))) return api('buy', { item: b.dataset.buy, qty: +b.dataset.q });
  if ((b = c('[data-refresh]'))) { inval(b.dataset.refresh); return renderTab(true); }
  if ((b = c('[data-buylist]'))) { const id = +b.dataset.buylist; const l = cache.market && cache.market.v.open.find(x => x.id === id); return modal(`<h2>Comprar ${esc(l ? l.snapshot.n : '')}?</h2><p>Por <b>${fmt(l ? l.price : 0)}₽</b>, de ${esc(l ? l.seller_name : '')}.</p><div class="row"><button id="yes">Comprar</button><button class="sec" data-close>Cancelar</button></div>`, async ev => { if (ev.target.id === 'yes') { closeM(); const r = await api('buyListing', { listing: id }); if (r.ok) { inval('market'); toast('Comprado! Está na sua caixa.'); renderTab(true); } } }); }
  if ((b = c('[data-unlist]'))) { const r = await api('unlist', { listing: +b.dataset.unlist }); if (r.ok) { inval('market'); renderTab(true); } return; }
  if ((b = c('[data-accept]'))) { if (b.dataset.want === '1') { const r = await api('tradeAnswer', { trade: +b.dataset.accept, accept: true }); if (r.ok) { inval('trades'); toast('Troca feita!'); renderTab(true); } } else giveModal(+b.dataset.accept); return; }
  if ((b = c('[data-decline]'))) { const r = await api('tradeAnswer', { trade: +b.dataset.decline, accept: false }); if (r.ok) { inval('trades'); renderTab(true); } return; }
  if ((b = c('[data-wcancel]'))) { const r = await api('wonderCancel', { wid: +b.dataset.wcancel }); if (r.ok) { inval('wonder'); renderTab(true); } return; }
  if ((b = c('[data-tcancel]'))) { const r = await api('tradeCancel', { trade: +b.dataset.tcancel }); if (r.ok) { inval('trades'); renderTab(true); } return; }
  if ((b = c('[data-chal]'))) return challenge(b.dataset.chal);
  if ((b = c('[data-prof]'))) return profileModal(b.dataset.prof);
  if ((b = c('[data-rk]'))) { rk = b.dataset.rk; return renderTab(true); }
  if ((b = c('[data-elm]'))) { const r = await api('johtoStarter', { starter: +b.dataset.elm }); if (r.ok) toast('Seu novo parceiro entrou no time!'); return; }
  if ((b = c('[data-jview]'))) { jView = b.dataset.jview; return renderTab(true); }
  if ((b = c('[data-mapcity]'))) { const ci = +b.dataset.mapcity; if (!ST.journey[ci].routes[0].open) return; jView = 'lista'; openCity.add(ci); openReg.add(ST.journey[ci].reg); renderTab(true); return; }
  if ((b = c('[data-dex]'))) { if (b.dataset.dex) dexModal(+b.dataset.dex); return; }
  if ((b = c('[data-pickrel]'))) { const id = b.dataset.pickrel; selIds.has(id) ? selIds.delete(id) : selIds.add(id); return renderTab(true); }
  if ((b = c('[data-tower]'))) { const r = await api('tower'); if (r.ok) { inval('trainers'); } return; }
  if (t.id === 'selOn') { selMode = true; selIds.clear(); return renderTab(true); }
  if (t.id === 'selOff') { selMode = false; selIds.clear(); return renderTab(true); }
  if (t.id === 'selAll') { $('tabc').querySelectorAll('[data-pickrel]').forEach(x => { const m = byId(x.dataset.pickrel); if (m && !m.fav && !m.lk && m.loc === 'box') selIds.add(m.id); }); return renderTab(true); }
  if (t.id === 'selGo') { const ids = [...selIds]; return modal(`<h2>Soltar ${ids.length} Pokémon?</h2><p>Eles vão embora pra sempre. Não dá pra desfazer.</p><div class="row"><button id="yes">Soltar</button><button class="sec" data-close>Cancelar</button></div>`, async ev => { if (ev.target.id === 'yes') { closeM(); const r = await api('releaseMany', { ids }); if (r.ok) { toast(`${r.released} Pokémon soltos.`); selMode = false; selIds.clear(); renderTab(true); } } }); }
  if ((b = c('[data-city]'))) { const k = +b.dataset.city; openCity.has(k) ? openCity.delete(k) : openCity.add(k); return renderTab(true); }
  if ((b = c('[data-reg]'))) { const k = b.dataset.reg; openReg.has(k) ? openReg.delete(k) : openReg.add(k); return renderTab(true); }
  if ((b = c('[data-dexr]'))) { dexReg = b.dataset.dexr; return renderTab(true); }
  if ((b = c('[data-raid]'))) return api('raid', { k: b.dataset.raid });
  if ((b = c('[data-tab]'))) return go(b.dataset.tab);
  if ((b = c('[data-replay]'))) { const x = (cache.battles || []).find(y => y.id === +b.dataset.replay); if (x) replay({ title: `${x.a_name} vs ${x.b_name}`, win: x.a === ST.me.uid ? x.winner : 3 - x.winner, log: x.log }); return; }
  if ((b = c('[data-theme]'))) { try { localStorage.setItem('pkm-theme', b.dataset.theme); } catch {} applyTheme(b.dataset.theme); return renderTab(true); }
  if (t.id === 'defEdit') return defenseModal();
  if (t.id === 'fragT') return api('fragTicket');
  if (t.id === 'dcIn') return api('dcPut', { id: $('dcSel').value });
  if (t.id === 'linkG') { const { error } = await sb.auth.linkIdentity({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }); if (error) toast(/manual linking/i.test(error.message) ? 'A vinculação ainda não foi ligada no servidor.' : error.message, true); return; }
  if (t.id === 'pushOn') return pushOn();
  if (t.id === 'pushOff') return pushOff();
  if (t.id === 'logout') { await sb.auth.signOut(); location.reload(); }
}
function onTabSubmit(e) { if (e.target.id === 'chatF') { e.preventDefault(); const i = $('chatIn'), v = i.value.trim(); if (!v) return; i.value = ''; api('chat', { text: v }, false); } }
function onTabInput(e) {
  const t = e.target;
  if (t.id === 'sSfx') { setSound('sfx', t.checked); if (t.checked) sfx('catch'); return; } if (t.id === 'sMus') return setSound('music', t.checked);
  if (t.id === 'pq') { pcQ.q = t.value; return reGrid(); } if (t.id === 'ps') { pcQ.sort = t.value; return renderTab(true); }
  if (t.id === 'bq') { boxQ.q = t.value; return reGrid(); } if (t.id === 'bs') { boxQ.sort = t.value; return renderTab(true); } if (t.id === 'bsh') { boxQ.sh = t.checked; return renderTab(true); }
  if (t.id === 'mq') { mk.q = t.value; return reGrid(); } if (t.id === 'ms') { mk.sort = t.value; return renderTab(true); } if (t.id === 'msh') { mk.sh = t.checked; return renderTab(true); }
}
function reGrid() { const tc = $('tabc'), h = T[tab](), tmp = document.createElement('div'); tmp.innerHTML = h; const a = tc.querySelector('.grid') || tc.querySelectorAll('.list')[tc.querySelectorAll('.list').length - 1], b = tmp.querySelector('.grid') || tmp.querySelectorAll('.list')[tmp.querySelectorAll('.list').length - 1]; if (a && b) a.replaceWith(b); tabCache = h; }

/* ================= anúncios ao vivo ================= */
let feedSub = null, annQ = [], annOn = false;
const RARE = ['shiny', 'catch', 'egg', 'item', 'raid', 'badge'];
function annKind(f) {
  const t = f.text || '';
  if (f.kind === 'item') return ['Item raríssimo!', 'gold'];
  if (f.shiny) return ['✨ Shiny!', 'gold'];
  if (/lendário/i.test(t)) return ['Lendário!', 'purple'];
  if (/IV 100%/.test(t)) return ['IV perfeito!', 'pink'];
  if (f.kind === 'badge') return ['Nova insígnia!', 'blue'];
  if (f.kind === 'raid') return ['Raid!', 'red'];
  return ['Novidade', 'blue'];
}
function announce(f) { if (!RARE.includes(f.kind)) return; annQ.push(f); if (!annOn) nextAnn(); }
function nextAnn() {
  const f = annQ.shift(); if (!f) { annOn = false; return; } annOn = true;
  const [title, c] = annKind(f), el = document.createElement('div');
  el.className = 'ann ' + c; el.setAttribute('role', 'status');
  el.innerHTML = `${f.species ? `<img src="${spr(f.species, f.shiny)}" alt="">` : '<span class="ball big"></span>'}<div><b>${esc(title)}</b><span>${esc(f.text)}</span></div>`;
  el.onclick = () => { el.remove(); clearTimeout(el._t); nextAnn(); };
  document.body.appendChild(el); requestAnimationFrame(() => el.classList.add('in'));
  el._t = setTimeout(() => { el.classList.remove('in'); setTimeout(() => { el.remove(); nextAnn(); }, 350); }, 6500);
}
function startFeed() {
  if (feedSub) return;
  feedSub = sb.channel('feed-live').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'feed' }, p => { announce(p.new); inval('feed'); if (tab === 'ranking') afterTab(); }).subscribe();
}

/* ================= ciclo ================= */
let pollT = null;
function startPoll() { clearInterval(pollT); pollT = setInterval(() => { if (document.visibilityState === 'visible' && session && ST) api('sync', {}, true); }, 5000); }
setInterval(() => { if (ST && (tab === 'creche')) renderTab(false); }, 1000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && session) api('sync', {}, true); });
async function boot(s) {
  session = s;
  if (!s) { ST = null; clearInterval(pollT); return renderLogin(); }
  const r = await api('sync'); if (r && r.ok && !r.needsTrainer) { startPoll(); startFeed(); api('dex', {}, true).then(x => { if (x.dex) dexNames = x.dex; }); }
  else if (r && r.needsTrainer) startPoll();
}
sb.auth.onAuthStateChange((ev, s) => { if (ev === 'SIGNED_IN' && (!session || session.user.id !== s.user.id)) boot(s); if (ev === 'SIGNED_OUT') boot(null); if (ev === 'TOKEN_REFRESHED') session = s; });
sb.auth.getSession().then(({ data }) => boot(data.session));
document.addEventListener('pointerdown', resumeAudio, { once: true });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
initBattle({ api, modal, closeM, esc, spr, types, TPT, team, fmt, refresh: () => ST && renderTab(true) });

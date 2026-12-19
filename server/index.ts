// Pokemoon — servidor (Supabase Edge Function "game")
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import * as E from './engine.js';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SRK = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const TEST_KEY = Deno.env.get('TEST_KEY') || '';
const db = createClient(URL_, SRK, { auth: { persistSession: false } });

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-test-key, x-test-user', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
class Fail extends Error {}
const fail = (m: string): never => { throw new Fail(m); };

/* ---------- cache da PokéAPI (memória + tabela dex_cache) ---------- */
const MEM = new Map<string, unknown>(); let memLoaded = false;
async function loadMem() {
  if (memLoaded) return; let from = 0;
  for (;;) { const { data, error } = await db.from('dex_cache').select('key,data').range(from, from + 999); if (error) throw error; for (const r of data) MEM.set(r.key, r.data); if (data.length < 1000) break; from += 1000; }
  memLoaded = true;
}
const store = {
  get: (k: string) => MEM.get(k),
  set: async (k: string, v: unknown) => { MEM.set(k, v); await db.from('dex_cache').upsert({ key: k, data: v }); },
  fetch: async (path: string) => { const r = await fetch('https://pokeapi.co/api/v2/' + path); if (!r.ok) throw new Error('PokéAPI ' + r.status); return r.json(); },
};
const D = E.makeDex(store);

/* ---------- carregar / salvar jogador ---------- */
const toRow = (G: any, m: any) => ({ id: m.id, species: m.species, data: { lv: m.lv, xp: m.xp, iv: m.iv, nat: m.nat, g: m.g, sh: !!m.sh, ot: m.ot, otn: m.otn, mv: m.mv, hp: m.hp, rg: m.rg || 'kanto', nk: m.nk || undefined, fav: m.fav || undefined, lk: m.lk || undefined, pk: m.pk || undefined, egm: m.egm || undefined }, loc: m.loc, pos: m.pos, pdp: G.game.pdp(m), ivp: G.game.ivp(m), shiny: !!m.sh });
const fromRow = (r: any) => ({ id: r.id, species: r.species, ...r.data, loc: r.loc, pos: r.pos });

async function load(uid: string) {
  const { data: prof, error } = await db.from('profiles').select('*').eq('id', uid).maybeSingle();
  if (error) throw error; if (!prof) return null;
  const { data: rows, error: e2 } = await db.from('pokemon').select('*').eq('owner', uid); if (e2) throw e2;
  const game = E.makeGame(D);
  const G: any = { uid, prof, p: prof.state, ver: prof.ver, inbox: Number(prof.inbox_coins) || 0, mons: rows.map(fromRow), now: Date.now(), events: [], feed: [], game };
  G.p.coins += G.inbox; G.p.items = G.p.items || {}; if (G.p.items.ticket == null) G.p.items.ticket = E.TICKET_START;
  G.before = new Map(rows.map((r: any) => [r.id, JSON.stringify(toRowLite(r))]));
  for (const m of G.mons) { G.p.caught[m.species] = 1; G.p.seen[m.species] = 1; }
  return G;
}
const toRowLite = (r: any) => ({ species: r.species, data: r.data, loc: r.loc, pos: r.pos });

async function notify(user: string, title: string, text: string) {
  try { const { count } = await db.from('push_subs').select('endpoint', { count: 'exact', head: true }).eq('user_id', user); if (count) await db.from('push_queue').insert({ user_id: user, title, body: text }); } catch (_) { /* sem push */ }
}
async function save(G: any) {
  const ups: any[] = [], keep = new Set<string>();
  for (const m of G.mons) {
    if (m.loc !== 'team' && m.loc !== 'box' && m.loc !== 'dc') continue;
    keep.add(m.id); const row = toRow(G, m);
    if (G.before.get(m.id) !== JSON.stringify({ species: row.species, data: row.data, loc: row.loc, pos: row.pos })) ups.push(row);
  }
  const dels = [...G.before.keys()].filter(id => !keep.has(id) && !G.mons.some((m: any) => m.id === id));
  const p = G.p, own = G.mons.filter((m: any) => ['team', 'box', 'dc'].includes(m.loc));
  const stats = { shinies: own.filter((m: any) => m.sh).length, dex: G.game.kanto(p), best_pdp: own.reduce((a: number, m: any) => Math.max(a, G.game.pdp(m)), 0), badges: G.game.badges(p) };
  const { error } = await db.rpc('save_game', { p_uid: G.uid, p_ver: G.ver, p_state: p, p_inbox: G.inbox, p_stats: stats, p_upserts: ups, p_deletes: dels });
  if (error) { if (String(error.message).includes('conflict')) fail('O jogo foi atualizado em outra aba. Tente de novo.'); throw error; }
  if (G.feed.length) await db.from('feed').insert(G.feed.map((f: any) => ({ user_id: G.uid, name: p.name, ...f })));
}

/* ---------- resposta padrão ---------- */
async function state(G: any, extra: any = {}) {
  const g = G.game; await g.prepAll(G);
  const p = G.p;
  return { ok: true, now: Date.now(), me: { name: p.name, tid: p.tid, coins: p.coins, balls: p.balls, items: p.items, frag: p.frag, route: p.route, filter: p.filter, ball: p.ball, beat: p.beat,
      caught: Object.keys(p.caught).map(Number), seen: Object.keys(p.seen).map(Number), eggs: p.eggs, dcNext: p.dc.next, log: p.log, scene: p.scene, stats: p.stats, legs: p.legs || {}, badges: g.badges(p),
      kanto: g.kanto(p), johto: g.johto(p), johtoOpen: g.johtoOpen(p), elm: p.elm || 0, kantoBadges: g.regionBadges(p, 'kanto'), night: E.isNight(Date.now()), weekend: E.isWeekend(Date.now()), zone: p.zone || null, safari: p.safari || 0, hunt: p.hunt || null, chain: p.chain || 0, rest: p.rest, elo: G.prof.elo, pvp: [G.prof.pvp_w, G.prof.pvp_l], defense: (G.prof.defense || []).filter((id: string) => G.mons.some((m: any) => m.id === id && (m.loc === 'team' || m.loc === 'box'))), raid: p.raid, uid: G.uid, tower: p.tower || { floor: 0, best: 0 }, bt: g.battlePending(p) },
    mons: G.mons.map((m: any) => ({ ...g.view(m), obey: g.obeys(p, m, g.regionOf(p)) })), region: g.regionOf(p), cap: g.capFor(p, g.regionOf(p)), journey: g.journey(p), raids: E.RAIDS.map(R => ({ ...R, open: g.regionBadges(p, R.reg || 'kanto') >= R.b })), ...extra };
}

/* ---------- ações ---------- */
const B = (G: any, n: number, what: string) => { if (G.game.badges(G.p) < n) fail(`${what} abre com ${n} insígnia${n > 1 ? 's' : ''}.`); };
const mine = (G: any, id: string) => G.mons.find((m: any) => m.id === id && ['team', 'box', 'dc'].includes(m.loc)) || fail('Pokémon não encontrado.');
const teamOf = (G: any) => G.game.team(G);
const notLocked = (m: any) => { if (m.lk) fail(`${m.nk || 'Esse Pokémon'} está com cadeado. Tire o cadeado antes.`); };
function reorder(G: any) { teamOf(G).forEach((m: any, i: number) => m.pos = i); }

async function handle(uid: string, body: any) {
  const a = body.action;
  if (a === 'create') {
    const name = String(body.name || '').trim().slice(0, 16), st = Number(body.starter);
    if (name.length < 2 || !/^[\p{L}\p{N} _.-]+$/u.test(name)) fail('Nome inválido (2 a 16 letras ou números).');
    if (!E.STARTERS.includes(st)) fail('Inicial inválido.');
    const { data: ex } = await db.from('profiles').select('id').eq('id', uid).maybeSingle(); if (ex) fail('Você já tem um treinador.');
    const tid = crypto.randomUUID().slice(0, 8), p = E.makeGame(D).newState(name, tid, st); p.clock = Date.now();
    const { error } = await db.from('profiles').insert({ id: uid, name, tid, state: p, avatar: st });
    if (error) fail(error.code === '23505' ? 'Esse nome já existe. Escolha outro.' : error.message);
    const G: any = await load(uid); const m = await G.game.newMon(st, 5, { ot: uid, otn: name }); G.game.addMon(G, m);
    await save(G); await db.from('profiles').update({ defense: [m.id] }).eq('id', uid);
    await db.from('feed').insert({ user_id: uid, name, kind: 'join', text: `${name} começou a jornada com ${G.game.name(m)}${m.sh ? ' SHINY ✨' : ''}!`, species: st, shiny: m.sh });
    return state(await load(uid) as any);
  }
  if (a === 'starters') { const out = []; for (const s of E.STARTERS) { const d: any = await D.mon(s); out.push({ s, n: E.cap(d.n), t: d.t }); } return { ok: true, starters: out }; }

  const G = await load(uid); if (!G) return { ok: true, needsTrainer: true };
  const g = G.game, p = G.p;
  let extra: any = {};
  // sempre avança o idle antes de qualquer ação
  await g.sync(G);
  if (G.sum.ms > 60000 && a === 'sync') extra.summary = G.sum;

  switch (a) {
    case 'sync': break;
    case 'route': { const r = Number(body.route); if (!g.unlocked(p, r)) fail('Rota bloqueada.'); p.route = r; p.scene = null; break; }
    case 'filter': { const f = body.filter || {}; p.filter = { on: !!f.on, novos: !!f.novos, raros: !!f.raros, todos: !!f.todos, iv: Math.max(0, Math.min(100, Math.round(+f.iv || 0))), nat: Number.isFinite(+f.nat) ? Math.max(-1, Math.min(24, Math.round(+f.nat))) : -1 }; break; }
    case 'ball': { if (!E.BALLS.some(b => b.k === body.ball)) fail('Bola inválida.'); p.ball = body.ball; break; }
    case 'buy': {
      const k = String(body.item), q = Math.max(1, Math.min(99, Math.round(+body.qty || 1)));
      const ball = E.BALLS.find(b => b.k === k), it = (E.ITEMS as any)[k]; if (!ball && !it) fail('Item inválido.');
      if (it && !it.p) fail('Esse item não está à venda.'); if (it && !it.stack && p.items[k]) fail('Você já tem esse item.'); if (it && !it.stack) { B(G, 1, 'Esse item'); }
      const qq = it && !it.stack ? 1 : q, cost = (ball ? ball.p : it.p) * qq; if (p.coins < cost) fail('Moedas insuficientes.');
      p.coins -= cost; if (ball) p.balls[k] += qq; else p.items[k] = (p.items[k] || 0) + qq; g.event(G, `Comprou ${qq}× ${ball ? ball.n : it.n} (−${cost}₽)`, 'shop'); break;
    }
    case 'lead': { const m = mine(G, body.id); if (m.loc !== 'team') fail('Não está no time.'); m.pos = -1; reorder(G); break; }
    case 'toTeam': { const m = mine(G, body.id); if (m.loc !== 'box') fail('Não está na caixa.'); if (teamOf(G).length >= 6) fail('Time cheio (6).'); m.loc = 'team'; m.pos = 99; reorder(G); break; }
    case 'setTeam': {
      const ids: string[] = [...new Set((body.ids || []).map(String))].slice(0, 6) as string[]; if (!ids.length) fail('O time precisa de pelo menos 1 Pokémon.');
      const pick = ids.map(id => { const m = mine(G, id); if (!['team', 'box'].includes(m.loc)) fail(`${g.name(m)} não está disponível (creche, mercado ou troca).`); return m; });
      for (const m of teamOf(G)) if (!ids.includes(m.id)) m.loc = 'box';
      pick.forEach((m: any, i: number) => { m.loc = 'team'; m.pos = i; }); reorder(G); break;
    }
    case 'toBox': { const m = mine(G, body.id); if (m.loc !== 'team') fail('Não está no time.'); if (teamOf(G).length <= 1) fail('Deixe pelo menos 1 no time.'); m.loc = 'box'; reorder(G); break; }
    case 'release': { const m = mine(G, body.id); notLocked(m); if (m.loc === 'dc') fail('Tire da creche antes.'); if (m.loc === 'team' && teamOf(G).length <= 1) fail('Deixe pelo menos 1 no time.'); if ((G.prof.defense || []).includes(m.id)) fail('Tire do time de PvP antes.');
      const c = 10 + m.lv * 2; G.mons = G.mons.filter((x: any) => x.id !== m.id); p.coins += c; reorder(G); g.event(G, `${g.name(m)} foi solto (+${c}₽)`, 'info'); break; }
    case 'stone': {
      const m = mine(G, body.id); if (!(p.items.stone > 0)) fail('Você não tem Pedra da Evolução.');
      const ev = (await D.evos(m.species, g.maxDex(p))).filter((e: any) => !e.lvl); if (!ev.length) fail('Esse Pokémon não evolui com pedra.');
      const to = ev[E.rnd(0, ev.length - 1)].to, old = g.name(m); await D.species(to); m.species = to; await g.prep(m); m.hp = m.max; p.caught[to] = 1; p.seen[to] = 1; p.items.stone--; g.event(G, `${old} evoluiu para ${g.name(m)}!`, 'evo'); break;
    }
    case 'dcPut': { B(G, 1, 'A creche'); const m = mine(G, body.id); if (m.loc === 'dc') break; const dc = G.mons.filter((x: any) => x.loc === 'dc'); if (dc.length >= 2) fail('A creche já tem dois Pokémon.');
      if (m.loc === 'team' && teamOf(G).length <= 1) fail('Deixe pelo menos 1 no time.'); if ((G.prof.defense || []).includes(m.id)) fail('Tire do time de PvP antes.');
      m.loc = 'dc'; m.pos = dc.length ? 1 - dc[0].pos : 0; reorder(G); p.dc.next = 0; break; }
    case 'dcTake': { const m = mine(G, body.id); if (m.loc !== 'dc') fail('Não está na creche.'); m.loc = teamOf(G).length < 6 ? 'team' : 'box'; m.pos = 99; reorder(G); p.dc.next = 0; break; }
    case 'route_fight': extra.battle = await g.fightRoute(G, Number(body.gi)); break;
    case 'gym': extra.battle = await g.fightGym(G, Number(body.ci)); break;
    case 'bprev': { extra.preview = await g.battlePreview(G, body.kind === 'gym' ? 'gym' : 'route', Number(body.ref)); break; }
    case 'battle': {
      const op = body.op;
      if (op === 'start') { if (p.bt) { const old = p.bt; delete p.bt; g.event(G, `Você abandonou: ${old.title}.`, 'lose'); } extra.bt = await g.battleStart(G, body.kind === 'gym' ? 'gym' : 'route', Number(body.ref), !!body.auto); }
      else if (op === 'pick') extra.bt = await g.battleRun(G, String(body.id || ''));
      else if (op === 'auto') { if (!p.bt) fail('Nenhuma batalha em andamento.'); p.bt.auto = true; extra.bt = await g.battleRun(G, null); }
      else if (op === 'resume') { if (!p.bt) fail('Nenhuma batalha em andamento.'); extra.bt = await g.battleRun(G, null); }
      else if (op === 'forfeit') { if (p.bt) { const old = p.bt; delete p.bt; g.event(G, `Você desistiu: ${old.title}.`, 'lose'); } }
      else fail('Ação inválida.');
      break;
    }
    case 'legend': extra.battle = await g.legend(G, Number(body.i)); break;

    /* ----- multijogador ----- */
    case 'defense': {
      const ids: string[] = (body.ids || []).slice(0, 6); if (ids.length < 4) fail('Escolha de 4 a 6 Pokémon.');
      for (const id of ids) { const m = mine(G, id); if (m.loc === 'dc') fail('Pokémon da creche não lutam.'); }
      await db.from('profiles').update({ defense: ids }).eq('id', uid); G.prof.defense = ids; break;
    }
    case 'pvp': {
      B(G, 2, 'O PvP'); if (Date.now() - (p.pvpAt || 0) < 30000) fail('Espere 30 segundos entre desafios.');
      const pick: string[] = (body.pick || []).slice(0, 4); if (pick.length !== 4 || new Set(pick).size !== 4) fail('Escolha 4 Pokémon diferentes.');
      const my = pick.map(id => { const m = mine(G, id); if (m.loc === 'dc') fail('Pokémon da creche não lutam.'); return { ...m, hp: null }; });
      const { data: op } = await db.from('profiles').select('id,name,elo,defense').eq('id', body.target).maybeSingle(); if (!op || op.id === uid) fail('Adversário inválido.');
      const { data: rows } = await db.from('pokemon').select('*').in('id', op.defense || []).eq('owner', op.id); if (!rows || rows.length < 4) fail('Esse treinador ainda não montou um time de defesa.');
      const res = await g.pvp(my, rows.map(fromRow).map((m: any) => ({ ...m, hp: null })));
      const ea = 1 / (1 + 10 ** ((op.elo - G.prof.elo) / 400)), win = res.win === 1, d = Math.round(32 * ((win ? 1 : 0) - ea));
      await db.rpc('elo_add', { uid, d, win }); await db.rpc('elo_add', { uid: op.id, d: -d, win: !win });
      if (win) p.coins += 100; p.pvpAt = Date.now();
      await db.from('battles').insert({ kind: 'pvp', a: uid, b: op.id, a_name: p.name, b_name: op.name, winner: res.win, elo_delta: d, log: res.log });
      g.event(G, `PvP contra ${op.name}: ${win ? 'vitória' : 'derrota'} (${d >= 0 ? '+' : ''}${d} pontos)`, win ? 'win' : 'lose');
      extra.battle = { title: `Você vs ${op.name}`, win: res.win, log: res.log, elo: d }; break;
    }
    case 'raid': {
      if (g.regionBadges(p, 'kanto') < 8) fail('As raids abrem com as 8 insígnias de Kanto.'); const R = E.RAIDS.find(x => x.k === body.k); if (!R) fail('Raid inválida.'); if (g.regionBadges(p, R.reg || 'kanto') < R.b) fail('Essa raid abre com as 8 insígnias de Johto.');
      if (!(p.items.ticket > 0)) fail('Você não tem Ticket de Raid.'); p.items.ticket--;
      const res = await g.raidFight(G, R);
      const c = res.beat ? 150 * R.tier : 30 * R.tier, fr = res.beat && Math.random() < .3; p.coins += c; if (fr) p.frag++;
      const knot = res.beat && !p.items.knot && Math.random() < E.KNOT_DROP; if (knot) { p.items.knot = 1; G.feed.push({ kind: 'item', text: `${p.name} encontrou o raríssimo Laço do Destino na raid!`, species: R.id, shiny: false }); }
      g.event(G, `Raid de ${E.cap(R.k)}: ${res.beat ? 'vitória' : 'derrota'}. +${c}₽${fr ? ' +1 Fragmento' : ''}${knot ? ' · LAÇO DO DESTINO!' : ''}`, knot ? 'shiny' : res.beat ? 'win' : 'lose');
      extra.battle = { title: res.title, win: res.win, log: res.log }; break;
    }
    case 'hunt': {
      const sp = body.species == null ? null : Math.round(+body.species);
      if (sp !== null && !(sp >= 1 && sp <= g.maxDex(p) && p.caught[sp])) fail('Você só pode caçar espécies que já capturou.');
      if (sp !== p.hunt) p.chain = 0; p.hunt = sp; g.event(G, sp ? 'Corrente de captura iniciada.' : 'Caça de corrente encerrada.', 'info'); break;
    }
    case 'safari': {
      B(G, 2, 'A Zona Safari'); if (!E.isWeekend(Date.now())) fail('A Zona Safari só abre aos sábados e domingos.'); if (p.zone === 'safari') fail('Você já está na Safari.');
      if (p.coins < E.SAFARI_COST) fail(`A entrada custa ${E.SAFARI_COST}₽.`); p.coins -= E.SAFARI_COST; p.zone = 'safari'; p.safari = E.SAFARI_BALLS; p.scene = null;
      g.event(G, `Entrou na Zona Safari com ${E.SAFARI_BALLS} Bolas Safari (−${E.SAFARI_COST}₽)`, 'shop'); break;
    }
    case 'safariLeave': { p.zone = null; p.safari = 0; p.scene = null; break; }
    case 'wonder': {
      B(G, 2, 'A troca surpresa'); const m = mine(G, body.id); notLocked(m); if (m.loc === 'dc') fail('Tire da creche antes.'); if (m.loc === 'team' && teamOf(G).length <= 1) fail('Deixe pelo menos 1 no time.'); if ((G.prof.defense || []).includes(m.id)) fail('Tire do time de PvP antes.');
      const { data: pend } = await db.from('wonder').select('id').eq('owner', uid).eq('status', 'open'); if (pend && pend.length >= 3) fail('Você já tem 3 Pokémon esperando na troca surpresa.');
      const snap = g.view(m); m.loc = 'trade'; reorder(G); await save(G); G.saved = true;
      const { data: got, error } = await db.rpc('wonder_trade', { p_uid: uid, p_pid: m.id, p_name: p.name, p_snap: snap }); if (error) fail(error.message);
      if (got) { const { data: w } = await db.from('wonder').select('owner').eq('pokemon_id', m.id).eq('status', 'done').neq('owner', uid).limit(1); if (w && w[0]) await notify(w[0].owner, '🎁 Troca surpresa!', `Sua troca surpresa saiu: você recebeu ${g.name(m)} de ${p.name}.`); }
      extra.wonder = got ? { got, gave: snap } : { waiting: snap }; break;
    }
    case 'wonderCancel': { await save(G); G.saved = true; const { error } = await db.rpc('wonder_cancel', { p_uid: uid, p_id: Number(body.wid) }); if (error) fail(error.message); break; }
    case 'johtoStarter': {
      if (!g.johtoOpen(p)) fail('Johto ainda não abriu pra você.'); if (p.elm) fail('Você já recebeu seu inicial de Johto.');
      const st = Number(body.starter); if (![152, 155, 158].includes(st)) fail('Inicial inválido.');
      const m = await g.newMon(st, 15, { ot: uid, otn: p.name }); m.rg = 'johto'; g.addMon(G, m); p.elm = st; p.caught[st] = 1;
      g.event(G, `O Professor Elm te deu ${g.name(m)}${m.sh ? ' SHINY ✨' : ''}!`, m.sh ? 'shiny' : 'catch', m.sh ? m : null); break;
    }
    case 'nick': { const m = mine(G, body.id); const nk = String(body.name || '').trim().replace(/[<>]/g, '').slice(0, 12); m.nk = nk || undefined; break; }
    case 'fav': { const m = mine(G, body.id); m.fav = !m.fav || undefined; break; }
    case 'lock': { const m = mine(G, body.id); m.lk = !m.lk || undefined; break; }
    case 'releaseMany': {
      const ids: string[] = (body.ids || []).slice(0, 300); let n = 0, c = 0;
      for (const id of ids) { const m = G.mons.find((x: any) => x.id === id && x.loc === 'box'); if (!m || m.lk || m.fav || (G.prof.defense || []).includes(m.id)) continue; G.mons = G.mons.filter((x: any) => x.id !== id); c += 10 + m.lv * 2; n++; }
      if (!n) fail('Nenhum Pokémon pôde ser solto (favoritos, com cadeado e do time de PvP ficam).'); p.coins += c; g.event(G, `Soltou ${n} Pokémon da caixa (+${c}₽)`, 'info'); extra.released = n; break;
    }
    case 'tower': {
      B(G, 1, 'A Torre de Batalha'); const T = p.tower = p.tower || { floor: 0, best: 0, at: 0 };
      if (Date.now() - (T.at || 0) < 15000) fail('Seu time está descansando. Espere uns segundos.');
      const floor = T.floor + 1, res = await g.towerFight(G, floor); T.at = Date.now();
      if (res.win === 1) { T.floor = floor; const c = 40 * floor; p.coins += c; let bonus = '';
        if (floor % 10 === 0) { p.frag++; bonus = ' +1 Fragmento'; } if (floor % 25 === 0) { p.items.ticket = (p.items.ticket || 0) + 1; bonus += ' +1 Ticket de Raid'; }
        if (floor > T.best) { T.best = floor; await db.from('profiles').update({ tower: floor }).eq('id', uid); if (floor % 10 === 0) G.feed.push({ kind: 'tower', text: `${p.name} chegou ao andar ${floor} da Torre de Batalha!`, species: null, shiny: false }); }
        g.event(G, `Torre: andar ${floor} vencido! +${c}₽${bonus}`, 'win');
      } else { g.event(G, `Torre: derrota no andar ${floor}. A sequência recomeçou (recorde: ${T.best}).`, 'lose'); T.floor = 0; }
      extra.battle = { ...res, title: res.title + (res.win === 1 ? '' : ' · fim da sequência') }; break;
    }
    case 'fragTicket': { if (p.frag < E.FRAG_PER_TICKET) fail(`Precisa de ${E.FRAG_PER_TICKET} fragmentos.`); p.frag -= E.FRAG_PER_TICKET; p.items.ticket = (p.items.ticket || 0) + 1; g.event(G, `Trocou ${E.FRAG_PER_TICKET} fragmentos por 1 Ticket de Raid`, 'shop'); break; }
    case 'list': {
      B(G, 2, 'O mercado'); const m = mine(G, body.id), price = Math.round(+body.price); notLocked(m);
      if (!(price >= 10 && price <= 10_000_000)) fail('Preço entre 10 e 10.000.000₽.');
      if (m.loc === 'dc') fail('Tire da creche antes.'); if (m.loc === 'team' && teamOf(G).length <= 1) fail('Deixe pelo menos 1 no time.'); if ((G.prof.defense || []).includes(m.id)) fail('Tire do time de PvP antes.');
      const snap = g.view(m); m.loc = 'market'; reorder(G); await save(G); G.saved = true;
      const { error } = await db.rpc('list_pokemon', { p_uid: uid, p_pid: m.id, p_price: price, p_name: p.name, p_snap: snap }); if (error) fail('Não deu pra anunciar: ' + error.message);
      break;
    }
    case 'unlist': { const { error } = await db.rpc('cancel_listing', { p_uid: uid, p_lid: Number(body.listing) }); if (error) fail(error.message); break; }
    case 'buyListing': {
      B(G, 2, 'O mercado'); const { data: l } = await db.from('market').select('*').eq('id', Number(body.listing)).maybeSingle();
      if (!l || l.status !== 'open') fail('Esse anúncio não está mais disponível.'); if (l.seller === uid) fail('É o seu próprio anúncio.');
      if (p.coins < l.price) fail('Moedas insuficientes.');
      p.coins -= Number(l.price); await save(G); G.saved = true;
      const { error } = await db.rpc('buy_listing', { p_uid: uid, p_lid: l.id, p_name: p.name, p_tax: E.MARKET_TAX });
      if (error) { await db.rpc('credit_inbox', { uid, amount: Number(l.price) }); fail('Compra falhou: ' + error.message); }
      await notify(l.seller, '💰 Venda no mercado!', `${p.name} comprou seu ${l.snapshot.n} por ${l.price}₽.`);
      await db.from('feed').insert({ user_id: uid, name: p.name, kind: 'market', text: `${p.name} comprou ${l.snapshot.n}${l.shiny ? ' SHINY' : ''} de ${l.seller_name} por ${l.price}₽`, species: l.species, shiny: l.shiny });
      break;
    }
    case 'tradeOffer': {
      B(G, 2, 'As trocas'); const m = mine(G, body.id); notLocked(m); if (m.loc === 'dc') fail('Tire da creche antes.'); if (m.loc === 'team' && teamOf(G).length <= 1) fail('Deixe pelo menos 1 no time.'); if ((G.prof.defense || []).includes(m.id)) fail('Tire do time de PvP antes.');
      const { data: to } = await db.from('profiles').select('id,name').eq('id', body.to).maybeSingle(); if (!to || to.id === uid) fail('Treinador inválido.');
      let want = null; if (body.want) { const { data: w } = await db.from('pokemon').select('*').eq('id', body.want).eq('owner', to.id).in('loc', ['team', 'box']).maybeSingle(); if (!w) fail('Esse Pokémon do amigo não está disponível.'); const wm = fromRow(w); want = await g.viewAsync(wm); }
      const snap = g.view(m); m.loc = 'trade'; reorder(G); await save(G); G.saved = true;
      const { data: lk } = await db.from('pokemon').update({ loc: 'trade' }).eq('id', m.id).eq('owner', uid).in('loc', ['team', 'box']).select('id'); if (!lk || !lk.length) fail('Esse Pokémon não está disponível.');
      const { error } = await db.from('trades').insert({ from_user: uid, from_name: p.name, to_user: to.id, to_name: to.name, offer_id: m.id, offer_snap: snap, want_id: want ? want.id : null, want_snap: want });
      if (error) { await db.from('pokemon').update({ loc: 'box' }).eq('id', m.id).eq('owner', uid); fail(error.message); }
      await notify(to.id, '🔄 Proposta de troca', `${p.name} quer trocar ${snap.n} com você.`);
      break;
    }
    case 'tradeAnswer': {
      const id = Number(body.trade), ok = !!body.accept, give = body.give ? String(body.give) : null;
      if (ok && give) { const m = mine(G, give); notLocked(m); if (m.loc === 'dc') fail('Tire da creche antes.'); if (m.loc === 'team' && teamOf(G).length <= 1) fail('Deixe pelo menos 1 no time.'); if ((G.prof.defense || []).includes(m.id)) fail('Tire do time de PvP antes.'); }
      await save(G); G.saved = true;
      const { data: tr } = await db.from('trades').select('from_user,offer_snap').eq('id', id).maybeSingle();
      const { error } = await db.rpc('answer_trade', { p_uid: uid, p_tid: id, p_accept: ok, p_give: give }); if (error) fail(error.message);
      if (tr) await notify(tr.from_user, ok ? '✅ Troca aceita!' : '❌ Troca recusada', `${p.name} ${ok ? 'aceitou' : 'recusou'} sua troca de ${tr.offer_snap?.n || 'Pokémon'}.`);
      break;
    }
    case 'tradeCancel': { await save(G); G.saved = true; const { error } = await db.rpc('cancel_trade', { p_uid: uid, p_tid: Number(body.trade) }); if (error) fail(error.message); break; }
    case 'pushSub': {
      const sub = body.sub || {}; const ep = String(sub.endpoint || ''); if (!/^https:\/\//.test(ep) || ep.length > 1000) fail('Inscrição inválida.');
      const { error } = await db.from('push_subs').upsert({ endpoint: ep, user_id: uid, sub }); if (error) fail(error.message); break;
    }
    case 'pushUnsub': { await db.from('push_subs').delete().eq('endpoint', String(body.endpoint || '')).eq('user_id', uid); break; }
    case 'chat': {
      const text = String(body.text || '').trim().slice(0, 240); if (!text) fail('Mensagem vazia.');
      const { data: last } = await db.from('chat').select('at').eq('user_id', uid).order('id', { ascending: false }).limit(1);
      if (last && last[0] && Date.now() - new Date(last[0].at).getTime() < 1500) fail('Calma, uma mensagem por vez.');
      await db.from('chat').insert({ user_id: uid, name: p.name, text }); break;
    }
    case 'dex': { const out: any = {}; for (let i = 1; i <= 251; i++) { const d: any = MEM.get('m2:' + i) || MEM.get('mon:' + i); if (d) out[i] = { n: E.cap(d.n), t: d.t }; } extra.dex = out; break; }
    default: fail('Ação desconhecida.');
  }
  if (!G.saved) await save(G);
  const fresh = G.saved ? await load(uid) : G; if (G.saved) { fresh.p.scene = p.scene; }
  return state(fresh, extra);
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    await loadMem();
    let uid: string | null = null;
    if (TEST_KEY && req.headers.get('x-test-key') === TEST_KEY) uid = req.headers.get('x-test-user');
    else {
      const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '');
      const { data, error } = await db.auth.getUser(jwt); if (error || !data.user) return json({ ok: false, error: 'Faça login de novo.' }, 401);
      uid = data.user.id;
    }
    const body = await req.json().catch(() => ({}));
    return json(await handle(uid!, body));
  } catch (e) {
    if (e instanceof Fail) return json({ ok: false, error: e.message });
    console.error(e); return json({ ok: false, error: 'Erro no servidor: ' + ((e as Error).message || e) }, 500);
  }
});

// Pokemoon — motor do jogo (roda no servidor). JS puro, funciona em Deno e Node.
export const MAXDEX = 151, BASE_SHINY = 4096;
export const ENC_MS = 8000, OFFLINE_CAP = 8 * 3600e3, REST_MS = 20000;
export const CATCH_HP = 0.3, CATCH_DIFF = 0.55, FLEE = 0.12, FRAG_DROP = 0.03;
export const EGG_FEE = 200, LAY_MS = 5 * 60e3, HATCH_MS = 20 * 60e3, INCUB = 4, FRAG_COST = 10;
export const MARKET_TAX = 0.07, KNOT_DROP = 0.005, TICKET_START = 3, FRAG_PER_TICKET = 10;

export const NAT = ['Hardy','Lonely','Brave','Adamant','Naughty','Bold','Docile','Relaxed','Impish','Lax','Timid','Hasty','Serious','Jolly','Naive','Modest','Mild','Quiet','Bashful','Rash','Calm','Gentle','Sassy','Careful','Quirky'];
const NO = [1, 2, 5, 3, 4];
export const natMod = n => { const u = NO[Math.floor(n / 5)], d = NO[n % 5]; return u === d ? [0, 0] : [u, d]; };

const CH = {normal:[[],['rock','steel'],['ghost']],fire:[['grass','ice','bug','steel'],['fire','water','rock','dragon'],[]],water:[['fire','ground','rock'],['water','grass','dragon'],[]],electric:[['water','flying'],['electric','grass','dragon'],['ground']],grass:[['water','ground','rock'],['fire','grass','poison','flying','bug','dragon','steel'],[]],ice:[['grass','ground','flying','dragon'],['fire','water','ice','steel'],[]],fighting:[['normal','ice','rock','dark','steel'],['poison','flying','psychic','bug','fairy'],['ghost']],poison:[['grass','fairy'],['poison','ground','rock','ghost'],['steel']],ground:[['fire','electric','poison','rock','steel'],['grass','bug'],['flying']],flying:[['grass','fighting','bug'],['electric','rock','steel'],[]],psychic:[['fighting','poison'],['psychic','steel'],['dark']],bug:[['grass','psychic','dark'],['fire','fighting','poison','flying','ghost','steel','fairy'],[]],rock:[['fire','ice','flying','bug'],['fighting','ground','steel'],[]],ghost:[['psychic','ghost'],['dark'],['normal']],dragon:[['dragon'],['steel'],['fairy']],dark:[['psychic','ghost'],['fighting','dark','fairy'],[]],steel:[['ice','rock','fairy'],['fire','water','electric','steel'],[]],fairy:[['fighting','dragon','dark'],['fire','poison','steel'],[]]};
export const eff = (a, defs) => CH[a] ? defs.reduce((m, t) => m * (CH[a][0].includes(t) ? 2 : CH[a][1].includes(t) ? .5 : CH[a][2].includes(t) ? 0 : 1), 1) : 1;

export const BALLS = [{ k: 'poke', n: 'Pokébola', p: 20, m: 1 }, { k: 'great', n: 'Grande Bola', p: 60, m: 1.5 }, { k: 'ultra', n: 'Ultra Bola', p: 120, m: 2 }];
export const ITEMS = {
  stone: { n: 'Pedra da Evolução', d: 'Evolui quem não evolui por nível', p: 500, stack: true },
  ever: { n: 'Pedra Eterna', d: 'Na creche, o filhote herda a natureza do Pai 1', p: 3000 },
  knot: { n: 'Laço do Destino', d: 'Na creche, o filhote herda 5 IVs em vez de 3. Raríssimo: só cai em raids', p: 0 },
  ticket: { n: 'Ticket de Raid', d: 'Entrada pra uma raid. Preço provisório', p: 1500, stack: true },
};

export const CITIES = [
  { n: 'Pewter', badge: 'Insígnia Pedra', routes: [
    { n: 'Rota 1', th: 'campo', min: 2, max: 5, c: [16, 19], r: [], tr: { n: 'Jovem Tiago', t: [[19, 4], [16, 5]] } },
    { n: 'Rota 22', th: 'campo', min: 3, max: 5, c: [19, 21, 29, 32], r: [56], tr: { n: 'Rival', rival: 1 } },
    { n: 'Rota 2', th: 'campo', min: 3, max: 6, c: [16, 19, 10, 13], r: [], tr: { n: 'Caçador de Insetos Rui', t: [[10, 7], [13, 7]] } },
    { n: 'Floresta de Viridian', th: 'floresta', min: 4, max: 7, c: [10, 13, 11, 14], r: [25], tr: { n: 'Caçador de Insetos Davi', t: [[11, 9], [14, 9], [10, 9]] } }],
    gym: { tr: [{ n: 'Campista Léo', t: [[50, 11], [27, 11]] }], leader: { n: 'Líder Brock', t: [[74, 12], [95, 14]], iv: 20 }, reward: { great: 10, coins: 1000 }, item: 'ever' } },
  { n: 'Cerulean', badge: 'Insígnia Cascata', routes: [
    { n: 'Rota 3', th: 'montanha', min: 6, max: 12, c: [21, 39, 23, 56], r: [27], tr: { n: 'Jovem Caio', t: [[21, 11], [19, 11], [23, 12]] } },
    { n: 'Mt. Moon', th: 'caverna', min: 8, max: 12, c: [41, 74, 46], r: [35], tr: { n: 'Recruta Rocket', t: [[19, 13], [41, 13], [23, 14]] } },
    { n: 'Rota 4', th: 'montanha', min: 9, max: 13, c: [19, 21, 23, 56], r: [], tr: { n: 'Rival', rival: 2 } },
    { n: 'Rotas 24 e 25', th: 'campo', min: 10, max: 15, c: [43, 69, 16, 48], r: [63], tr: { n: 'Montanhista Beto', t: [[74, 16], [66, 16], [95, 17]] } }],
    gym: { tr: [{ n: 'Nadadora Lia', t: [[116, 17], [90, 17]] }, { n: 'Pescador Zé', t: [[118, 18], [60, 18]] }], leader: { n: 'Líder Misty', t: [[120, 19], [121, 22]], iv: 22 }, reward: { ultra: 5, stone: 1, coins: 2000 } } },
];
CITIES.forEach((c, ci) => c.routes.forEach((r, ri) => { r.ci = ci; r.ri = ri; }));
export const ROUTES = CITIES.flatMap(c => c.routes);
ROUTES.forEach((r, i) => r.gi = i);
export const LEGS = [
  { k: 'zapdos', n: 'Usina Abandonada', id: 145, lv: 50, b: 2 },
  { k: 'articuno', n: 'Ilhas Seafoam', id: 144, lv: 50, b: 5 },
  { k: 'moltres', n: 'Estrada Vitória', id: 146, lv: 50, b: 8 },
  { k: 'mewtwo', n: 'Caverna Cerulean', id: 150, lv: 70, b: 9 }];
export const RAIDS = [
  { k: 'arcanine', id: 59, lv: 45, b: 8, tier: 2 }, { k: 'gengar', id: 94, lv: 45, b: 8, tier: 2 }, { k: 'lapras', id: 131, lv: 48, b: 8, tier: 3 }, { k: 'gyarados', id: 130, lv: 48, b: 8, tier: 3 }, { k: 'snorlax', id: 143, lv: 50, b: 8, tier: 3 },
  { k: 'zapdos', id: 145, lv: 60, b: 8, tier: 5, leg: 1 }, { k: 'articuno', id: 144, lv: 60, b: 8, tier: 5, leg: 1 }, { k: 'moltres', id: 146, lv: 60, b: 8, tier: 5, leg: 1 }, { k: 'mewtwo', id: 150, lv: 75, b: 8, tier: 6, leg: 1 }];
const CNT = { 1: 4, 4: 7, 7: 1 };
export const STARTERS = [1, 4, 7];

export const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const need = l => l ** 3;
export const cap = n => String(n).split('-').map(w => w ? w[0].toUpperCase() + w.slice(1) : w).join(' ');
const uuid = () => crypto.randomUUID();

/* ---------------- dados (PokéAPI com cache) ---------------- */
// store: { get(key) -> data|undefined, set(key,data), fetch(path) -> json }
export function makeDex(store) {
  const idOf = u => +u.split('/').filter(Boolean).pop();
  async function cached(key, path, reduce) {
    let v = store.get(key);
    if (v) return v;
    v = reduce(await store.fetch(path));
    await store.set(key, v);
    return v;
  }
  const mon = id => cached('mon:' + id, 'pokemon/' + id, d => {
    const lm = d.moves.map(m => { const v = m.version_group_details.filter(x => x.move_learn_method.name === 'level-up'); return v.length ? [m.move.name, Math.min(...v.map(x => x.level_learned_at))] : null; }).filter(Boolean).sort((a, b) => a[1] - b[1]);
    return { n: d.name, t: d.types.map(x => x.type.name), st: d.stats.map(x => x.base_stat), b: d.base_experience || 60, lm };
  });
  const species = id => cached('sp:' + id, 'pokemon-species/' + id, d => ({
    cr: d.capture_rate, ch: idOf(d.evolution_chain.url), eg: d.egg_groups.map(g => g.name), ne: d.egg_groups.some(g => g.name === 'no-eggs'),
    gr: d.gender_rate, leg: !!(d.is_legendary || d.is_mythical),
  }));
  async function chain(id) {
    const sp = await species(id);
    return cached('ch:' + sp.ch, 'evolution-chain/' + sp.ch, d => {
      const out = { root: idOf(d.chain.species.url), fam: [], evo: {} };
      const walk = n => { const i = idOf(n.species.url); out.fam.push(i); out.evo[i] = n.evolves_to.map(e => { const x = e.evolution_details[0] || {}; return { to: idOf(e.species.url), lvl: x.trigger && x.trigger.name === 'level-up' && x.min_level ? x.min_level : null }; }); n.evolves_to.forEach(walk); };
      walk(d.chain); return out;
    });
  }
  const evos = async id => ((await chain(id)).evo[id] || []).filter(e => e.to <= MAXDEX);
  const mv = n => cached('mv:' + n, 'move/' + n, d => ({ p: d.power || 0, t: d.type.name, c: d.damage_class.name, a: d.accuracy || 100 }));
  const TACKLE = { p: 40, t: 'normal', c: 'physical', a: 100 };
  async function move(n) { if (n === 'tackle') return TACKLE; try { return await mv(n); } catch { return TACKLE; } }
  async function pickMoves(id, lv) {
    const c = (await mon(id)).lm.filter(x => x[1] <= lv).reverse(), res = []; let k = 0;
    for (const [n] of c) { if (res.length >= 4 || k++ > 12) break; if (res.includes(n)) continue; const d = await move(n); if (d.p) res.push(n); }
    return res.length ? res : ['tackle'];
  }
  return { mon, species, chain, evos, move, pickMoves };
}

/* ---------------- Pokémon ---------------- */
export function makeGame(D) {
  const S = {}; // sync caches for stats
  const genderOf = sp => sp.gr < 0 ? null : Math.random() * 8 < sp.gr ? 'F' : 'M';
  async function newMon(id, lv, o = {}) {
    const sp = await D.species(id); await D.mon(id);
    const m = { id: uuid(), species: id, lv, xp: need(lv), iv: o.iv || Array.from({ length: 6 }, () => rnd(0, 31)), nat: o.nat ?? rnd(0, 24),
      sh: Math.random() < (o.rolls || 1) / BASE_SHINY, ot: o.ot, otn: o.otn, mv: await D.pickMoves(id, lv), g: o.g !== undefined ? o.g : genderOf(sp), loc: 'box', pos: 0 };
    await prep(m); m.hp = m.max; return m;
  }
  async function prep(m) { const d = await D.mon(m.species); S[m.species] = d; for (const n of m.mv) await D.move(n); m.max = stats(m)[0]; if (m.hp == null || m.hp > m.max) m.hp = m.max; return m; }
  function stats(m) {
    const b = (S[m.species] || { st: [50, 50, 50, 50, 50, 50] }).st, [u, d] = natMod(m.nat);
    return b.map((v, i) => { const x = Math.floor((2 * v + m.iv[i]) * m.lv / 100); if (!i) return x + m.lv + 10; return Math.floor((x + 5) * (i === u ? 1.1 : i === d ? .9 : 1)); });
  }
  const ivp = m => Math.round(m.iv.reduce((a, b) => a + b, 0) / 186 * 100);
  const pdp = m => { const s = stats(m); return Math.round(s[0] * .6 + Math.max(s[1], s[3]) * 1.3 + (s[2] + s[4]) * .55 + s[5] * .8); };
  const name = m => cap(S[m.species] ? S[m.species].n : '???');
  const types = m => S[m.species] ? S[m.species].t : ['normal'];

  /* ---- batalha ---- */
  const mvCache = {};
  async function loadMoves(list) { for (const m of list) for (const n of m.mv) mvCache[n] = await D.move(n); }
  const dmgBase = (L, P, A, De) => Math.floor(Math.floor(Math.floor(2 * L / 5 + 2) * P * A / De) / 50) + 2;
  function attack(A, B, R = Math.random) {
    const sa = stats(A), sd = stats(B), dt = types(B), at = types(A); let best = null, bv = -1;
    for (const n of A.mv) { const d = mvCache[n]; if (!d || !d.p) continue; const sp = d.c === 'special';
      const v = dmgBase(A.lv, d.p, sa[sp ? 3 : 1], sd[sp ? 4 : 2]) * eff(d.t, dt) * (at.includes(d.t) ? 1.5 : 1) * d.a / 100; if (v > bv) { bv = v; best = n; } }
    if (!best) best = 'tackle';
    const d = mvCache[best] || { p: 40, t: 'normal', c: 'physical', a: 100 }, sp = d.c === 'special', e = eff(d.t, dt);
    if (R() * 100 >= d.a) return { dmg: 0, mv: best, miss: true, e };
    const crit = R() < 1 / 24, r = (85 + Math.floor(R() * 16)) / 100;
    let dmg = Math.floor(dmgBase(A.lv, d.p, sa[sp ? 3 : 1], sd[sp ? 4 : 2]) * (at.includes(d.t) ? 1.5 : 1) * e * (crit ? 1.5 : 1) * r);
    if (e > 0) dmg = Math.max(1, dmg);
    return { dmg, mv: best, miss: false, e, crit };
  }
  const effTxt = r => r.miss ? ' Errou!' : (r.crit ? ' Crítico!' : '') + (r.e > 1 ? ' Super efetivo!' : r.e === 0 ? ' Não afetou…' : r.e < 1 ? ' Pouco efetivo…' : '');
  const snap = x => x ? { s: x.species, sh: !!x.sh, hp: Math.max(0, x.hp), max: x.max, lv: x.lv, n: name(x) } : null;
  // batalha completa entre dois times (cópias), devolve quadros para replay
  function sim(A, B, carry = false) {
    const cl = (t, k) => t.map(m => { const x = { ...m, iv: m.iv, mv: m.mv }; x.max = stats(x)[0]; if (!k || x.hp == null) x.hp = x.max; return x; });
    const a = cl(A, carry), b = cl(B, false); let i = 0, j = 0; const log = [];
    const fr = t => log.push({ t, a: snap(a[i]), b: snap(b[j]) });
    while (i < a.length && a[i].hp <= 0) i++;
    if (i >= a.length) return { win: 2, log: [{ t: 'Seu time está sem energia.', a: null, b: snap(b[0]) }], a };
    fr(`${name(a[i])} vs ${name(b[0])}!`);
    for (let turn = 0; turn < 400 && i < a.length && j < b.length; turn++) {
      const x = a[i], y = b[j], vx = stats(x)[5], vy = stats(y)[5];
      const order = vx > vy || (vx === vy && Math.random() < .5) ? [[x, y, 'b'], [y, x, 'a']] : [[y, x, 'a'], [x, y, 'b']];
      for (const [att, def, side] of order) {
        const r = attack(att, def); def.hp = Math.max(0, def.hp - r.dmg); fr(`${name(att)} usou ${cap(r.mv)}.${effTxt(r)}`);
        if (def.hp <= 0) { const nm = name(def); if (side === 'a') { i++; while (i < a.length && a[i].hp <= 0) i++; } else j++; const nx = side === 'a' ? a[i] : b[j]; fr(`${nm} desmaiou!${nx ? ' Entra ' + name(nx) + '.' : ''}`); break; }
      }
    }
    let win; if (j >= b.length) win = 1; else if (i >= a.length) win = 2; else { const f = t => t.reduce((s, m) => s + m.hp / m.max, 0); win = f(a) >= f(b) ? 1 : 2; }
    return { win, log, a };
  }

  /* ---- jogador ---- */
  function newState(name, tid, starter) {
    return { name, tid, coins: 150, balls: { poke: 10, great: 0, ultra: 0 }, items: { stone: 0 }, frag: 0, route: 0, beat: {}, caught: { [starter]: 1 }, seen: { [starter]: 1 },
      filter: { on: true, novos: true, iv: 0, raros: true, todos: false, nat: -1 }, ball: 'poke', starter, clock: null, rest: 0, eggs: [], dc: { next: 0 }, log: [], scene: null,
      stats: { wins: 0, caught: 0, hatched: 0, shinies: 0 }, raid: { day: '', n: 0 }, pvpAt: 0, chatAt: 0 };
  }
  const badges = p => Object.keys(p.beat).filter(k => k[0] === 'g').length;
  const beat = (p, k) => p.beat[k] || 0;
  const kanto = p => Object.keys(p.caught).filter(i => +i <= 151).length;
  const rolls = p => kanto(p) >= 151 ? 3 : 1;
  const unlocked = (p, gi) => { if (gi === 0) return true; const R = ROUTES[gi]; if (!R) return false; return R.ri === 0 ? !!beat(p, 'g' + (R.ci - 1)) : !!beat(p, 'r' + (gi - 1)); };
  const commonsDone = (p, gi) => ROUTES[gi].c.every(id => p.caught[id]);
  const gymOpen = (p, ci) => ROUTES.filter(r => r.ci === ci).every(r => beat(p, 'r' + r.gi));
  const team = G => G.mons.filter(m => m.loc === 'team').sort((a, b) => a.pos - b.pos);
  const ballCount = p => BALLS.reduce((a, b) => a + (p.balls[b.k] || 0), 0);
  function chooseBall(p, best) { const have = BALLS.filter(b => p.balls[b.k] > 0); if (!have.length) return null; if (best) return have[have.length - 1]; return have.find(b => b.k === p.ball) || have[0]; }
  function event(G, txt, k = 'info', feed) { G.p.log.unshift({ at: G.now, txt, k }); G.p.log = G.p.log.slice(0, 40); G.events.push({ txt, k }); if (feed) G.feed.push({ kind: k, text: txt, species: feed.species, shiny: !!feed.sh }); }
  function addMon(G, m) {
    m.ot = m.ot || G.uid; m.otn = m.otn || G.p.name;
    const t = team(G); if (t.length < 6) { m.loc = 'team'; m.pos = t.length ? Math.max(...t.map(x => x.pos)) + 1 : 0; } else m.loc = 'box';
    G.mons.push(m); G.p.caught[m.species] = 1; G.p.seen[m.species] = 1;
    if (m.sh) G.p.stats.shinies++;
  }
  function wantCatch(p, w, isLeg) {
    if (!ballCount(p)) return false; if (w.sh || isLeg) return true;
    const f = p.filter; if (!f.on) return false; if (f.todos) return true;
    return (f.novos && !p.caught[w.species]) || (f.iv > 0 && ivp(w) >= f.iv) || (f.raros && ROUTES[p.route].r.includes(w.species)) || (f.nat >= 0 && w.nat === f.nat);
  }
  async function learn(G, m, from) {
    for (const [n, l] of S[m.species].lm) { if (l <= from || l > m.lv || m.mv.includes(n)) continue;
      const d = await D.move(n); if (!d.p) continue; mvCache[n] = d;
      if (m.mv.length < 4) { m.mv.push(n); continue; }
      let w = 0; m.mv.forEach((x, k) => { if ((mvCache[x] || { p: 0 }).p < (mvCache[m.mv[w]] || { p: 0 }).p) w = k; });
      if (d.p > (mvCache[m.mv[w]] || { p: 0 }).p) m.mv[w] = n; }
  }
  async function gainXp(G, m, x) {
    m.xp += x; const from = m.lv; while (m.xp >= need(m.lv + 1) && m.lv < 100) m.lv++;
    if (m.lv === from) return; await learn(G, m, from);
    const ev = (await D.evos(m.species)).find(e => e.lvl && m.lv >= e.lvl);
    if (ev) { const old = name(m); await D.species(ev.to); m.species = ev.to; await prep(m); G.p.caught[m.species] = 1; G.p.seen[m.species] = 1; event(G, `${old} evoluiu para ${name(m)}!`, 'evo'); }
    const mx = stats(m)[0]; m.hp = Math.min(mx, m.hp + (mx - m.max)); m.max = mx;
  }
  async function tryCatch(G, w, isLeg) {
    const p = G.p, b = chooseBall(p, w.sh || isLeg); if (!b) return { res: 'noball' };
    p.balls[b.k]--; const cr = (await D.species(w.species)).cr;
    const pr = Math.min(1, ((3 * w.max - 2 * w.hp) * cr * b.m) / (3 * w.max) / 255 * CATCH_DIFF);
    if (Math.random() < Math.max(pr, .01)) {
      const m = { ...w }; m.hp = m.max; addMon(G, m); p.stats.caught++;
      const nice = m.sh || isLeg || ivp(m) === 100;
      event(G, `${p.name} pegou ${m.sh ? 'um ' + name(m) + ' SHINY ✨' : isLeg ? name(m) + ', o lendário!' : name(m)} (IV ${ivp(m)}%)`, m.sh ? 'shiny' : 'catch', nice ? m : null);
      return { res: 'caught', ball: b.n, m };
    }
    if (!isLeg && !w.sh && Math.random() < FLEE) return { res: 'fled', ball: b.n };
    return { res: 'miss', ball: b.n };
  }
  async function encounter(G, t, record) {
    const p = G.p, r = ROUTES[p.route], pool = [...r.c.flatMap(i => Array(8).fill(i)), ...r.r];
    const w = await newMon(pool[rnd(0, pool.length - 1)], rnd(r.min, r.max), { rolls: rolls(p) });
    await loadMoves([w]); p.seen[w.species] = 1;
    const tm = team(G); await loadMoves(tm);
    let want = wantCatch(p, w, false); const fr = record ? [] : null;
    const F = (txt, L) => fr && fr.push({ t: txt, w: snap(w), p: snap(L) });
    F(w.sh ? `✨ Um ${name(w)} SHINY apareceu! ✨` : `Um ${name(w)} selvagem (Nv ${w.lv}) apareceu!`, tm.find(m => m.hp > 0));
    if (w.sh) G.sum.shinySeen++;
    for (let turn = 0; turn < 80; turn++) {
      const L = tm.find(m => m.hp > 0);
      if (!L) { p.rest = t + REST_MS; tm.forEach(m => m.hp = m.max); F('Seu time desmaiou… descansando no Centro Pokémon.', null); G.sum.faints++; break; }
      if (want && w.hp <= w.max * CATCH_HP) {
        const c = await tryCatch(G, w, false);
        if (c.res === 'noball') { want = false; F('Sem Pokébolas! Compre mais na loja.', L); continue; }
        if (c.res === 'caught') { F(`${c.ball}… Pegou ${name(w)}! (IV ${ivp(w)}%, ${NAT[w.nat]})`, L); G.sum.caught.push({ s: w.species, sh: w.sh, iv: ivp(w) }); break; }
        if (c.res === 'fled') { F(`${c.ball}… ${name(w)} escapou e fugiu!`, L); break; }
        F(`${c.ball}… ${name(w)} escapou!`, L);
      }
      const h = attack(L, w); w.hp = Math.max(want ? 1 : 0, w.hp - h.dmg); F(`${name(L)} usou ${cap(h.mv)}.${effTxt(h)}`, L);
      if (w.hp <= 0) {
        const x = Math.floor(S[w.species].b * w.lv / 7), c = 5 + w.lv * 2, frag = Math.random() < FRAG_DROP;
        p.coins += c; p.stats.wins++; G.sum.wins++; G.sum.coins += c; G.sum.xp += x; if (frag) { p.frag++; G.sum.frag++; }
        F(`${name(L)} venceu ${name(w)}! +${c}₽ +${x} XP${frag ? ' · Fragmento Lendário!' : ''}`, L);
        await gainXp(G, L, x); for (const m of tm) if (m !== L) await gainXp(G, m, Math.floor(x * .3));
        break;
      }
      const rr = attack(w, L); L.hp = Math.max(0, L.hp - rr.dmg);
      F(L.hp <= 0 ? `${name(w)} usou ${cap(rr.mv)}. ${name(L)} desmaiou!` : `${name(w)} usou ${cap(rr.mv)}.${effTxt(rr)}`, L);
    }
    for (const m of tm) if (m.hp > 0) m.hp = Math.min(m.max, m.hp + Math.ceil(m.max * .08));
    if (fr) p.scene = { at: t, route: p.route, frames: fr };
  }

  /* ---- creche ---- */
  async function canBreed(a, b) {
    if (!a || !b || a.id === b.id) return 'Escolha dois Pokémon diferentes.';
    const A = await D.species(a.species), B = await D.species(b.species);
    if (A.ne || B.ne) return `${A.ne ? name(a) : name(b)} não pode ter ovos.`;
    const da = a.species === 132, db = b.species === 132;
    if (da && db) return 'Dois Ditto não geram ovo.'; if (da || db) return '';
    if (!a.g || !b.g) return 'Pokémon sem sexo só cruza com Ditto.';
    if (a.g === b.g) return 'Precisa de um macho e uma fêmea (ou um Ditto).';
    if (!A.eg.some(g => B.eg.includes(g))) return 'Esses dois não são do mesmo grupo de ovo.';
    return '';
  }
  async function makeEgg(G, a, b, at) {
    const mom = a.species === 132 ? b : b.species === 132 ? a : (a.g === 'F' ? a : b), ch = await D.chain(mom.species);
    let sp = ch.fam.find(i => i <= MAXDEX) || mom.species; if (sp === 29 || sp === 32) sp = Math.random() < .5 ? 29 : 32;
    const iv = Array.from({ length: 6 }, () => rnd(0, 31)), k = G.p.items.knot ? 5 : 3, src = [a, b];
    [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5).slice(0, k).forEach(j => { iv[j] = src[rnd(0, 1)].iv[j]; });
    const masuda = a.ot !== b.ot;
    return { id: uuid(), sp, iv, nat: G.p.items.ever ? a.nat : rnd(0, 24), rolls: rolls(G.p) + (masuda ? 5 : 0), masuda, ready: at + HATCH_MS, par: [name(a), name(b)] };
  }
  async function dayCare(G, now) {
    const p = G.p, dc = G.mons.filter(m => m.loc === 'dc').sort((a, b) => a.pos - b.pos);
    if (dc.length === 2 && !(await canBreed(dc[0], dc[1]))) {
      let g = 0; if (!p.dc.next) p.dc.next = now + LAY_MS;
      while (p.dc.next <= now && p.eggs.length < INCUB && p.coins >= EGG_FEE && g++ < 50) { p.coins -= EGG_FEE; p.eggs.push(await makeEgg(G, dc[0], dc[1], p.dc.next)); p.dc.next += LAY_MS; event(G, `Ovo novo na creche (−${EGG_FEE}₽)`, 'egg'); }
      if (p.dc.next <= now) p.dc.next = now + 15000;
    }
    const done = p.eggs.filter(e => e.ready <= now); if (!done.length) return;
    p.eggs = p.eggs.filter(e => e.ready > now);
    for (const e of done) {
      const m = await newMon(e.sp, 1, { iv: e.iv, nat: e.nat, rolls: e.rolls, ot: G.uid, otn: p.name });
      addMon(G, m); p.stats.hatched++; G.sum.hatched.push({ s: m.species, sh: m.sh, iv: ivp(m) });
      event(G, `O ovo chocou: ${m.sh ? name(m) + ' SHINY ✨' : name(m)} com IV ${ivp(m)}%`, m.sh ? 'shiny' : 'egg', m.sh || ivp(m) === 100 ? m : null);
    }
  }

  /* ---- sincronização (idle no servidor) ---- */
  async function sync(G) {
    const p = G.p, now = G.now;
    G.sum = { wins: 0, coins: 0, xp: 0, frag: 0, caught: [], hatched: [], faints: 0, shinySeen: 0, ms: 0 };
    let t = p.clock || now; if (now - t > OFFLINE_CAP) t = now - OFFLINE_CAP; const start = t;
    await prepAll(G);
    let guard = 0;
    while (t + ENC_MS <= now && guard++ < 4000) {
      t += ENC_MS; await dayCare(G, t);
      if (p.rest > t) continue;
      if (!team(G).length) continue;
      await encounter(G, t, t + ENC_MS > now);
    }
    p.clock = t; G.sum.ms = t - start; await dayCare(G, now);
  }
  async function prepAll(G) { for (const m of G.mons) await prep(m); await loadMoves(G.mons); }

  /* ---- treinadores, ginásios, lendários ---- */
  async function tMon(id, lv, iv) { const m = await newMon(id, lv, { iv: Array(6).fill(Math.min(31, Math.round(iv))), nat: 0, g: null }); m.sh = false; return m; }
  function trainerDef(p, gi) { const tr = ROUTES[gi].tr; if (!tr.rival) return tr; const c = CNT[p.starter] || 4; return { n: 'Rival', t: tr.rival === 1 ? [[16, 8], [c, 9]] : [[17, 17], [63, 16], [19, 15], [c + 1, 18]], iv: 15 }; }
  async function buildT(tr, iv, plus = 0) { const out = []; for (const [id, lv] of tr.t) out.push(await tMon(id, Math.min(100, lv + plus), (tr.iv || iv) + plus / 2)); await loadMoves(out); return out; }
  async function chainFight(G, list) {
    await prepAll(G); let cur = team(G).map(m => ({ ...m, hp: m.max })); const log = []; let win = 1;
    for (const [k, x] of list.entries()) {
      const alive = cur.filter(m => m.hp > 0);
      log.push({ t: `${x.n} quer batalhar!${k && list.length > 1 ? ' (sem cura entre as lutas)' : ''}`, a: snap(alive[0]), b: snap(x.team[0]) });
      const res = sim(alive, x.team, true); log.push(...res.log);
      if (res.win !== 1) { win = 2; log.push({ t: `Você perdeu para ${x.n}. Treine mais seu time!`, a: null, b: snap(x.team[0]) }); break; }
      log.push({ t: `Você venceu ${x.n}!`, a: snap(res.a.find(m => m.hp > 0)), b: null }); cur = res.a;
    }
    return { win, log };
  }
  async function fightRoute(G, gi) {
    const p = G.p; if (!ROUTES[gi] || !unlocked(p, gi)) throw new Error('Rota bloqueada.'); if (!commonsDone(p, gi)) throw new Error('Pegue todos os comuns da rota primeiro.');
    const tr = trainerDef(p, gi), res = await chainFight(G, [{ n: tr.n, team: await buildT(tr, 10) }]);
    if (res.win === 1) { const first = !beat(p, 'r' + gi); p.beat['r' + gi] = beat(p, 'r' + gi) + 1;
      if (first) { const c = 50 * Math.max(...tr.t.map(x => x[1])); p.coins += c; event(G, `Venceu ${tr.n}! +${c}₽${ROUTES[gi + 1] && unlocked(p, gi + 1) ? ' · ' + ROUTES[gi + 1].n + ' liberada!' : ''}`, 'win'); } else event(G, `Venceu ${tr.n} de novo.`, 'win'); }
    else event(G, `${tr.n} venceu. Fortaleça seu time.`, 'lose');
    return { title: 'Você vs ' + tr.n, ...res };
  }
  async function fightGym(G, ci) {
    const p = G.p, c = CITIES[ci]; if (!c || !gymOpen(p, ci)) throw new Error('Ginásio fechado.');
    const g = c.gym, n = beat(p, 'g' + ci), plus = n * 10, list = [];
    for (const tr of g.tr) list.push({ n: tr.n, team: await buildT(tr, 15, plus) });
    list.push({ n: g.leader.n, team: await buildT(g.leader, 20, plus) });
    const res = await chainFight(G, list);
    if (res.win === 1) {
      p.beat['g' + ci] = n + 1; const rw = g.reward; p.coins += rw.coins * (n + 1);
      if (!n) { if (rw.great) p.balls.great += rw.great; if (rw.ultra) p.balls.ultra += rw.ultra; if (rw.stone) p.items.stone = (p.items.stone || 0) + rw.stone;
        event(G, `${p.name} conquistou a ${c.badge}!`, 'badge', { species: 0 }); }
      else { let it = ''; if (n === 1 && g.item && !p.items[g.item]) { p.items[g.item] = 1; it = ' e ganhou ' + ITEMS[g.item].n; } event(G, `Revanche ${n} em ${c.n} vencida! +${rw.coins * (n + 1)}₽${it}`, 'win'); }
    } else event(G, `O ginásio de ${c.n} venceu. Treine e volte!`, 'lose');
    return { title: 'Ginásio de ' + c.n + (n ? ' · revanche ' + n : ''), ...res };
  }
  async function legend(G, i) {
    const p = G.p, L = LEGS[i]; p.legs = p.legs || {};
    if (!L) throw new Error('Lugar inválido.'); if (badges(p) < L.b) throw new Error(`Precisa de ${L.b} insígnias.`); if (p.legs[L.k]) throw new Error('Você já capturou esse lendário.');
    if (p.frag < FRAG_COST) throw new Error(`Precisa de ${FRAG_COST} fragmentos.`);
    p.frag -= FRAG_COST; await prepAll(G);
    const w = await newMon(L.id, L.lv, { rolls: rolls(p), g: null }); await loadMoves([w]); p.seen[w.species] = 1;
    const tm = team(G).map(m => ({ ...m, hp: m.max })), log = [], F = (t, a) => log.push({ t, a: snap(a), b: snap(w) });
    F(`${w.sh ? '✨ SHINY ✨ ' : ''}${name(w)} apareceu em ${L.n}! Sem fuga.`, tm[0]); let win = 2;
    for (let turn = 0; turn < 200; turn++) {
      const A = tm.find(m => m.hp > 0); if (!A) { F('Seu time caiu e o lendário foi embora…', null); break; }
      if (w.hp <= w.max * CATCH_HP) { const c = await tryCatch(G, w, true);
        if (c.res === 'noball') { F('Sem Pokébolas… o lendário foi embora.', A); break; }
        if (c.res === 'caught') { F(`${c.ball}… Pegou ${name(w)}!`, A); p.legs[L.k] = 1; win = 1; break; }
        F(`${c.ball}… ${name(w)} escapou!`, A); }
      const h = attack(A, w); w.hp = Math.max(1, w.hp - h.dmg); F(`${name(A)} usou ${cap(h.mv)}.${effTxt(h)}`, A);
      const r = attack(w, A); A.hp = Math.max(0, A.hp - r.dmg); F(`${name(w)} usou ${cap(r.mv)}.${A.hp <= 0 ? ' ' + name(A) + ' desmaiou!' : effTxt(r)}`, A);
    }
    return { title: L.n, win, log };
  }

  /* ---- PvP e raid ---- */
  function aiPick(def, att) {
    const score = m => { let s = pdp(m) / 400; for (const o of att) s += Math.max(...m.mv.map(n => mvCache[n] ? eff(mvCache[n].t, types(o)) : 1)) - .8 * Math.max(...o.mv.map(n => mvCache[n] ? eff(mvCache[n].t, types(m)) : 1)); return s; };
    return [...def].sort((a, b) => score(b) - score(a)).slice(0, 4);
  }
  async function pvp(mine, theirsAll) {
    for (const m of [...mine, ...theirsAll]) await prep(m); await loadMoves([...mine, ...theirsAll]);
    const theirs = aiPick(theirsAll, mine); return sim(mine, theirs);
  }
  async function raidFight(G, R) {
    await prepAll(G); const p = G.p;
    const w = await newMon(R.id, R.lv, { rolls: rolls(p), g: R.leg ? null : undefined }); await loadMoves([w]); p.seen[w.species] = 1;
    const mult = R.leg ? 5 : 4, BH = { ...w, max: w.max * mult, hp: w.max * mult };
    const tm = team(G).map(m => ({ ...m, hp: m.max })), log = [];
    const F = (t, a) => log.push({ t, a: snap(a), b: { s: w.species, sh: !!w.sh, hp: Math.max(0, BH.hp), max: BH.max, lv: w.lv, n: name(w) } });
    F(`${w.sh ? '✨ SHINY ✨ ' : ''}Raid: ${name(w)} Nv ${w.lv} apareceu!`, tm[0]);
    let beat = false;
    for (let turn = 0; turn < 90; turn++) {
      const A = tm.find(m => m.hp > 0); if (!A) { F('Seu time caiu… o chefe venceu a raid.', null); break; }
      const h = attack(A, w); BH.hp = Math.max(0, BH.hp - h.dmg); F(`${name(A)} usou ${cap(h.mv)}.${effTxt(h)}`, A);
      if (BH.hp <= 0) { beat = true; F(`${name(w)} foi derrotado! Hora da captura…`, A); break; }
      const r = attack(w, A); A.hp = Math.max(0, A.hp - Math.floor(r.dmg * .8)); F(`${name(w)} usou ${cap(r.mv)}.${A.hp <= 0 ? ' ' + name(A) + ' desmaiou!' : effTxt(r)}`, A);
    }
    if (!beat && tm.some(m => m.hp > 0)) F(`O tempo acabou e ${name(w)} fugiu.`, tm.find(m => m.hp > 0));
    let caught = null;
    if (beat) {
      const chance = R.k === 'mewtwo' ? .02 : R.leg ? .03 : .15;
      for (let i = 1; i <= 5; i++) {
        if (Math.random() < chance) { const m = { ...w }; m.hp = m.max; addMon(G, m); p.stats.caught++; caught = m;
          const nice = m.sh || R.leg || ivp(m) === 100;
          event(G, `${p.name} pegou ${m.sh ? 'um ' + name(m) + ' SHINY ✨' : R.leg ? name(m) + ', o lendário!' : name(m)} na raid (IV ${ivp(m)}%)`, m.sh ? 'shiny' : 'catch', nice ? m : null);
          F(`Bola de Raid ${i}/5… Pegou ${name(w)}! (IV ${ivp(w)}%)`, null); break; }
        F(`Bola de Raid ${i}/5… ${name(w)} escapou!`, null);
      }
      if (!caught) F(`${name(w)} fugiu depois da última bola.`, null);
    }
    return { title: 'Raid: ' + name(w), win: beat ? 1 : 2, log, beat, caught: !!caught };
  }

  /* ---- visão pro cliente ---- */
  function view(m) {
    const st = stats(m);
    return { id: m.id, s: m.species, n: name(m), t: types(m), lv: m.lv, xp: m.xp, nx: need(m.lv + 1), px: need(m.lv), iv: m.iv, nat: m.nat, g: m.g, sh: !!m.sh, ot: m.ot, otn: m.otn,
      mv: m.mv.map(n => ({ n: cap(n), ...(mvCache[n] || { p: 40, t: 'normal' }) })), hp: m.hp, max: st[0], st, pdp: pdp(m), ivp: ivp(m), loc: m.loc, pos: m.pos };
  }
  async function viewAsync(m) { await prep(m); await loadMoves([m]); return view(m); }
  function journey(p) {
    return CITIES.map((c, ci) => ({ n: c.n, badge: c.badge, beat: beat(p, 'g' + ci), gymOpen: gymOpen(p, ci),
      gym: { tr: c.gym.tr.map(t => t.n), leader: c.gym.leader.n },
      routes: c.routes.map(r => ({ gi: r.gi, n: r.n, th: r.th, min: r.min, max: r.max, c: r.c, r: r.r, tr: trainerDef(p, r.gi).n, open: unlocked(p, r.gi), beat: beat(p, 'r' + r.gi), ready: commonsDone(p, r.gi) })) }));
  }
  return { newMon, prep, prepAll, stats, ivp, pdp, name, view, viewAsync, sim, sync, newState, badges, kanto, team, addMon, event, canBreed, fightRoute, fightGym, legend, pvp, raidFight, journey, unlocked, loadMoves, mvCache, wantCatch };
}

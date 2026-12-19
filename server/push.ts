// Pokemoon — notificações no celular (Supabase Edge Function "push", sem JWT)
// Usa Web Push sem conteúdo (só o aviso). O app, ao receber, busca o texto aqui.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-key', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } });
const b64u = (buf: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// chaves guardadas no banco (geradas na primeira vez)
let KEYS: { pub: string; jwk: JsonWebKey; cron: string } | null = null;
async function keys() {
  if (KEYS) return KEYS;
  const { data } = await db.from('app_secret').select('k,v').in('k', ['vapid_pub', 'vapid_jwk', 'cron_key']);
  const m = Object.fromEntries((data || []).map((r: any) => [r.k, r.v]));
  if (!m.vapid_pub || !m.vapid_jwk || !m.cron_key) {
    const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const jwk = await crypto.subtle.exportKey('jwk', kp.privateKey), pub = b64u(await crypto.subtle.exportKey('raw', kp.publicKey));
    const cron = b64u(crypto.getRandomValues(new Uint8Array(24)));
    await db.from('app_secret').upsert([{ k: 'vapid_pub', v: pub }, { k: 'vapid_jwk', v: JSON.stringify(jwk) }, { k: 'cron_key', v: cron }]);
    m.vapid_pub = pub; m.vapid_jwk = JSON.stringify(jwk); m.cron_key = cron;
  }
  KEYS = { pub: m.vapid_pub, jwk: JSON.parse(m.vapid_jwk), cron: m.cron_key };
  return KEYS;
}
async function vapidJwt(aud: string) {
  const k = await keys(), key = await crypto.subtle.importKey('jwk', k.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const enc = (o: unknown) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const head = enc({ typ: 'JWT', alg: 'ES256' }), body = enc({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:pokemoon@example.com' });
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, new TextEncoder().encode(head + '.' + body));
  return `${head}.${body}.${b64u(sig)}`;
}
async function ping(endpoint: string) {
  const k = await keys(), aud = new URL(endpoint).origin;
  const r = await fetch(endpoint, { method: 'POST', headers: { TTL: '86400', Urgency: 'normal', Authorization: `vapid t=${await vapidJwt(aud)}, k=${k.pub}`, 'Content-Length': '0' } });
  return r.status;
}

async function run() {
  const now = Date.now();
  // 1) ovos prontos pra chocar
  const { data: profs } = await db.from('profiles').select('id,state');
  const { data: subs } = await db.from('push_subs').select('endpoint,user_id');
  const withSub = new Set((subs || []).map((s: any) => s.user_id));
  for (const p of profs || []) {
    if (!withSub.has(p.id)) continue;
    const eggs = (p.state && p.state.eggs) || [];
    const ready = eggs.filter((e: any) => e.ready <= now && e.ready > now - 6 * 3600e3);
    for (const e of ready) {
      const { data: ins } = await db.from('push_sent').upsert({ key: `egg:${e.id}` }, { onConflict: 'key', ignoreDuplicates: true }).select('key');
      if (ins && ins.length) await db.from('push_queue').insert({ user_id: p.id, title: '🥚 Ovo pronto!', body: `O ovo de ${(e.par || []).join(' + ')} está pronto pra chocar. Abra o Pokemoon!` });
    }
  }
  // 2) enviar o aviso pra quem tem novidade
  const { data: q } = await db.from('push_queue').select('id,user_id').eq('sent', false).limit(500);
  const users = [...new Set((q || []).map((x: any) => x.user_id))];
  let sent = 0;
  for (const u of users) {
    for (const s of (subs || []).filter((x: any) => x.user_id === u)) {
      try { const st = await ping(s.endpoint); if (st === 404 || st === 410) await db.from('push_subs').delete().eq('endpoint', s.endpoint); else sent++; } catch (_) { /* ignora */ }
    }
    await db.from('push_queue').update({ sent: true }).eq('user_id', u).eq('sent', false);
  }
  return { users: users.length, sent };
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const k = await keys();
    if (req.method === 'GET') return json({ publicKey: k.pub });
    const body = await req.json().catch(() => ({}));
    if (body.action === 'run') { if (req.headers.get('x-cron-key') !== k.cron) return json({ error: 'não autorizado' }, 401); return json(await run()); }
    if (body.action === 'pending') {
      const ep = String(body.endpoint || ''); const { data: s } = await db.from('push_subs').select('user_id').eq('endpoint', ep).maybeSingle();
      if (!s) return json({ items: [] });
      const { data: items } = await db.from('push_queue').select('id,title,body').eq('user_id', s.user_id).eq('seen', false).gt('created_at', new Date(Date.now() - 864e5).toISOString()).order('id', { ascending: false }).limit(3);
      if (items && items.length) await db.from('push_queue').update({ seen: true }).in('id', items.map((x: any) => x.id));
      return json({ items: items || [] });
    }
    return json({ error: 'ação desconhecida' }, 400);
  } catch (e) { console.error(e); return json({ error: String((e as Error).message || e) }, 500); }
});

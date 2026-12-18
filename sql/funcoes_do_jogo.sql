create or replace function public.save_game(p_uid uuid, p_ver int, p_state jsonb, p_inbox bigint, p_stats jsonb, p_upserts jsonb, p_deletes uuid[])
returns int language plpgsql security definer set search_path = '' as $$
declare nv int;
begin
  update public.profiles set state = p_state, ver = ver + 1, inbox_coins = inbox_coins - p_inbox,
    shinies = coalesce((p_stats->>'shinies')::int, shinies), dex = coalesce((p_stats->>'dex')::int, dex),
    best_pdp = coalesce((p_stats->>'best_pdp')::int, best_pdp), badges = coalesce((p_stats->>'badges')::int, badges), updated_at = now()
  where id = p_uid and ver = p_ver returning ver into nv;
  if nv is null then raise exception 'conflict'; end if;
  insert into public.pokemon(id, owner, species, data, loc, pos, pdp, ivp, shiny)
    select (x->>'id')::uuid, p_uid, (x->>'species')::int, x->'data', x->>'loc', (x->>'pos')::int, (x->>'pdp')::int, (x->>'ivp')::int, (x->>'shiny')::boolean
    from jsonb_array_elements(coalesce(p_upserts, '[]'::jsonb)) x
  on conflict (id) do update set species = excluded.species, data = excluded.data, loc = excluded.loc, pos = excluded.pos, pdp = excluded.pdp, ivp = excluded.ivp, shiny = excluded.shiny
    where public.pokemon.owner = p_uid and public.pokemon.loc in ('team','box','dc');
  delete from public.pokemon where owner = p_uid and id = any(coalesce(p_deletes, '{}')) and loc in ('team','box','dc');
  return nv;
end $$;

create or replace function public.list_pokemon(p_uid uuid, p_pid uuid, p_price bigint, p_name text, p_snap jsonb)
returns bigint language plpgsql security definer set search_path = '' as $$
declare r record; lid bigint;
begin
  update public.pokemon set loc = 'market' where id = p_pid and owner = p_uid and loc in ('team','box','market') returning * into r;
  if r is null then raise exception 'Pokémon indisponível'; end if;
  insert into public.market(seller, seller_name, pokemon_id, snapshot, species, shiny, ivp, pdp, price)
    values (p_uid, p_name, p_pid, p_snap, r.species, r.shiny, r.ivp, r.pdp, p_price) returning id into lid;
  return lid;
end $$;

create or replace function public.cancel_listing(p_uid uuid, p_lid bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare l record;
begin
  select * into l from public.market where id = p_lid and seller = p_uid and status = 'open' for update;
  if l is null then raise exception 'Anúncio não encontrado'; end if;
  update public.pokemon set loc = 'box' where id = l.pokemon_id and owner = p_uid and loc = 'market';
  update public.market set status = 'cancelled', closed_at = now() where id = p_lid;
end $$;

create or replace function public.buy_listing(p_uid uuid, p_lid bigint, p_name text, p_tax numeric)
returns void language plpgsql security definer set search_path = '' as $$
declare l record; n int;
begin
  select * into l from public.market where id = p_lid and status = 'open' for update;
  if l is null then raise exception 'Anúncio indisponível'; end if;
  if l.seller = p_uid then raise exception 'Anúncio próprio'; end if;
  update public.pokemon set owner = p_uid, loc = 'box' where id = l.pokemon_id and owner = l.seller and loc = 'market';
  get diagnostics n = row_count;
  if n = 0 then raise exception 'Pokémon indisponível'; end if;
  update public.market set status = 'sold', buyer = p_uid, buyer_name = p_name, closed_at = now() where id = p_lid;
  update public.profiles set inbox_coins = inbox_coins + floor(l.price * (1 - p_tax))::bigint where id = l.seller;
end $$;

create or replace function public.answer_trade(p_uid uuid, p_tid bigint, p_accept boolean, p_give uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare t record; g uuid; n int;
begin
  select * into t from public.trades where id = p_tid and to_user = p_uid and status = 'open' for update;
  if t is null then raise exception 'Troca não encontrada'; end if;
  if not p_accept then
    update public.pokemon set loc = 'box' where id = t.offer_id and owner = t.from_user and loc = 'trade';
    update public.trades set status = 'declined', closed_at = now() where id = p_tid; return;
  end if;
  g := coalesce(p_give, t.want_id);
  if g is null then raise exception 'Escolha um Pokémon para dar em troca'; end if;
  update public.pokemon set owner = t.from_user, loc = 'box' where id = g and owner = p_uid and loc in ('team','box');
  get diagnostics n = row_count; if n = 0 then raise exception 'Seu Pokémon não está disponível'; end if;
  update public.pokemon set owner = p_uid, loc = 'box' where id = t.offer_id and owner = t.from_user and loc = 'trade';
  get diagnostics n = row_count; if n = 0 then raise exception 'O Pokémon oferecido não está mais disponível'; end if;
  update public.trades set status = 'done', closed_at = now(), want_id = g where id = p_tid;
end $$;

create or replace function public.cancel_trade(p_uid uuid, p_tid bigint)
returns void language plpgsql security definer set search_path = '' as $$
declare t record;
begin
  select * into t from public.trades where id = p_tid and from_user = p_uid and status = 'open' for update;
  if t is null then raise exception 'Troca não encontrada'; end if;
  update public.pokemon set loc = 'box' where id = t.offer_id and owner = p_uid and loc = 'trade';
  update public.trades set status = 'cancelled', closed_at = now() where id = p_tid;
end $$;

revoke execute on function public.save_game(uuid,int,jsonb,bigint,jsonb,jsonb,uuid[]) from public, anon, authenticated;
revoke execute on function public.list_pokemon(uuid,uuid,bigint,text,jsonb) from public, anon, authenticated;
revoke execute on function public.cancel_listing(uuid,bigint) from public, anon, authenticated;
revoke execute on function public.buy_listing(uuid,bigint,text,numeric) from public, anon, authenticated;
revoke execute on function public.answer_trade(uuid,bigint,boolean,uuid) from public, anon, authenticated;
revoke execute on function public.cancel_trade(uuid,bigint) from public, anon, authenticated;

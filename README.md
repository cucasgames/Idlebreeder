# Pokemoon

Jogo idle de captura e criação de Pokémon para jogar com amigos. Projeto de fã, sem fins lucrativos. Dados e imagens da [PokéAPI](https://pokeapi.co).

## Estrutura

- `index.html`, `css/`, `js/` — o app (sem build: é só publicar a pasta). Login, todas as abas, PWA instalável.
- `server/` — o servidor do jogo (Supabase Edge Function `game`). Decide encontros, batalhas, capturas, shinies, ovos e tudo que envolve sorte, pra ninguém trapacear.
- `classico/` — a versão antiga, de arquivo único, que roda só no navegador.

## Back-end (Supabase, projeto `pokemoon`)

- Banco Postgres com tabelas `profiles`, `pokemon`, `market`, `trades`, `battles`, `raids`, `raid_hits`, `chat`, `feed`, `dex_cache`.
- Segurança (RLS): o app só **lê**; toda escrita passa pelo servidor.
- Login: Google, Discord e link por e-mail (Supabase Auth).

## Configurar o login (uma vez, no painel do Supabase)

1. **Authentication → URL Configuration**: em *Site URL* coloque o endereço do site (ex.: `https://pokemoon-teste.netlify.app`) e adicione o mesmo em *Redirect URLs*.
2. **Google**: crie um *OAuth client* (tipo Web) no Google Cloud Console com o redirecionamento `https://dlkysgohvvucwnceujai.supabase.co/auth/v1/callback`; cole o Client ID e o Secret em **Authentication → Providers → Google**.
3. **Discord**: em discord.com/developers crie uma aplicação, em *OAuth2* adicione o redirect `https://dlkysgohvvucwnceujai.supabase.co/auth/v1/callback`; cole o Client ID e o Secret em **Authentication → Providers → Discord**.

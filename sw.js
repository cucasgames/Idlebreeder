const C='pkm-v5',CORE=['./','index.html','css/app.css','js/app.js','js/battle.js','js/fx.js','js/config.js','icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(u.hostname.includes('raw.githubusercontent.com')){e.respondWith(caches.open('pkm-img').then(async c=>(await c.match(e.request))||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})));return}
 if(u.origin===location.origin&&e.request.method==='GET'){e.respondWith(fetch(e.request).then(r=>{const cl=r.clone();caches.open(C).then(c=>c.put(e.request,cl));return r}).catch(()=>caches.match(e.request)))}});
const PUSH_URL='https://dlkysgohvvucwnceujai.supabase.co/functions/v1/push';
self.addEventListener('push',e=>{e.waitUntil((async()=>{let items=[];try{const s=await self.registration.pushManager.getSubscription();const r=await fetch(PUSH_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'pending',endpoint:s&&s.endpoint})});items=(await r.json()).items||[]}catch(_){}
if(!items.length)items=[{title:'Pokemoon',body:'Tem novidade te esperando no jogo!'}];
for(const it of items)await self.registration.showNotification(it.title,{body:it.body,icon:'icon.svg',badge:'icon.svg',tag:'pkm-'+(it.id||'x')})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const l=await clients.matchAll({type:'window',includeUncontrolled:true});for(const c of l){if('focus' in c)return c.focus()}return clients.openWindow('./')})())});

/* Kronos: guarda la app en el móvil para que funcione sin internet */
const V='kronos-v20';
const CORE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png',
'ex/0077-relaxation.svg','ex/0077-tension.svg','ex/0105-relaxation.svg','ex/0105-tension.svg','ex/0109-relaxation.svg','ex/0109-tension.svg','ex/0113-relaxation.svg','ex/0113-tension.svg','ex/0121-relaxation.svg','ex/0121-tension.svg','ex/0130-relaxation.svg','ex/0130-tension.svg','ex/0162-relaxation.svg','ex/0162-tension.svg','ex/0284-relaxation.svg','ex/0284-tension.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  /* la página: primero internet (para recibir mejoras), si no hay, la copia guardada */
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('index.html',c));return res}).catch(()=>caches.match('index.html',{ignoreSearch:true})));return}
  /* fuentes de Google: copia guardada y se actualiza por detrás */
  if(u.host==='fonts.googleapis.com'||u.host==='fonts.gstatic.com'){e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>{const net=fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>hit);return hit||net})));return}
  if(u.origin!==location.origin)return;
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});

self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs)if('focus' in c)return c.focus();return clients.openWindow('./')}))});

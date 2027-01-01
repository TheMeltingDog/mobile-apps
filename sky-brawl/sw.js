const C='skybrawl-ab5d6cb9',A='skyassets-b708ce44';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(["./", "manifest.json", "splash.webp", "game.js", "mesh.js", "skins.js", "anim.js", "vfx.js", "fx.webp", "three.min.js", "lilita.woff2", "nunito.woff2", "icon.png"].map(u=>new Request(u,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>/^sky(brawl|assets)-/.test(x)&&x!=C&&x!=A).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET')return;const u=q.url;
 if(/\/(m|s)\//.test(new URL(u).pathname)){e.respondWith(caches.match(u).then(h=>h||fetch(u).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(A).then(c=>c.put(u,k)).catch(()=>{}))}return r})));return}
 e.respondWith(fetch(u,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(u,k)).catch(()=>{})}return r}).catch(()=>caches.match(u,{ignoreSearch:true})))});

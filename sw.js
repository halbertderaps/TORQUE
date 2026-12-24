const key='torque-020-'+self.registration.scope;
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.js','mobile.js','torque.css','manifest.json','192.png','512.png',...[0,1,2,3,4].map(i=>i+'.webp')])));
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}
self.onactivate=e=>e.waitUntil((async()=>{await caches.delete('torque-010-'+self.registration.scope);await self.clients.claim()})())

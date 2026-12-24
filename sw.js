const key='torque-010-'+self.registration.scope;
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','index.html','app.js','manifest.json','192.png','512.png',...[0,1,2,3,4].map(i=>i+'.webp')])));
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}

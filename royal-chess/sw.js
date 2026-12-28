const name='royal-chess-'+self.registration.scope+'-1.3.2'
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(['./','index.html','game.js','engine.js','art.js','logo.webp','icon180.png','icon192.png','icon512.png','manifest.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(name).then(async c=>await c.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})

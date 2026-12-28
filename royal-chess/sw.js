const prefix='royal-chess-'+self.registration.scope+'-'
const name=prefix+'1.4.0'
const assets=['./','index.html','court.css','cinzel.woff2','song.woff','match.js','opponent.js','match.css','match.woff','engine.js','art.js','logo.webp','icon180.png','icon192.png','icon512.png','manifest.webmanifest']
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(assets.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(name).then(async c=>{
  if(e.request.mode==='navigate'){
   try{const r=await fetch(e.request,{cache:'no-cache'});if(r.ok)return r}catch{}
  }
  return await c.match(e.request,{ignoreSearch:true})||fetch(e.request)
 }))
})

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(version)
  const requests=assets.filter(url=>url!=='/404.html').map(url=>new Request(url,{cache:'reload'}))
  await cache.addAll(requests)
  // Some static hosts serve the custom error page with HTTP 404.
  const errorPage=await fetch('/404.html',{cache:'reload'}).catch(()=>null)
  if(errorPage && (errorPage.ok||errorPage.status===404))await cache.put('/404.html',errorPage)
 })())
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('cd-')&&key!==version)await caches.delete(key)
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==location.origin)return
 let key=url.pathname.replace(/index.html$/,'')
 if(assets.includes(key+'/'))key+='/'
 if(!assets.includes(key))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  if(req.mode==='navigate'){
    try{return await fetch(req)}catch{}
  }
  return await cache.match(key)||fetch(req)
 })())
})

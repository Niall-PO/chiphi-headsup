/* Opens instantly from the Home Screen: served from the phone's cache first,
   then refreshed in the background. The page itself checks for new versions. Works with no signal. */
const V='rc-v4';
const CORE=['./','./index.html','./manifest.webmanifest','./rc-icon-180.png','./rc-icon-192.png','./rc-icon-512.png','./fonts/anton-400.woff2','./fonts/figtree-500.woff2','./fonts/figtree-700.woff2','./fonts/figtree-800.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||new URL(r.url).searchParams.has('fresh'))return;
  const u=new URL(r.url),scopePath=new URL(self.registration.scope).pathname;
  const nav=r.mode==='navigate'||u.pathname===scopePath||u.pathname===scopePath+'index.html',key=nav?'./index.html':r;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(key);
    const net=fetch(nav?new URL('./index.html',self.registration.scope).href:r,{cache:'no-store'}).then(async res=>{
      if(res.ok){
        await c.put(key,res.clone());
      }
      return res;
    }).catch(()=>hit);
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});

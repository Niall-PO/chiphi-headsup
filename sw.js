/* Opens instantly from the Home Screen: everything is served from the phone's
   cache first, then quietly refreshed in the background so the next open has
   any update. Works with no signal. */
const V='rc-v3';
const CORE=['./','./index.html','./manifest.webmanifest','./rc-icon-180.png','./rc-icon-192.png','./rc-icon-512.png','./fonts/anton-400.woff2','./fonts/figtree-500.woff2','./fonts/figtree-700.woff2','./fonts/figtree-800.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const key=r.mode==='navigate'?'./index.html':r;
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(key);
    const net=fetch(r).then(res=>{if(res.ok)c.put(key,res.clone());return res}).catch(()=>hit);
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});

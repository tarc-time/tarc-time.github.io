const C='tarc-time-v10';const FILES=['./','index.html','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
/* The page and race files: newest copy when online (gives up after 4 s), saved copy when offline. */
function netFirst(req){
  return new Promise(res=>{
    let done=false;const give=r=>{if(!done&&r){done=true;res(r);}};
    const saved=()=>caches.match(req,{ignoreSearch:true}).then(h=>h||(req.mode==='navigate'?caches.match('./'):null));
    const t=setTimeout(()=>saved().then(give),4000);
    fetch(new Request(req.url,{cache:'no-cache'})).then(r=>{clearTimeout(t);
      if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req.mode==='navigate'?'./':req,cp));}give(r);})
    .catch(()=>{clearTimeout(t);saved().then(h=>give(h||Response.error()));});
  });
}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);if(u.origin!==location.origin)return;
  if(req.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.includes('/races/')){e.respondWith(netFirst(req));return;}
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp));}return r;})));});

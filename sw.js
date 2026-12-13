const C='family-budget-v5';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
const FBJS='https://www.gstatic.com/firebasejs/10.12.2/';
const EXTRA=[FBJS+'firebase-app-compat.js',FBJS+'firebase-auth-compat.js',FBJS+'firebase-firestore-compat.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))).catch(()=>{}).then(()=>Promise.all(EXTRA.map(u=>fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r)).catch(()=>{})))))).then(()=>self.skipWaiting())});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const fresh=u=>fetch(new Request(u,{cache:'no-store',credentials:'same-origin'}));
const slow=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('slow')),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);no(x)})});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(/generativelanguage|anthropic\.com|firestore\.googleapis|securetoken|identitytoolkit/.test(u.host+u.pathname))return;
  if(r.mode==='navigate'&&u.origin===location.origin){const net=fresh(u.origin+u.pathname).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}return res});
    e.respondWith(slow(net,4000).catch(()=>caches.match('./index.html').then(m=>m||caches.match('./')).then(m=>m||net)));return}
  if(u.origin===location.origin){e.respondWith(slow(fresh(r.url),4000).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));return}
  if(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|www\.gstatic\.com\/firebasejs|tessdata/.test(u.host+u.pathname)){e.respondWith(caches.match(r,{ignoreVary:true}).then(m=>m||caches.match(r.url,{ignoreVary:true})).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res})))}});

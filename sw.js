const C='family-budget-v7',CDN='family-budget-cdn';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
const FBJS='https://www.gstatic.com/firebasejs/10.12.2/';
const EXTRA=[FBJS+'firebase-app-compat.js',FBJS+'firebase-auth-compat.js',FBJS+'firebase-firestore-compat.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))).catch(()=>{})).then(()=>caches.open(CDN)).then(c=>Promise.all(EXTRA.map(u=>c.match(u).then(m=>m||fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r))).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==CDN).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const ver=t=>{const m=/APP_V='([^']+)'/.exec(t||'');return m?m[1]:''};
async function refresh(){try{const c=await caches.open(C),old=await c.match('./index.html'),res=await fetch('./index.html',{cache:'no-cache'});if(!res.ok)return;const txt=await res.clone().text(),ov=old?ver(await old.text()):'';await c.put('./index.html',res);if(ov&&ver(txt)&&ver(txt)!==ov){const cl=await self.clients.matchAll({type:'window'});cl.forEach(x=>x.postMessage('upd'))}}catch(e){}}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(/generativelanguage|anthropic\.com|firestore\.googleapis|securetoken|identitytoolkit/.test(u.host+u.pathname))return;
  if(r.mode==='navigate'&&u.origin===location.origin){e.respondWith(caches.match('./index.html').then(m=>{if(m){e.waitUntil(refresh());return m}return fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp))}return res})}));return}
  if(u.origin===location.origin){e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));return}
  if(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|www\.gstatic\.com\/firebasejs|tessdata/.test(u.host+u.pathname)){e.respondWith(caches.match(r,{ignoreVary:true}).then(m=>m||caches.match(r.url,{ignoreVary:true})).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(CDN).then(c=>c.put(r,cp));return res})))}});

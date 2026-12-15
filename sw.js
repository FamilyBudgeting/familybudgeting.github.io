const C='family-budget-v10',CDN='family-budget-cdn';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
const FBJS='https://www.gstatic.com/firebasejs/10.12.2/';
const EXTRA=[FBJS+'firebase-app-compat.js',FBJS+'firebase-auth-compat.js',FBJS+'firebase-firestore-compat.js'];
/* Each shell file is saved on its own, so one missing file cannot block the others. */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})))).then(()=>caches.open(CDN)).then(c=>Promise.all(EXTRA.map(u=>c.match(u).then(m=>m||fetch(u,{mode:'no-cors'}).then(r=>c.put(u,r))).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==CDN).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const ver=t=>{const m=/const APP_V='([^']+)'/.exec(t||'');return m?m[1]:''};
const keep=r=>/\/(icon-[^\/]*\.png|manifest\.json)$/.test(new URL(r.url).pathname);
/* The newest index.html always comes from the internet first. The saved copy is used only when offline. */
async function freshIndex(){const res=await fetch('./index.html?v='+Date.now(),{cache:'no-store'});if(!res.ok)throw new Error('bad');const txt=await res.clone().text();const c=await caches.open(C),old=await c.match('./index.html'),ov=old?ver(await old.text()):'';
  if(ov&&ver(txt)&&ver(txt)!==ov){const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==CDN&&k!==C).map(k=>caches.delete(k)));const ent=await c.keys();await Promise.all(ent.filter(r=>!keep(r)).map(r=>c.delete(r)))}
  await c.put('./index.html',res.clone());return res}
const timeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),ms))]);
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(/firestore\.googleapis|securetoken|identitytoolkit/.test(u.host+u.pathname))return;
  if(r.mode==='navigate'&&u.origin===location.origin){e.respondWith(timeout(freshIndex(),5000).catch(()=>caches.match('./index.html').then(m=>m||fetch(r))));return}
  if(u.origin===location.origin){e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));return}
  if(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|www\.gstatic\.com\/firebasejs|tessdata/.test(u.host+u.pathname)){e.respondWith(caches.match(r,{ignoreVary:true}).then(m=>m||caches.match(r.url,{ignoreVary:true})).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(CDN).then(c=>c.put(r,cp))}return res})))}});

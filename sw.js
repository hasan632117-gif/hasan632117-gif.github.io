// Ilova internetsiz ham ochilishi uchun fayllarni saqlaydi. Internet bo'lsa, doim yangi versiya olinadi.
// Faqat shu ro'yxatdagi fayllarga tegadi: /fo/ saytiga aralashmaydi.
const CACHE='narx-1',ROOT=new URL('./',self.location).pathname;
const FILES=['./','xlsx.js','zxing.js','zxing_reader.wasm','manifest.webmanifest','icon-192.png','icon-512.png'];
const PATHS=new Set(FILES.map(f=>new URL(f,self.location).pathname));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('narx-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
  const p=u.pathname===ROOT+'index.html'?ROOT:u.pathname;if(!PATHS.has(p))return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),old=await c.match(p);
    if(p!==ROOT&&old)return old;
    const net=fetch(p,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(p,r.clone());return r});
    e.waitUntil(net.catch(()=>{}));
    if(!old)return net;
    // Internet sekin bo'lsa, 3 soniyadan keyin saqlangan nusxa ochiladi
    return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(r=>setTimeout(()=>r(old),3000))])})())});

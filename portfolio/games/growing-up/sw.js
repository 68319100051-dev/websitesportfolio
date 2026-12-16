const rev='66935aae0f30b4ee',root=self.registration.scope,prefix='growing-up:'+root+':',name=prefix+rev,done=root+'.ready';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function installed(){
 const keys=(await caches.keys()).filter(k=>k.startsWith(prefix));
 for(const k of [name,...keys])if(keys.includes(k)&&await caches.match(done,{cacheName:k}))return k;
}
let busy;
async function download(){
 const db=await caches.open(name);
 const man=await (await fetch(root+'offline.json',{cache:'reload'})).json();
 if(man.rev!==rev)throw Error('version');
 let bytes=0;
 async function worker(){
  while(man.files.length){
   const [path,size,hash]=man.files.shift(),url=new URL(path,root).href;
   if(!url.startsWith(root))throw Error('path');
   if(!await db.match(url)){
    const r=await fetch(url,{cache:'reload'});
    if(!r.ok)throw Error(path);
    const sum=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer());
    if(Array.from(new Uint8Array(sum),x=>x.toString(16).padStart(2,'0')).join('')!==hash)throw Error('digest');
    await db.put(url,r);
   }
   bytes+=size;
   for(const c of await clients.matchAll({includeUncontrolled:true}))c.postMessage({progress:Math.floor(bytes/man.bytes*100)});
  }
 }
 const jobs=await Promise.allSettled([worker(),worker(),worker()]);
 if(jobs.some(x=>x.status==='rejected'))throw Error('incomplete');
 await db.put(done,new Response(rev));
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k);
}
self.addEventListener('message',e=>{
 const port=e.ports[0];if(!port)return;
 e.waitUntil((async()=>{
  try{
   if(e.data==='download'){busy=busy||download().finally(()=>busy=null);await busy}
   const key=await installed();port.postMessage(key===name?'ready':key?'update':'empty');
  }catch{port.postMessage('failed')}
 })());
});
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||!u.href.startsWith(root)||/\.apk$|offline\.json$/.test(u.pathname))return;
 u.search='';u.hash='';if(u.href===root)u.pathname+='index.html';
 e.respondWith((async()=>{const k=await installed();return (k&&await caches.match(u.href,{cacheName:k}))||fetch(e.request)})());
});
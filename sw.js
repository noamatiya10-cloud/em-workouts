// EM Workouts: lets the app open with no signal. A plain file. Nothing to edit or configure.
// Upload it next to the HTML file, in the same GitHub folder.
const CACHE='em-app-v1'; // keep identical to _SWC in the HTML
const keep=(r,res)=>{const c=res.clone();caches.open(CACHE).then(k=>k.put(r,c)).catch(()=>{});};
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin)return;
  const media=u.pathname.includes('/media/'),list=u.pathname.endsWith('manifest.json');
  if(media&&!list){ // photos: saved copy first (file names carry a version, so changes are picked up). Failed (404) responses are never saved.
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)keep(r,res);return res;})));
  }else if(r.mode==='navigate'||list||u.pathname.endsWith('.html')){ // the app + photo list: newest when online, saved copy offline
    const live=fetch(r,{cache:'no-cache'});live.catch(()=>{});
    const slow=new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),4000));
    e.respondWith(Promise.race([live,slow]).then(res=>{if(res.ok)keep(r,res);return res;})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match(new URL('./',self.registration.scope).href))
        .then(m=>m||live.then(res=>{if(res.ok)keep(r,res);return res;}).catch(()=>Response.error())))); // no saved copy yet: wait for the network instead of failing
  }
});

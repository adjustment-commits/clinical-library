
const CACHE='clinical-library-v3.3';

const ASSETS=[
  './',
  './index.html',
  './style.css',
  './app.js',
  './book.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './original.pdf',
  ...Array.from(
    {length:123},
    (_,i)=>`./pages/${String(i+1).padStart(3,'0')}.webp`
  )
];

self.addEventListener('install',e=>
  e.waitUntil(
    caches.open(CACHE)
      .then(c=>c.addAll(ASSETS))
      .then(()=>self.skipWaiting())
  )
);

self.addEventListener('activate',e=>
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(
        keys
          .filter(k=>
            k.startsWith('clinical-library-') &&
            k!==CACHE
          )
          .map(k=>caches.delete(k))
      ))
      .then(()=>self.clients.claim())
  )
);

self.addEventListener('fetch',e=>{

  if(
    e.request.method!=='GET' ||
    new URL(e.request.url).origin!==self.location.origin
  )return;

  e.respondWith(
    caches.open(CACHE).then(async c=>{

      const hit=await c.match(e.request);

      if(hit)return hit;

      try{

        return await fetch(e.request);

      }catch(err){

        if(e.request.mode==='navigate'){
          return c.match('./index.html');
        }

        throw err;

      }

    })
  );

});


const CACHE='clinical-library-v3.4';

const ASSETS=[
  './',
  './index.html',
  './style.css',
  './app.js',
  './book.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './original.pdf',
  ...Array.from(
    {length:123},
    (_,i)=>`./pages/${String(i+1).padStart(3,'0')}.webp`
  )
];

self.addEventListener('install',e=>
  e.waitUntil(
    caches.open(CACHE)
      .then(c=>c.addAll(ASSETS))
      .then(()=>self.skipWaiting())
  )
);

self.addEventListener('activate',e=>
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(
        keys
          .filter(k=>
            k.startsWith('clinical-library-') &&
            k!==CACHE
          )
          .map(k=>caches.delete(k))
      ))
      .then(()=>self.clients.claim())
  )
);

self.addEventListener('fetch',e=>{

  if(
    e.request.method!=='GET' ||
    new URL(e.request.url).origin!==self.location.origin
  )return;

  e.respondWith(
    caches.open(CACHE).then(async c=>{

      const hit=await c.match(e.request);

      if(hit)return hit;

      try{

        return await fetch(e.request);

      }catch(err){

        if(e.request.mode==='navigate'){
          return c.match('./index.html');
        }

        throw err;

      }

    })
  );

});

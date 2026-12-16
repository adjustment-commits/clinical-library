
/* Clinical Library v3.5
   Service Worker / Update Management
*/

const VERSION='3.5';
const CACHE=`clinical-library-v${VERSION}`;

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

const NETWORK_FIRST=new Set(
  [
    './',
    './index.html',
    './style.css',
    './app.js',
    './book.js',
    './manifest.json'
  ].map(path=>new URL(path,self.registration.scope).pathname)
);

/* Installation */

self.addEventListener('install',event=>{
  event.waitUntil(
    (async()=>{

      const cache=await caches.open(CACHE);

      await cache.addAll(
        ASSETS.map(path=>
          new Request(
            new URL(path,self.registration.scope),
            {cache:'reload'}
          )
        )
      );

      await self.skipWaiting();

    })()
  );
});

/* Activation */

self.addEventListener('activate',event=>{
  event.waitUntil(
    (async()=>{

      const keys=await caches.keys();

      await Promise.all(
        keys
          .filter(key=>
            key.startsWith('clinical-library-') &&
            key!==CACHE
          )
          .map(key=>caches.delete(key))
      );

      await self.clients.claim();

    })()
  );
});

/* Update communication */

self.addEventListener('message',event=>{

  const data=event.data;

  if(!data)return;

  if(data.type==='SKIP_WAITING'){
    event.waitUntil(self.skipWaiting());
  }

  if(data.type==='GET_VERSION'){

    if(event.ports&&event.ports[0]){
      event.ports[0].postMessage({
        version:VERSION
      });
    }

  }

});

/* Online-first application files */

async function networkFirst(request){

  const cache=await caches.open(CACHE);

  try{

    const response=await fetch(
      request,
      {cache:'no-store'}
    );

    if(!response.ok){
      throw Error(`HTTP ${response.status}`);
    }

    try{
      await cache.put(request,response.clone());
    }catch(error){
      console.warn('Cache write failed',error);
    }

    return response;

  }catch(error){

    const hit=await cache.match(
      request,
      {ignoreSearch:true}
    );

    if(hit)return hit;

    if(request.mode==='navigate'){

      const fallback=await cache.match(
        new URL('./index.html',self.registration.scope)
      );

      if(fallback)return fallback;

    }

    throw error;

  }

}

/* Cache-first textbook images */

async function cacheFirst(request){

  const cache=await caches.open(CACHE);

  const hit=await cache.match(request);

  if(hit)return hit;

  const response=await fetch(request);

  if(response.ok){

    try{
      await cache.put(request,response.clone());
    }catch(error){
      console.warn('Cache write failed',error);
    }

  }

  return response;

}

/* Request routing */

self.addEventListener('fetch',event=>{

  const request=event.request;
  const url=new URL(request.url);

  if(request.method!=='GET')return;

  if(url.origin!==self.location.origin)return;

  if(!url.href.startsWith(self.registration.scope))return;

  if(request.headers.has('range'))return;

  if(
    request.mode==='navigate' ||
    NETWORK_FIRST.has(url.pathname)
  ){

    event.respondWith(
      networkFirst(request)
    );

  }else{

    event.respondWith(
      cacheFirst(request)
    );

  }

});

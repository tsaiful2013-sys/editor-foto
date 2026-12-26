/* service worker sederhana: ambil dari jaringan dulu, cadangan dari cache (supaya tidak ketinggalan versi) */
const V='studio-v17';
const ASSETS=["./", "index.html", "styles.css", "manifest.webmanifest", "icon-192.png", "icon-512.png", "core.js", "foto.js", "gl.js", "kurva.js", "media.js", "timeline.js", "suara.js", "overlay.js", "subtitle.js", "kanvas.js", "panel.js", "latar.js", "crop.js", "stiker.js", "klipfx.js", "kamus.js", "efek.js", "pilihan.js", "animov.js", "jaga.js", "aksi.js", "bayang.js", "ekspor.js", "hasil.js", "menu-awal.js", "keyframe.js", "undo.js", "proyek.js", "rekam.js", "autosub.js", "whisper-worker.js", "folder.js", "pratinjau.js", "pwa.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('studio-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match('index.html'))));
});

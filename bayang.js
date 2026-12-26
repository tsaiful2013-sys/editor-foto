/* ---------- peralihan klip tanpa jeda ----------
   Klip hasil potongan yang tidak bersambung (ada bagian yang dibuang) memaksa video "loncat" di tengah putar, dan loncatan
   itu bisa tersendat. Di sini, sebelum titik potong, sebuah elemen video cadangan (bayangan) sudah dibuka di posisi klip
   berikutnya, lalu saat titik potong tiba pemutaran langsung beralih ke elemen itu. Klip dari video lain juga disiapkan lebih awal. */
const SH={};
function shGet(src,v){
  let s=SH[src];
  if(!s){
    s=document.createElement('video');s.playsInline=true;s.preload='auto';s.muted=false;s.style.display='none';s.__direct=true;
    const st=document.getElementById('vstore');if(st)st.appendChild(s);SH[src]=s;
  }
  const u=v.currentSrc||v.src;
  if(u&&s.getAttribute('src')!==u){s.src=u;try{s.load()}catch(e){}}
  return s;
}
function shPrep(c,n,v){
  if(exporting||!n||n._p||n.photo||c.photo)return;
  if(v.currentTime<c.b-1.0)return;
  const nv=vids[n.src];if(!nv)return;
  if(nv!==v){if(nv.paused&&Math.abs(nv.currentTime-n.a)>.05){try{nv.currentTime=n.a}catch(e){}}n._p=1;return}
  if(Math.abs(c.b-n.a)<=.15)return;   /* bersambung: tidak perlu loncat */
  const s=shGet(n.src,v);if(!s)return;
  try{s.currentTime=n.a}catch(e){}
  n._p=1;
}
function shSwap(n){
  if(exporting||n.photo)return false;
  const src=n.src,s=SH[src],v=vids[src];
  if(!s||!v||s===v||s.seeking||s.readyState<2||Math.abs(s.currentTime-n.a)>.3)return false;
  s.playbackRate=spdOf(n)*rateMul;s.muted=false;
  s.play().catch(()=>{});v.pause();
  vids[src]=s;SH[src]=v;return true;   /* peran ditukar: s kini elemen utama, v menjadi cadangan */
}
function shGC(){
  Object.keys(SH).forEach(k=>{
    if(!clips.some(c=>c.src===k)){const s=SH[k];try{s.pause();s.removeAttribute('src');s.load();s.remove()}catch(e){}delete SH[k]}
  });
}
/* elemen cadangan tidak lewat WebAudio, jadi volumenya diatur langsung */
const applyGain0=applyGain;
applyGain=function(i){
  applyGain0(i);
  const c=clips[i];if(!c)return;const v=vids[c.src];if(!v)return;
  try{
    if(v.__direct){const g=gains[c.src];v.volume=g?Math.max(0,Math.min(1,g.gain.value)):1}
    else v.volume=1;
  }catch(e){}
};

/* ---------- penjaga: tangkap galat, jaga pemutaran tetap hidup, catat penyebab layar hitam/crash ----------
   Catatan galat tersimpan di HP (localStorage). Di menu awal, ketuk tulisan "Catatan galat" untuk menyalinnya. */
const JG={max:25};
function jagaGet(){try{return JSON.parse(localStorage.getItem('sv_err')||'[]')}catch(e){return[]}}
function jagaShow(){
  const el=document.getElementById('errlog');if(!el)return;
  const n=jagaGet().length;el.textContent=n?'Catatan galat: '+n+' (ketuk untuk menyalin)':'';
}
function jagaLog(tag,e){
  try{
    const r=e&&e.reason?e.reason:e,msg=(r&&(r.message||r.name))||String(r),L=jagaGet(),last=L[L.length-1];
    const it={t:new Date().toLocaleString('id-ID'),k:tag,m:String(msg).slice(0,170),s:((r&&r.stack)||'').split('\n').slice(1,3).map(x=>x.trim()).join(' | ').slice(0,220)};
    if(last&&last.k===it.k&&last.m===it.m){last.n=(last.n||1)+1;last.t=it.t}else L.push(it);
    while(L.length>JG.max)L.shift();
    localStorage.setItem('sv_err',JSON.stringify(L));jagaShow();
  }catch(x){}
}
window.addEventListener('error',e=>{if(e&&(e.message||e.error))jagaLog('galat',{message:(e.message||'')+' ('+String(e.filename||'').split('/').pop()+':'+e.lineno+')',stack:e.error&&e.error.stack})});
window.addEventListener('unhandledrejection',e=>jagaLog('janji',e));
/* pemutaran tidak boleh mati hanya karena satu bingkai gagal digambar */
const draw0=draw;
draw=function(){try{draw0()}catch(e){jagaLog('gambar',e);try{const c=document.getElementById('cv');c.width=c.width}catch(x){}}};
/* kegagalan memutar video dicatat dan diberi tahu */
if(typeof HTMLMediaElement!=='undefined'){
  const mp=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
    const r=mp.apply(this,arguments);
    if(r&&r.catch)r.catch(e=>{if(e&&e.name!=='AbortError'){jagaLog('putar',e);if(typeof toast==='function')toast('Video gagal diputar ('+(e.name||'galat')+'). Tekan putar lagi.',3500)}});
    return r;
  };
}
const vst=document.getElementById('vstore');
if(vst)vst.addEventListener('error',e=>{const v=e.target;jagaLog('video','kesalahan media kode '+(v&&v.error?v.error.code+' '+(v.error.message||''):'?'))},true);
/* deteksi berhenti mendadak: 'v' = berhenti saat aplikasi terlihat (kemungkinan kehabisan memori), 'h' = ditutup sistem di latar belakang */
(function(){
  let prev=null;try{prev=localStorage.getItem('sv_run')}catch(e){}
  if(prev==='v')jagaLog('sesi','Sesi sebelumnya berhenti mendadak saat aplikasi sedang dipakai (kemungkinan kehabisan memori)');
  const set=()=>{try{localStorage.setItem('sv_run',document.visibilityState==='visible'?'v':'h')}catch(e){}};
  set();document.addEventListener('visibilitychange',set);
  window.addEventListener('pagehide',()=>{try{localStorage.setItem('sv_run','x')}catch(e){}});
})();
/* ketuk catatan galat di menu awal untuk menyalin (kirim ke saya untuk dianalisis) */
(function(){
  const el=document.getElementById('errlog');if(!el)return;
  el.onclick=async()=>{
    const head=['Studio Foto & Video','HP: '+navigator.userAgent,'RAM perkiraan: '+(navigator.deviceMemory||'?')+' GB, inti CPU: '+(navigator.hardwareConcurrency||'?')].join('\n');
    const txt=head+'\n\n'+jagaGet().map(x=>x.t+' ['+x.k+'] '+x.m+(x.n>1?' x'+x.n:'')+(x.s?'\n    '+x.s:'')).join('\n');
    try{await navigator.clipboard.writeText(txt);if(typeof toast==='function')toast('Catatan galat disalin. Tempel di chat.',2800)}
    catch(e){if(typeof toast==='function')toast('Tidak bisa menyalin otomatis.',2500)}
  };
  jagaShow();
})();

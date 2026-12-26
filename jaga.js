/* ---------- penjaga: tangkap galat, jaga pemutaran tetap hidup, catat penyebab layar hitam/crash ----------
   Catatan galat tersimpan di HP (localStorage). Di menu awal, ketuk tulisan "Catatan galat" untuk menyalinnya. */
const JG={max:25};
function jagaGet(){try{return JSON.parse(localStorage.getItem('sv_err')||'[]')}catch(e){return[]}}
function jagaShow(){
  const el=document.getElementById('errlog');if(!el)return;
  const n=jagaGet().length;el.textContent=n?'Catatan galat: '+n+' (ketuk untuk menyalin dan mengosongkan)':'';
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
JG.rec=new Set();
function jagaRecover(v){
  let file=null;const k=Object.keys(vids).find(x=>vids[x]===v);
  if(k){const c=clips.find(c=>c.src===k);if(c)file=c.file}
  if(!file){const L=layers.find(L=>L.el===v);if(L)file=L.file}
  if(!file||!file.size)return false;
  const t=v.currentTime||0;
  try{
    v.src=URL.createObjectURL(file);v.load();
    v.addEventListener('loadedmetadata',()=>{try{v.currentTime=t}catch(x){}if(typeof req==='function')req()},{once:true});
    jagaLog('pulih','Sumber video dibuka ulang setelah gagal dibaca');if(typeof toast==='function')toast('Memulihkan video…',2000);return true;
  }catch(e){return false}
}
const vst=document.getElementById('vstore');
if(vst)vst.addEventListener('error',e=>{
  const v=e.target,code=v&&v.error?v.error.code:0;
  jagaLog('video','kesalahan media kode '+(code?code+' '+(v.error.message||''):'?'));
  if(code>=2&&!JG.rec.has(v)){JG.rec.add(v);setTimeout(()=>JG.rec.delete(v),30000);if(!jagaRecover(v)&&typeof toast==='function')toast('Video tidak terbaca (berkas dipindah/dihapus atau izin habis). Tambahkan lagi video itu.',4500)}
},true);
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
    try{await navigator.clipboard.writeText(txt);try{localStorage.removeItem('sv_err')}catch(x){}jagaShow();if(typeof toast==='function')toast('Catatan galat disalin dan dikosongkan. Tempel di chat.',3000)}
    catch(e){if(typeof toast==='function')toast('Tidak bisa menyalin otomatis.',2500)}
  };
  jagaShow();
})();

/* pemeriksaan versi: menunjukkan berkas mana yang belum terganti (berlaku setelah semua berkas termuat) */
function jagaCheckVersi(){
  const miss=[],s=f=>{try{return String(f)}catch(e){return''}},has=n=>{try{return typeof eval(n)!=='undefined'}catch(e){return false}};
  [['fxApplyG','efek.js'],['klipSetFx','efek.js'],['pkEnhance','pilihan.js'],['ovFxDraw','animov.js'],['PhotoEl','animov.js'],['applySpd','klipfx.js'],['trProg','klipfx.js'],['kmBuild','kamus.js'],['drawStk','stiker.js'],['aksSync','aksi.js'],['shSwap','bayang.js']].forEach(([n,f])=>{if(!has(n))miss.push(f)});
  if(!/fxApply/.test(s(draw0)))miss.push('kanvas.js');   /* draw0 = fungsi asli; draw sudah dibungkus oleh jaga.js */
  if(!/L\.start!=null/.test(s(drawLayer)))miss.push('kanvas.js');
  if(!/fxk/.test(s(renderTL)))miss.push('timeline.js');
  if(!/curTab==='txt'/.test(s(renderX)))miss.push('subtitle.js');
  if(!has('rateMul'))miss.push('core.js');
  if(!/rateMul/.test(s(play))||!/shPrep/.test(s(loop)))miss.push('media.js');
  if(!/isContextLost/.test(s(glFrame)))miss.push('gl.js');
  const el=document.getElementById('ver'),u=[...new Set(miss)];
  if(el){el.textContent='Versi 1.9'+(u.length?' · perlu diganti: '+u.join(', '):'');el.style.color=u.length?'#ffb020':''}
  return u;
}
window.addEventListener('load',jagaCheckVersi);

/* --- rekam suara: popup mengambang --- */
const rc={ph:'idle',st:null,mr:null,ch:[],blob:null,start:0,acc:0,last:0,tm:0,an:null,prev:null,kind:'vo',subs:[]};
function recUI(){
  const p=rc.ph;$('rp_r1').hidden=p==='done';$('rp_r2').hidden=p!=='done';
  $('rp_start').hidden=p==='rec';$('rp_start').textContent=p==='paused'?'● Lanjut':'● Mulai';
  $('rp_pause').hidden=p!=='rec';$('rp_stop').hidden=!(p==='rec'||p==='paused');
  $('rp_where').textContent='dari '+fmt(p==='ready'?Tnow():rc.start);
  $('rp_play').hidden=rc.kind==='sub';$('rp_autow').hidden=!(rc.kind==='vo'&&p==='ready');
}
function openRec(kind){
  if(rc.ph!=='idle')return;rc.ph='ready';rc.blob=null;rc.acc=0;rc.kind=kind||'vo';rc.subs=[];srUIReset();
  $('rp_time').textContent='0:00.0';$('rp_msg').textContent='';$('rp_lv').style.width='0';$('vopop').hidden=false;recUI();ovOpen(hideRec);
}
function hideRec(){
  clearInterval(rc.tm);if(rc.prev){try{rc.prev.pause()}catch(e){}rc.prev=null}
  if(rc.mr&&rc.mr.state!=='inactive'){rc.mr.onstop=null;try{rc.mr.stop()}catch(e){}}
  if(rc.st){rc.st.getTracks().forEach(t=>t.stop());rc.st=null}
  rc.mr=null;rc.an=null;voMr=null;rc.ph='idle';$('vopop').hidden=true;srEnd();rc.subs=[];if(playing)pause();
}
function closeRec(){hideRec();ovClose(hideRec)}
function recTick(){
  if(rc.kind==='sub'&&rc.ph==='rec'&&!playing){recStop();return}
  const n=performance.now();if(rc.ph==='rec')rc.acc+=n-rc.last;rc.last=n;
  $('rp_time').textContent=fmt(rc.acc/1000)+'.'+Math.floor(rc.acc/100%10);
  if(rc.an){const a=new Uint8Array(rc.an.fftSize);rc.an.getByteTimeDomainData(a);let m=0;for(let i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]-128));$('rp_lv').style.width=Math.min(100,m/128*150)+'%'}
}
async function recStart(){
  if(rc.ph==='ready'){
    if(rc.kind==='sub'){
      if(!srOK()){$('rp_msg').textContent='Browser ini tidak mendukung pengenalan suara. Buka di Chrome.';return}
      try{ensureAudio();await actx.resume()}catch(e){}
      if(Tnow()>=total()-.08)seekT(0);
      rc.start=Tnow();rc.acc=0;rc.last=performance.now();rc.ph='rec';applyGain(cur);play();
      srBegin();clearInterval(rc.tm);rc.tm=setInterval(recTick,150);recUI();return;
    }
    try{ensureAudio();await actx.resume();rc.st=await navigator.mediaDevices.getUserMedia({audio:true})}
    catch(e){$('rp_msg').textContent='Mikrofon tidak bisa diakses. Buka halaman ini di Chrome dan izinkan mikrofon.';return}
    rc.ch=[];rc.mr=new MediaRecorder(rc.st);voMr=rc.mr;
    try{rc.an=actx.createAnalyser();rc.an.fftSize=256;actx.createMediaStreamSource(rc.st).connect(rc.an)}catch(e){rc.an=null}
    rc.mr.ondataavailable=e=>{if(e.data.size)rc.ch.push(e.data)};
    rc.mr.onstop=()=>{clearInterval(rc.tm);srEnd();if(rc.st){rc.st.getTracks().forEach(t=>t.stop());rc.st=null}
      rc.blob=new Blob(rc.ch,{type:(rc.mr&&rc.mr.mimeType)||'audio/webm'});rc.ph='done';recUI();if(clips.length)applyGain(cur)};
    if(Tnow()>=total()-.08)seekT(0);
    rc.start=Tnow();rc.acc=0;rc.last=performance.now();rc.mr.start();rc.ph='rec';applyGain(cur);play();
    clearInterval(rc.tm);rc.tm=setInterval(recTick,150);
    if($('rp_auto').checked&&srOK())srBegin();
  }else if(rc.ph==='paused'){if(rc.kind==='vo')rc.mr.resume();rc.ph='rec';rc.last=performance.now();applyGain(cur);play();srResume()}
  recUI();
}
function recPause(){if(rc.ph!=='rec')return;if(rc.kind==='vo')rc.mr.pause();rc.ph='paused';srHold();pause();recUI()}
function recStop(){if(rc.ph!=='rec'&&rc.ph!=='paused')return;if(rc.kind==='vo'){try{rc.mr.stop()}catch(e){}}else{rc.ph='done';clearInterval(rc.tm);srEnd();recUI()}pause()}
function freeLane(st,d){for(let l=0;l<3;l++){if(!vos.some(o=>(o.lane||0)===l&&o.start<st+d&&st<o.start+(o.b-o.a)))return l}return 0}
async function recUse(){
  if(sr.rec)await new Promise(ok=>setTimeout(ok,350));
  if(rc.kind==='sub'){
    if(!rc.subs.length){$('rp_msg').textContent='Belum ada teks yang terdeteksi. Coba lagi dengan suara lebih jelas.';return}
    const n=addSubsFromPhrases(rc.subs);closeRec();showTab('sub');toast(n+' subtitle ditambahkan. Koreksi lewat tombol Naskah.',3500);return;
  }
  if(!rc.blob)return;
  try{const buf=await actx.decodeAudioData(await rc.blob.arrayBuffer()),id=uid();
    const o={id,bk:id,buf,blob:rc.blob,start:rc.start,a:0,b:buf.duration,vol:1,lane:freeLane(rc.start,buf.duration)};
    vos.push(o);selVO=o;const n=rc.subs.length?addSubsFromPhrases(rc.subs):0;
    closeRec();showTab(n?'sub':'vo');renderVO();checkpoint();
    if(n)toast(n+' subtitle otomatis ditambahkan. Koreksi lewat tombol Naskah.',3500)}
  catch(e){$('rp_msg').textContent='Rekaman gagal diproses. Coba lagi.'}
}
function recPlay(){
  if(!rc.blob)return;
  if(rc.prev){rc.prev.pause();rc.prev=null;$('rp_play').textContent='▶ Dengar';return}
  const a=new Audio(URL.createObjectURL(rc.blob));rc.prev=a;a.onended=()=>{rc.prev=null;$('rp_play').textContent='▶ Dengar'};a.play().catch(()=>{});$('rp_play').textContent='■ Berhenti';
}
$('rp_start').onclick=recStart;$('rp_pause').onclick=recPause;$('rp_stop').onclick=recStop;
$('rp_use').onclick=recUse;$('rp_drop').onclick=closeRec;$('rp_play').onclick=recPlay;
(function(){
  const p=$('vopop'),h=$('rph');let d=null;
  h.addEventListener('pointerdown',e=>{const r=p.getBoundingClientRect();d={x:e.clientX-r.left,y:e.clientY-r.top};h.setPointerCapture(e.pointerId);p.style.transform='none';p.style.left=r.left+'px';p.style.top=r.top+'px'});
  h.addEventListener('pointermove',e=>{if(!d)return;p.style.left=clamp(e.clientX-d.x,0,innerWidth-80)+'px';p.style.top=clamp(e.clientY-d.y,0,innerHeight-80)+'px'});
  ['pointerup','pointercancel'].forEach(ev=>h.addEventListener(ev,()=>{d=null}));
})();

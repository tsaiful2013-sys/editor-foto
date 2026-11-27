/* ---------- subtitle otomatis dari suara video, TANPA mikrofon ---------- */
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
const capFirst=t=>t.charAt(0).toUpperCase()+t.slice(1);
/* sisa fungsi lama yang dipanggil rekam.js (mode mikrofon sudah tidak dipakai) */
const srOK=()=>false,sr={rec:null};
function srUIReset(){$('rph').children[0].textContent='🎙 Rekam suara'}
function srBegin(){}function srHold(){}function srResume(){}function srEnd(){}

/* ---------- cara 1: Chrome membaca jalur audio langsung ---------- */
function srTrackSupported(){
  try{
    const f=document.createElement('iframe');f.style.display='none';document.body.appendChild(f);
    const W=f.contentWindow,C=W&&(W.SpeechRecognition||W.webkitSpeechRecognition);
    if(!C){f.remove();return false}
    const r=new C();f.remove();
    try{r.start({})}catch(e){return !!e&&e.name==='TypeError'}
    return false;
  }catch(e){return false}
}
function trackSR(track,getT,alive,onPhrase,onLive,onFail){
  let stopped=false,r=null,last='';
  const spawn=()=>{
    if(stopped)return;
    r=new SRC();r.lang='id-ID';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
    const seen={},done={};let pend=null;
    const commit=(t,t0)=>{t=String(t).trim();if(!t||t===last)return;last=t;onPhrase(t,t0,getT())};
    r.onresult=e=>{
      for(let i=e.resultIndex;i<e.results.length;i++){
        const res=e.results[i],t=res[0].transcript;if(!t.trim()||done[i])continue;
        if(seen[i]===undefined)seen[i]=getT();
        if(res.isFinal){done[i]=true;pend=null;commit(t,seen[i])}else{pend={t,t0:seen[i]};onLive(t)}
      }
    };
    r.onerror=e=>{
      const m={'not-allowed':'Izin ditolak oleh browser.','service-not-allowed':'Layanan pengenalan suara tidak diizinkan.','network':'Pengenalan suara butuh internet.',
        'language-not-supported':'Bahasa Indonesia belum didukung di perangkat ini.','audio-capture':'Jalur audio video tidak bisa dibaca.'}[e.error];
      if(m){stopped=true;onFail(m)}
    };
    r.onend=()=>{if(pend){commit(pend.t,pend.t0);pend=null}if(!stopped&&alive())setTimeout(spawn,200)};
    try{r.start(track)}catch(err){stopped=true;onFail('Browser ini belum bisa membaca suara video langsung.')}
  };
  spawn();
  return{stop(){stopped=true;try{r&&r.stop()}catch(e){}}};
}

/* ---------- cara 2: model Whisper offline (unduh sekali) ---------- */
const MODELS={tiny:{id:'Xenova/whisper-tiny',mb:40},base:{id:'Xenova/whisper-base',mb:80},small:{id:'Xenova/whisper-small',mb:250}};
const curModel=()=>{let k='base';try{k=localStorage.getItem('sv_model')||'base'}catch(e){}return MODELS[k]?k:'base'};
const selModel=()=>{const e=document.querySelector('input[name="mdlsel"]:checked');return e?e.value:curModel()};
async function modelCached(k){
  try{if(!window.caches)return false;const c=await caches.open('transformers-cache'),ks=await c.keys();
    return ks.filter(r=>r.url.indexOf('/'+MODELS[k].id+'/')>=0&&/\.onnx(\?|$)/.test(r.url)).length>=2}catch(e){return false}
}
async function deleteModel(k){
  try{const c=await caches.open('transformers-cache'),ks=await c.keys();for(const r of ks)if(r.url.indexOf('/'+MODELS[k].id+'/')>=0)await c.delete(r)}catch(e){}
}
function getWorker(){
  if(!SBS.worker){
    const w=new Worker('whisper-worker.js',{type:'module'});
    w.addEventListener('error',()=>{if(w.onfail)w.onfail(new Error('Pekerja model gagal dimuat. Periksa internet.'))});
    SBS.worker=w;
  }
  return SBS.worker;
}
function wcall(msg,transfer,onProg){
  return new Promise((ok,no)=>{
    const w=getWorker(),h=e=>{
      const m=e.data;
      if(m.type==='progress'){if(onProg)onProg(m.p)}
      else if(m.type==='error'){w.removeEventListener('message',h);w.onfail=null;no(new Error(m.msg))}
      else if(m.type===msg.expect){w.removeEventListener('message',h);w.onfail=null;ok(m)}
    };
    w.onfail=err=>{w.removeEventListener('message',h);no(err)};
    w.addEventListener('message',h);w.postMessage(msg,transfer||[]);
  });
}
async function loadModel(k,onPct){
  const files={};
  await wcall({cmd:'load',model:MODELS[k].id,expect:'ready'},null,p=>{
    if(!p||!p.file)return;
    if(p.status==='progress'||p.status==='done'){files[p.file]={l:p.loaded||p.total||0,t:p.total||p.loaded||0}}
    let l=0,t=0;for(const f in files){l+=files[f].l;t+=files[f].t}
    if(t&&onPct)onPct(l/t,l);
  });
}
const SBS={ph:'idle',mode:'A',kind:'tl',vo:null,phrases:[],eng:null,el:null,timer:0,tick:0,worker:null,cb:null};

/* ---------- jendela hasil ---------- */
const sbMsg=t=>{$('sb_msg').textContent=t};
const sbBar=f=>{$('sb_bar').style.width=Math.round(clamp(f,0,1)*100)+'%'};
const sbLive=t=>{$('sb_live').textContent=t};
function sbRows(a,b,c){$('sb_r1').hidden=!a;$('sb_r2').hidden=!b;$('sb_r3').hidden=!c}
function openSb(){
  $('sb_title').textContent=SBS.kind==='vo'?'💬 Subtitle dari pita suara':'💬 Subtitle dari suara video';
  $('sbp').hidden=false;sbMsg('');sbLive('');sbBar(0);sbRows(1,0,0);SBS.ph='run';SBS.phrases=[];ovOpen(hideSb);
}
function hideSb(){
  clearInterval(SBS.timer);clearInterval(SBS.tick);
  if(SBS.eng){try{SBS.eng.stop()}catch(e){}SBS.eng=null}
  if(SBS.el){try{SBS.el.pause()}catch(e){}SBS.el=null}
  if(SBS.ph==='run'&&SBS.mode==='B'&&SBS.worker){SBS.worker.terminate();SBS.worker=null}
  if(playing)pause();
  SBS.ph='idle';SBS.phrases=[];$('sbp').hidden=true;
}
function closeSb(){hideSb();ovClose(hideSb)}
function sbFail(msg,alt){
  clearInterval(SBS.timer);clearInterval(SBS.tick);
  if(SBS.eng){try{SBS.eng.stop()}catch(e){}SBS.eng=null}
  if(SBS.el){try{SBS.el.pause()}catch(e){}}
  if(playing)pause();
  SBS.ph='fail';sbMsg(msg);sbRows(0,0,1);$('sb_alt').hidden=!alt;
}
function sbFinish(){
  if(SBS.ph!=='run')return;
  clearInterval(SBS.timer);if(SBS.eng)SBS.eng.stop();if(SBS.el)SBS.el.pause();if(playing)pause();
  SBS.ph='done';setTimeout(sbDone,600);
}
function sbDone(){
  if(SBS.ph!=='done')return;
  const n=SBS.phrases.length;
  sbBar(1);sbMsg(n?n+' kalimat terdeteksi. Tekan Pakai untuk memasukkannya ke subtitle, lalu koreksi lewat tombol Naskah.':'Belum ada teks terdeteksi. Pastikan ada suara bicara yang jelas, atau coba model offline.');
  sbRows(0,1,0);$('sb_use').hidden=!n;
}

/* ---------- mulai ---------- */
async function startSub(kind,o){
  if(mode!=='video'||SBS.ph!=='idle'||rc.ph!=='idle')return;
  if(kind==='tl'&&!clips.length)return;
  if(kind==='vo'&&!o)return;
  pause();SBS.kind=kind;SBS.vo=o||null;
  if(SRC&&srTrackSupported())runA();else startB();
}
async function runA(){
  SBS.mode='A';openSb();sbMsg('Memutar video dan membaca suaranya langsung (tanpa mikrofon). Butuh internet.');
  const onP=(t,t0,t1)=>{if(SBS.ph!=='run')return;SBS.phrases.push({text:capFirst(t),t0,t1});sbMsg(SBS.phrases.length+' kalimat terdeteksi…')};
  const onL=t=>{if(SBS.ph==='run')sbLive('“'+t+'”')};
  const fail=m=>{if(SBS.ph==='run')sbFail(m+' Anda bisa mencoba model offline.',true)};
  try{
    ensureAudio();await actx.resume();
    if(SBS.kind==='tl'){
      const track=recDest.stream.getAudioTracks()[0];if(!track)throw 0;
      seekT(0);play();
      SBS.eng=trackSR(track,()=>Tnow(),()=>playing,onP,onL,fail);
      SBS.timer=setInterval(()=>{const t=total();sbBar(t?Tnow()/t:0);if(!playing)sbFinish()},250);
    }else{
      const o=SBS.vo,el=new Audio(URL.createObjectURL(o.blob));el.preload='auto';SBS.el=el;
      await new Promise((ok,no)=>{el.oncanplay=ok;el.onerror=no});
      el.currentTime=o.a;const track=el.captureStream().getAudioTracks()[0];if(!track)throw 0;
      await el.play();
      SBS.eng=trackSR(track,()=>o.start+(el.currentTime-o.a),()=>!el.paused&&!el.ended&&el.currentTime<o.b-.05,onP,onL,fail);
      SBS.timer=setInterval(()=>{sbBar((el.currentTime-o.a)/Math.max(.1,o.b-o.a));if(el.ended||el.currentTime>=o.b-.05)sbFinish()},250);
    }
  }catch(e){if(SBS.ph==='run')sbFail('Suara video tidak bisa dibaca langsung di perangkat ini.',true)}
}
async function startB(){
  SBS.mode='B';const k=curModel();
  if(await modelCached(k)){openSb();runB();return}
  openMdl(()=>{openSb();runB()});
}
async function buildPCM(){
  ensureAudio();const R=16000;
  const to16=async(buf,a,b)=>{
    const len=Math.max(1,Math.ceil((b-a)*R)),oc=new OfflineAudioContext(1,len,R),s=oc.createBufferSource();
    s.buffer=buf;s.connect(oc.destination);s.start(0,a,b-a);return (await oc.startRendering()).getChannelData(0);
  };
  if(SBS.kind==='vo'){const o=SBS.vo;return{data:await to16(o.buf,o.a,o.b),off:o.start}}
  const out=new Float32Array(Math.ceil(total()*R)+R),cache={};
  for(let i=0;i<clips.length;i++){
    const c=clips[i];if(c.mute)continue;
    sbMsg('Membaca suara klip '+(i+1)+' dari '+clips.length+'…');sbBar(.02+.08*i/clips.length);
    try{
      if(!cache[c.src]){const ab=await (await fetch(c.src)).arrayBuffer();cache[c.src]=await actx.decodeAudioData(ab)}
      const seg=await to16(cache[c.src],c.a,c.b),at=Math.round(startOf(i)*R);
      out.set(seg.subarray(0,Math.max(0,Math.min(seg.length,out.length-at))),at);
    }catch(e){console.error(e)}
  }
  return{data:out,off:0};
}
async function runB(){
  const k=curModel(),t0=Date.now();
  try{
    sbMsg('Menyiapkan suara…');sbBar(.02);
    const pcm=await buildPCM();
    if(SBS.ph!=='run')return;
    sbMsg('Memuat model suara…');sbBar(.12);
    await loadModel(k,f=>{sbBar(.12+f*.1)});
    if(SBS.ph!=='run')return;
    sbBar(.25);
    SBS.tick=setInterval(()=>{const s=Math.round((Date.now()-t0)/1000);sbMsg('Mengenali suara… '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'. Bisa beberapa kali lebih lama dari durasi video. Jangan tutup halaman ini.')},1000);
    const m=await wcall({cmd:'run',audio:pcm.data,expect:'result'},[pcm.data.buffer]);
    clearInterval(SBS.tick);if(SBS.ph!=='run')return;
    const ch=(m.out&&m.out.chunks)||[];
    let list=ch.map(c=>({text:String(c.text||'').trim(),t0:(c.timestamp&&c.timestamp[0])||0,t1:(c.timestamp&&c.timestamp[1])||((c.timestamp&&c.timestamp[0])||0)+3}));
    if(!list.length&&m.out&&m.out.text)list=[{text:String(m.out.text).trim(),t0:0,t1:Math.max(3,total())}];
    SBS.phrases=list.filter(p=>/[A-Za-z0-9]/.test(p.text)).map(p=>({text:capFirst(p.text),t0:p.t0+pcm.off,t1:p.t1+pcm.off,exact:true}));
    SBS.ph='done';sbDone();
  }catch(e){
    clearInterval(SBS.tick);console.error(e);
    if(SBS.ph==='run')sbFail('Gagal mengenali suara: '+(e&&e.message?e.message:e)+'. Periksa internet atau coba model yang lebih ringan.',false);
  }
}
$('sb_stop').onclick=()=>{
  if(SBS.mode==='A')sbFinish();
  else{if(SBS.worker){SBS.worker.terminate();SBS.worker=null}sbFail('Dibatalkan.',false)}
};
$('sb_use').onclick=()=>{
  const n=addSubsFromPhrases(SBS.phrases);closeSb();showTab('sub');toast(n+' subtitle ditambahkan. Koreksi lewat tombol Naskah.',3500);
};
$('sb_drop').onclick=closeSb;$('sb_close').onclick=closeSb;
$('sb_alt').onclick=()=>{const k=SBS.kind,o=SBS.vo;closeSb();setTimeout(()=>{SBS.kind=k;SBS.vo=o;startB()},300)};
$('asub_vid').onclick=()=>{
  if(mode!=='video'||!clips.length)return;
  if(clips[cur]&&clips[cur].mute){toast('Klip ini sedang dibisukan. Bunyikan dulu agar suaranya bisa dibaca.',3000);return}
  startSub('tl');
};
$('v_sub').onclick=()=>{if(selVO)startSub('vo',selVO)};

/* ---------- dialog unduh model ---------- */
const MDS={busy:false,cb:null};
const hideMdl=()=>{if(MDS.busy&&SBS.worker){SBS.worker.terminate();SBS.worker=null}MDS.busy=false;MDS.cb=null;$('mdl').hidden=true};
function closeMdl(){hideMdl();ovClose(hideMdl)}
async function refreshMdl(){
  const k=selModel(),cached=await modelCached(k);let free='';
  try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate(),f=((e.quota||0)-(e.usage||0))/1048576;
    if(f>0)free=' Ruang kosong sekitar '+Math.round(f)+' MB.'+(f<MODELS[k].mb*1.3?' Ruang mungkin kurang, bersihkan cache dulu.':'')}}catch(e){}
  $('mdl_st').textContent=cached?'Model ini sudah diunduh dan siap dipakai tanpa internet.':'Belum diunduh. Disarankan memakai Wi-Fi atau pastikan kuota cukup (sekitar '+MODELS[k].mb+' MB).'+free;
  $('mdl_go').textContent=cached?'Pakai model ini':'Unduh sekarang';$('mdl_r2').hidden=!cached;
}
function openMdl(cb){
  MDS.cb=cb||null;MDS.busy=false;const k=curModel();
  document.querySelectorAll('input[name="mdlsel"]').forEach(e=>{e.checked=e.value===k});
  $('mdl_pw').hidden=true;$('mdl_bar').style.width='0';$('mdl_later').textContent='Nanti saja';$('mdl_go').disabled=false;
  $('mdl').hidden=false;ovOpen(hideMdl);refreshMdl();
}
async function mdlGo(){
  const k=selModel();try{localStorage.setItem('sv_model',k)}catch(e){}
  const done=()=>{const f=MDS.cb;MDS.cb=null;closeMdl();if(f)f()};
  if(await modelCached(k)){done();return}
  MDS.busy=true;$('mdl_go').disabled=true;$('mdl_pw').hidden=false;$('mdl_later').textContent='Batalkan unduhan';
  try{
    await loadModel(k,(f,l)=>{$('mdl_bar').style.width=Math.round(f*100)+'%';$('mdl_st').textContent='Mengunduh… '+Math.round(f*100)+'% ('+(l/1048576).toFixed(0)+' MB dari sekitar '+MODELS[k].mb+' MB)'});
    MDS.busy=false;toast('Model suara siap dipakai tanpa internet',2500);done();
  }catch(e){
    if(!MDS.busy)return;MDS.busy=false;$('mdl_go').disabled=false;$('mdl_later').textContent='Nanti saja';$('mdl_pw').hidden=true;
    $('mdl_st').textContent='Unduhan gagal: '+(e&&e.message?e.message:e)+'. Periksa internet lalu coba lagi, atau pilih Nanti saja.';
  }
}
$('mdl_go').onclick=mdlGo;
$('mdl_later').onclick=()=>{
  if(MDS.busy){if(SBS.worker){SBS.worker.terminate();SBS.worker=null}MDS.busy=false;$('mdl_go').disabled=false;$('mdl_later').textContent='Nanti saja';$('mdl_pw').hidden=true;refreshMdl();return}
  closeMdl();
};
$('mdl_del').onclick=async()=>{await deleteModel(selModel());toast('Model dihapus dari perangkat',2000);refreshMdl()};
document.querySelectorAll('input[name="mdlsel"]').forEach(e=>e.addEventListener('change',refreshMdl));
$('asub_mdl').onclick=()=>openMdl(null);

/* ---------- membuat layer subtitle dari hasil suara atau naskah ---------- */
function subTpl(){
  const d={fi:0,al:'center',fill:'#ffffff',hl:'#ffd84a',stroke:'#000000',sw:14,sh:true,n:2,x:.5,y:.8,size:.055,rot:0};
  const src=(sel&&sel.t==='sub')?sel:[...layers].reverse().find(L=>L.t==='sub');
  if(src)for(const k in d)if(src[k]!==undefined)d[k]=src[k];
  return d;
}
const mkSub=(text,start,end,tpl)=>({t:'sub',text,start,end,...tpl,_w:0,_h:0,_act:false});
const subsSorted=()=>layers.filter(L=>L.t==='sub').sort((a,b)=>a.start-b.start);
function addSubsFromPhrases(ph){
  const tpl=subTpl(),T=total();let prev=0,first=null,n=0;
  ph.slice().sort((a,b)=>a.t0-b.t0).forEach(p=>{
    const nw=p.text.split(/\s+/).filter(Boolean).length,cs=p.exact?0:.6,ce=p.exact?0:.2;
    const s=Math.max(0,p.t0-cs,prev);let e=Math.max(p.t1-ce,s+Math.max(.8,nw*.28));
    e=Math.min(e,T);if(e-s<.4)return;
    const L=mkSub(p.text,s,e,tpl);layers.push(L);if(!first)first=L;prev=e;n++;
  });
  if(first){loadF(first);renderTL(true);renderSL();select(first);checkpoint()}
  return n;
}
function splitScript(t){
  const out=[];
  String(t).split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(line=>{
    if(line.split(/\s+/).length<=18){out.push(line);return}
    line.split(/(?<=[.!?…;:])\s+/).forEach(p=>{const w=p.split(/\s+/).filter(Boolean);for(let i=0;i<w.length;i+=10)out.push(w.slice(i,i+10).join(' '))});
  });
  return out;
}

/* ---------- kotak naskah: koreksi atau tempel naskah ---------- */
const hideNsk=()=>{$('nsk').hidden=true};
function openNsk(){
  if(mode!=='video')return;
  $('nsk_t').value=subsSorted().map(L=>L.text.replace(/\s*\n\s*/g,' ')).join('\n');
  $('nsk').hidden=false;ovOpen(hideNsk);setTimeout(()=>$('nsk_t').focus(),60);
}
function applyNsk(){
  const lines=splitScript($('nsk_t').value),ex=subsSorted();
  hideNsk();ovClose(hideNsk);
  if(!lines.length&&!ex.length)return;
  if(lines.length===ex.length)ex.forEach((L,i)=>{L.text=lines[i]});
  else{
    const tpl=subTpl();let s0=ex.length?Math.min(...ex.map(L=>L.start)):Tnow(),e0=ex.length?Math.max(...ex.map(L=>L.end)):total();
    if(e0-s0<1){s0=0;e0=Math.max(total(),1)}
    layers=layers.filter(L=>L.t!=='sub');sel=null;
    const wts=lines.map(l=>l.length+2),tot=wts.reduce((a,b)=>a+b,0)||1;let t=s0;
    lines.forEach((l,i)=>{const d=(e0-s0)*wts[i]/tot;layers.push(mkSub(l,t,t+d,tpl));t+=d});
  }
  const f=subsSorted()[0];if(f)loadF(f);
  renderTL(true);renderSL();select(f||null);checkpoint();toast(lines.length+' subtitle diterapkan',2500);
}
$('asub_txt').onclick=openNsk;
$('nsk_n').onclick=()=>{hideNsk();ovClose(hideNsk)};
$('nsk_y').onclick=applyNsk;

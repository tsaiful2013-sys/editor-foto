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
    const seen={},done={},arr={};let pend=null;
    const commit=(t,t0,i)=>{t=String(t).trim();if(!t||t===last)return;last=t;onPhrase(t,t0,getT(),(arr[i]||[]).slice())};
    r.onresult=e=>{
      for(let i=e.resultIndex;i<e.results.length;i++){
        const res=e.results[i],t=res[0].transcript;if(!t.trim()||done[i])continue;
        const now=getT();if(seen[i]===undefined){seen[i]=now;arr[i]=[]}
        const n=t.trim().split(/\s+/).length;while(arr[i].length<n)arr[i].push(now);
        if(res.isFinal){done[i]=true;pend=null;commit(t,seen[i],i)}else{pend={t,t0:seen[i],i};onLive(t)}
      }
    };
    r.onerror=e=>{
      const m={'not-allowed':'Izin ditolak oleh browser.','service-not-allowed':'Layanan pengenalan suara tidak diizinkan.','network':'Pengenalan suara butuh internet.',
        'language-not-supported':'Bahasa Indonesia belum didukung di perangkat ini.','audio-capture':'Jalur audio video tidak bisa dibaca.'}[e.error];
      if(m){stopped=true;onFail(m)}
    };
    r.onend=()=>{if(pend){commit(pend.t,pend.t0,pend.i);pend=null}if(!stopped&&alive())setTimeout(spawn,200)};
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
  const onP=(t,t0,t1,arr)=>{if(SBS.ph!=='run')return;SBS.phrases.push({text:capFirst(t),t0,t1,arr});sbMsg(SBS.phrases.length+' kalimat terdeteksi…')};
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
  const to16=async(buf,a,b,sp)=>{
    sp=sp||1;const len=Math.max(1,Math.ceil((b-a)/sp*R)),oc=new OfflineAudioContext(1,len,R),s=oc.createBufferSource();
    s.buffer=buf;if(sp!==1){s.playbackRate.value=sp;s.detune.value=-1200*Math.log2(sp)}s.connect(oc.destination);s.start(0,a);return (await oc.startRendering()).getChannelData(0);
  };
  if(SBS.kind==='vo'){const o=SBS.vo;return{data:await to16(o.buf,o.a,o.b),off:o.start,fails:[]}}
  const endT=Math.max(total(),...vos.map(o=>o.start+(o.b-o.a))),out=new Float32Array(Math.ceil(endT*R)+R),cache={},fails=[];
  for(let i=0;i<clips.length;i++){
    const c=clips[i];if(c.mute||c.photo)continue;
    sbMsg('Membaca suara klip '+(i+1)+' dari '+clips.length+'…');sbBar(.02+.08*i/clips.length);
    try{
      if(!cache[c.src]){const ab=await (await fetch(c.src)).arrayBuffer();cache[c.src]=await actx.decodeAudioData(ab)}
      const seg=await to16(cache[c.src],c.a,c.b,spdOf(c)),at=Math.round(startOf(i)*R);
      out.set(seg.subarray(0,Math.max(0,Math.min(seg.length,out.length-at))),at);
    }catch(e){console.error(e);fails.push(i+1)}
  }
  /* voice over ikut dicampur ke suara yang dikenali, pada titik mulainya masing-masing */
  for(let k=0;k<vos.length;k++){
    const o=vos[k];sbMsg('Membaca suara voice over '+(k+1)+' dari '+vos.length+'…');
    try{
      const seg=await to16(o.buf,o.a,o.b),at=Math.round(o.start*R),g=o.vol==null?1:o.vol,n=Math.max(0,Math.min(seg.length,out.length-at));
      for(let i=0;i<n;i++)out[at+i]+=seg[i]*g;
    }catch(e){console.error(e);fails.push('VO')}
  }
  for(let i=0;i<out.length;i++){if(out[i]>1)out[i]=1;else if(out[i]<-1)out[i]=-1}
  return{data:out,off:0,fails};
}
function whisperSegments(out){
  const ch=(out&&out.chunks)||[];
  let list=ch.map(c=>{const ts=c.timestamp||[0,null],a=ts[0]||0;return{text:String(c.text||'').trim(),t0:a,t1:ts[1]!=null?ts[1]:a+3}});
  if(!list.length&&out&&out.text)list=[{text:String(out.text).trim(),t0:0,t1:Math.max(3,total())}];
  return list;
}
/* kata per kata dari Whisper dikelompokkan menjadi kalimat pendek, waktu tiap kata disimpan */
function whisperWords(out){
  const ch=(out&&out.chunks)||[];
  const W=ch.map(c=>({w:String(c.text||'').trim(),t0:(c.timestamp&&c.timestamp[0])||0,t1:c.timestamp&&c.timestamp[1]})).filter(x=>x.w);
  if(W.length<2)return null;
  W.forEach((x,i)=>{if(x.t1==null||x.t1<x.t0)x.t1=W[i+1]?W[i+1].t0:x.t0+.4});
  const inc=W.filter((x,i)=>i&&x.t0>=W[i-1].t0).length;
  if(inc<(W.length-1)*.9||W[W.length-1].t0-W[0].t0<.5)return null;
  const list=[];let g=[];
  const flush=()=>{if(!g.length)return;list.push({text:g.map(x=>x.w).join(' '),t0:g[0].t0,t1:g[g.length-1].t1,wt:g.map(x=>({t0:x.t0,t1:x.t1}))});g=[]};
  W.forEach(x=>{
    if(g.length){const gap=x.t0-g[g.length-1].t1;if(gap>.7||g.length>=9||x.t1-g[0].t0>4.5)flush()}
    g.push(x);
    if(/[.!?]$/.test(x.w)||(/,$/.test(x.w)&&g.length>=5))flush();
  });
  flush();return list;
}
/* penjaga: suara hening atau teks bukan ucapan (misalnya [Musik]) biasanya karangan model, bukan ucapan sungguhan */
const nonSpeech=t=>/^\s*[\[\(].*[\]\)]\s*\.?\s*$/.test(String(t));
function pcmStats(d){let pk=0,ss=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;ss+=v*v}return{pk,rms:Math.sqrt(ss/Math.max(1,d.length))}}
function quietOK(d,p){
  if(!d)return true;const R=16000,a=Math.max(0,Math.floor(p.t0*R)),b=Math.min(d.length,Math.ceil(p.t1*R));
  if(b-a<R*.2)return true;return pcmStats(d.subarray(a,b)).rms>=.004;
}
async function runB(){
  const k=curModel(),t0=Date.now();
  try{
    sbMsg('Menyiapkan suara…');sbBar(.02);
    const pcm=await buildPCM();
    if(SBS.ph!=='run')return;
    const st=pcmStats(pcm.data);
    if(st.rms<.0015&&st.pk<.02){
      sbFail((pcm.fails.length?'Suara '+pcm.fails.map(f=>f==='VO'?'voice over':'klip '+f).join(', ')+' tidak bisa dibaca (format audio tidak didukung browser ini). ':'')+'Suara video terbaca hening, jadi tidak ada ucapan yang bisa dikenali. Pastikan video punya suara bicara dan klipnya tidak dibisukan.',false);return;
    }
    sbMsg('Memuat model suara…');sbBar(.12);
    await loadModel(k,f=>{sbBar(.12+f*.1)});
    if(SBS.ph!=='run')return;
    sbBar(.25);
    SBS.tick=setInterval(()=>{const s=Math.round((Date.now()-t0)/1000);sbMsg('Mengenali suara… '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+'. Bisa beberapa kali lebih lama dari durasi video. Jangan tutup halaman ini.')},1000);
    const keep=pcm.data.length<16000*1500?pcm.data.slice():null;
    let m=await wcall({cmd:'run',audio:pcm.data,expect:'result'},[pcm.data.buffer]);
    let list=m.words?whisperWords(m.out):null;
    if(!list){
      if(m.words&&keep)m=await wcall({cmd:'run',audio:keep,seg:true,expect:'result'},[keep.buffer]);
      list=whisperSegments(m.out);
    }
    clearInterval(SBS.tick);if(SBS.ph!=='run')return;
    const off=pcm.off;
    SBS.phrases=list.filter(p=>/[A-Za-z0-9]/.test(p.text)&&!nonSpeech(p.text)&&quietOK(keep,p)).map(p=>({text:capFirst(p.text),t0:p.t0+off,t1:p.t1+off,exact:true,wt:p.wt?p.wt.map(z=>({t0:z.t0+off,t1:z.t1+off})):null}));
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
  const n=addSubsFromPhrases(SBS.phrases);closeSb();showTab('sub');if(n)setTimeout(openNsk,380);else toast('Tidak ada subtitle yang bisa dibuat dari hasil ini.',3000);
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
  const d={fi:0,al:'center',fill:'#ffffff',hl:'#ffd84a',stroke:'#000000',sw:14,sh:true,n:2,x:.5,y:.8,size:.055,rot:0,hlm:0};
  const src=(sel&&sel.t==='sub')?sel:[...layers].reverse().find(L=>L.t==='sub');
  if(src)for(const k in d)if(src[k]!==undefined)d[k]=src[k];
  return d;
}
const mkSub=(text,start,end,tpl)=>({t:'sub',text,start,end,...tpl,_w:0,_h:0,_act:false});
const subsSorted=()=>layers.filter(L=>L.t==='sub').sort((a,b)=>a.start-b.start);
function wordTimes(p,nw){
  if(p.wt&&p.wt.length===nw)return p.wt.map(x=>({t0:x.t0,t1:x.t1}));
  if(p.arr&&p.arr.length){
    const A2=p.arr,o=[];
    for(let k=0;k<nw;k++)o.push(Math.max(0,A2[Math.min(A2.length-1,Math.floor(k*A2.length/nw))]-.5));
    for(let k=1;k<nw;k++)if(o[k]<o[k-1]+.12)o[k]=o[k-1]+.12;
    const end=Math.max(o[nw-1]+.3,p.t1-.2);
    return o.map((s,k)=>({t0:s,t1:k+1<nw?o[k+1]:end}));
  }
  return null;
}
function addSubsFromPhrases(ph){
  const tpl=subTpl(),T=total();let prev=0,first=null,n=0;
  ph.slice().sort((a,b)=>a.t0-b.t0).forEach(p=>{
    const nw=p.text.split(/\s+/).filter(Boolean).length;if(!nw)return;
    let wt=wordTimes(p,nw),s,e;
    if(wt){const d=Math.max(0,prev-wt[0].t0);if(d>0)wt=wt.map(z=>({t0:z.t0+d,t1:z.t1+d}));s=wt[0].t0;e=Math.min(wt[nw-1].t1,T);if(e-s<.4)wt=null}
    if(!wt){const cs=p.exact?0:.6,ce=p.exact?0:.2;s=Math.max(0,p.t0-cs,prev);e=Math.min(Math.max(p.t1-ce,s+Math.max(.8,nw*.28)),T)}
    if(e-s<.4)return;
    const L=mkSub(p.text,s,e,tpl);if(wt)L.wt=wt;
    layers.push(L);if(!first)first=L;prev=e;n++;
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

/* ---------- daftar keterangan: waktu ucap, edit teks, pratinjau, hapus kata pengisi ---------- */
const mmss=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const FILLER=/\b(eh|ehm|em|emm|hm|hmm|mm|uh|um|ee|eee|aa|aaa|anu)\b/gi;
const NK={rows:[],tick:0,paste:false,cur:null};
const words_=t=>String(t).split(/\s+/).filter(Boolean);
function hideNsk(){clearInterval(NK.tick);if(playing)pause();$('nsk').hidden=true}
const nkT=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const nskFit=t=>{t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px'};
function nskFitAll(){NK.rows.forEach(r=>nskFit(r.inp))}
function renderNskList(){
  const box=$('nsk_list');box.innerHTML='';NK.rows=[];NK.cur=null;
  const ex=subsSorted();
  if(!ex.length){box.innerHTML='<p class="hint" style="padding:8px">Belum ada subtitle. Gunakan Dari suara video, atau tekan Tempel naskah.</p>';return}
  ex.forEach(L=>{
    const row=document.createElement('div');row.className='nr';
    const b=document.createElement('button');b.className='np';b.textContent='▶ '+nkT(L.start);
    b.onclick=()=>{if(playing)pause();seekT(L.start+.01);play()};
    const inp=document.createElement('textarea');inp.className='nt';inp.rows=1;inp.spellcheck=false;inp.value=L.text.replace(/\s*\n\s*/g,' ');
    inp.addEventListener('input',()=>{if(inp.value.indexOf('\n')>=0)inp.value=inp.value.replace(/\n+/g,' ');nskFit(inp)});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()});
    const st=document.createElement('button');st.className='ns';st.textContent='⌖';st.title='Setel waktu mulai ke posisi garis tengah';
    st.onclick=()=>{const d=Tnow()-L.start;L.start+=d;L.end+=d;if(L.wt)L.wt=L.wt.map(z=>({t0:z.t0+d,t1:z.t1+d}));b.textContent='▶ '+nkT(L.start);req()};
    const xd=document.createElement('button');xd.className='ns';xd.textContent='✕';xd.title='Hapus kalimat ini';xd.onclick=()=>{inp.value='';row.style.display='none'};
    row.appendChild(b);row.appendChild(inp);row.appendChild(st);row.appendChild(xd);box.appendChild(row);NK.rows.push({L,row,inp});
  });
}
function nskTick(){
  const T=Tnow();let on=null;
  NK.rows.forEach(r=>{const a=T>=r.L.start&&T<r.L.end;r.row.classList.toggle('on',a);if(a)on=r});
  if(on&&on!==NK.cur){NK.cur=on;on.row.scrollIntoView({block:'nearest',behavior:'smooth'})}
}
function openNsk(){
  if(mode!=='video')return;
  NK.paste=false;$('nsk_t').hidden=true;$('nsk_list').hidden=false;$('nsk_paste').textContent='📋 Tempel naskah';
  renderNskList();$('nsk').hidden=false;requestAnimationFrame(nskFitAll);ovOpen(hideNsk);clearInterval(NK.tick);NK.tick=setInterval(nskTick,200);req();
}
function keepWT(L,newText){
  if(!L.wt)return;
  const ow=words_(L.text),nw=words_(newText);
  if(ow.length===nw.length)return;
  const kept=[];let j=0;
  for(let i=0;i<ow.length&&j<nw.length;i++){if(ow[i].toLowerCase()===nw[j].toLowerCase()){kept.push(L.wt[i]);j++}}
  if(nw.length&&j===nw.length&&kept.length===nw.length){L.wt=kept;L.start=kept[0].t0;L.end=Math.max(L.start+.4,kept[kept.length-1].t1)}else delete L.wt;
}
function applyNsk(){
  if(NK.paste){
    const lines=splitScript($('nsk_t').value),ex=subsSorted();
    hideNsk();ovClose(hideNsk);
    if(!lines.length&&!ex.length)return;
    if(lines.length===ex.length)ex.forEach((L,i)=>{if(L.text!==lines[i]){keepWT(L,lines[i]);L.text=lines[i]}});
    else{
      const tpl=subTpl();let s0=ex.length?Math.min(...ex.map(L=>L.start)):Tnow(),e0=ex.length?Math.max(...ex.map(L=>L.end)):total();
      if(e0-s0<1){s0=0;e0=Math.max(total(),1)}
      layers=layers.filter(L=>L.t!=='sub');sel=null;
      const wts=lines.map(l=>l.length+2),tot=wts.reduce((a,b)=>a+b,0)||1;let t=s0;
      lines.forEach((l,i)=>{const d=(e0-s0)*wts[i]/tot;layers.push(mkSub(l,t,t+d,tpl));t+=d});
    }
    const f=subsSorted()[0];if(f)loadF(f);
    renderTL(true);renderSL();select(f||null);checkpoint();toast(lines.length+' subtitle diterapkan',2500);return;
  }
  const del=new Set();
  NK.rows.forEach(r=>{
    const t=r.inp.value.trim().replace(/\s+/g,' ');
    if(!t){del.add(r.L);return}
    if(t!==r.L.text.replace(/\s+/g,' ').trim()){keepWT(r.L,t);r.L.text=t}
  });
  hideNsk();ovClose(hideNsk);
  if(del.size){layers=layers.filter(L=>!del.has(L));if(sel&&del.has(sel))sel=null}
  renderTL(true);renderSL();updUI();req();checkpoint();toast('Keterangan disimpan',2000);
}
$('asub_txt').onclick=openNsk;
$('nsk_n').onclick=()=>{hideNsk();ovClose(hideNsk)};
$('nsk_y').onclick=applyNsk;
$('nsk_paste').onclick=()=>{
  NK.paste=!NK.paste;
  if(NK.paste){if(playing)pause();$('nsk_t').value=NK.rows.map(r=>r.inp.value).join('\n');$('nsk_t').hidden=false;$('nsk_list').hidden=true;$('nsk_paste').textContent='↩ Kembali ke daftar'}
  else{renderNskList();$('nsk_t').hidden=true;$('nsk_list').hidden=false;$('nsk_paste').textContent='📋 Tempel naskah'}
};
$('nsk_fill').onclick=()=>{
  if(NK.paste){$('nsk_t').value=$('nsk_t').value.replace(FILLER,' ').replace(/[ \t]{2,}/g,' ').replace(/ *\n */g,'\n');return}
  NK.rows.forEach(r=>{r.inp.value=r.inp.value.replace(FILLER,' ').replace(/\s{2,}/g,' ').trim()});
  toast('Kata pengisi dihapus dari daftar. Tekan Terapkan untuk menyimpan.',2500);
};

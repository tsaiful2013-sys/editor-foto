/* ---------- ekspor MP4 halus (WebCodecs, H.264 + AAC) ----------
   Cara utama: video diputar pelan dan setiap frame ditangkap tepat pada waktunya (tanpa lompat per frame, jadi cepat).
   Cadangan 1: lompat ke waktu tepat tiap frame (lambat tapi presisi). Cadangan 2: rekam waktu nyata cara lama. */
const EXPR={
  '1080':{'9:16':[1080,1920],'16:9':[1920,1080],'1:1':[1080,1080],'4:5':[1080,1350]},
  '720':{'9:16':[720,1280],'16:9':[1280,720],'1:1':[720,720],'4:5':[720,900]}
},FPS=30;
const MUXER_URL='https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/build/mp4-muxer.mjs';
const exportRT=exportV;
let expCancel=false,EX=null;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const getMuxer=async()=>window.MP4MUXER||(window.MP4MUXER=await import(MUXER_URL));
function expSize(){const t=EXPR[$('exp_res').value==='720'?'720':'1080'];return t[$('ratio').value]||t['9:16']}
function setRate(r){
  rateMul=r;
  Object.values(vids).forEach(v=>{try{v.playbackRate=r}catch(e){}});
  try{vid(cur).playbackRate=spdOf(clips[cur])*r}catch(e){}
  layers.forEach(L=>{if(L.vid)try{L.el.playbackRate=r}catch(e){}});
}
function seekVid(v,t){
  return new Promise(res=>{
    if(v.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-t)<.004){res();return}
    let done=false;const fin=()=>{if(done)return;done=true;v.removeEventListener('seeked',fin);res()};
    v.addEventListener('seeked',fin);setTimeout(fin,2500);
    try{v.currentTime=t}catch(e){fin()}
  });
}
async function seekFrame(T){
  let i=0,acc=0;while(i<clips.length-1&&T>=acc+len(clips[i])){acc+=len(clips[i]);i++}
  cur=i;const v=vid(i);await seekVid(v,clips[i].a+(T-acc)*spdOf(clips[i]));
  for(const L of layers){if(L.t==='img'&&L.vid){const w=winOf(L);if(T>=w.s&&T<w.e)await seekVid(L.el,L.a+(T-L.start))}}
  for(let k=0;k<100&&v.readyState<2;k++)await sleep(10);
}
async function mixAudio(){
  const RA=48000,N=Math.max(1,Math.ceil(total()*RA)),oc=new OfflineAudioContext(2,N,RA),dec={};
  const add=(buf,start,off,dur,gain,sp)=>{if(!buf||dur<=0)return;const s=oc.createBufferSource(),g=oc.createGain(),t0=Math.max(0,start);s.buffer=buf;if(sp&&sp!==1){s.playbackRate.value=sp;s.detune.value=-1200*Math.log2(sp)}g.gain.value=gain;s.connect(g);g.connect(oc.destination);s.start(t0,Math.max(0,off));s.stop(t0+dur)};
  for(let i=0;i<clips.length;i++){
    const c=clips[i];if(c.mute||c.photo)continue;
    try{if(!dec[c.src])dec[c.src]=await actx.decodeAudioData(await (await fetch(c.src)).arrayBuffer());add(dec[c.src],startOf(i),c.a,len(c),c.vol==null?1:c.vol,spdOf(c))}catch(e){console.error(e)}
  }
  for(const o of vos)add(o.buf,o.start,o.a,o.b-o.a,o.vol==null?1:o.vol);
  for(const L of layers){
    if(L.t==='img'&&L.vid&&!L.mute&&L.file){
      try{if(!dec[L.bid])dec[L.bid]=await actx.decodeAudioData(await L.file.arrayBuffer());const w=winOf(L);add(dec[L.bid],w.s,L.a,L.b-L.a,L.vol==null?1:L.vol)}catch(e){console.error(e)}
    }
  }
  return oc.startRendering();
}
async function expSetup(EW,EH){
  if(!window.VideoEncoder||!window.AudioEncoder||!window.VideoFrame||!window.AudioData)throw new Error('WebCodecs tidak didukung');
  const br=EW*EH>1500000?10e6:6e6;let vc=null;
  for(const codec of['avc1.640028','avc1.4d0028','avc1.42e028']){
    const c={codec,width:EW,height:EH,bitrate:br,framerate:FPS};
    try{const r=await VideoEncoder.isConfigSupported(c);if(r&&r.supported){vc=c;break}}catch(e){}
  }
  if(!vc)throw new Error('encoder H.264 tidak tersedia');
  const ac={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:128000},ar=await AudioEncoder.isConfigSupported(ac);
  if(!ar||!ar.supported)throw new Error('encoder AAC tidak tersedia');
  const{Muxer,ArrayBufferTarget}=await getMuxer(),st={err:null};
  st.muxer=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:EW,height:EH,frameRate:FPS},audio:{codec:'aac',numberOfChannels:2,sampleRate:48000},fastStart:'in-memory',firstTimestampBehavior:'offset'});
  st.venc=new VideoEncoder({output:(c,m)=>st.muxer.addVideoChunk(c,m),error:e=>{st.err=e}});
  st.aenc=new AudioEncoder({output:(c,m)=>st.muxer.addAudioChunk(c,m),error:e=>{st.err=e}});
  st.venc.configure(vc);st.aenc.configure(ac);return st;
}
async function expAudio(st){
  $('lockt').textContent='Menyiapkan suara…';
  const mix=await mixAudio();if(expCancel)throw{cancel:true};
  const L0=mix.getChannelData(0),R0=mix.numberOfChannels>1?mix.getChannelData(1):L0,N=L0.length;
  for(let pos=0;pos<N;pos+=48000){
    const nf=Math.min(48000,N-pos),data=new Float32Array(nf*2);data.set(L0.subarray(pos,pos+nf),0);data.set(R0.subarray(pos,pos+nf),nf);
    const ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:nf,numberOfChannels:2,timestamp:Math.round(pos/48000*1e6),data});
    st.aenc.encode(ad);ad.close();if(st.err)throw st.err;
  }
}
function expFrame(st,k){
  const f=new VideoFrame($('cv'),{timestamp:Math.round(k/FPS*1e6),duration:Math.round(1e6/FPS)});
  st.venc.encode(f,{keyFrame:k%60===0});f.close();
}
function expDone(st){resBlob=new Blob([st.muxer.target.buffer],{type:'video/mp4'});resExt='mp4'}
async function withExport(fn){
  const oW=W,oH=H,oCur=cur;let wake=null;
  expCancel=false;exporting=true;sel=null;try{updUI()}catch(e){}
  $('lock').hidden=false;
  try{if(navigator.wakeLock)wake=await navigator.wakeLock.request('screen')}catch(e){}
  try{await fn()}
  finally{
    exporting=false;$('lock').hidden=true;W=oW;H=oH;cur=oCur;fit();
    try{if(wake)wake.release()}catch(e){}
    try{seekT(0)}catch(e){}req();
  }
}
/* ---- cara utama: tangkap frame saat diputar pelan ---- */
function liveHook(){
  const e=EX;if(!e)return;
  const T=Tnow(),now=performance.now();let emitted=0;
  while(e.k<e.n&&e.k/FPS<=T+1e-4){expFrame(e.st,e.k);e.k++;emitted++}
  if(emitted>1)e.late++;
  e.calls++;
  if(e.calls%12===0){
    const dt=(now-e.lastT)/12/1000,adv=dt*e.rate;let r=e.rate;e.lastT=now;
    if(adv>.8/FPS||e.late>0||e.st.venc.encodeQueueSize>10)r=e.rate*Math.min(.85,(.7/FPS)/Math.max(adv,1e-4));
    else if(adv<.45/FPS&&e.rate<1)r=e.rate*1.15;
    r=Math.max(.1,Math.min(1,r));
    if(Math.abs(r-e.rate)>.01){e.rate=r;setRate(r)}
    e.late=0;
  }
}
async function exportLive(){
  if(!clips.length)return;
  pause();ensureAudio();const[EW,EH]=expSize(),st=await expSetup(EW,EH);
  await withExport(async()=>{
    await expAudio(st);
    /* suara asli sudah dicampur terpisah, jadi semua suara saat penangkapan dibisukan */
    const sA=applyGain,sO=applyOv;applyGain=function(){};applyOv=function(){};
    const els=[...Object.values(vids),...layers.filter(L=>L.vid).map(L=>L.el)],mu=els.map(v=>v.muted);els.forEach(v=>{v.muted=true});
    const gs=[...Object.values(gains),...layers.filter(L=>L.vid&&L.g).map(L=>L.g)],gv=gs.map(g=>g.gain.value);gs.forEach(g=>{g.gain.value=0});
    const vg=voGain?voGain.gain.value:1;if(voGain)voGain.gain.value=0;
    try{
      W=EW;H=EH;seekT(0);await sleep(400);
      const n=Math.max(1,Math.floor(total()*FPS)),e=EX={st,n,k:0,rate:.5,calls:0,late:0,lastT:performance.now(),t0:Date.now()};
      setRate(e.rate);window.expHook=liveHook;play();
      await new Promise((res,rej)=>{
        const iv=setInterval(()=>{
          if(expCancel){clearInterval(iv);pause();rej({cancel:true});return}
          if(st.err){clearInterval(iv);pause();rej(st.err);return}
          const el=(Date.now()-e.t0)/1000,eta=e.k?Math.round(el/e.k*(e.n-e.k)):0;
          $('lockt').textContent='Menyimpan video '+EW+'×'+EH+' (MP4)… '+Math.round(e.k/e.n*100)+'%'+(eta?' · sisa ±'+eta+' dtk':'');
          if(!playing){clearInterval(iv);res()}
        },120);
      });
      while(e.k<e.n){expFrame(st,e.k);e.k++}
      $('lockt').textContent='Menyelesaikan file…';
      await st.venc.flush();await st.aenc.flush();if(st.err)throw st.err;
      st.muxer.finalize();expDone(st);
    }finally{
      window.expHook=null;EX=null;try{pause()}catch(e){}setRate(1);
      els.forEach((v,i)=>{v.muted=mu[i]});gs.forEach((g,i)=>{g.gain.value=gv[i]});if(voGain)voGain.gain.value=vg;
      applyGain=sA;applyOv=sO;
      try{st.venc.close()}catch(e){}try{st.aenc.close()}catch(e){}
    }
  });
  showResult(true);$('exst').textContent='Selesai: MP4 '+EW+'×'+EH+', '+FPS+' fps.';
}
/* ---- cadangan 1: lompat ke waktu tepat tiap frame ---- */
async function exportSeek(){
  if(!clips.length)return;
  pause();ensureAudio();const[EW,EH]=expSize(),st=await expSetup(EW,EH);
  await withExport(async()=>{
    try{
      await expAudio(st);W=EW;H=EH;
      const n=Math.max(1,Math.floor(total()*FPS)),t0=Date.now();
      for(let f=0;f<n;f++){
        if(expCancel)throw{cancel:true};
        await seekFrame(f/FPS);draw();expFrame(st,f);if(st.err)throw st.err;
        while(st.venc.encodeQueueSize>8){await sleep(4);if(st.err)throw st.err}
        if(f%6===0){const el=(Date.now()-t0)/1000,eta=f?Math.round(el/f*(n-f)):0;$('lockt').textContent='Menyimpan video '+EW+'×'+EH+' (cara presisi)… '+Math.round(f/n*100)+'%'+(eta?' · sisa ±'+eta+' dtk':'')}
      }
      await st.venc.flush();await st.aenc.flush();if(st.err)throw st.err;
      st.muxer.finalize();expDone(st);
    }finally{try{st.venc.close()}catch(e){}try{st.aenc.close()}catch(e){}}
  });
  showResult(true);$('exst').textContent='Selesai: MP4 '+EW+'×'+EH+', '+FPS+' fps.';
}
async function exportSmart(){
  if(!clips.length)return;
  try{await exportLive();return}
  catch(e){
    if(e&&e.cancel){toast('Penyimpanan dibatalkan.',2000);return}
    console.error(e);toast('Cara cepat belum berhasil ('+(e&&e.message?e.message:e)+'). Mencoba cara presisi…',3500);
  }
  try{await exportSeek();return}
  catch(e){
    if(e&&e.cancel){toast('Penyimpanan dibatalkan.',2000);return}
    console.error(e);toast('Ekspor MP4 belum bisa di perangkat ini ('+(e&&e.message?e.message:e)+'). Memakai cara cadangan (720p, waktu nyata).',5000);
  }
  exportRT();
}
const lockxOld=$('lockx').onclick;
$('lockx').onclick=()=>{expCancel=true;if(typeof lockxOld==='function')lockxOld()};
$('bexp').onclick=exportSmart;

/* ---------- ekspor MP4 halus 1080x1920: frame demi frame (bukan rekam waktu nyata), H.264 + AAC ---------- */
const EXPS={'9:16':[1080,1920],'16:9':[1920,1080],'1:1':[1080,1080],'4:5':[1080,1350]},FPS=30;
const MUXER_URL='https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.1/build/mp4-muxer.mjs';
const exportRT=exportV;   /* cadangan: cara lama (rekam waktu nyata) */
let expCancel=false;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const getMuxer=async()=>window.MP4MUXER||(window.MP4MUXER=await import(MUXER_URL));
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
  cur=i;const v=vid(i);await seekVid(v,clips[i].a+(T-acc));
  for(const L of layers){if(L.t==='img'&&L.vid){const w=winOf(L);if(T>=w.s&&T<w.e)await seekVid(L.el,L.a+(T-L.start))}}
  for(let k=0;k<100&&v.readyState<2;k++)await sleep(10);
}
async function mixAudio(){
  const RA=48000,N=Math.max(1,Math.ceil(total()*RA)),oc=new OfflineAudioContext(2,N,RA),dec={};
  const add=(buf,start,off,dur,gain)=>{if(!buf||dur<=0)return;const s=oc.createBufferSource(),g=oc.createGain();s.buffer=buf;g.gain.value=gain;s.connect(g);g.connect(oc.destination);s.start(Math.max(0,start),Math.max(0,off),dur)};
  for(let i=0;i<clips.length;i++){
    const c=clips[i];if(c.mute)continue;
    try{if(!dec[c.src])dec[c.src]=await actx.decodeAudioData(await (await fetch(c.src)).arrayBuffer());add(dec[c.src],startOf(i),c.a,len(c),c.vol==null?1:c.vol)}catch(e){console.error(e)}
  }
  for(const o of vos)add(o.buf,o.start,o.a,o.b-o.a,o.vol==null?1:o.vol);
  for(const L of layers){
    if(L.t==='img'&&L.vid&&!L.mute&&L.file){
      try{if(!dec[L.bid])dec[L.bid]=await actx.decodeAudioData(await L.file.arrayBuffer());const w=winOf(L);add(dec[L.bid],w.s,L.a,L.b-L.a,L.vol==null?1:L.vol)}catch(e){console.error(e)}
    }
  }
  return oc.startRendering();
}
async function exportMp4(){
  if(!clips.length)return;
  if(!window.VideoEncoder||!window.AudioEncoder||!window.VideoFrame||!window.AudioData)throw new Error('WebCodecs tidak didukung');
  pause();ensureAudio();
  const[EW,EH]=EXPS[$('ratio').value]||EXPS['9:16'];
  let vc=null;
  for(const codec of['avc1.640028','avc1.4d0028','avc1.42e028']){
    const c={codec,width:EW,height:EH,bitrate:10e6,framerate:FPS};
    try{const r=await VideoEncoder.isConfigSupported(c);if(r&&r.supported){vc=c;break}}catch(e){}
  }
  if(!vc)throw new Error('encoder H.264 tidak tersedia');
  const ac={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:2,bitrate:128000};
  const ar=await AudioEncoder.isConfigSupported(ac);if(!ar||!ar.supported)throw new Error('encoder AAC tidak tersedia');
  const{Muxer,ArrayBufferTarget}=await getMuxer();
  const muxer=new Muxer({target:new ArrayBufferTarget(),video:{codec:'avc',width:EW,height:EH,frameRate:FPS},audio:{codec:'aac',numberOfChannels:2,sampleRate:48000},fastStart:'in-memory',firstTimestampBehavior:'offset'});
  let encErr=null;
  const venc=new VideoEncoder({output:(ch,m)=>muxer.addVideoChunk(ch,m),error:e=>{encErr=e}});
  const aenc=new AudioEncoder({output:(ch,m)=>muxer.addAudioChunk(ch,m),error:e=>{encErr=e}});
  venc.configure(vc);aenc.configure(ac);
  const oW=W,oH=H,oCur=cur;
  expCancel=false;exporting=true;sel=null;try{updUI()}catch(e){}
  $('lock').hidden=false;$('lockt').textContent='Menyiapkan suara…';
  try{
    const mix=await mixAudio();if(expCancel)throw{cancel:true};
    const L0=mix.getChannelData(0),R0=mix.numberOfChannels>1?mix.getChannelData(1):L0,N=L0.length;
    for(let pos=0;pos<N;pos+=48000){
      const nf=Math.min(48000,N-pos),data=new Float32Array(nf*2);data.set(L0.subarray(pos,pos+nf),0);data.set(R0.subarray(pos,pos+nf),nf);
      const ad=new AudioData({format:'f32-planar',sampleRate:48000,numberOfFrames:nf,numberOfChannels:2,timestamp:Math.round(pos/48000*1e6),data});
      aenc.encode(ad);ad.close();if(encErr)throw encErr;
    }
    W=EW;H=EH;
    const nFrames=Math.max(1,Math.floor(total()*FPS)),t0=Date.now();
    for(let f=0;f<nFrames;f++){
      if(expCancel)throw{cancel:true};
      const T=f/FPS;await seekFrame(T);draw();
      const frame=new VideoFrame($('cv'),{timestamp:Math.round(T*1e6),duration:Math.round(1e6/FPS)});
      venc.encode(frame,{keyFrame:f%60===0});frame.close();
      if(encErr)throw encErr;
      while(venc.encodeQueueSize>8){await sleep(4);if(encErr)throw encErr}
      if(f%6===0){const el=(Date.now()-t0)/1000,eta=f?Math.round(el/f*(nFrames-f)):0;$('lockt').textContent='Menyimpan video '+EW+'×'+EH+' (MP4)… '+Math.round(f/nFrames*100)+'%'+(eta?' · sisa ±'+eta+' dtk':'')}
    }
    $('lockt').textContent='Menyelesaikan file…';
    await venc.flush();await aenc.flush();if(encErr)throw encErr;
    muxer.finalize();
    resBlob=new Blob([muxer.target.buffer],{type:'video/mp4'});resExt='mp4';
  }finally{
    try{venc.close()}catch(e){}try{aenc.close()}catch(e){}
    exporting=false;$('lock').hidden=true;W=oW;H=oH;cur=oCur;fit();try{seekT(0)}catch(e){}req();
  }
  showResult(true);$('exst').textContent='Selesai: MP4 '+EW+'×'+EH+', '+FPS+' fps.';
}
async function exportSmart(){
  if(!clips.length)return;
  try{await exportMp4()}
  catch(e){
    if(e&&e.cancel){toast('Penyimpanan dibatalkan.',2000);return}
    console.error(e);
    toast('Ekspor MP4 halus belum bisa di perangkat ini ('+(e&&e.message?e.message:e)+'). Memakai cara cadangan (720p, waktu nyata).',5000);
    exportRT();
  }
}
const lockxOld=$('lockx').onclick;
$('lockx').onclick=()=>{expCancel=true;if(typeof lockxOld==='function')lockxOld()};
$('bexp').onclick=exportSmart;

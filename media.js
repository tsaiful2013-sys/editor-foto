/* ---------- audio dan video ---------- */
function ensureAudio(){
  if(actx)return;
  actx=new(window.AudioContext||window.webkitAudioContext)();
  recDest=actx.createMediaStreamDestination();voGain=actx.createGain();voGain.gain.value=1;
  voGain.connect(actx.destination);voGain.connect(recDest);
}
function addVideo(file){
  return new Promise(res=>{
    ensureAudio();
    const src=URL.createObjectURL(file),v=document.createElement('video');
    v.src=src;v.preload='auto';v.playsInline=true;v.setAttribute('playsinline','');
    v.addEventListener('loadedmetadata',()=>{
      vids[src]=v;$('vstore').appendChild(v);
      try{const ms=actx.createMediaElementSource(v),g=actx.createGain();ms.connect(g);g.connect(actx.destination);g.connect(recDest);gains[src]=g}catch(e){}
      try{v.currentTime=.01}catch(e){}
      res({src,name:file.name,dur:v.duration,a:0,b:v.duration,vol:1,mute:false,w:v.videoWidth,h:v.videoHeight,sid:uid(),file,tf:TF0(),kf:[]});
    },{once:true});
    v.addEventListener('seeked',()=>{if(!playing)req()});
    v.addEventListener('loadeddata',()=>{if(!playing)req()});
    v.addEventListener('error',()=>res(null));
  });
}
async function loadFiles(files){
  for(const f of files){
    const c=await addVideo(f);
    if(!c){alert('Video tidak bisa dibuka: '+f.name);continue}
    const first=mode!=='video'||!clips.length;
    if(first)begin('video');
    clips.push(c);genThumbs(c);
    if(first){setRatio(c.h>c.w*1.1?'9:16':c.w>c.h*1.1?'16:9':'1:1');cur=0;ckInit();requestAnimationFrame(()=>{fit();seekT(0)})}
  }
  renderTL();updClipUI();updTime();
}
['vf1','vf2','vadd'].forEach(id=>$(id).addEventListener('change',e=>{loadFiles([...e.target.files]);e.target.value=''}));
function setRatio(r){const[w,h]=RATIOS[r];W=w;H=h;$('ratio').value=r;fit();req()}
$('ratio').onchange=()=>setRatio($('ratio').value);
$('fitm').onchange=()=>{fitMode=$('fitm').value;req()};
function applyGain(i){const c=clips[i],g=gains[c.src];if(g)g.gain.value=(c.mute||(voMr&&voMr.state==='recording'))?0:c.vol;applyOv()}

/* ---------- pemutaran ---------- */
function startVO(T){
  stopVO();ensureAudio();
  vos.forEach(o=>{const l=o.b-o.a;if(T<o.start+l){const s=actx.createBufferSource(),g=actx.createGain();s.buffer=o.buf;g.gain.value=o.vol;s.connect(g);g.connect(voGain);
    const off=Math.max(0,T-o.start);s.start(actx.currentTime+Math.max(0,o.start-T),o.a+off,l-off);voSrcs.push(s)}});
}
function stopVO(){voSrcs.forEach(s=>{try{s.stop()}catch(e){}});voSrcs=[]}
function play(){
  if(mode!=='video'||!clips.length||playing)return;ensureAudio();actx.resume();
  if(Tnow()>=total()-.08)seekT(0);
  if(typeof shGC==='function')shGC();clips.forEach(c=>{c._p=0});
  playing=true;applyGain(cur);vid(cur).playbackRate=spdOf(clips[cur])*rateMul;vid(cur).play().catch(()=>{});startVO(Tnow());$('pp').textContent='❚❚';loop();
}
function pause(){
  if(voMr&&voMr.state==='recording')voMr.stop();
  if(!playing)return;playing=false;if(clips.length)vid(cur).pause();layers.forEach(L=>{if(L.vid)L.el.pause()});stopVO();$('pp').textContent='▶';
}
function seekT(t,ns){
  if(!clips.length)return;
  t=clamp(t,0,Math.max(0,total()-.01));let i=0,acc=0;
  while(i<clips.length-1&&t>=acc+len(clips[i])){acc+=len(clips[i]);i++}
  const was=playing;if(was)pause();
  if(i!==cur)vid(cur).pause();
  cur=i;vid(cur).currentTime=clips[i].a+(t-acc)*spdOf(clips[i]);vid(cur).playbackRate=spdOf(clips[i])*rateMul;updClipUI();updTime(ns);syncOv(t,false);req();
  if(was)play();
}
let loopWd=0;
function loop(){
  if(!playing)return;
  const c=clips[cur],v=vid(cur);
  if(typeof shPrep==='function'&&cur<clips.length-1)shPrep(c,clips[cur+1],v);   /* siapkan klip berikutnya sebelum titik potong */
  if(v.currentTime>=c.b-.05||v.ended){
    if(cur<clips.length-1){
      const n=clips[cur+1];let nv=vids[n.src];cur++;
      const gap=nv===v&&Math.abs(v.currentTime-n.a)>.15;   /* potongan tidak bersambung: perlu loncat di video yang sama */
      if(gap&&typeof shSwap==='function'&&shSwap(n))nv=vids[n.src];   /* beralih ke elemen cadangan yang sudah siap (tanpa jeda) */
      else if(nv!==v){v.pause();if(Math.abs(nv.currentTime-n.a)>.05)nv.currentTime=n.a}
      else if(gap)v.currentTime=n.a;
      n._p=0;applyGain(cur);nv.playbackRate=spdOf(n)*rateMul;
      if(nv.paused||nv.ended)nv.play().catch(()=>{});   /* pastikan terus berputar setelah loncat */
      updClipUI();
    }else{pause();if(exporting)finishExport();else seekT(0);return}
  }else if(!v.seeking&&v.paused&&!v.ended&&v.readyState>=2&&performance.now()-loopWd>300){
    loopWd=performance.now();v.play().catch(()=>{});   /* penjaga: bila elemen berhenti sendiri, lanjutkan */
  }
  syncOv(Tnow(),true);draw();updTime();if(window.expHook)window.expHook();requestAnimationFrame(loop);
}
$('pp').onclick=()=>playing?pause():play();
function updTime(ns){const T=Tnow();$('tlab').textContent=fmt(T)+' / '+fmt(total());if(!ns)syncScroll(T);if(previewing){const t=total();$('pvbar').firstChild.style.width=(t?T/t*100:0)+'%'}}


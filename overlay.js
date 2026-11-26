/* ---------- overlay video ---------- */
function applyOv(){const rec=voMr&&voMr.state==='recording';layers.forEach(L=>{if(L.vid&&L.g)L.g.gain.value=(L.mute||rec)?0:L.vol})}
function syncOv(T,pl){
  layers.forEach(L=>{
    if(!L.vid)return;const rel=T-L.start,act=rel>=0&&rel<L.b-L.a;
    if(act){const tg=L.a+rel;
      if(pl){if(L.el.paused)L.el.play().catch(()=>{});if(Math.abs(L.el.currentTime-tg)>.4)L.el.currentTime=tg}
      else if(Math.abs(L.el.currentTime-tg)>.03)L.el.currentTime=tg}
    else if(!L.el.paused)L.el.pause();
  });
}
function addOv(file){
  ensureAudio();
  const src=URL.createObjectURL(file),v=document.createElement('video');
  v.src=src;v.preload='auto';v.playsInline=true;v.setAttribute('playsinline','');
  return new Promise(res=>{
    v.addEventListener('loadedmetadata',()=>{
      $('vstore').appendChild(v);let g=null;
      try{const ms=actx.createMediaElementSource(v);g=actx.createGain();ms.connect(g);g.connect(actx.destination);g.connect(recDest)}catch(e){}
      try{v.currentTime=.01}catch(e){}
      res({t:'img',vid:true,el:v,g,shape:'asli',iz:1,ix:0,iy:0,x:.5,y:.5,wf:.4,rot:0,bw:6,bc:'#ffffff',rad:6,sh:true,_w:0,_h:0,_mx:0,_my:0,start:Tnow(),a:0,b:v.duration,dur:v.duration,vol:1,mute:false,bid:uid(),file});
    },{once:true});
    v.addEventListener('seeked',()=>{if(!playing)req()});v.addEventListener('loadeddata',()=>{if(!playing)req()});
    v.addEventListener('error',()=>res(null));
  });
}
$('ovadd').addEventListener('change',async e=>{
  const fs=[...e.target.files];e.target.value='';
  for(const f of fs){const o=await addOv(f);if(o){layers.push(o);inner=false;select(o)}else alert('Video tidak bisa dibuka: '+f.name)}
  renderTL(true);
});
bind('o_start',v=>sel.start=v);bind('o_a',v=>sel.a=Math.min(v,sel.b-.3));bind('o_b',v=>sel.b=Math.max(v,sel.a+.3));bind('o_vol',v=>{sel.vol=v/100;applyOv()});
$('o_mute').onclick=()=>{if(sel&&sel.vid){sel.mute=!sel.mute;applyOv();updUI()}};


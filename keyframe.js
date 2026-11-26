/* ====== v4: keyframe, urungkan, proyek tersimpan, rekam suara ====== */
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const safeName=s=>String(s||'').replace(/[\\/:*?"<>|]+/g,'').trim().slice(0,80);
const TF0=()=>({s:1,x:0,y:0,r:0});
let imgFile=null,projId=null,projName='',projCreated=0,dirty=false,saveT=0,saving=false,savedKeys=new Set(),storeOK=typeof indexedDB!=='undefined';
let undoS=[],redoS=[],lastSnap=null,lastSig='',restoring=false,ckTm=0,resUrl='';
const toast=(t,ms)=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(toast._t);if(ms)toast._t=setTimeout(()=>{e.hidden=true},ms)};

/* --- keyframe dan cubit video --- */
function tfAt(c,ts){
  const k=c.kf;if(!k||!k.length)return c.tf||TF0();
  const a=[...k].sort((p,q)=>p.t-q.t);
  if(ts<=a[0].t)return a[0];if(ts>=a[a.length-1].t)return a[a.length-1];
  for(let i=0;i<a.length-1;i++){if(ts>=a[i].t&&ts<=a[i+1].t){const A=a[i],B=a[i+1],u=(ts-A.t)/((B.t-A.t)||1),e=u*u*(3-2*u);
    return{s:A.s+(B.s-A.s)*e,x:A.x+(B.x-A.x)*e,y:A.y+(B.y-A.y)*e,r:A.r+(B.r-A.r)*e}}}
  return c.tf||TF0();
}
function setTf(ch){
  const c=clips[cur];if(!c)return;const ts=clamp(vid(cur).currentTime,c.a,c.b),n={...tfAt(c,ts),...ch};n.s=clamp(n.s,.3,6);
  const v={s:n.s,x:n.x,y:n.y,r:n.r};
  if(c.kf&&c.kf.length){const near=c.kf.find(k=>Math.abs(k.t-ts)<.08);if(near)Object.assign(near,v);else c.kf.push({t:ts,...v})}
  else c.tf=v;
  updKf();
}
function updKf(){
  const c=clips[cur];if(!c)return;const ts=vid(cur).currentTime,kf=c.kf||[],near=kf.some(k=>Math.abs(k.t-ts)<.08),t=tfAt(c,ts)||TF0();
  $('kf_add').textContent=near?'◆ Hapus keyframe':'◆ Tambah keyframe';$('kf_add').classList.toggle('on',near);
  $('kf_info').textContent='Zoom '+Math.round(t.s*100)+'%'+(kf.length?' · '+kf.length+' keyframe':'');
}
$('kf_add').onclick=()=>{
  const c=clips[cur];if(!c)return;pause();const ts=clamp(vid(cur).currentTime,c.a,c.b);c.kf=c.kf||[];
  const i=c.kf.findIndex(k=>Math.abs(k.t-ts)<.08);
  if(i>=0){const r=c.kf.splice(i,1)[0];if(!c.kf.length)c.tf={s:r.s,x:r.x,y:r.y,r:r.r}}
  else{const t=tfAt(c,ts);c.kf.push({t:ts,s:t.s,x:t.x,y:t.y,r:t.r})}
  renderTL(true);updKf();req();
};
$('kf_reset').onclick=()=>{const c=clips[cur];if(!c)return;c.kf=[];c.tf=TF0();renderTL(true);updKf();req()};


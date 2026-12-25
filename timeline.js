/* ---------- klip: garis waktu ---------- */
let pps=56,lastProg=0,thumbs={},dragging=false,dragIdx=-1,lpT=0,lpX=0,lpY=0,lpI=-1,dragX=0,noClick=0,scT=0,scRaf=0;
const half=()=>$('tlscroll').clientWidth/2;
function syncScroll(T){const x=T*pps;lastProg=x;$('tlscroll').scrollLeft=x}
function drawRuler(){
  const r=$('tlruler'),tt=total();r.innerHTML='';r.style.left=half()+'px';r.style.width=tt*pps+'px';
  const st=pps>=90?1:pps>=45?2:pps>=22?5:10;
  for(let t=0;t<=tt+.001;t+=st){const sp=document.createElement('span');sp.style.left=t*pps+'px';sp.textContent=fmt(t);r.appendChild(sp)}
}
function renderTL(keep){
  if(dragging)return;
  const box=$('tlclips'),h=half();box.innerHTML='';$('spl').style.width=h+'px';$('spr').style.width=h+'px';
  clips.forEach((c,i)=>{
    const d=document.createElement('div');d.className='cb'+(i===cur?' sel':'')+(i===dragIdx?' lift':'');d.style.width=len(c)*pps+'px';d.dataset.i=i;
    const th=thumbs[c.src];
    if(th){const inn=document.createElement('div'),s0=Math.floor(c.a/th.step),s1=Math.ceil(c.b/th.step);inn.className='ci';
      inn.style.marginLeft=-(c.a-s0*th.step)/spdOf(c)*pps+'px';
      for(let k=s0;k<s1;k++){const t=document.createElement('div');t.className='th';t.style.width=th.step/spdOf(c)*pps+'px';if(th.imgs[k])t.style.backgroundImage='url('+th.imgs[k]+')';inn.appendChild(t)}
      d.appendChild(inn)}
    if(c.mute){const m=document.createElement('span');m.className='mlb';m.textContent='bisu';d.appendChild(m)}
    (c.kf||[]).forEach(k=>{if(k.t<c.a||k.t>c.b)return;const m=document.createElement('i');m.className='kfm';m.style.left=(k.t-c.a)/spdOf(c)*pps+'px';d.appendChild(m)});
    const td=Math.min(c.td||.5,len(c)/2);
    if(c.tin&&c.tin!=='none'){const m=document.createElement('i');m.className='trm l';m.style.width=td*pps+'px';d.appendChild(m)}
    if(c.tout&&c.tout!=='none'){const m=document.createElement('i');m.className='trm r';m.style.width=td*pps+'px';d.appendChild(m)}
    if(c.spd&&c.spd!==1){const m=document.createElement('span');m.className='mlb';m.style.left='auto';m.style.right='26px';m.textContent=c.spd+'×';d.appendChild(m)}
    if(c.photo){const m=document.createElement('span');m.className='mlb';m.textContent='Foto';d.appendChild(m)}
    if(c.fxk){const m=document.createElement('span');m.className='mlb';m.style.left='auto';m.style.right='52px';m.textContent='✦';d.appendChild(m)}
    const hl=document.createElement('b');hl.className='hd l';const hr=document.createElement('b');hr.className='hd r';d.appendChild(hl);d.appendChild(hr);
    box.appendChild(d)});
  drawRuler();renderX();if(!keep)syncScroll(Tnow());
}
async function genThumbs(c){
  if(thumbs[c.src])return;
  const th=thumbs[c.src]={step:c.dur>60?c.dur/60:1,imgs:[]},v=document.createElement('video');
  v.muted=true;v.preload='auto';v.playsInline=true;v.src=c.src;
  try{
    await new Promise((ok,no)=>{v.onloadeddata=ok;v.onerror=no});
    const n=Math.ceil(c.dur/th.step),k=Math.min(1,110/Math.max(v.videoWidth,v.videoHeight)),cv2=document.createElement('canvas');
    cv2.width=Math.max(1,Math.round(v.videoWidth*k));cv2.height=Math.max(1,Math.round(v.videoHeight*k));
    const x=cv2.getContext('2d');
    for(let i=0;i<n;i++){
      v.currentTime=Math.min(c.dur-.05,(i+.5)*th.step);
      await new Promise(r=>{v.onseeked=r});
      x.drawImage(v,0,0,cv2.width,cv2.height);th.imgs.push(cv2.toDataURL('image/jpeg',.55));
      if(i%4===3||i===n-1)renderTL(true);
    }
  }catch(e){}
  v.removeAttribute('src');v.load();
}
function updClipUI(){
  [...$('tlclips').children].forEach((d,i)=>d.classList.toggle('sel',i===cur));
  const c=clips[cur];if(!c)return;
  $('c_vol').value=c.vol*100;$('c_vol_v').textContent=Math.round(c.vol*100);
  $('c_mute').textContent=c.mute?'Bunyikan':'Bisukan';$('c_mute').classList.toggle('on',c.mute);updKf();try{if(typeof syncClipFx==='function')syncClipFx()}catch(e){if(window.jagaLog)jagaLog('ui',e)}
}
$('tlscroll').addEventListener('scroll',()=>{
  const sl=$('tlscroll').scrollLeft;
  if(Math.abs(sl-lastProg)<1.5||dragging||!clips.length)return;
  lastProg=sl;scT=clamp(sl/pps,0,total());if(playing)pause();
  if(!scRaf)scRaf=requestAnimationFrame(()=>{scRaf=0;seekT(scT,true)});
});
$('tlscroll').addEventListener('touchmove',e=>{if(dragging&&e.cancelable)e.preventDefault()},{passive:false});
$('tlclips').addEventListener('click',e=>{
  if(Date.now()<noClick)return;
  const b=e.target.closest('.cb');if(!b)return;
  const i=+b.dataset.i;if(playing)pause();
  /* sengaja tidak menggeser garis waktu: posisi garis potong dijaga tetap */
});
let dsx=0,dss=0,dj=0,lpEdge=null,trimSt=null;
$('tlclips').addEventListener('contextmenu',e=>e.preventDefault());
$('tlclips').addEventListener('pointerdown',e=>{
  const b=e.target.closest('.cb');if(!b)return;
  const r=b.getBoundingClientRect(),ez=Math.min(26,r.width/3);
  lpEdge=r.width>=42?(e.clientX-r.left<ez?'L':(r.right-e.clientX<ez?'R':null)):null;
  lpI=+b.dataset.i;lpX=e.clientX;lpY=e.clientY;clearTimeout(lpT);
  if(lpEdge)lpT=setTimeout(startTrim,300);else if(clips.length>1)lpT=setTimeout(startDrag,300);
});
/* trim: tekan lama di ujung kiri/kanan klip lalu geser untuk memperpendek atau memperpanjang */
function startTrim(){
  if(lpI<0||!lpEdge)return;const c=clips[lpI],blk=$('tlclips').children[lpI];if(!c||!blk)return;
  pause();dragging=true;dragKind='trimC';dragX=lpX;dsx=lpX;dss=$('tlscroll').scrollLeft;cur=lpI;
  const th=thumbs[c.src];
  trimSt={i:lpI,side:lpEdge,a0:c.a,b0:c.b,blk,s0:th?Math.floor(c.a/th.step):0};
  blk.classList.add('trim');blk.dataset.side=lpEdge;
  [...$('tlclips').children].forEach((d,k)=>d.classList.toggle('sel',k===cur));
  try{if(navigator.vibrate)navigator.vibrate(25)}catch(err){}
}
function trimApply(){
  const t=trimSt;if(!t)return;const c=clips[t.i],sp=spdOf(c),dt=(dragX-dsx)/pps*sp;
  if(t.side==='L')c.a=clamp(t.a0+dt,0,t.b0-.2);else c.b=clamp(t.b0+dt,t.a0+.2,c.dur);
  const blk=t.blk,th=thumbs[c.src],inn=blk.firstChild&&blk.firstChild.classList&&blk.firstChild.classList.contains('ci')?blk.firstChild:null;
  blk.style.width=len(c)*pps+'px';
  if(inn&&th)inn.style.marginLeft=-(c.a-t.s0*th.step)/sp*pps+'px';
  if(t.side==='L')$('tlscroll').scrollLeft=dss-(c.a-t.a0)/sp*pps;
  try{vid(t.i).currentTime=t.side==='L'?c.a:Math.max(c.a,c.b-.05)}catch(err){}
  req();
}
function endTrimC(){
  dragging=false;dragKind='clip';noClick=Date.now()+350;const t=trimSt;trimSt=null;if(!t)return;
  const c=clips[t.i];renderTL();seekT(t.side==='L'?startOf(t.i)+.02:startOf(t.i)+len(c)-.05);
}
function startDrag(){
  if(lpI<0)return;pause();dragging=true;dragKind='clip';dragIdx=lpI;cur=lpI;dragX=lpX;dsx=lpX;dss=$('tlscroll').scrollLeft;dj=lpI;
  const els=[...$('tlclips').children];els[lpI].classList.add('lift');els.forEach((d,k)=>d.classList.toggle('sel',k===cur));
  try{if(navigator.vibrate)navigator.vibrate(25)}catch(err){}
  edgeScroll();
}
function dragApply(){
  if(dragKind==='audio'){audioApply();return}
  if(dragKind==='trimC'){trimApply();return}
  if(dragKind==='trimA'){trimAApply();return}
  if(dragKind==='trimX'){trimXApply();return}
  if(dragKind==='moveX'){moveXApply();return}
  const els=[...$('tlclips').children],i=dragIdx;if(!els[i])return;
  const sc=$('tlscroll'),dx=(dragX-dsx)+(sc.scrollLeft-dss),w=clips.map(c=>len(c)*pps),lf=[];let acc=0;
  w.forEach(x=>{lf.push(acc);acc+=x});
  const ctr=lf[i]+w[i]/2+dx;let j=0;
  for(let k=0;k<clips.length;k++){if(k!==i&&ctr>lf[k]+w[k]/2)j++}
  dj=j;
  els.forEach((el,k)=>{
    if(k===i){el.style.transform='translateX('+dx+'px) scale(1.05)';return}
    let sh=0;if(j>i&&k>i&&k<=j)sh=-w[i];else if(j<i&&k>=j&&k<i)sh=w[i];
    el.style.transform=sh?'translateX('+sh+'px)':'';
  });
}
function edgeScroll(){
  if(!dragging)return;
  const sc=$('tlscroll'),r=sc.getBoundingClientRect();
  if(dragKind!=='trimC'&&dragKind!=='trimA'){if(dragX<r.left+44)sc.scrollLeft-=9;else if(dragX>r.right-44)sc.scrollLeft+=9}
  dragApply();requestAnimationFrame(edgeScroll);
}
document.addEventListener('pointermove',e=>{
  if(!dragging){if(lpT&&Math.hypot(e.clientX-lpX,e.clientY-lpY)>10){clearTimeout(lpT);lpI=-1;lpA=null}return}
  dragX=e.clientX;dragY=e.clientY;dragApply();
});
function endLP(){
  clearTimeout(lpT);lpI=-1;lpA=null;lpEdge=null;
  if(!dragging)return;
  if(dragKind==='audio'){endAudioDrag();return}
  if(dragKind==='trimC'){endTrimC();return}
  if(dragKind==='trimA'){endTrimA();return}
  if(dragKind==='trimX'){endTrimX();return}
  if(dragKind==='moveX'){endMoveX();return}
  dragging=false;noClick=Date.now()+350;const i=dragIdx,j=dj;dragIdx=-1;
  if(j!==i){const[m]=clips.splice(i,1);clips.splice(j,0,m);cur=j;renderTL();seekT(startOf(j)+.02)}
  else{renderTL(true);updClipUI()}
}
document.addEventListener('pointerup',endLP);document.addEventListener('pointercancel',endLP);
function moveClip(d){
  const i=cur,j=i+d;if(j<0||j>=clips.length)return;pause();
  const[m]=clips.splice(i,1);clips.splice(j,0,m);cur=j;renderTL();seekT(startOf(j)+.02);
}
$('c_left').onclick=()=>moveClip(-1);$('c_right').onclick=()=>moveClip(1);
$('zi').onclick=()=>{pps=Math.min(200,pps*1.4);renderTL()};
$('zo').onclick=()=>{pps=Math.max(18,pps/1.4);renderTL()};
$('c_vol').oninput=()=>{const c=clips[cur];if(!c)return;c.vol=+$('c_vol').value/100;$('c_vol_v').textContent=$('c_vol').value;applyGain(cur)};
$('c_mute').onclick=()=>{const c=clips[cur];if(!c)return;c.mute=!c.mute;applyGain(cur);renderTL(true);updClipUI()};
$('c_split').onclick=()=>{
  if(splitX())return;
  const c=clips[cur];if(!c)return;pause();const t=vid(cur).currentTime;
  if(t-c.a>.2&&c.b-t>.2){clips.splice(cur+1,0,{...c,a:t,tin:'none',tf:{...c.tf},kf:(c.kf||[]).map(k=>({...k}))});c.b=t;c.tout='none';renderTL();updClipUI();updTime()}
  else alert('Geser garis tengah ke bagian dalam klip dulu, lalu tekan Potong.');
};
$('c_del').onclick=()=>{
  if(!clips.length)return;pause();
  if(clips.length===1){ask('Ini klip terakhir. Menghapusnya akan menutup proyek dan kembali ke menu awal.','Hapus',reset);return}
  const T=startOf(cur);clips.splice(cur,1);cur=clamp(cur,0,clips.length-1);renderTL();seekT(Math.min(T,total()-.01));
};


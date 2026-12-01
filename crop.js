/* ---------- crop foto utama, klip video utama, serta foto/video tambahan ---------- */
const CRP={tg:null,src:null,sw:1,sh:1,R:{x:0,y:0,w:1,h:1},ratio:0,hd:null,R0:null,p0:null},CMIN=.05;
const isFull=R=>R.x<=.001&&R.y<=.001&&R.w>=.998&&R.h>=.998;
function setPcrop(c){pcrop={x:0,y:0,w:1,h:1,...c};applyPhotoCrop()}
function sizeAfterCrop(){setPhotoSize();proc=null;phSrc=null;photoChanged(false)}
function applyPhotoCrop(){
  if(mode!=='foto'||!img)return;
  const full=img.__full||img;
  if(isFull(pcrop)){if(img!==full){img=full;sizeAfterCrop()}return}
  const fw=full.naturalWidth,fh=full.naturalHeight,sx=Math.round(pcrop.x*fw),sy=Math.round(pcrop.y*fh);
  const sw=Math.max(8,Math.min(fw-sx,Math.round(pcrop.w*fw))),sh=Math.max(8,Math.min(fh-sy,Math.round(pcrop.h*fh)));
  const cv2=document.createElement('canvas');cv2.width=sw;cv2.height=sh;cv2.getContext('2d').drawImage(full,sx,sy,sw,sh,0,0,sw,sh);
  cv2.naturalWidth=sw;cv2.naturalHeight=sh;cv2.__full=full;img=cv2;sizeAfterCrop();
}
function snapSrc(el,fw,fh){
  const k=Math.min(1,1280/Math.max(fw,fh)),w=Math.round(fw*k),h=Math.round(fh*k),cv2=document.createElement('canvas');
  cv2.width=w;cv2.height=h;cv2.getContext('2d').drawImage(el,0,0,w,h);return cv2;
}
function openCrop(tg){
  let el,init,title;
  if(tg==='foto'){
    if(mode!=='foto'||!img)return;const full=img.__full||img;
    el=snapSrc(full,full.naturalWidth,full.naturalHeight);init=pcrop;title='Crop foto';
  }else if(tg==='clip'){
    if(mode!=='video'||!clips.length)return;const v=vid(cur);
    if(v.readyState<2){toast('Video belum siap, coba lagi sebentar.',2000);return}
    el=snapSrc(v,v.videoWidth,v.videoHeight);init=clips[cur].crop;title='Crop klip video';
  }else{
    if(!sel||sel.t!=='img')return;
    if(sel.vid&&sel.el.readyState<2){toast('Video belum siap, coba lagi sebentar.',2000);return}
    el=snapSrc(sel.el,sel.el.videoWidth||sel.el.width,sel.el.videoHeight||sel.el.height);init=sel.crop;title='Crop foto/video kecil';
  }
  if(playing)pause();
  CRP.tg=tg;CRP.src=el;CRP.sw=el.width;CRP.sh=el.height;CRP.R={x:0,y:0,w:1,h:1,...(init||{})};CRP.ratio=0;
  document.querySelectorAll('#crp_ar [data-r]').forEach(b=>b.classList.toggle('on',b.dataset.r==='0'));
  $('crp_t').textContent=title;$('crp').hidden=false;ovOpen(hideCrp);crpLayout();crpDraw();
}
function crpLayout(){
  const cv=$('crp_cv'),s=Math.min(Math.min(innerWidth*.88,440)/CRP.sw,innerHeight*.5/CRP.sh);
  cv.width=Math.max(60,Math.round(CRP.sw*s));cv.height=Math.max(60,Math.round(CRP.sh*s));
}
function crpDraw(){
  const cv=$('crp_cv'),c=cv.getContext('2d'),w=cv.width,h=cv.height,R=CRP.R;
  c.drawImage(CRP.src,0,0,w,h);
  const x=R.x*w,y=R.y*h,rw=R.w*w,rh=R.h*h;
  c.fillStyle='rgba(0,0,0,.55)';c.fillRect(0,0,w,y);c.fillRect(0,y+rh,w,h-y-rh);c.fillRect(0,y,x,rh);c.fillRect(x+rw,y,w-x-rw,rh);
  c.strokeStyle='#fff';c.lineWidth=2;c.strokeRect(x,y,rw,rh);
  c.lineWidth=1;c.strokeStyle='rgba(255,255,255,.45)';c.beginPath();
  for(let i=1;i<3;i++){c.moveTo(x+rw*i/3,y);c.lineTo(x+rw*i/3,y+rh);c.moveTo(x,y+rh*i/3);c.lineTo(x+rw,y+rh*i/3)}c.stroke();
  c.fillStyle='#fff';
  [[x,y],[x+rw,y],[x,y+rh],[x+rw,y+rh]].forEach(([a,b])=>c.fillRect(a-8,b-8,16,16));
  [[x+rw/2,y],[x+rw/2,y+rh],[x,y+rh/2],[x+rw,y+rh/2]].forEach(([a,b])=>c.fillRect(a-5,b-5,10,10));
}
function crpHit(px,py){
  const cv=$('crp_cv'),w=cv.width,h=cv.height,R=CRP.R,x1=R.x*w,y1=R.y*h,x2=(R.x+R.w)*w,y2=(R.y+R.h)*h,T=22;
  const inX=px>x1-T&&px<x2+T,inY=py>y1-T&&py<y2+T;let hd='';
  if(Math.abs(py-y1)<T&&inX)hd+='t';else if(Math.abs(py-y2)<T&&inX)hd+='b';
  if(Math.abs(px-x1)<T&&inY)hd+='l';else if(Math.abs(px-x2)<T&&inY)hd+='r';
  if(hd)return hd;
  return(px>x1&&px<x2&&py>y1&&py<y2)?'mv':null;
}
function dragRect(hd,dx,dy){
  const{x,y,w,h}=CRP.R0;
  if(hd==='mv'){CRP.R={x:clamp(x+dx,0,1-w),y:clamp(y+dy,0,1-h),w,h};return}
  let x1=x,y1=y,x2=x+w,y2=y+h;
  if(hd.includes('l'))x1=clamp(x+dx,0,x2-CMIN);
  if(hd.includes('r'))x2=clamp(x+w+dx,x1+CMIN,1);
  if(hd.includes('t'))y1=clamp(y+dy,0,y2-CMIN);
  if(hd.includes('b'))y2=clamp(y+h+dy,y1+CMIN,1);
  if(CRP.ratio){
    const fromH=(hd==='t'||hd==='b'),A=CRP.sw/CRP.sh;let nw=x2-x1,nh=y2-y1;
    if(fromH)nw=nh*CRP.ratio/A;else nh=nw*A/CRP.ratio;
    if(hd.includes('l'))x1=x2-nw;else if(hd.includes('r'))x2=x1+nw;else{const cx=(x1+x2)/2;x1=cx-nw/2;x2=cx+nw/2}
    if(hd.includes('t'))y1=y2-nh;else if(hd.includes('b'))y2=y1+nh;else{const cy=(y1+y2)/2;y1=cy-nh/2;y2=cy+nh/2}
    if(x1<0||y1<0||x2>1||y2>1||x2-x1<CMIN||y2-y1<CMIN)return;
  }
  CRP.R={x:x1,y:y1,w:x2-x1,h:y2-y1};
}
const crpP=e=>{const r=$('crp_cv').getBoundingClientRect(),cv=$('crp_cv');return{x:(e.clientX-r.left)*cv.width/r.width,y:(e.clientY-r.top)*cv.height/r.height}};
$('crp_cv').addEventListener('pointerdown',e=>{
  e.preventDefault();const p=crpP(e),hd=crpHit(p.x,p.y);if(!hd)return;
  $('crp_cv').setPointerCapture(e.pointerId);CRP.hd=hd;CRP.R0={...CRP.R};CRP.p0=p;
});
$('crp_cv').addEventListener('pointermove',e=>{
  if(!CRP.hd)return;const p=crpP(e),cv=$('crp_cv');
  dragRect(CRP.hd,(p.x-CRP.p0.x)/cv.width,(p.y-CRP.p0.y)/cv.height);crpDraw();
});
['pointerup','pointercancel'].forEach(ev=>$('crp_cv').addEventListener(ev,()=>{CRP.hd=null}));
document.querySelectorAll('#crp_ar [data-r]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#crp_ar [data-r]').forEach(x=>x.classList.toggle('on',x===b));
  const r=+b.dataset.r;CRP.ratio=r;
  if(r){const A=CRP.sw/CRP.sh;let w,h;if(A>=r){h=1;w=r/A}else{w=1;h=A/r}CRP.R={x:(1-w)/2,y:(1-h)/2,w,h}}
  crpDraw();
});
$('crp_rs').onclick=()=>{CRP.R={x:0,y:0,w:1,h:1};CRP.ratio=0;document.querySelectorAll('#crp_ar [data-r]').forEach(x=>x.classList.toggle('on',x.dataset.r==='0'));crpDraw()};
const hideCrp=()=>{CRP.hd=null;$('crp').hidden=true};
function closeCrp(){hideCrp();ovClose(hideCrp)}
function crpApply(){
  const q=n=>+n.toFixed(4),R={x:q(CRP.R.x),y:q(CRP.R.y),w:q(CRP.R.w),h:q(CRP.R.h)},tg=CRP.tg,full=isFull(R);
  closeCrp();
  if(tg==='foto'){pcrop=full?{x:0,y:0,w:1,h:1}:R;applyPhotoCrop()}
  else if(tg==='clip'){const c=clips[cur];if(c){if(full)delete c.crop;else c.crop=R;req()}}
  else if(sel&&sel.t==='img'){if(full)delete sel.crop;else sel.crop=R;sel.ix=0;sel.iy=0;sel.iz=1;req()}
}
$('crp_y').onclick=crpApply;$('crp_n').onclick=closeCrp;
$('bcrop').onclick=()=>openCrop(mode==='foto'?'foto':'clip');
$('p_crop').onclick=()=>openCrop('layer');

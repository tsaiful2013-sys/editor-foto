/* ---------- foto sebagai klip utama, serta animasi dan efek untuk foto/video overlay ---------- */
/* Foto klip utama = "elemen video palsu" dengan jam virtual, sehingga pemutaran, potong, geser, ekspor, dan keyframe berjalan sama seperti video. */
/* cadangan bila efek.js belum diganti: animov.js tetap bisa berjalan dan tidak merusak pemutaran */
if(typeof fxTarget!=='function')window.fxTarget=function(){return(mode==='video'&&sel&&sel.t==='img')?sel:clips[cur]};
if(typeof fxTargetName!=='function')window.fxTargetName=function(){
  if(mode==='video'&&sel&&sel.t==='img')return sel.vid?'video overlay':'foto overlay';
  const c=clips[cur];return c?(c.photo?'foto':'klip')+' utama '+(cur+1):'';
};
class PhotoEl{
  constructor(dr,w,h){this.dr=dr;this.videoWidth=w;this.videoHeight=h;this.readyState=4;this.seeking=false;this.muted=true;this.volume=0;this._t=0;this._p=false;this._w0=0;this._r=1}
  get currentTime(){return this._p?this._t+(performance.now()-this._w0)/1000*this._r:this._t}
  set currentTime(v){this._t=+v||0;this._w0=performance.now()}
  get playbackRate(){return this._r}
  set playbackRate(r){this._t=this.currentTime;this._w0=performance.now();this._r=+r||1}
  get paused(){return!this._p}
  get ended(){return false}
  play(){this._t=this.currentTime;this._w0=performance.now();this._p=true;return Promise.resolve()}
  pause(){this._t=this.currentTime;this._p=false}
  addEventListener(e,f){if(typeof f==='function')setTimeout(f,0)}
  removeEventListener(){}
}
function addPhotoClip(file){
  return new Promise(res=>{
    const im=new Image();
    im.onload=()=>{
      let w=im.naturalWidth,h=im.naturalHeight,dr=im;const k=Math.min(1,2560/Math.max(w,h));
      if(k<1){const cv=document.createElement('canvas');cv.width=Math.round(w*k);cv.height=Math.round(h*k);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);dr=cv;w=cv.width;h=cv.height}
      const src='foto:'+uid();vids[src]=new PhotoEl(dr,w,h);
      res({src,photo:true,name:file.name,dur:3600,a:0,b:5,vol:0,mute:false,w,h,sid:uid(),file,tf:TF0(),kf:[]});
    };
    im.onerror=()=>res(null);im.src=URL.createObjectURL(file);
  });
}
const addVideo0=addVideo;
addVideo=function(file){return(file&&file.type&&file.type.indexOf('image/')===0)?addPhotoClip(file):addVideo0(file)};
const genThumbs0=genThumbs;
genThumbs=function(c){
  if(!c.photo)return genThumbs0(c);
  if(thumbs[c.src])return;
  const pv=vids[c.src],k=Math.min(1,110/Math.max(pv.videoWidth,pv.videoHeight)),cv=document.createElement('canvas');
  cv.width=Math.max(1,Math.round(pv.videoWidth*k));cv.height=Math.max(1,Math.round(pv.videoHeight*k));
  cv.getContext('2d').drawImage(pv.dr,0,0,cv.width,cv.height);
  thumbs[c.src]={step:1,imgs:new Array(Math.ceil(c.dur)).fill(cv.toDataURL('image/jpeg',.6))};
  if(typeof renderTL==='function')renderTL(true);
};
/* ---- animasi dan efek untuk overlay ---- */
const OVC=[];
function ovTmp(w,h){let e=OVC[0];if(!e)e=OVC[0]=document.createElement('canvas');if(e.width!==w||e.height!==h){e.width=w;e.height=h}return e}
function trProgL(o,T,s,e){
  const L=Math.max(.1,e-s),d=Math.min(o.td||.5,L/2),t=T-s;
  if(o.tin&&o.tin!=='none'&&t<d)return{k:o.tin,p:clamp(t/d,0,1),o:false};
  if(o.tout&&o.tout!=='none'&&t>L-d)return{k:o.tout,p:clamp((L-t)/d,0,1),o:true};
  return null;
}
function ovFxDraw(c,L,w,h,T){
  const e=ovTmp(w,h),g=e.getContext('2d');
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.clearRect(0,0,w,h);
  L._inFx=true;try{drawLayer(g,L,w,h,T)}finally{L._inFx=false}
  if(L._act===false)return;
  const win=winOf(L);
  if(L.fxk&&typeof fxApplyG==='function')fxApplyG(g,w,h,L,fxTimeFor(T),true);
  const tr=trProgL(L,T,win.s,win.e);
  c.save();
  if(tr){
    if(tr.k==='fadew'){const ee=tr.p*tr.p*(3-2*tr.p);g.globalCompositeOperation='source-atop';g.globalAlpha=1-ee;g.fillStyle='#fff';g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
    else trPre(c,tr,w,h);
  }
  c.drawImage(e,0,0);
  c.restore();
}
/* ---- tampilan: durasi foto, nama tab Overlay, petunjuk sasaran ---- */
$('c_pdur').addEventListener('input',()=>{
  const c=clips[cur];if(!c||!c.photo)return;if(playing)pause();
  const v=+$('c_pdur').value;c.b=Math.min(c.dur,c.a+v*spdOf(c));$('c_pd_v').textContent=v+' dtk';renderTL(true);updTime();req();
});
$('c_pdur').addEventListener('change',()=>checkpoint());
const syncClipFx2=syncClipFx;
syncClipFx=function(){
  try{
    syncClipFx2();
    const c=clips[cur];if(!c)return;const ph=!!c.photo;
    $('c_pd_row').hidden=!ph;const g=$('c_vol').closest('.g2');if(g)g.hidden=ph;$('c_spd_ch').hidden=ph;
    if(ph){const v=Math.round(len(c)*2)/2;$('c_pdur').value=v;$('c_pd_v').textContent=v+' dtk'}
    if($('an_tg'))$('an_tg').textContent='Berlaku untuk: '+fxTargetName()+'. Pilih overlay di layar atau pita agar animasi berlaku untuknya; tanpa overlay terpilih, animasi berlaku untuk klip utama.';
  }catch(e){if(window.jagaLog)jagaLog('ui',e)}
};
const begin1=begin;
begin=function(m,keep){const r=begin1(m,keep);const b=document.querySelector('#rail [data-t="pic"]');if(b)b.textContent=m==='video'?'Overlay':'Foto';return r};

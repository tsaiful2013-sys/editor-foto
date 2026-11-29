/* ---------- memuat foto ---------- */
function loadPhoto(file){
  if(!file)return;
  const u=URL.createObjectURL(file),i=new Image();
  i.onload=()=>{img=i;imgFile=file;URL.revokeObjectURL(u);begin('foto');setPhotoSize();photoChanged(false);ckInit()};
  i.src=u;
}
['pf1','pf2'].forEach(id=>$(id).addEventListener('change',e=>{loadPhoto(e.target.files[0]);e.target.value=''}));

/* ---------- perbaikan foto (CPU) ---------- */
function blur(s,w,h,r){
  const n=2*r+1,t=new Float32Array(s.length),o=new Uint8ClampedArray(s.length);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=0,g=0,b=0;
    for(let k=-r;k<=r;k++){const j=(y*w+Math.min(w-1,Math.max(0,x+k)))*4;a+=s[j];g+=s[j+1];b+=s[j+2]}
    const i=(y*w+x)*4;t[i]=a/n;t[i+1]=g/n;t[i+2]=b/n}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let a=0,g=0,b=0;
    for(let k=-r;k<=r;k++){const j=(Math.min(h-1,Math.max(0,y+k))*w+x)*4;a+=t[j];g+=t[j+1];b+=t[j+2]}
    const i=(y*w+x)*4;o[i]=a/n;o[i+1]=g/n;o[i+2]=b/n;o[i+3]=255}
  return o;
}
function process(){
  if(!img||mode!=='foto')return;
  if(busy){pend=true;return}
  busy=true;
  setTimeout(()=>{
    try{
      const up=+$('up').value;let w=img.naturalWidth*up,h=img.naturalHeight*up;
      const k=Math.min(1,2400/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
      const p=document.createElement('canvas');p.width=w;p.height=h;
      const c=p.getContext('2d',{willReadFrequently:true});
      c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(img,0,0,w,h);
      const d=c.getImageData(0,0,w,h),px=d.data,dn=+$('den').value/100,am=+$('sharp').value/100;
      let src=new Uint8ClampedArray(px);
      if(dn>0){const bl=blur(src,w,h,1);for(let i=0;i<src.length;i+=4)for(let j=0;j<3;j++)src[i+j]=src[i+j]*(1-dn)+bl[i+j]*dn}
      if(am>0){const bl=blur(src,w,h,2);for(let i=0;i<src.length;i+=4)for(let j=0;j<3;j++)src[i+j]=src[i+j]+am*2*(src[i+j]-bl[i+j])}
      const br=+$('br').value*2.55,ct=+$('ct').value*2.55,sat=1+ +$('sat').value/100,f=(259*(ct+255))/(255*(259-ct));
      for(let i=0;i<px.length;i+=4){
        const r=f*(src[i]+br-128)+128,g=f*(src[i+1]+br-128)+128,b=f*(src[i+2]+br-128)+128,gr=.299*r+.587*g+.114*b;
        px[i]=gr+(r-gr)*sat;px[i+1]=gr+(g-gr)*sat;px[i+2]=gr+(b-gr)*sat;px[i+3]=255}
      c.putImageData(d,0,0);proc=p;W=w;H=h;draw();
    }catch(e){console.error(e)}
    busy=false;if(pend){pend=false;process()}
  },30);
}
['sharp','den','br','ct','sat','hi','sd','vb','wm','tn','hu','bw','fd','vg','gr'].forEach(id=>{const el=$(id),b=el.parentNode.querySelector('b');b.textContent=el.value;
  el.addEventListener('input',()=>{b.textContent=el.value;if(mode==='video')req();else photoChanged(true)});
  el.addEventListener('change',()=>{if(mode==='foto')photoChanged(false)})});
$('up').addEventListener('change',()=>{if(!img||mode!=='foto')return;setPhotoSize();proc=null;photoChanged(false)});
$('auto').onclick=()=>{setFx(PRE);mode==='foto'?photoChanged(false):req()};
const so=v=>{showOrig=v;req()};
$('orig').addEventListener('pointerdown',()=>so(true));
['pointerup','pointerleave','pointercancel'].forEach(ev=>$('orig').addEventListener(ev,()=>so(false)));


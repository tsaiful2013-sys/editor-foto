/* ---------- kurva warna, kelompok pengaturan, filter, dan posisi foto utama ---------- */
const CK=['m','r','g','b'],CCOL={m:'#e8eef7',r:'#ff5a5a',g:'#4cd964',b:'#4aa3ff'};
const crvId=()=>({m:[[0,0],[1,1]],r:[[0,0],[1,1]],g:[[0,0],[1,1]],b:[[0,0],[1,1]]});
let CRV=crvId(),cch='m',cdrag=null,cLast={t:0,i:-1,ch:''};
const crvIsId=()=>CK.every(k=>CRV[k].length===2&&CRV[k][0][0]===0&&CRV[k][0][1]===0&&CRV[k][1][0]===1&&CRV[k][1][1]===1);
const crvActive=()=>!crvIsId();
const crvGet=()=>crvIsId()?null:JSON.parse(JSON.stringify(CRV));
function crvSet(o){CRV=o?{...crvId(),...JSON.parse(JSON.stringify(o))}:crvId();lutDirty=true;drawCrv()}
function spl(pts){
  const p=pts.slice().sort((a,b)=>a[0]-b[0]),n=p.length,x=p.map(q=>q[0]),y=p.map(q=>q[1]);
  if(n<2)return v=>v;
  const d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(y[i+1]-y[i])/((x[i+1]-x[i])||1e-6);
  m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
  for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0}else{const a=m[i]/d[i],b=m[i+1]/d[i],s=a*a+b*b;if(s>9){const t=3/Math.sqrt(s);m[i]=t*a*d[i];m[i+1]=t*b*d[i]}}}
  return v=>{
    if(v<=x[0])return y[0];if(v>=x[n-1])return y[n-1];
    let i=0;while(v>x[i+1])i++;
    const h=x[i+1]-x[i],t=(v-x[i])/h,t2=t*t,t3=t2*t;
    return (2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*y[i+1]+(t3-t2)*h*m[i+1];
  };
}
function crvLut(){
  const f={};CK.forEach(k=>{f[k]=spl(CRV[k])});const u=new Uint8Array(1024);
  for(let i=0;i<256;i++){const m=clamp(f.m(i/255),0,1),q=n=>Math.round(clamp(f[n](m),0,1)*255);u[i*4]=q('r');u[i*4+1]=q('g');u[i*4+2]=q('b');u[i*4+3]=255}
  return u;
}
function plot(c,S,f,col,al){
  c.save();c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();
  for(let i=0;i<=S;i+=2){const y=(1-clamp(f(i/S),0,1))*S;if(i)c.lineTo(i,y);else c.moveTo(i,y)}
  c.stroke();c.restore();
}
function drawCrv(){
  const cv=$('crv_cv');if(!cv)return;const c=cv.getContext('2d'),S=cv.width;c.clearRect(0,0,S,S);
  c.strokeStyle='rgba(128,140,160,.35)';c.lineWidth=1;
  for(let i=1;i<4;i++){c.beginPath();c.moveTo(S*i/4,0);c.lineTo(S*i/4,S);c.moveTo(0,S*i/4);c.lineTo(S,S*i/4);c.stroke()}
  c.beginPath();c.moveTo(0,S);c.lineTo(S,0);c.stroke();
  CK.forEach(k=>{if(k!==cch&&(CRV[k].length>2||CRV[k][0][1]!==0||CRV[k][1][1]!==1))plot(c,S,spl(CRV[k]),CCOL[k],.35)});
  plot(c,S,spl(CRV[cch]),CCOL[cch],1);
  CRV[cch].forEach(p=>{c.beginPath();c.arc(p[0]*S,(1-p[1])*S,8,0,6.283);c.fillStyle=CCOL[cch];c.fill();c.strokeStyle='#000';c.lineWidth=1.5;c.stroke()});
}
function crvChanged(draft){lutDirty=true;drawCrv();if(mode==='foto')photoChanged(!!draft);else req()}
const crvPos=e=>{const r=$('crv_cv').getBoundingClientRect();return[clamp((e.clientX-r.left)/r.width,0,1),clamp(1-(e.clientY-r.top)/r.height,0,1)]};
$('crv_cv').addEventListener('pointerdown',e=>{
  e.preventDefault();const cv=$('crv_cv');cv.setPointerCapture(e.pointerId);
  const[x,y]=crvPos(e),P=CRV[cch],tol=18/cv.getBoundingClientRect().width;
  let i=-1,best=9;P.forEach((p,k)=>{const d=Math.hypot(p[0]-x,p[1]-y);if(d<tol&&d<best){best=d;i=k}});
  const now=Date.now();
  if(i>0&&i<P.length-1&&cLast.i===i&&cLast.ch===cch&&now-cLast.t<350){P.splice(i,1);cLast={t:0,i:-1,ch:''};crvChanged(false);return}
  if(i<0){P.push([x,y]);P.sort((a,b)=>a[0]-b[0]);i=P.findIndex(p=>p[0]===x&&p[1]===y)}
  cLast={t:now,i,ch:cch};cdrag=i;crvChanged(true);
});
$('crv_cv').addEventListener('pointermove',e=>{
  if(cdrag===null)return;const P=CRV[cch],[x,y]=crvPos(e),i=cdrag,last=P.length-1;
  const nx=i===0?0:i===last?1:clamp(x,P[i-1][0]+.02,P[i+1][0]-.02);
  P[i]=[nx,y];crvChanged(true);
});
const crvEnd=()=>{if(cdrag!==null){cdrag=null;crvChanged(false)}};
['pointerup','pointercancel'].forEach(ev=>$('crv_cv').addEventListener(ev,crvEnd));
document.querySelectorAll('#crv_ch [data-c]').forEach(b=>b.onclick=()=>{
  cch=b.dataset.c;document.querySelectorAll('#crv_ch [data-c]').forEach(x=>x.classList.toggle('on',x===b));drawCrv();
});
const CPRE=[['Lurus',null],['Kontras S',{m:[[0,0],[.25,.18],[.75,.82],[1,1]]}],['Matte',{m:[[0,.08],[.5,.5],[1,.94]]}],['Cerah',{m:[[0,0],[.4,.5],[1,1]]}],['Gelap',{m:[[0,0],[.6,.5],[1,1]]}]];
CPRE.forEach(([n,p])=>{const b=document.createElement('button');b.className='chip';b.style.fontSize='.78rem';b.textContent=n;b.onclick=()=>{crvSet(p);crvChanged(false)};$('crv_pre').appendChild(b)});

/* kelompok pengaturan di tab Perbaiki */
document.querySelectorAll('#fxg [data-g]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('#fxg [data-g]').forEach(x=>x.classList.toggle('on',x===b));
  ['dasar','warna','efek','kurva','filter','latar'].forEach(g=>{$('g_'+g).hidden=g!==b.dataset.g});
  if(b.dataset.g==='kurva')drawCrv();
});

/* filter siap pakai: mengatur ulang tampilan warna lalu menerapkan gaya (ketajaman dan noise tidak diubah) */
const LOOKZ={br:0,ct:0,sat:0,hi:0,sd:0,vb:0,wm:0,tn:0,hu:0,bw:0,fd:0,vg:0,gr:0,crv:null};
const FILTERS=[['Normal',{}],['Cerah',{br:6,ct:10,sat:15,vb:15,sd:10}],['Hangat',{wm:30,sat:8,ct:6}],['Dingin',{wm:-30,tn:-4,sat:5}],
  ['Dramatis',{ct:25,sat:-5,vg:30,sd:-10,hi:-15}],['Vintage',{wm:22,fd:35,sat:-20,gr:25,vg:20}],['Hitam putih',{bw:100,ct:15}],
  ['Noir',{bw:100,ct:30,vg:35,sd:-10}],['Matte',{fd:55,sat:-10,ct:-5}],['Sinematik',{wm:-12,tn:6,ct:18,sat:-8,vg:22,fd:12}],['Pastel',{sat:-15,vb:30,br:12,fd:20}]];
FILTERS.forEach(([n,p])=>{
  const b=document.createElement('button');b.className='chip';b.style.fontSize='.78rem';b.textContent=n;
  b.onclick=()=>{setFx({...LOOKZ,...p});if(mode==='foto')photoChanged(false);else req()};$('g_filter').appendChild(b);
});

/* foto utama: cubit, geser, putar */
function setBase(ch){
  if(mode==='foto'){const n={...ptf,...ch};n.s=clamp(n.s,.3,6);ptf=n}
  else setTf(ch);
}
$('ph_reset').onclick=()=>{ptf={s:1,x:0,y:0,r:0};req()};
drawCrv();

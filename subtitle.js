/* ---------- subtitle (sorot per kata) ---------- */
function drawSub(c,L,w,h,T){
  const words=(L.text||'').split(/\s+/).filter(Boolean),dur=L.end-L.start;
  L._act=false;L._w=0;L._h=0;
  if(!words.length||dur<=0||T<L.start||T>=L.end)return;
  L._act=true;
  const px=L.size*w;c.save();c.font=fstr(L,px);c.textBaseline='middle';c.textAlign='left';c.lineJoin='round';c.miterLimit=2;
  const maxW=w*.86,sp=c.measureText(' ').width,ww=words.map(x=>c.measureText(x).width),lines=[];let ln=[],cw=0;
  words.forEach((x,i)=>{const add=(ln.length?sp:0)+ww[i];if(ln.length&&cw+add>maxW){lines.push(ln);ln=[];cw=0}cw+=(ln.length?sp:0)+ww[i];ln.push(i)});
  if(ln.length)lines.push(ln);
  const WT=(L.wt&&L.wt.length===words.length)?L.wt:null;let wi=0;
  if(WT){for(let i=0;i<words.length;i++){if(T>=WT[i].t0)wi=i;else break}}
  else{const wt=words.map(x=>x.length+2),tot=wt.reduce((a,b)=>a+b,0),f=(T-L.start)/dur*tot;
    let acc=0;for(let i=0;i<words.length;i++){acc+=wt[i];wi=i;if(f<acc)break}}
  const li=lines.findIndex(l=>l.includes(wi)),pg=Math.floor(li/L.n),pl=lines.slice(pg*L.n,pg*L.n+L.n);
  const lw=pl.map(l=>l.reduce((a,i,k)=>a+ww[i]+(k?sp:0),0)),bw=Math.max(...lw),lh=px*1.25;
  L._w=Math.max(bw,px);L._h=pl.length*lh;
  c.translate(L.x*w,L.y*h);c.rotate(L.rot);
  if(L.sh){c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=px*.12;c.shadowOffsetY=px*.05}
  pl.forEach((l,r)=>{
    const y=(r-(pl.length-1)/2)*lh;let x0=L.al==='left'?-L._w/2:L.al==='right'?L._w/2-lw[r]:-lw[r]/2;
    l.forEach(i=>{
      if(L.sw>0){c.lineWidth=px*L.sw/150;c.strokeStyle=L.stroke;c.strokeText(words[i],x0,y)}
      c.fillStyle=(L.hlm===1?i<=wi:i===wi)?L.hl:L.fill;c.fillText(words[i],x0,y);x0+=ww[i]+sp});
  });
  c.restore();
}
function renderSL(){
  const bx=$('slist');bx.innerHTML='';
  layers.filter(L=>L.t==='sub').forEach((L,i)=>{const b=document.createElement('button');b.className='chip'+(L===sel?' on':'');b.style.fontSize='.78rem';
    b.textContent='Sub '+(i+1)+' · '+fmt(L.start);b.onclick=()=>{select(L);$('tlscroll').scrollTo({left:L.start*pps,behavior:'smooth'})};bx.appendChild(b)});
}
let dragKind='clip',dragY=0,lpA=null,adrag=null;const LH=20;
function wave(cv2,o,w){
  const b=o.buf;
  if(!b._pk){const d=b.getChannelData(0),n=Math.max(1,Math.ceil(b.duration*20)),p=new Float32Array(n),st=Math.max(1,Math.floor(d.length/n));
    for(let i=0;i<n;i++){let m=0;for(let j=i*st;j<Math.min(d.length,(i+1)*st);j+=4){const v=Math.abs(d[j]);if(v>m)m=v}p[i]=m}b._pk=p}
  const h=LH-2,pk=b._pk;cv2.width=w;cv2.height=h;const c=cv2.getContext('2d');c.fillStyle='rgba(255,255,255,.88)';
  const i0=o.a*20,i1=o.b*20,bw=Math.max(1,w/Math.max(1,i1-i0));
  for(let i=Math.floor(i0);i<i1&&i<pk.length;i++){const hh=Math.max(1.5,Math.min(1,pk[i]*1.7)*h);c.fillRect((i-i0)*bw,(h-hh)/2,Math.max(1,bw-.6),hh)}
}
function winOf(L){
  if(L.t==='sub')return{s:L.start,e:L.end};
  if(L.vid)return{s:L.start,e:L.start+L.b-L.a};
  const s0=L.start||0;return{s:s0,e:L.end==null?Math.max(total(),s0+.5):L.end};
}
const THU=new WeakMap();
function thumbOf(L){
  try{
    const el=L.el,w=el.videoWidth||el.width,h=el.videoHeight||el.height,key=JSON.stringify(L.crop||0),c0=THU.get(el);
    if(c0&&c0.k===key)return c0.u;
    if(!w||!h||(L.vid&&el.readyState<2))return '';
    const c=document.createElement('canvas'),cr=L.crop;c.height=52;c.width=Math.max(8,Math.round(52*w/h));
    c.getContext('2d').drawImage(el,cr?cr.x*w:0,cr?cr.y*h:0,cr?cr.w*w:w,cr?cr.h*h:h,0,0,c.width,c.height);
    const u=c.toDataURL('image/jpeg',.6);THU.set(el,{k:key,u});return u;
  }catch(e){return ''}
}
function renderX(){
  const x=$('tlx');if(mode!=='video'||dragging)return;x.innerHTML='';
  const ovs=layers.filter(L=>(L.t==='img'&&curTab==='pic')||(L.t==='stk'&&curTab==='stk')||(L.t==='text'&&curTab==='txt')).map(L=>({L,w:winOf(L)})).sort((p,q)=>p.w.s-q.w.s),ends=[];
  ovs.forEach(m=>{let k=ends.findIndex(e=>e<=m.w.s+1e-6);if(k<0)k=Math.min(ends.length,3);ends[k]=Math.max(ends[k]||0,m.w.e);m.lane=k});
  const nl=ends.length,OH=30,RS=19,subs=curTab==='sub'?layers.filter(L=>L.t==='sub'):[],hasA=vos.length>0&&curTab==='vo';
  x.style.display=(nl||subs.length||hasA)?'block':'none';$('panel').classList.remove('xl');
  const top=nl*OH+(subs.length?RS:0);
  const mk=(L,w,cls,top0,h)=>{
    const d=document.createElement('div');d.className='xb '+cls+(L===sel?' sel':'');d._L=L;
    d.style.left=half()+w.s*pps+'px';d.style.width=Math.max(14,(w.e-w.s)*pps)+'px';d.style.top=top0+'px';d.style.height=h+'px';
    ['L','R'].forEach(sd=>{const g=document.createElement('i');g.className='xg '+sd;g.dataset.side=sd;d.appendChild(g)});
    d.onclick=()=>{
      if(Date.now()<noClick)return;select(L);
      const sec=Math.max(.2,w.e-w.s);
      if(sec*pps<90){pps=clamp(140/sec,pps,220);renderTL();renderX()}   /* pita pendek dilebarkan otomatis */
      /* tidak menggeser garis waktu agar posisi garis potong tetap */
    };
    x.appendChild(d);return d;
  };
  ovs.forEach(m=>{const d=mk(m.L,m.w,m.L.t==='stk'?'v k':m.L.t==='text'?'v t':'v',m.lane*OH+2,OH-4),u=thumbOf(m.L);if(u)d.style.backgroundImage='url('+u+')';if(m.L.t==='text'){const sp=document.createElement('span');sp.className='xlb';sp.textContent=String(m.L.text||'').replace(/\n/g,' ').slice(0,28);d.appendChild(sp)}});
  subs.forEach(L=>mk(L,winOf(L),'s',nl*OH+1,RS-4));
  if(hasA){
    for(let i=0;i<3;i++){const ln=document.createElement('div');ln.className='ln';ln.style.top=top+i*LH+'px';x.appendChild(ln)}
    vos.forEach(o=>{
      const d=document.createElement('div'),l=o.b-o.a;d.className='ab'+(o===selVO?' sel':'');d.dataset.id=o.id;
      d.style.left=half()+o.start*pps+'px';d.style.width=Math.max(6,l*pps)+'px';d.style.top=top+(o.lane||0)*LH+1+'px';
      const cw=document.createElement('canvas');wave(cw,o,Math.max(6,Math.min(3000,Math.round(l*pps))));d.appendChild(cw);
      d.onclick=()=>{if(Date.now()<noClick)return;selVO=o;showTab('vo');renderVO()};
      x.appendChild(d)});
    x.style.height=top+3*LH+2+'px';
  }else x.style.height=top?top+2+'px':'0';
  $('panel').style.setProperty('--xh',(x.style.display==='none'?0:(parseFloat(x.style.height)||0)+2)+'px');
  try{fit();req()}catch(e){}   /* ukuran layar video disesuaikan lagi agar tidak menutupi tombol putar */
}
$('tlx').addEventListener('contextmenu',e=>e.preventDefault());
$('tlx').addEventListener('pointerdown',e=>{
  const b=e.target.closest('.ab');if(!b)return;const o=vos.find(v=>v.id===b.dataset.id);if(!o)return;
  const r=b.getBoundingClientRect(),ez=Math.min(22,r.width/3);
  lpEdge=r.width>=40?(e.clientX-r.left<ez?'L':(r.right-e.clientX<ez?'R':null)):null;
  lpA=o;lpX=e.clientX;lpY=e.clientY;clearTimeout(lpT);lpT=setTimeout(lpEdge?startTrimA:startAudioDrag,300);
});
/* trim pita suara: tekan lama di ujung kiri/kanan lalu geser; isi suara tetap di tempatnya */
let atrim=null;
function startTrimA(){
  if(!lpA||!lpEdge)return;const o=lpA,el=$('tlx').querySelector('.ab[data-id="'+o.id+'"]');if(!el)return;
  pause();dragging=true;dragKind='trimA';selVO=o;dragX=lpX;dsx=lpX;
  atrim={o,el,side:lpEdge,s0:o.start,a0:o.a,b0:o.b};
  el.classList.add('trim');el.dataset.side=lpEdge;
  try{if(navigator.vibrate)navigator.vibrate(25)}catch(err){}
}
function trimAApply(){
  const t=atrim;if(!t)return;const o=t.o,dt=(dragX-dsx)/pps;
  if(t.side==='L'){const d=clamp(dt,-Math.min(t.a0,t.s0),t.b0-t.a0-.2);o.a=t.a0+d;o.start=t.s0+d}
  else o.b=clamp(t.b0+dt,t.a0+.2,o.buf.duration);
  const l=o.b-o.a,el=t.el;
  el.style.left=half()+o.start*pps+'px';el.style.width=Math.max(6,l*pps)+'px';
  const cw=el.firstChild;if(cw&&cw.tagName==='CANVAS')wave(cw,o,Math.max(6,Math.min(3000,Math.round(l*pps))));
}
function endTrimA(){
  dragging=false;dragKind='clip';noClick=Date.now()+350;const t=atrim;atrim=null;if(!t)return;
  showTab('vo');renderVO();
}
function startAudioDrag(){
  if(!lpA)return;pause();dragging=true;dragKind='audio';selVO=lpA;dragX=lpX;dragY=lpY;
  const el=$('tlx').querySelector('.ab[data-id="'+lpA.id+'"]');
  adrag={o:lpA,el,sx:lpX,sy:lpY,ss:$('tlscroll').scrollLeft,dx:0,dy:0};
  if(el)el.classList.add('lift');
  try{if(navigator.vibrate)navigator.vibrate(25)}catch(err){}
  edgeScroll();
}
function audioApply(){
  const a=adrag;if(!a||!a.el)return;
  a.dx=(dragX-a.sx)+($('tlscroll').scrollLeft-a.ss);a.dy=dragY-a.sy;
  a.el.style.transform='translate('+a.dx+'px,'+a.dy+'px)';
}
function endAudioDrag(){
  dragging=false;dragKind='clip';noClick=Date.now()+350;const a=adrag;adrag=null;if(!a)return;
  const o=a.o;o.start=Math.max(0,o.start+a.dx/pps);o.lane=clamp(Math.round((o.lane||0)+a.dy/LH),0,2);
  showTab('vo');renderVO();
}
document.querySelectorAll('#lnrow button').forEach(b=>b.onclick=()=>{if(selVO){selVO.lane=+b.dataset.ln;renderVO()}});

$('addsub').onclick=()=>{
  if(mode!=='video'||!clips.length)return;const T0=Tnow(),tt=total();
  const L={t:'sub',text:'Ketik subtitle di sini, kata akan disorot satu per satu',fi:0,al:'center',fill:'#ffffff',hl:'#ffd84a',stroke:'#000000',sw:14,sh:true,n:2,x:.5,y:.8,size:.055,rot:0,start:T0,end:Math.min(tt,T0+6),_w:0,_h:0,_act:false};
  if(L.end-L.start<1){L.start=Math.max(0,tt-6);L.end=tt}
  layers.push(L);loadF(L);select(L);renderTL(true);$('s_text').focus();$('s_text').select();
};
$('s_text').addEventListener('input',()=>{if(sel&&sel.t==='sub'){sel.text=$('s_text').value;req()}});
document.querySelectorAll('#nrow button').forEach(b=>b.onclick=()=>{if(sel&&sel.t==='sub'){sel.n=+b.dataset.n;updUI();req()}});
document.querySelectorAll('#sal button').forEach(b=>b.onclick=()=>{if(sel&&sel.t==='sub'){sel.al=b.dataset.al;updUI();req()}});
document.querySelectorAll('#alrow button').forEach(b=>b.onclick=()=>{if(sel&&sel.t==='text'){sel.al=b.dataset.al;updUI();req();if(editing)posTa()}});
swatches('sw_sfill',c=>{if(sel&&sel.t==='sub'){sel.fill=c;req()}});
swatches('sw_shl',c=>{if(sel&&sel.t==='sub'){sel.hl=c;req()}});
swatches('sw_sstr',c=>{if(sel&&sel.t==='sub'){sel.stroke=c;if(!sel.sw)sel.sw=14;req()}});
bind('s_size',v=>sel.size=v/100);bind('s_y',v=>sel.y=v/100);
bind('s_start',v=>sel.start=Math.min(v,sel.end-.3));bind('s_end',v=>sel.end=Math.max(v,sel.start+.3));
function delSel(){
  let L=sel;
  if(!L||L.t!=='sub'){const T=Tnow();L=layers.find(x=>x.t==='sub'&&T>=x.start&&T<x.end)}
  if(!L)return;
  const i=layers.indexOf(L);if(i>=0)layers.splice(i,1);
  if(sel===L)sel=null;
  try{updUI()}catch(e){console.error(e)}
  try{renderTL(true)}catch(e){console.error(e)}
  req();checkpoint();
}
$('s_del').onclick=delSel;

/* ---------- pita overlay (foto/video tambahan) dan subtitle: geser titik muncul, trim satu jari, potong ---------- */
let xtrim=null,xmove=null;
$('tlx').addEventListener('pointerdown',e=>{
  const b=e.target.closest('.xb');if(!b||!b._L||dragging)return;
  const g=e.target.closest('.xg');
  if(g){e.preventDefault();startTrimX(b._L,g.dataset.side,e.clientX,b);return}
  lpX=e.clientX;lpY=e.clientY;clearTimeout(lpT);
  if(b.classList.contains('sel')){e.preventDefault();startMoveX(b._L,b)}   /* pita terpilih: langsung geser */
  else lpT=setTimeout(()=>startMoveX(b._L,b),300);
});
function startTrimX(L,side,cx,el){
  pause();dragging=true;dragKind='trimX';dragX=cx;dsx=cx;select(L);
  const w=winOf(L);xtrim={L,el,side,s0:w.s,e0:w.e,a0:L.a,b0:L.b};
  el.classList.add('trim');el.dataset.side=side;
}
function trimXApply(){
  const t=xtrim;if(!t)return;const L=t.L,dt=(dragX-dsx)/pps,T=Math.max(total(),t.e0);
  if(L.t==='sub'||!L.vid){
    if(t.side==='L'){const v=clamp(t.s0+dt,0,t.e0-.3);L.start=v}
    else{const v=clamp(t.e0+dt,t.s0+.3,T);L.end=v}
  }else{
    if(t.side==='L'){const d=clamp(dt,-Math.min(t.a0,t.s0),t.b0-t.a0-.3);L.a=t.a0+d;L.start=t.s0+d}
    else L.b=clamp(t.b0+dt,t.a0+.3,L.dur);
  }
  const w=winOf(L);t.el.style.left=half()+w.s*pps+'px';t.el.style.width=Math.max(8,(w.e-w.s)*pps)+'px';req();
}
function endTrimX(){
  dragging=false;dragKind='clip';noClick=Date.now()+350;xtrim=null;
  try{updUI()}catch(e){}renderX();
}
function startMoveX(L,el){
  if(dragging)return;pause();dragging=true;dragKind='moveX';dragX=lpX;dsx=lpX;select(L);
  xmove={L,el,ss:$('tlscroll').scrollLeft,d:0};el.classList.add('lift');
  try{if(navigator.vibrate)navigator.vibrate(25)}catch(err){}
  edgeScroll();
}
function moveXApply(){
  const m=xmove;if(!m)return;const w=winOf(m.L);
  m.d=clamp(((dragX-dsx)+($('tlscroll').scrollLeft-m.ss))/pps,-w.s,99999);
  m.el.style.transform='translateX('+m.d*pps+'px)';
}
function endMoveX(){
  dragging=false;dragKind='clip';noClick=Date.now()+350;const m=xmove;xmove=null;
  if(m){
    const L=m.L,d=m.d;L.start=(L.start||0)+d;
    if(L.t==='sub'){L.end+=d;if(L.wt)L.wt=L.wt.map(z=>({t0:z.t0+d,t1:z.t1+d}))}
    else if(!L.vid&&L.end!=null)L.end+=d;
  }
  try{updUI()}catch(e){}renderX();req();
}
/* potong: berlaku untuk foto/video tambahan dan subtitle yang sedang dipilih */
function splitX(){
  const L=sel;if(mode!=='video'||!L||(L.t!=='img'&&L.t!=='sub'&&L.t!=='stk'&&L.t!=='text'))return false;
  const T=Tnow(),w=winOf(L);
  if(T-w.s<.3||w.e-T<.3){toast('Garis tengah harus berada di dalam pita yang dipilih. Ketuk area kosong untuk memotong video utama.',3200);return true}
  pause();const i=layers.indexOf(L);
  if(L.t==='sub'){
    const ws=L.text.split(/\s+/).filter(Boolean);
    if(ws.length<2){toast('Subtitle ini hanya satu kata, tidak bisa dibagi.',2500);return true}
    const WT=(L.wt&&L.wt.length===ws.length)?L.wt:null;
    let k=WT?WT.findIndex(z=>z.t0>=T):Math.round((T-L.start)/(L.end-L.start)*ws.length);
    if(k<0)k=ws.length-1;k=clamp(k,1,ws.length-1);
    const n={...L,text:ws.slice(k).join(' '),start:T,_act:false};
    if(WT){n.wt=WT.slice(k);L.wt=WT.slice(0,k)}
    L.text=ws.slice(0,k).join(' ');L.end=T;layers.splice(i+1,0,n);
    select(n);renderTL(true);req();checkpoint();return true;
  }
  if(!L.vid){
    const n={...L,start:T,_act:false};n.end=L.end==null?null:L.end;L.end=T;layers.splice(i+1,0,n);
    select(n);renderTL(true);req();checkpoint();return true;
  }
  (async()=>{
    const n=await addOv(L.file);if(!n){toast('Video ini tidak bisa dibelah.',2500);return}
    const off=T-L.start;
    Object.assign(n,{shape:L.shape,iz:L.iz,ix:L.ix,iy:L.iy,x:L.x,y:L.y,wf:L.wf,rot:L.rot,bw:L.bw,bc:L.bc,rad:L.rad,sh:L.sh,vol:L.vol,mute:L.mute,start:T,a:L.a+off,b:L.b});
    if(L.crop)n.crop={...L.crop};
    L.b=L.a+off;layers.splice(layers.indexOf(L)+1,0,n);applyOv();select(n);renderTL(true);req();checkpoint();
  })();
  return true;
}

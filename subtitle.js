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
      c.fillStyle=i===wi?L.hl:L.fill;c.fillText(words[i],x0,y);x0+=ww[i]+sp});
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
function renderX(){
  const x=$('tlx');if(mode!=='video'||dragging)return;x.innerHTML='';
  const it=[];
  layers.forEach(L=>{if(L.vid)it.push({k:'v',s:L.start,e:L.start+L.b-L.a,r:L});else if(L.t==='sub')it.push({k:'s',s:L.start,e:L.end,r:L})});
  const hasA=vos.length>0;x.style.display=(it.length||hasA)?'block':'none';$('panel').classList.toggle('xl',hasA);
  const top=it.length?22:0;
  it.forEach(m=>{
    const d=document.createElement('div');d.className='xb '+m.k+(m.r===sel?' sel':'');
    d.style.left=half()+m.s*pps+'px';d.style.width=Math.max(5,(m.e-m.s)*pps)+'px';
    d.onclick=()=>{select(m.r);$('tlscroll').scrollTo({left:m.s*pps,behavior:'smooth'})};
    x.appendChild(d)});
  if(hasA){
    for(let i=0;i<3;i++){const ln=document.createElement('div');ln.className='ln';ln.style.top=top+i*LH+'px';x.appendChild(ln)}
    vos.forEach(o=>{
      const d=document.createElement('div'),l=o.b-o.a;d.className='ab'+(o===selVO?' sel':'');d.dataset.id=o.id;
      d.style.left=half()+o.start*pps+'px';d.style.width=Math.max(6,l*pps)+'px';d.style.top=top+(o.lane||0)*LH+1+'px';
      const cw=document.createElement('canvas');wave(cw,o,Math.max(6,Math.min(3000,Math.round(l*pps))));d.appendChild(cw);
      d.onclick=()=>{if(Date.now()<noClick)return;selVO=o;showTab('vo');renderVO()};
      x.appendChild(d)});
    x.style.height=top+3*LH+2+'px';
  }else x.style.height=it.length?'22px':'0';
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
$('s_del').onclick=()=>del();
$('s_go').onclick=()=>{if(sel&&sel.t==='sub')seekT(sel.start+.01)};


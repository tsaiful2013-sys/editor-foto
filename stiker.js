/* ---------- stiker panah dan penunjuk yang bergerak (tanpa gambar luar, digambar lewat kode) ---------- */
const EMF='"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
function shade(hex,a){
  const n=parseInt(String(hex).replace('#',''),16)||0,f=v=>Math.max(0,Math.min(255,Math.round(a>0?v+(255-v)*a:v*(1+a))));
  return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')';
}
function emo(c,h,ch,dy){c.font=Math.round(h*.82)+'px '+EMF;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(ch,0,(dy||0)+h*.04)}
function arrowPath(c,w,h){
  const x0=-w/2,x1=w*.08,by=h*.21;
  c.beginPath();c.moveTo(x0,-by);c.lineTo(x1,-by);c.lineTo(x1,-h/2);c.lineTo(w/2,0);c.lineTo(x1,h/2);c.lineTo(x1,by);c.lineTo(x0,by);c.closePath();
}
function arBlok(c,w,h,L){
  c.lineJoin='round';arrowPath(c,w,h);c.lineWidth=h*.13;c.strokeStyle='#fff';c.stroke();
  const g=c.createLinearGradient(0,-h/2,0,h/2);g.addColorStop(0,shade(L.col,.4));g.addColorStop(1,L.col);
  c.fillStyle=g;c.fill();c.lineWidth=h*.03;c.strokeStyle=shade(L.col,-.5);c.stroke();
}
function headAt(c,x,y,ang,hw,col,k){
  c.save();c.translate(x,y);c.rotate(ang);c.scale(k,k);c.beginPath();c.moveTo(hw*.6,0);c.lineTo(-hw*.45,-hw*.72);c.lineTo(-hw*.45,hw*.72);c.closePath();
  c.fillStyle=col;c.fill();c.lineJoin='round';c.lineWidth=hw*.12;c.strokeStyle=col;c.stroke();c.restore();
}
function arLengkung(c,w,h,L){
  const sx=-w*.42,sy=h*.32,cx=-w*.05,cy=-h*.55,ex=w*.4,ey=-h*.05,ang=Math.atan2(ey-cy,ex-cx),hw=h*.34;
  c.lineCap='round';c.lineJoin='round';
  const st=(wid,col)=>{c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(cx,cy,ex-Math.cos(ang)*hw*.4,ey-Math.sin(ang)*hw*.4);c.lineWidth=wid;c.strokeStyle=col;c.stroke()};
  st(h*.22,'#fff');headAt(c,ex,ey,ang,hw,'#fff',1.25);st(h*.13,L.col);headAt(c,ex,ey,ang,hw,L.col,1);
}
function arPutus(c,w,h,L,tt){
  const sx=-w*.46,sy=-h*.12,cx=0,cy=h*.75,ex=w*.38,ey=h*.02,ang=Math.atan2(ey-cy,ex-cx),hw=h*.3;
  c.lineCap='round';c.lineJoin='round';
  const st=(wid,col)=>{c.beginPath();c.moveTo(sx,sy);c.quadraticCurveTo(cx,cy,ex-Math.cos(ang)*hw*.4,ey-Math.sin(ang)*hw*.4);c.lineWidth=wid;c.strokeStyle=col;c.setLineDash([h*.17,h*.15]);c.lineDashOffset=-tt*h*1.1;c.stroke();c.setLineDash([])};
  st(h*.2,'rgba(0,0,0,.55)');st(h*.12,L.col);headAt(c,ex,ey,ang,hw,'#000',1.2);headAt(c,ex,ey,ang,hw,L.col,1);
}
function arGaris(c,w,h,L){
  c.lineCap='round';c.lineJoin='round';
  const p=()=>{c.beginPath();c.moveTo(-w*.46,h*.04);c.quadraticCurveTo(-w*.1,-h*.06,w*.4,0);c.moveTo(w*.08,-h*.42);c.lineTo(w*.44,0);c.lineTo(w*.08,h*.42)};
  p();c.lineWidth=h*.26;c.strokeStyle='#fff';c.stroke();p();c.lineWidth=h*.15;c.strokeStyle=L.col;c.stroke();
}
function chevron(c,w,h,L,tt){
  c.lineCap='round';c.lineJoin='round';
  for(let i=0;i<3;i++){
    const x=(-.3+i*.3)*w;c.globalAlpha=.22+.78*Math.max(0,Math.sin(tt*6-i*.95));
    c.beginPath();c.moveTo(x-.1*w,-h*.42);c.lineTo(x+.1*w,0);c.lineTo(x-.1*w,h*.42);
    c.lineWidth=h*.26;c.strokeStyle='#fff';c.stroke();c.lineWidth=h*.16;c.strokeStyle=L.col;c.stroke();
  }
  c.globalAlpha=1;
}
function wrapText(c,t,maxW){
  const ws=String(t).split(/\s+/).filter(Boolean),ls=[];let cur='';
  ws.forEach(x=>{const n=cur?cur+' '+x:x;if(c.measureText(n).width>maxW&&cur){ls.push(cur);cur=x}else cur=n});
  if(cur)ls.push(cur);return ls;
}
/* lencana bertulisan (Beli di sini, dll.) dengan hiasan di bawahnya */
function lbl(c,w,h,L,tt,deco){
  const bh=h*.5,y0=-h/2,rest=h-bh;
  c.save();rr(c,-w/2,y0,w,bh,bh*.3);
  c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=h*.05;c.shadowOffsetY=h*.02;
  const g=c.createLinearGradient(0,y0,0,y0+bh);g.addColorStop(0,shade(L.col,.3));g.addColorStop(1,L.col);c.fillStyle=g;c.fill();
  c.shadowColor='transparent';c.lineWidth=h*.04;c.strokeStyle='#fff';c.stroke();
  let N=bh*.5,ls=[];
  for(let k=0;k<14;k++){c.font='800 '+N+'px system-ui,"Poppins",sans-serif';ls=wrapText(c,L.txt||'',w*.86);if(ls.length<=2&&ls.length*N*1.1<=bh*.92)break;N*=.88}
  c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  ls.forEach((s,i)=>{const yy=y0+bh/2+(i-(ls.length-1)/2)*N*1.1;c.lineWidth=N*.16;c.strokeStyle='rgba(0,0,0,.4)';c.strokeText(s,0,yy);c.fillStyle='#fff';c.fillText(s,0,yy)});
  c.restore();
  const cy=y0+bh+rest/2;
  if(deco==='arrow'){
    c.save();c.translate(0,cy);c.rotate(Math.PI/2);c.translate(Math.max(0,Math.sin(tt*5))*rest*.14,0);
    arBlok(c,rest*.95,rest*.78,{col:'#ffd60a'});c.restore();
  }else if(deco==='hand'){emo(c,rest*1.1,'👇',cy+Math.abs(Math.sin(tt*4.5))*rest*.12)}
  else if(deco==='handup'){emo(c,rest*1.1,'👆',cy-Math.max(0,Math.sin(tt*5))*rest*.18+rest*.08)}
  else if(deco==='cart'){emo(c,rest*1.1,'🛒',cy-Math.abs(Math.sin(tt*4))*rest*.16)}
}
const STK=[
 {id:'ar_bawah',n:'Panah bawah',ar:1.5,col:'#ff2d2d',rot:Math.PI/2,anim:'point',draw:arBlok},
 {id:'ar_bawah_k',n:'Panah bawah kuning',ar:1.5,col:'#ffcc00',rot:Math.PI/2,anim:'point',draw:arBlok},
 {id:'ar_kanan',n:'Panah kanan',ar:1.5,col:'#ff7a00',anim:'slide',draw:arBlok},
 {id:'ar_lengkung',n:'Panah lengkung',ar:1.4,col:'#ff3b6b',anim:'pulse',draw:arLengkung},
 {id:'ar_putus',n:'Panah putus-putus',ar:2.2,col:'#ffffff',anim:'none',draw:arPutus},
 {id:'ar_garis',n:'Panah garis',ar:1.8,col:'#ff1f1f',anim:'point',draw:arGaris},
 {id:'chevron',n:'Panah >>>',ar:1.3,col:'#ffd60a',anim:'none',draw:chevron},
 {id:'e_kanan',n:'Tunjuk kanan',ar:1,wf:.24,noCol:1,dir:'r',anim:'point',draw:(c,w,h)=>emo(c,h,'👉')},
 {id:'e_kiri',n:'Tunjuk kiri',ar:1,wf:.24,noCol:1,dir:'l',anim:'point',draw:(c,w,h)=>emo(c,h,'👈')},
 {id:'e_bawah',n:'Tunjuk bawah',ar:1,wf:.24,noCol:1,dir:'d',anim:'point',draw:(c,w,h)=>emo(c,h,'👇')},
 {id:'e_atas',n:'Tunjuk atas',ar:1,wf:.24,noCol:1,dir:'u',anim:'point',draw:(c,w,h)=>emo(c,h,'👆')},
 {id:'e_keranjang',n:'Keranjang',ar:1,wf:.24,noCol:1,anim:'bounce',draw:(c,w,h)=>emo(c,h,'🛒')},
 {id:'e_tas',n:'Tas belanja',ar:1,wf:.24,noCol:1,anim:'wiggle',draw:(c,w,h)=>emo(c,h,'🛍️')},
 {id:'e_api',n:'Api',ar:1,wf:.24,noCol:1,anim:'pulse',draw:(c,w,h)=>emo(c,h,'🔥')},
 {id:'e_tanda',n:'Tanda seru',ar:1,wf:.2,noCol:1,anim:'wiggle',draw:(c,w,h)=>emo(c,h,'❗')},
 {id:'l_sini_panah',n:'Beli di sini + panah',ar:1.25,wf:.56,col:'#e11d48',lbl:'Beli di sini',anim:'pulse',draw:(c,w,h,L,tt)=>lbl(c,w,h,L,tt,'arrow')},
 {id:'l_sini_tangan',n:'Beli di sini + tangan',ar:1.25,wf:.56,col:'#2563eb',lbl:'Beli di sini',anim:'none',draw:(c,w,h,L,tt)=>lbl(c,w,h,L,tt,'hand')},
 {id:'l_keranjang',n:'Beli di keranjang',ar:1.25,wf:.6,col:'#f97316',lbl:'Beli di keranjang',anim:'none',draw:(c,w,h,L,tt)=>lbl(c,w,h,L,tt,'cart')},
 {id:'l_keranjang_p',n:'Beli di keranjang + panah',ar:1.25,wf:.6,col:'#0d9488',lbl:'Beli di keranjang',anim:'pulse',draw:(c,w,h,L,tt)=>lbl(c,w,h,L,tt,'arrow')},
 {id:'l_klik_tangan',n:'Klik untuk beli + tangan',ar:1.25,wf:.58,col:'#16a34a',lbl:'Klik untuk beli',anim:'none',draw:(c,w,h,L,tt)=>lbl(c,w,h,L,tt,'handup')},
 {id:'l_klik_panah',n:'Klik untuk beli + panah',ar:1.25,wf:.58,col:'#7c3aed',lbl:'Klik untuk beli',anim:'pulse',draw:(c,w,h,L,tt)=>lbl(c,w,h,L,tt,'arrow')},
];
const STKD={};STK.forEach(d=>{STKD[d.id]=d});
const ANIMS=[['none','Diam'],['point','Tunjuk'],['bounce','Lompat'],['slide','Geser'],['pulse','Denyut'],['wiggle','Goyang']];

function drawStk(c,L,w,h,T){
  const d=STKD[L.k];if(!d)return;
  const pw=L.wf*w,phh=pw/d.ar;L._w=pw;L._h=phh;
  L._act=(mode==='foto'||L.start==null||(T>=L.start&&(L.end==null||T<L.end)));
  if(!L._act)return;
  const live=!playing&&!exporting&&!previewing&&sel===L,sp=(L.sp||10)/10,tt=(live?performance.now()/1000:T-(L.start||0))*sp,ph=tt*5,a=L.anim||'none';
  c.save();c.translate(L.x*w,L.y*h);c.rotate(L.rot||0);
  if(a==='bounce')c.translate(0,-Math.abs(Math.sin(ph*.6))*phh*.14);
  else if(a==='slide')c.translate(Math.sin(ph)*pw*.08,0);
  else if(a==='pulse'){const s=1+Math.sin(ph)*.07;c.scale(s,s)}
  else if(a==='wiggle')c.rotate(Math.sin(ph)*.12);
  else if(a==='point'){const k=Math.max(0,Math.sin(ph))*.14,dr=d.dir||'r';c.translate(dr==='r'?k*pw:dr==='l'?-k*pw:0,dr==='d'?k*phh:dr==='u'?-k*phh:0)}
  c.shadowColor='rgba(0,0,0,.35)';c.shadowBlur=pw*.025;c.shadowOffsetY=pw*.01;
  d.draw(c,pw,phh,L,tt);
  c.restore();
}
function mkThumb(d){
  const cv=document.createElement('canvas');cv.width=cv.height=54;const c=cv.getContext('2d');
  let w=40,h=w/d.ar;if(h>40){h=40;w=h*d.ar}
  c.translate(27,27);if(d.rot)c.rotate(d.rot);
  try{d.draw(c,w,h,{col:d.col,txt:d.lbl||'',sp:10},1)}catch(e){}
  return cv;
}
function addStk(id){
  const d=STKD[id];if(!d||!mode)return;
  const vid_=mode==='video',T0=vid_?Tnow():0,tt=vid_?total():0;
  const L={t:'stk',k:id,x:.5,y:.42,wf:d.wf||.34,rot:d.rot||0,col:d.col,txt:d.lbl||'',anim:d.anim||'none',sp:10,start:T0,end:null,_w:0,_h:0,_act:true};
  if(vid_){L.end=Math.min(tt,T0+4);if(L.end-L.start<1){L.start=Math.max(0,tt-4);L.end=tt}}
  layers.push(L);select(L);renderTL(true);req();
}
function syncStk(){
  const L=sel;if(!L||L.t!=='stk')return;const d=STKD[L.k]||{};
  $('kt_row').hidden=!d.lbl;if(document.activeElement!==$('k_txt'))$('k_txt').value=L.txt||'';
  $('kc_row').hidden=!!d.noCol;
  [...$('k_anim').children].forEach(b=>b.classList.toggle('on',b.dataset.a===(L.anim||'none')));
  $('k_sp').value=L.sp||10;$('k_sp_v').textContent=L.sp||10;
  const z=Math.round(L.wf*100);$('k_sz').value=z;$('k_sz_v').textContent=z;
}
STK.forEach(d=>{const b=document.createElement('button');b.className='chip';b.title=d.n;b.appendChild(mkThumb(d));b.onclick=()=>addStk(d.id);$('k_list').appendChild(b)});
ANIMS.forEach(([k,n])=>{const b=document.createElement('button');b.className='chip';b.style.fontSize='.78rem';b.dataset.a=k;b.textContent=n;b.onclick=()=>{if(sel&&sel.t==='stk'){sel.anim=k;syncStk();req()}};$('k_anim').appendChild(b)});
swatches('sw_k',c=>{if(sel&&sel.t==='stk'){sel.col=c;req()}});
bind('k_sp',v=>{sel.sp=v});bind('k_sz',v=>{sel.wf=v/100});
$('k_txt').addEventListener('input',()=>{if(sel&&sel.t==='stk'){sel.txt=$('k_txt').value;req()}});
$('k_rot').onclick=()=>{if(sel&&sel.t==='stk'){sel.rot=(sel.rot||0)+Math.PI/2;req()}};
$('k_front').onclick=()=>{if(sel&&sel.t==='stk'){const i=layers.indexOf(sel);if(i>=0){layers.splice(i,1);layers.push(sel)}req()}};
$('k_del').onclick=()=>{
  const L=sel;if(!L||L.t!=='stk')return;const i=layers.indexOf(L);if(i>=0)layers.splice(i,1);sel=null;
  try{updUI()}catch(e){console.error(e)}try{renderTL(true)}catch(e){console.error(e)}req();checkpoint();
};
/* pratinjau bergerak saat stiker dipilih dan video berhenti */
setInterval(()=>{if(mode&&sel&&sel.t==='stk'&&sel.anim&&sel.anim!=='none'&&!playing&&!exporting&&!previewing)req()},70);

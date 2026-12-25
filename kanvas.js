/* ---------- menggambar ---------- */
function fit(){
  const st=$('stage'),aw=st.clientWidth-8,ah=st.clientHeight-8;
  ds=Math.min(aw/W,ah/H);
  const cw=Math.floor(W*ds),ch=Math.floor(H*ds);
  $('cv').style.width=cw+'px';$('cv').style.height=ch+'px';$('cwrap').style.width=cw+'px';$('cwrap').style.height=ch+'px';
}
function rr(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function shp(c,s,w,h,r){
  if(s==='bulat'||s==='oval'){c.beginPath();c.ellipse(0,0,w/2,h/2,0,0,6.2832)}
  else if(s==='hati'){c.beginPath();c.moveTo(0,.5*h);c.bezierCurveTo(-.75*w,.1*h,-.55*w,-.95*h,0,-.25*h);c.bezierCurveTo(.55*w,-.95*h,.75*w,.1*h,0,.5*h);c.closePath()}
  else rr(c,-w/2,-h/2,w,h,r);
}
function drawLayer(c,L,w,h,T){
  if(L.t==='sub'){drawSub(c,L,w,h,T);return}
  if(L.t==='stk'){drawStk(c,L,w,h,T);return}
  if(L.t==='text'){if(mode==='video'&&L.start!=null){const ww=winOf(L);L._act=T>=ww.s&&T<ww.e;if(!L._act)return}else L._act=true}
  if(L.t==='img'&&!L._inFx&&(L.fxk||(L.tin&&L.tin!=='none')||(L.tout&&L.tout!=='none')))return ovFxDraw(c,L,w,h,T);
  c.save();c.translate(L.x*w,L.y*h);c.rotate(L.rot);
  if(L.t==='text'){
    const px=L.size*w;c.font=fstr(L,px);c.textAlign=L.al||'center';c.textBaseline='middle';c.lineJoin='round';c.miterLimit=2;
    const ls=(L.text||'').split('\n'),lh=px*1.2;let mw=0;ls.forEach(s=>mw=Math.max(mw,c.measureText(s).width));
    L._w=Math.max(mw,px);L._h=ls.length*lh;const ax=L.al==='left'?-L._w/2:L.al==='right'?L._w/2:0;
    if(L.sh){c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=px*.12;c.shadowOffsetY=px*.05}
    ls.forEach((s,i)=>{const y=(i-(ls.length-1)/2)*lh;
      if(L.sw>0){c.lineWidth=px*L.sw/150;c.strokeStyle=L.stroke;c.strokeText(s,ax,y)}
      c.fillStyle=L.fill;c.fillText(s,ax,y)});
  }else{
    const pw=L.wf*w,ph=pw/arOf(L),bw=pw*L.bw/200,r=Math.min(pw,ph)*L.rad/100;
    L._w=pw+2*bw;L._h=ph+2*bw;L._act=L.vid?(T>=L.start&&T<L.start+L.b-L.a):(mode==='foto'||L.start==null||(T>=L.start&&(L.end==null||T<L.end)));if(!L._act){c.restore();return}
    if(bw>0||L.sh){c.save();
      if(L.sh){c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=pw*.04;c.shadowOffsetY=pw*.015}
      shp(c,L.shape,pw,ph,r);c.fillStyle=L.bc;c.fill();
      if(bw>0){c.lineWidth=2*bw;c.lineJoin='round';c.strokeStyle=L.bc;c.stroke()}
      c.restore()}
    c.save();shp(c,L.shape,pw,ph,r);c.clip();
    const cov=Math.max(pw/eW(L),ph/eH(L))*L.iz,dw=eW(L)*cov,dh=eH(L)*cov,mx=(dw-pw)/2,my=(dh-ph)/2;
    L._mx=mx/pw;L._my=my/ph;
    if(!L.vid||L.el.readyState>=2){const dx=-dw/2+clamp(L.ix*pw,-mx,mx),dy=-dh/2+clamp(L.iy*ph,-my,my),cr=L.crop;
      if(cr){const fw=L.el.videoWidth||L.el.width,fh=L.el.videoHeight||L.el.height;c.drawImage(L.el,cr.x*fw,cr.y*fh,cr.w*fw,cr.h*fh,dx,dy,dw,dh)}else c.drawImage(L.el,dx,dy,dw,dh)}
    c.restore();
  }
  c.restore();
}
function draw(){
  if(!mode)return;
  const cv=$('cv');
  if(mode==='foto'){if(fxDirty)rebuildPhoto();if(!proc)return}
  let v=null;
  if(mode==='video'&&clips.length){v=vid(cur);if(v.readyState<2)return}
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;fit()}
  const c=cv.getContext('2d');
  c.fillStyle='#000';c.fillRect(0,0,W,H);
  if(mode==='foto'){const bs=showOrig?img:proc;if(ptf.s<1||ptf.r||ptf.x||ptf.y)drawBg(c,bs,bs.width||bs.naturalWidth,bs.height||bs.naturalHeight);c.save();c.translate(W/2+ptf.x*W,H/2+ptf.y*H);c.rotate(ptf.r);c.scale(ptf.s,ptf.s);c.drawImage(bs,-W/2,-H/2,W,H);c.restore()}
  else if(v){
    let src=v.dr||v,sw=v.videoWidth,sh=v.videoHeight;
    if(!showOrig&&fxOn()){const g=glFrame(v);if(g){src=g;sw=g.width;sh=g.height}}
    const cr=clips[cur].crop,csw=cr?sw*cr.w:sw,csh=cr?sh*cr.h:sh;
    const k=fitMode==='cover'?Math.max(W/csw,H/csh):Math.min(W/csw,H/csh);
    const tr=trProg(clips[cur]);if(tr){c.save();trPre(c,tr,W,H)}
    const tf=tfAt(clips[cur],v.currentTime)||TF0();
    if(fitMode!=='cover'||tf.s<1||tf.r||tf.x||tf.y)drawBg(c,src,sw,sh);
    c.save();c.translate(W/2+tf.x*W,H/2+tf.y*H);c.rotate(tf.r);c.scale(tf.s,tf.s);
    if(cr)c.drawImage(src,cr.x*sw,cr.y*sh,csw,csh,-csw*k/2,-csh*k/2,csw*k,csh*k);else c.drawImage(src,-sw*k/2,-sh*k/2,sw*k,sh*k);
    c.restore();
    if(tr){trPost(c,tr,W,H);c.restore()}
    if(clips[cur].fxk)fxApply(c,W,H,clips[cur]);
  }
  if(!showOrig){const TT=mode==='video'?Tnow():0;layers.forEach(L=>drawLayer(c,L,W,H,TT))}
  if(!exporting&&!showOrig&&!previewing&&$('nsk').hidden){
    if(gridN){c.save();c.lineWidth=1.5/ds;c.strokeStyle='rgba(255,255,255,.6)';c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=2;c.beginPath();
      for(let i=1;i<gridN;i++){c.moveTo(W*i/gridN,0);c.lineTo(W*i/gridN,H);c.moveTo(0,H*i/gridN);c.lineTo(W,H*i/gridN)}c.stroke();c.restore()}
    if(sel){const k=1/ds,p=6*k;c.save();c.translate(sel.x*W,sel.y*H);c.rotate(sel.rot);c.lineWidth=2*k;
      c.strokeStyle=sel.t==='img'&&inner?'#2bd1a0':'#ff9f1c';c.setLineDash([8*k,6*k]);
      c.strokeRect(-sel._w/2-p,-sel._h/2-p,sel._w+2*p,sel._h+2*p);c.restore()}
  }
  if(previewing){const pc=$('pvcv');if(pc.width!==W||pc.height!==H){pc.width=W;pc.height=H}pc.getContext('2d').drawImage(cv,0,0)}
  if(!$('nsk').hidden){const nc=$('nsk_pv'),nw=Math.min(W,540),nh=Math.round(nw*H/W);if(nc.width!==nw||nc.height!==nh){nc.width=nw;nc.height=nh}nc.getContext('2d').drawImage(cv,0,0,nw,nh)}
}
const req=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw()})};
window.addEventListener('resize',()=>{if(editing)return;fit();req();if(mode==='video')renderTL()});
function snap(L){
  if(!gridN)return;
  const f=(c,half)=>{let bd=9;[c-half,c,c+half].forEach(v=>{const d=Math.round(v*gridN)/gridN-v;if(Math.abs(d)<Math.abs(bd))bd=d});return c+bd};
  L.x=f(L.x,L._w/2/W);L.y=f(L.y,L._h/2/H);
}
$('gridsel').onchange=()=>{gridN=+$('gridsel').value;req()};

/* ---------- sentuhan: pilih, seret, cubit ---------- */
const ptrs=new Map();let drag=null,pinch=null,tap=null;
const pos=e=>{const r=$('cv').getBoundingClientRect();return{x:(e.clientX-r.left)/ds,y:(e.clientY-r.top)/ds}};
function hit(p){
  for(let i=layers.length-1;i>=0;i--){const L=layers[i];if(L._act===false)continue;const dx=p.x-L.x*W,dy=p.y-L.y*H;
    const cs=Math.cos(L.rot),sn=Math.sin(L.rot),lx=dx*cs+dy*sn,ly=-dx*sn+dy*cs,pad=10/ds;
    if(Math.abs(lx)<=L._w/2+pad&&Math.abs(ly)<=L._h/2+pad)return L}
  return null;
}
const cv=$('cv'),isIn=L=>L&&L.t==='img'&&inner;
cv.addEventListener('pointerdown',e=>{
  if(exporting||!mode)return;
  if(editing){$('ted').blur();return}
  cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===1){const L=hit(pos(e)),was=sel===L&&!!L;select(L);
    tap={t:Date.now(),x:e.clientX,y:e.clientY,L,was,moved:false};
    drag=L?{L,sx:e.clientX,sy:e.clientY,lx:L.x,ly:L.y,ix:L.ix||0,iy:L.iy||0}:(mode==='video'&&clips.length?{base:true,sx:e.clientX,sy:e.clientY,t0:{...(tfAt(clips[cur],vid(cur).currentTime)||TF0())}}:mode==='foto'?{base:true,sx:e.clientX,sy:e.clientY,t0:{...ptf}}:null)}
  else if(ptrs.size===2&&!sel&&((mode==='video'&&clips.length)||mode==='foto')){const[a,b]=[...ptrs.values()];pinch={base:true,d0:Math.hypot(b.x-a.x,b.y-a.y)||1,a0:Math.atan2(b.y-a.y,b.x-a.x),t0:{...(mode==='foto'?ptf:(tfAt(clips[cur],vid(cur).currentTime)||TF0()))}};tap=null;drag=null}
  else if(ptrs.size===2&&sel){const[a,b]=[...ptrs.values()];
    pinch={L:sel,d0:Math.hypot(b.x-a.x,b.y-a.y)||1,a0:Math.atan2(b.y-a.y,b.x-a.x),s0:isIn(sel)?sel.iz:(sel.t!=='img'&&sel.t!=='stk')?sel.size:sel.wf,r0:sel.rot};tap=null;drag=null}
});
cv.addEventListener('pointermove',e=>{
  if(!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&ptrs.size>=2){const[a,b]=[...ptrs.values()],d=Math.hypot(b.x-a.x,b.y-a.y),an=Math.atan2(b.y-a.y,b.x-a.x),L=pinch.L,s=pinch.s0*d/pinch.d0;
    if(pinch.base){const r0=pinch.t0.r+(an-pinch.a0),mm=((r0+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;setBase({s:pinch.t0.s*d/pinch.d0,r:Math.abs(mm)<.06?0:r0});req();return}
    if(isIn(L))L.iz=clamp(s,1,5);
    else{if(L.t!=='img'&&L.t!=='stk'){L.size=clamp(s,.015,.6);if(L.t==='sub')layers.forEach(o=>{if(o.t==='sub')o.size=L.size})}else L.wf=clamp(s,.04,1.5);
      const r=pinch.r0+(an-pinch.a0),m=((r+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;L.rot=Math.abs(m)<.06?0:r}
    sync();req()}
  else if(drag&&ptrs.size===1){
    if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>6)tap.moved=true;
    const dx=(e.clientX-drag.sx)/ds,dy=(e.clientY-drag.sy)/ds,L=drag.L;
    if(drag.base){if(tap&&tap.moved){setBase({x:drag.t0.x+dx/W,y:drag.t0.y+dy/H});req()}return}
    if(isIn(L)){const cs=Math.cos(L.rot),sn=Math.sin(L.rot),pw=L.wf*W,ph=pw/arOf(L),rx=dx*cs+dy*sn,ry=-dx*sn+dy*cs;
      L.ix=clamp(drag.ix+rx/pw,-(L._mx||0),L._mx||0);L.iy=clamp(drag.iy+ry/ph,-(L._my||0),L._my||0)}
    else{L.x=drag.lx+dx/W;L.y=drag.ly+dy/H;snap(L);if(L.t==='sub')layers.forEach(o=>{if(o.t==='sub'){o.x=L.x;o.y=L.y}})}
    req()}
});
function up(e){
  if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
  if(pinch&&ptrs.size<2){pinch=null;
    if(ptrs.size===1&&sel){const q=[...ptrs.values()][0];drag={L:sel,sx:q.x,sy:q.y,lx:sel.x,ly:sel.y,ix:sel.ix||0,iy:sel.iy||0};tap=null}}
  if(ptrs.size===0){
    if(tap&&!tap.moved&&Date.now()-tap.t<350&&tap.was&&tap.L.t==='text')editText(tap.L);
    drag=null;tap=null}
}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);

/* ---------- mengetik langsung di gambar ---------- */
const ta=$('ted');
function posTa(){
  const L=editing,F=FONTS[L.fi],px=L.size*W*ds,n=ta.value.split('\n').length;
  ta.style.left=L.x*100+'%';ta.style.top=L.y*100+'%';
  ta.style.fontFamily=F.f+',serif';ta.style.fontWeight=L.bd?Math.max(700,F.w):F.w;ta.style.fontStyle=(F.i||L.iy)?'italic':'normal';ta.style.fontSize=px+'px';
  ta.style.textAlign=L.al||'center';ta.style.width=Math.max(L._w*ds+4,60)+'px';ta.style.height=n*px*1.2+'px';
  ta.style.transform='translate(-50%,-50%) rotate('+L.rot+'rad)';
}
function editText(L){
  pause();select(L);editing=L;ta.hidden=false;ta.value=L.text;$('bdone').hidden=false;
  draw();posTa();ta.focus();ta.select();
}
ta.addEventListener('input',()=>{editing.text=ta.value;draw();posTa()});
ta.addEventListener('blur',()=>{
  const L=editing;if(!L)return;editing=null;ta.hidden=true;$('bdone').hidden=true;
  if(!L.text.trim()){layers.splice(layers.indexOf(L),1);if(sel===L)sel=null;updUI()}
  draw();
});
$('bdone').onclick=()=>ta.blur();


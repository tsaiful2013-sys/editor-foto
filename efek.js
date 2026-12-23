/* ---------- efek klip: bersinar, bergetar, blur, dan lainnya (seperti di CapCut) ----------
   Satu efek per klip, dengan kekuatan dan kecepatan. Efek berlaku untuk seluruh klip yang dipilih;
   untuk sebagian video saja, potong klipnya dulu. Tampil di pratinjau, hasil, dan ekspor. */
const FXN=[['none','Tanpa'],['glow','Bersinar'],['glow_pulse','Bersinar denyut'],['shake','Bergetar'],['quake','Gempa'],['blur','Blur'],['blur_shake','Blur bergetar'],['rgb','Getar RGB'],['glitch','Glitch'],['zoom_pulse','Zoom denyut'],['wobble','Goyang'],['flash','Kilat'],['mosaic','Mosaik'],['mirror','Cermin'],['retro','Film lama']];
const FXC=[];
const fxr=x=>{x=Math.sin(x)*43758.5453;return x-Math.floor(x)};
function fxTmp(i,w,h){let e=FXC[i];if(!e)e=FXC[i]=document.createElement('canvas');if(e.width!==w||e.height!==h){e.width=w;e.height=h}return e}
function fxCopy(c,W,H,i){const e=fxTmp(i,W,H),g=e.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';g.clearRect(0,0,W,H);g.drawImage(c.canvas,0,0);return e}
function fxChan(t,W,H,i,col){const e=fxTmp(i,W,H),g=e.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';g.clearRect(0,0,W,H);g.drawImage(t,0,0);g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';return e}
function fxTime(){return(curTab==='fx'&&!playing&&!exporting&&!previewing)?performance.now()/1000:Tnow()}
function fxApply(c,W,H,cl){
  const k=cl.fxk;if(!k)return;
  const a=(cl.fxa==null?60:cl.fxa)/100,sp=(cl.fxs||10)/10,tt=fxTime()*sp,ph=tt*6,st=Math.floor(tt*12);
  const t=fxCopy(c,W,H,0);
  const clr=()=>{c.globalCompositeOperation='source-over';c.globalAlpha=1;c.filter='none';c.fillStyle='#000';c.fillRect(0,0,W,H)};
  const shake=g=>{const dx=(fxr(st*1.7)*2-1)*W*.012*a*g,dy=(fxr(st*3.1+9)*2-1)*H*.008*a*g,rt=(fxr(st*5.3+4)*2-1)*.025*a*g,sc=1+.06*a*g;c.translate(W/2+dx,H/2+dy);c.rotate(rt);c.scale(sc,sc)};
  c.save();
  if(k==='glow'||k==='glow_pulse'){
    const m=k==='glow_pulse'?.55+.45*Math.sin(ph):1;
    c.globalCompositeOperation='screen';c.globalAlpha=Math.min(1,(.25+.75*a)*m);
    c.filter='blur('+Math.round(W*(.01+.03*a))+'px) brightness('+(1.15+.5*a).toFixed(2)+')';c.drawImage(t,0,0);
  }else if(k==='shake'||k==='quake'){clr();shake(k==='quake'?2.2:1);c.drawImage(t,-W/2,-H/2)}
  else if(k==='blur'){clr();c.filter='blur('+Math.round(W*(.004+.03*a))+'px)';c.translate(W/2,H/2);c.scale(1.05,1.05);c.drawImage(t,-W/2,-H/2)}
  else if(k==='blur_shake'){clr();c.filter='blur('+Math.round(W*(.003+.02*a))+'px)';shake(1.4);c.drawImage(t,-W/2,-H/2)}
  else if(k==='rgb'||k==='glitch'){
    const burst=k==='glitch'?fxr(st*.37)>.45:true,dx=Math.round(W*.014*a*(k==='glitch'?(burst?1.6:.3)*(fxr(st*2.3)*2-1):.5+.5*Math.abs(Math.sin(ph))));
    const R=fxChan(t,W,H,1,'#ff0000'),G=fxChan(t,W,H,2,'#00ff00'),B=fxChan(t,W,H,3,'#0000ff');
    clr();c.globalCompositeOperation='lighter';c.drawImage(R,-dx,0);c.drawImage(G,0,0);c.drawImage(B,dx,0);
    c.globalCompositeOperation='source-over';
    if(k==='glitch'&&burst)for(let i=0;i<4;i++){const sy=fxr(st*7+i*11)*H,sh=H*(.01+.04*fxr(st*5+i)),ox=(fxr(st*9+i*3)*2-1)*W*.08*a;c.drawImage(t,0,sy,W,sh,ox,sy,W,sh)}
  }else if(k==='zoom_pulse'){const s=1+.14*a*(.5+.5*Math.sin(ph));c.translate(W/2,H/2);c.scale(s,s);c.drawImage(t,-W/2,-H/2)}
  else if(k==='wobble'){clr();c.translate(W/2,H/2);c.rotate(Math.sin(ph*.7)*.05*a);const s=1+.09*a;c.scale(s,s);c.drawImage(t,-W/2,-H/2)}
  else if(k==='flash'){c.globalAlpha=Math.min(1,a*Math.pow(Math.max(0,Math.sin(ph*.8)),6));c.fillStyle='#fff';c.fillRect(0,0,W,H)}
  else if(k==='mosaic'){
    const ms=Math.max(4,Math.round(W*(.006+.05*a))),sw=Math.max(1,Math.ceil(W/ms)),sh=Math.max(1,Math.ceil(H/ms)),s=fxTmp(5,sw,sh);
    s.getContext('2d').drawImage(t,0,0,sw,sh);c.imageSmoothingEnabled=false;c.drawImage(s,0,0,sw,sh,0,0,sw*ms,sh*ms);
  }else if(k==='mirror'){c.translate(W,0);c.scale(-1,1);c.drawImage(t,0,0,W/2,H,0,0,W/2,H)}
  else if(k==='retro'){
    c.filter='sepia(.85) contrast(1.15) brightness('+(.92+.12*fxr(st)).toFixed(2)+')';c.drawImage(t,0,0);
    c.filter='none';c.globalAlpha=.35;c.fillStyle='#fff';
    for(let i=0;i<3;i++)if(fxr(st*2+i)>.5)c.fillRect(fxr(st*3+i*7)*W,0,Math.max(1,W*.002),H);
    const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(.2+.4*a).toFixed(2)+')');
    c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H);
  }
  c.restore();
}
/* ---- tampilan pilihan efek ---- */
FXN.forEach(([k,n])=>{const b=document.createElement('button');b.className='chip';b.dataset.k=k;b.textContent=n;b.onclick=()=>klipSetFx(k);$('fx_ch').appendChild(b)});
function klipSetFx(k){
  const c=clips[cur];if(!c)return;
  c.fxk=k==='none'?'':k;if(c.fxk){if(c.fxa==null)c.fxa=60;if(!c.fxs)c.fxs=10}
  syncFx();renderTL(true);checkpoint();req();
}
function syncFx(){
  const c=clips[cur];if(!c)return;
  [...$('fx_ch').children].forEach(b=>b.classList.toggle('on',b.dataset.k===(c.fxk||'none')));
  const a=c.fxa==null?60:c.fxa,s=c.fxs||10;$('fx_a').value=a;$('fx_a_v').textContent=a;$('fx_s').value=s;$('fx_s_v').textContent=(s/10)+'×';
}
$('fx_a').addEventListener('input',()=>{const c=clips[cur];if(!c)return;c.fxa=+$('fx_a').value;$('fx_a_v').textContent=c.fxa;req()});
$('fx_s').addEventListener('input',()=>{const c=clips[cur];if(!c)return;c.fxs=+$('fx_s').value;$('fx_s_v').textContent=(c.fxs/10)+'×';req()});
['fx_a','fx_s'].forEach(id=>$(id).addEventListener('change',()=>checkpoint()));
const syncClipFx0=syncClipFx;syncClipFx=function(){syncClipFx0();syncFx()};   /* ikut diperbarui saat klip berganti */
/* pratinjau bergerak saat tab Efek terbuka dan video berhenti */
setInterval(()=>{const c=clips[cur];if(mode==='video'&&curTab==='fx'&&c&&c.fxk&&!playing&&!exporting&&!previewing)req()},70);

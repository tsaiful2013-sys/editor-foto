/* ---------- tampilan layar pembuka ---------- */
function paintArt(cv,kind){
  const w=cv.width=360,h=cv.height=270,c=cv.getContext('2d');let sd=kind?31:7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  const sky=c.createLinearGradient(0,0,0,h*.62);
  (kind?[[0,'#1d2a63'],[.4,'#8c5aa0'],[.75,'#ff9363'],[1,'#ffd48c']]:[[0,'#27467f'],[.4,'#6f9fd2'],[.78,'#f0c79c'],[1,'#ffe5be']]).forEach(([o,x])=>sky.addColorStop(o,x));
  c.fillStyle=sky;c.fillRect(0,0,w,h);
  const sx=kind?w*.34:w*.72,sy=h*.5,gl=c.createRadialGradient(sx,sy,2,sx,sy,w*.5);
  gl.addColorStop(0,'rgba(255,248,224,.98)');gl.addColorStop(.12,'rgba(255,226,170,.7)');gl.addColorStop(.4,'rgba(255,196,140,.25)');gl.addColorStop(1,'rgba(255,190,140,0)');
  c.fillStyle=gl;c.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){const cx=rnd()*w,cy=h*(.12+rnd()*.3),rx=40+rnd()*90,ry=5+rnd()*9,g=c.createRadialGradient(cx,cy,0,cx,cy,rx);
    g.addColorStop(0,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');c.save();c.translate(cx,cy);c.scale(1,ry/rx);c.translate(-cx,-cy);c.fillStyle=g;c.fillRect(cx-rx,cy-rx,rx*2,rx*2);c.restore()}
  const hz=h*.62;
  const ridge=(base,amp,top,bot)=>{const N=128,y=new Array(N+1).fill(0);y[0]=(rnd()-.5)*amp;y[N]=(rnd()-.5)*amp;let st=N,a=amp;
    while(st>1){const k=st/2;for(let i=k;i<N;i+=st)y[i]=(y[i-k]+y[i+k])/2+(rnd()-.5)*a;st=k;a*=.52}
    const g=c.createLinearGradient(0,base-amp,0,hz+10);g.addColorStop(0,top);g.addColorStop(1,bot);
    c.beginPath();c.moveTo(0,hz+20);for(let i=0;i<=N;i++)c.lineTo(i*w/N,base+y[i]);c.lineTo(w,hz+20);c.closePath();c.fillStyle=g;c.fill()};
  if(!kind){ridge(hz-52,70,'#8aa7c9','#c7cfe0');ridge(hz-28,56,'#4d6f9a','#8ea6c6');ridge(hz-8,34,'#1f3b5e','#35567f')}
  else{ridge(hz-18,26,'#6b4a7e','#b0728a');ridge(hz-4,16,'#2c2347','#4b3560')}
  const wg=c.createLinearGradient(0,hz,0,h);
  if(!kind){wg.addColorStop(0,'#aebfd8');wg.addColorStop(1,'#16314f')}else{wg.addColorStop(0,'#ffb27a');wg.addColorStop(.4,'#8c5a8e');wg.addColorStop(1,'#1c1a40')}
  c.fillStyle=wg;c.fillRect(0,hz,w,h-hz);
  for(let i=0;i<46;i++){const yy=hz+4+i*((h-hz-6)/46),wd=(6+i*1.6)*(.5+rnd()),xx=sx+(rnd()-.5)*(20+i*2.2);
    c.fillStyle='rgba(255,236,190,'+(.5-i*.009).toFixed(2)+')';c.fillRect(xx-wd/2,yy,wd,1.6)}
  for(let i=0;i<1400;i++){c.fillStyle=rnd()>.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';c.fillRect(rnd()*w,rnd()*h,1.4,1.4)}
  const v=c.createRadialGradient(w/2,h/2,h*.35,w/2,h/2,w*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,10,.45)');c.fillStyle=v;c.fillRect(0,0,w,h);
}
paintArt($('art1'),0);paintArt($('art2'),1);
document.querySelectorAll('#start .go input').forEach(i=>i.addEventListener('click',()=>{
  document.querySelectorAll('#start .go').forEach(b=>b.classList.remove('hit'));i.parentNode.classList.add('hit')}));
(function(){const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=180;c.getContext('2d').drawImage(im,0,0,180,180);
  const u=c.toDataURL('image/png');$('aico').href=u;$('ico').href=u;$('ico').type='image/png'}catch(e){}};im.src=$('ico').href})();

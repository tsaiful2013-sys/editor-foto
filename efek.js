/* ---------- efek klip: bersinar, bergetar, blur, dan lainnya (seperti di CapCut) ----------
   Satu efek per klip, dengan kekuatan dan kecepatan. Efek berlaku untuk seluruh klip yang dipilih;
   untuk sebagian video saja, potong klipnya dulu. Tampil di pratinjau, hasil, dan ekspor. */
const FXN=[['none','Tanpa','Tanpa efek'],['glow','Bersinar','Cahaya lembut menyala di bagian terang'],['glow_pulse','Bersinar denyut','Bersinar yang berdenyut pelan'],['shake','Bergetar','Getaran halus seperti kamera dipegang tangan'],['quake','Gempa','Getaran kuat, cocok untuk momen seru'],['blur','Blur','Buram lembut, cocok untuk latar'],['blur_shake','Blur bergetar','Buram sambil bergetar, kesan kaget'],['rgb','Getar RGB','Warna merah-hijau-biru bergeser, kesan digital'],['glitch','Glitch','Gambar rusak sesaat, garis melompat'],['zoom_pulse','Zoom denyut','Membesar-mengecil mengikuti irama'],['wobble','Goyang','Gambar miring ke kiri dan kanan'],['flash','Kilat','Kilatan putih berkala'],['mosaic','Mosaik','Gambar menjadi kotak-kotak'],['mirror','Cermin','Sisi kiri dicerminkan ke kanan'],['retro','Film lama','Warna sepia, kedip, dan goresan film']];
const FXC=[];
const fxr=x=>{x=Math.sin(x)*43758.5453;return x-Math.floor(x)};
function fxTmp(i,w,h){let e=FXC[i];if(!e)e=FXC[i]=document.createElement('canvas');if(e.width!==w||e.height!==h){e.width=w;e.height=h}return e}
function fxCopy(c,W,H,i){const e=fxTmp(i,W,H),g=e.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';g.clearRect(0,0,W,H);g.drawImage(c.canvas,0,0);return e}
function fxChan(t,W,H,i,col){const e=fxTmp(i,W,H),g=e.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.filter='none';g.clearRect(0,0,W,H);g.drawImage(t,0,0);g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';return e}
function fxTime(){return(curTab==='fx'&&!playing&&!exporting&&!previewing)?performance.now()/1000:Tnow()}
function fxApply(c,W,H,cl){fxApplyG(c,W,H,cl,fxTime(),false)}
function fxTimeFor(T){return(curTab==='fx'&&!playing&&!exporting&&!previewing)?performance.now()/1000:T}
/* tm = waktu untuk animasi; transp = digambar di kanvas transparan (efek untuk overlay) */
function fxApplyG(c,W,H,cl,tm,transp){
  const k=cl.fxk;if(!k)return;
  const a=(cl.fxa==null?60:cl.fxa)/100,sp=(cl.fxs||10)/10,tt=tm*sp,ph=tt*6,st=Math.floor(tt*12);
  const t=fxCopy(c,W,H,0);
  const clr=()=>{c.globalCompositeOperation='source-over';c.globalAlpha=1;c.filter='none';if(transp){c.clearRect(0,0,W,H);return}c.fillStyle='#000';c.fillRect(0,0,W,H)};
  const shake=g=>{const dx=(fxr(st*1.7)*2-1)*W*.012*a*g,dy=(fxr(st*3.1+9)*2-1)*H*.008*a*g,rt=(fxr(st*5.3+4)*2-1)*.025*a*g,sc=1+.06*a*g;c.translate(W/2+dx,H/2+dy);c.rotate(rt);c.scale(sc,sc)};
  c.save();
  if(transp&&(k==='zoom_pulse'||k==='mosaic'||k==='retro'))clr();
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
  else if(k==='flash'){if(transp)c.globalCompositeOperation='source-atop';c.globalAlpha=Math.min(1,a*Math.pow(Math.max(0,Math.sin(ph*.8)),6));c.fillStyle='#fff';c.fillRect(0,0,W,H)}
  else if(k==='mosaic'){
    const ms=Math.max(4,Math.round(W*(.006+.05*a))),sw=Math.max(1,Math.ceil(W/ms)),sh=Math.max(1,Math.ceil(H/ms)),s=fxTmp(5,sw,sh);
    s.getContext('2d').drawImage(t,0,0,sw,sh);c.imageSmoothingEnabled=false;c.drawImage(s,0,0,sw,sh,0,0,sw*ms,sh*ms);
  }else if(k==='mirror'){if(transp)c.clearRect(W/2,0,W/2,H);c.translate(W,0);c.scale(-1,1);c.drawImage(t,0,0,W/2,H,0,0,W/2,H)}
  else if(k==='retro'){
    c.filter='sepia(.85) contrast(1.15) brightness('+(.92+.12*fxr(st)).toFixed(2)+')';c.drawImage(t,0,0);
    c.filter='none';if(transp)c.globalCompositeOperation='source-atop';c.globalAlpha=.35;c.fillStyle='#fff';
    for(let i=0;i<3;i++)if(fxr(st*2+i)>.5)c.fillRect(fxr(st*3+i*7)*W,0,Math.max(1,W*.002),H);
    const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+(.2+.4*a).toFixed(2)+')');
    c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H);
  }
  c.restore();
}
/* ---- tampilan pilihan efek: daftar kecil yang bisa digulir, dengan keterangan ---- */
FXN.forEach(([k,n,d])=>{const it=document.createElement('div');it.className='pki';it.dataset.k=k;const b=document.createElement('b'),s=document.createElement('small');b.textContent=n;s.textContent=d;it.appendChild(b);it.appendChild(s);it.onclick=()=>klipSetFx(k);$('fx_list').appendChild(it)});
/* sasaran efek/animasi: overlay (foto/video) yang sedang dipilih, kalau tidak ada maka klip utama di garis tengah */
function fxTarget(){return(mode==='video'&&sel&&sel.t==='img')?sel:clips[cur]}
function fxTargetName(){
  if(mode==='video'&&sel&&sel.t==='img')return sel.vid?'video overlay':'foto overlay';
  const c=clips[cur];return c?(c.photo?'foto':'klip')+' utama '+(cur+1):'';
}
function klipSetFx(k){
  const o=fxTarget();if(!o)return;
  o.fxk=k==='none'?'':k;if(o.fxk){if(o.fxa==null)o.fxa=60;if(!o.fxs)o.fxs=10}
  syncFx();renderTL(true);if(typeof renderX==='function')renderX();checkpoint();req();
}
function syncFx(){
  const o=fxTarget();if(!o)return;let on=null;
  [...$('fx_list').children].forEach(b=>{const x=b.dataset.k===(o.fxk||'none');b.classList.toggle('on',x);if(x)on=b});
  if(on&&curTab==='fx'&&on.scrollIntoView)on.scrollIntoView({block:'nearest'});
  const a=o.fxa==null?60:o.fxa,s=o.fxs||10;$('fx_a').value=a;$('fx_a_v').textContent=a;$('fx_s').value=s;$('fx_s_v').textContent=(s/10)+'×';
  $('fx_tg').textContent='Berlaku untuk: '+fxTargetName()+'. Pilih overlay di layar atau pita agar efek berlaku untuknya; tanpa overlay terpilih, efek berlaku untuk klip utama.';
}
$('fx_a').addEventListener('input',()=>{const o=fxTarget();if(!o)return;o.fxa=+$('fx_a').value;$('fx_a_v').textContent=o.fxa;req()});
$('fx_s').addEventListener('input',()=>{const o=fxTarget();if(!o)return;o.fxs=+$('fx_s').value;$('fx_s_v').textContent=(o.fxs/10)+'×';req()});
['fx_a','fx_s'].forEach(id=>$(id).addEventListener('change',()=>checkpoint()));
const syncClipFx0=syncClipFx;syncClipFx=function(){syncClipFx0();syncFx()};   /* ikut diperbarui saat klip berganti */
/* tombol tab Animasi dan Efek serta tampilan tab dikelola di sini juga, supaya tetap muncul walau berkas lain belum diganti */
const begin0=begin;begin=function(m,keep){const r=begin0(m,keep);['an','fx'].forEach(t=>{const b=document.querySelector('#rail [data-t="'+t+'"]');if(b)b.hidden=m!=='video'});return r};
const showTab0=showTab;showTab=function(t){
  showTab0(t);curTab=t;
  if($('tab_an'))$('tab_an').hidden=t!=='an';if($('tab_fx'))$('tab_fx').hidden=t!=='fx';
  if(t==='fx')syncFx();if(t==='an')syncClipFx();
  if(mode==='video'&&typeof renderX==='function')renderX();
};
/* pratinjau bergerak saat tab Efek terbuka dan video berhenti */
setInterval(()=>{const c=clips[cur];if(mode==='video'&&curTab==='fx'&&c&&c.fxk&&!playing&&!exporting&&!previewing)req()},70);
/* pemeriksaan versi: tampil di menu awal kalau ada berkas yang belum diganti */
window.addEventListener('load',function(){
  const miss=[],s=f=>{try{return String(f)}catch(e){return''}};
  if(!/fxApply/.test(s(draw)))miss.push('kanvas.js');
  if(!/fxk/.test(s(renderTL)))miss.push('timeline.js');
  if(!/curTab/.test(s(renderX)))miss.push('subtitle.js');
  if(typeof rateMul==='undefined')miss.push('core.js');
  if(!/rateMul/.test(s(play)))miss.push('media.js');
  if(!/isContextLost/.test(s(glFrame)))miss.push('gl.js');
  if(typeof PhotoEl==='undefined')miss.push('animov.js');
  if(typeof jagaLog==='undefined')miss.push('jaga.js');
  const el=document.getElementById('ver');
  if(el){el.textContent='Versi 1.5'+(miss.length?' · perlu diganti: '+miss.join(', '):'');if(miss.length)el.style.color='#ffb020'}
  if(miss.length)console.warn('Berkas belum diperbarui:',miss.join(', '));
});

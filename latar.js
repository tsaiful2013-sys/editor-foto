/* ---------- latar belakang (saat foto/video diperkecil), serta tebal dan miring huruf ---------- */
const BGC=document.createElement('canvas'),BGM=document.createElement('canvas');
function drawBg(c,s,sw,sh){
  const B=bgs;
  if(B.m==='solid'){c.fillStyle=B.c1;c.fillRect(0,0,W,H);return}
  if(B.m==='grad'){
    const a=B.ang*Math.PI/180,dx=Math.sin(a),dy=-Math.cos(a),hl=(Math.abs(W*dx)+Math.abs(H*dy))/2,cx=W/2,cy=H/2;
    const g=c.createLinearGradient(cx-dx*hl,cy-dy*hl,cx+dx*hl,cy+dy*hl);g.addColorStop(0,B.c1);g.addColorStop(1,B.c2);
    c.fillStyle=g;c.fillRect(0,0,W,H);return;
  }
  /* blur: foto/video sendiri diperkecil sekali lalu diperbesar halus */
  const k=clamp(130-B.blur*1.15,8,130),asp=W/H,tw=Math.max(4,Math.round(asp>=1?k:k*asp)),th=Math.max(4,Math.round(asp>=1?k/asp:k));
  let cw=sw,ch=sh;if(sw/sh>asp)cw=sh*asp;else ch=sw/asp;
  if(BGC.width!==tw||BGC.height!==th){BGC.width=tw;BGC.height=th}
  const t=BGC.getContext('2d');t.imageSmoothingQuality='high';
  try{t.drawImage(s,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,tw,th)}catch(e){c.fillStyle='#000';c.fillRect(0,0,W,H);return}
  if(BGM.width!==tw*4||BGM.height!==th*4){BGM.width=tw*4;BGM.height=th*4}
  const m=BGM.getContext('2d');m.imageSmoothingEnabled=true;m.imageSmoothingQuality='high';m.drawImage(BGC,0,0,BGM.width,BGM.height);
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(BGM,0,0,W,H);c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,0,W,H);c.restore();
}
function bgUI(){
  const B=bgs;
  document.querySelectorAll('#bg_mode [data-bm]').forEach(b=>b.classList.toggle('on',b.dataset.bm===B.m));
  $('bg_r1').hidden=B.m==='blur';$('bg_r2').hidden=B.m!=='grad';$('bg_blurw').hidden=B.m!=='blur';$('bg_angw').hidden=B.m!=='grad';
  $('bg_blur').value=B.blur;$('bg_blur_v').textContent=B.blur;$('bg_ang').value=B.ang;$('bg_ang_v').textContent=B.ang;
}
document.querySelectorAll('#bg_mode [data-bm]').forEach(b=>b.onclick=()=>{bgs={...bgs,m:b.dataset.bm};bgUI();req()});
swatches('sw_bg1',c=>{bgs={...bgs,c1:c};req()});
swatches('sw_bg2',c=>{bgs={...bgs,c2:c};req()});
$('bg_blur').oninput=()=>{bgs={...bgs,blur:+$('bg_blur').value};$('bg_blur_v').textContent=$('bg_blur').value;req()};
$('bg_ang').oninput=()=>{bgs={...bgs,ang:+$('bg_ang').value};$('bg_ang_v').textContent=$('bg_ang').value;req()};
bgUI();

/* tebal (B) dan miring (I) untuk teks dan subtitle */
function syncBI(){
  const on=!!sel&&(sel.t==='text'||sel.t==='sub');
  ['t_bd','s_bd'].forEach(id=>$(id).classList.toggle('on',on&&!!sel.bd));
  ['t_iy','s_iy'].forEach(id=>$(id).classList.toggle('on',on&&!!sel.iy));
}
function tglBI(k){if(!sel||(sel.t!=='text'&&sel.t!=='sub'))return;sel[k]=!sel[k];syncBI();loadF(sel);req();if(editing)posTa()}
['t_bd','s_bd'].forEach(id=>$(id).onclick=()=>tglBI('bd'));
['t_iy','s_iy'].forEach(id=>$(id).onclick=()=>tglBI('iy'));

/* ---------- kecepatan klip, transisi masuk/keluar, dan warna subtitle ---------- */
const TRS=[['none','Tanpa'],['fade','Pudar hitam'],['fadew','Pudar putih'],['slide_l','Geser kiri'],['slide_r','Geser kanan'],['slide_u','Geser atas'],['slide_d','Geser bawah'],['zoom_up','Zoom besar'],['zoom_dn','Zoom kecil'],['wipe_l','Tirai kiri'],['wipe_u','Tirai atas'],['spin','Putar']];
/* kemajuan transisi untuk klip yang sedang tampil: p 0..1 (0 = belum/tidak terlihat), o = transisi keluar */
function trProg(c){
  if(!c||!clips.length)return null;
  const L=len(c),d=Math.min(c.td||.5,L/2),T=Tnow()-startOf(cur);
  if(c.tin&&c.tin!=='none'&&T<d)return{k:c.tin,p:clamp(T/d,0,1),o:false};
  if(c.tout&&c.tout!=='none'&&T>L-d)return{k:c.tout,p:clamp((L-T)/d,0,1),o:true};
  return null;
}
function trPre(c,t,W,H){
  const e=t.p*t.p*(3-2*t.p),q=1-e,k=t.k,o=t.o;
  if(k==='fade')c.globalAlpha=e;
  else if(k.startsWith('slide_'))c.translate((k==='slide_l'?-1:k==='slide_r'?1:0)*q*W,(k==='slide_u'?-1:k==='slide_d'?1:0)*q*H);
  else if(k==='zoom_up'||k==='zoom_dn'){
    const s=((k==='zoom_up')===o)?1+.6*q:1-.5*q;
    c.globalAlpha=e;c.translate(W/2,H/2);c.scale(s,s);c.translate(-W/2,-H/2);
  }else if(k==='spin'){
    c.globalAlpha=e;c.translate(W/2,H/2);c.rotate((o?1:-1)*q*Math.PI/2);c.scale(1-.35*q,1-.35*q);c.translate(-W/2,-H/2);
  }else if(k==='wipe_l'){c.beginPath();if(o)c.rect((1-e)*W,0,e*W,H);else c.rect(0,0,e*W,H);c.clip()}
  else if(k==='wipe_u'){c.beginPath();if(o)c.rect(0,(1-e)*H,W,e*H);else c.rect(0,0,W,e*H);c.clip()}
}
function trPost(c,t,W,H){
  if(t.k!=='fadew')return;
  const e=t.p*t.p*(3-2*t.p);c.globalAlpha=1-e;c.fillStyle='#fff';c.fillRect(0,0,W,H);c.globalAlpha=1;
}
/* ---- isi pilihan transisi ---- */
TRS.forEach(([v,n])=>{
  const a=document.createElement('option');a.value=v;a.textContent='Masuk: '+n;$('c_tin').appendChild(a);
  const b=document.createElement('option');b.value=v;b.textContent='Keluar: '+n;$('c_tout').appendChild(b);
});
[.5,1,1.5,2,3].forEach(s=>{const b=document.createElement('button');b.className='chip';b.dataset.s=s;b.textContent=s+'×';b.onclick=()=>{applySpd(s);checkpoint()};$('c_spd_ch').appendChild(b)});
function applySpd(s){
  const c=clips[cur];if(!c)return;if(playing)pause();
  c.spd=Math.round(clamp(s,.25,4)*100)/100;vid(cur).playbackRate=spdOf(c)*rateMul;
  renderTL(true);updTime();syncClipFx();req();
}
function syncClipFx(){
  const c=clips[cur];if(!c)return;const s=spdOf(c);
  $('c_spd').value=Math.round(s*100);$('c_spd_v').textContent=s+'×';
  [...$('c_spd_ch').children].forEach(b=>b.classList.toggle('on',+b.dataset.s===s));
  const o=(typeof fxTarget==='function'&&fxTarget())||c;
  $('c_tin').value=o.tin||'none';$('c_tout').value=o.tout||'none';
  const td=Math.round((o.td||.5)*10);$('c_td').value=td;$('c_td_v').textContent=(td/10)+' dtk';
}
/* pratinjau singkat transisi: diputar sebentar di tempat transisinya */
function prevTr(side){
  const o=fxTarget();if(!o||!clips.length)return;
  const ov=o!==clips[cur],w=ov?winOf(o):null,s0=ov?w.s:startOf(cur),e0=ov?w.e:s0+len(o),d=Math.min(o.td||.5,(e0-s0)/2);pause();
  seekT(side==='in'?s0:Math.max(s0,e0-d-.3));play();
  clearTimeout(prevTr._t);prevTr._t=setTimeout(()=>{if(playing)pause()},(d+.5)*1000);
}
$('c_spd').addEventListener('input',()=>applySpd(+$('c_spd').value/100));
$('c_spd').addEventListener('change',()=>checkpoint());
$('c_tin').onchange=()=>{const c=fxTarget();if(!c)return;c.tin=$('c_tin').value;renderTL(true);checkpoint();if(c.tin!=='none')prevTr('in');else req()};
$('c_tout').onchange=()=>{const c=fxTarget();if(!c)return;c.tout=$('c_tout').value;renderTL(true);checkpoint();if(c.tout!=='none')prevTr('out');else req()};
$('c_td').addEventListener('input',()=>{const c=fxTarget();if(!c)return;c.td=+$('c_td').value/10;$('c_td_v').textContent=c.td+' dtk';renderTL(true);req()});
$('c_td').addEventListener('change',()=>checkpoint());
/* ---- warna subtitle: berlaku untuk semua subtitle ---- */
const toHex=(c,d)=>{c=String(c||'');if(/^#[0-9a-f]{6}$/i.test(c))return c;if(/^#[0-9a-f]{3}$/i.test(c))return'#'+c.slice(1).split('').map(x=>x+x).join('');return d};
function syncSubCol(){
  const L=(sel&&sel.t==='sub')?sel:layers.find(o=>o.t==='sub');if(!L)return;
  $('s_cf').value=toHex(L.fill,'#ffffff');$('s_ch').value=toHex(L.hl,'#ffd60a');$('s_cs').value=toHex(L.stroke,'#000000');
  [...$('hlm_ch').children].forEach(b=>b.classList.toggle('on',+b.dataset.m===(L.hlm||0)));
}
const subAll=fn=>{layers.forEach(o=>{if(o.t==='sub')fn(o)});req()};
$('s_cf').addEventListener('input',()=>subAll(o=>{o.fill=$('s_cf').value}));
$('s_ch').addEventListener('input',()=>subAll(o=>{o.hl=$('s_ch').value}));
$('s_cs').addEventListener('input',()=>subAll(o=>{o.stroke=$('s_cs').value;if(!o.sw)o.sw=14}));
['s_cf','s_ch','s_cs'].forEach(id=>$(id).addEventListener('change',()=>checkpoint()));
[...$('hlm_ch').children].forEach(b=>{b.onclick=()=>{subAll(o=>{o.hlm=+b.dataset.m});syncSubCol();checkpoint()}});

/* ---------- panel ---------- */
function showTab(t){
  document.querySelectorAll('#rail button').forEach(b=>b.classList.toggle('act',b.dataset.t===t));
  ['clip','vo','sub','fix','txt','pic','out'].forEach(n=>$('tab_'+n).hidden=n!==t);
}
document.querySelectorAll('#rail button[data-t]').forEach(b=>b.onclick=()=>showTab(b.dataset.t));
function select(L){sel=L;if(L)showTab(L.t==='text'?'txt':L.t==='sub'?'sub':'pic');updUI();req()}
function sync(){
  if(!sel)return;const set=(id,v)=>{$(id).value=v;$(id+'_v').textContent=Math.round(v)},s1=(id,v)=>{$(id).value=v;$(id+'_v').textContent=(+v).toFixed(1)};
  if(sel.t==='text'){set('t_size',sel.size*100);set('t_sw',sel.sw)}
  else if(sel.t==='sub'){set('s_size',sel.size*100);set('s_y',sel.y*100);$('s_start').max=$('s_end').max=Math.max(1,total());s1('s_start',sel.start);s1('s_end',sel.end)}
  else{set('p_size',sel.wf*100);set('p_iz',sel.iz*100);set('p_bw',sel.bw);set('p_rad',sel.rad);syncNudge();
    if(sel.vid){$('o_start').max=Math.max(1,total());s1('o_start',sel.start);$('o_a').max=$('o_b').max=sel.dur;s1('o_a',sel.a);s1('o_b',sel.b);set('o_vol',sel.vol*100)}}
}
function updUI(){
  const t=sel&&sel.t==='text',p=sel&&sel.t==='img',sb=sel&&sel.t==='sub',v=p&&sel.vid;
  $('tctl').hidden=!t;$('tbtn').hidden=!t;$('thint').hidden=t;
  $('pctl').hidden=!p;$('pbtn').hidden=!p;$('phint').hidden=p;$('vctl').hidden=!v;
  $('sctl').hidden=!sb;$('sbtn').hidden=!sb;
  $('m_fr').classList.toggle('on',!inner);$('m_in').classList.toggle('on',inner);
  if(sel){sync();$('t_sh').classList.toggle('on',!!sel.sh);syncBI();$('p_sh').classList.toggle('on',!!sel.sh);
    [...$('fchips').children].forEach((c,i)=>c.classList.toggle('on',!!t&&i===sel.fi));
    [...$('fchips2').children].forEach((c,i)=>c.classList.toggle('on',!!sb&&i===sel.fi));
    [...$('schips').children].forEach((c,i)=>c.classList.toggle('on',!!p&&SHAPES[i][0]===sel.shape));
    document.querySelectorAll('#alrow button').forEach(b=>b.classList.toggle('on',!!t&&b.dataset.al===(sel.al||'center')));
    document.querySelectorAll('#sal button').forEach(b=>b.classList.toggle('on',!!sb&&b.dataset.al===(sel.al||'center')));
    document.querySelectorAll('#nrow button').forEach(b=>b.classList.toggle('on',!!sb&&+b.dataset.n===sel.n));
    if(sb&&document.activeElement!==$('s_text'))$('s_text').value=sel.text;
    if(v)$('o_mute').textContent=sel.mute?'Bunyikan':'Bisukan'}
  renderSL();renderX();
}
['fchips','fchips2'].forEach(cid=>FONTS.forEach((F,i)=>{const b=document.createElement('button');b.className='chip';b.textContent=F.n;
  b.style.fontFamily=F.f+',serif';b.style.fontWeight=F.w;b.style.fontStyle=F.i?'italic':'normal';
  b.onclick=()=>{if(sel&&(sel.t==='text'||sel.t==='sub')){sel.fi=i;loadF(sel);updUI();req()}};$(cid).appendChild(b)}));
SHAPES.forEach(([k,n])=>{const b=document.createElement('button');b.className='chip';b.style.fontSize='.78rem';b.textContent=n;
  b.onclick=()=>{if(sel&&sel.t==='img'){sel.shape=k;updUI();req()}};$('schips').appendChild(b)});
function swatches(id,fn){
  const el=$(id);COLORS.forEach(c=>{const b=document.createElement('button');b.className='dot';b.style.background=c;b.onclick=()=>fn(c);el.appendChild(b)});
  const i=document.createElement('input');i.type='color';i.className='dot';i.value='#ffffff';i.oninput=()=>fn(i.value);el.appendChild(i);
}
swatches('sw_fill',c=>{if(sel&&sel.t==='text'){sel.fill=c;req()}});
swatches('sw_str',c=>{if(sel&&sel.t==='text'){sel.stroke=c;if(!sel.sw)sel.sw=12;sync();req()}});
swatches('sw_bc',c=>{if(sel&&sel.t==='img'){sel.bc=c;if(!sel.bw)sel.bw=6;sync();req()}});
function bind(id,fn){const el=$(id);el.oninput=()=>{if(!sel)return;fn(+el.value);$(id+'_v').textContent=el.value;if(editing)posTa();renderX();req()}}
bind('t_size',v=>sel.size=v/100);bind('t_sw',v=>sel.sw=v);
bind('p_size',v=>sel.wf=v/100);bind('p_iz',v=>sel.iz=v/100);bind('p_bw',v=>sel.bw=v);bind('p_rad',v=>sel.rad=v);
const tog=()=>{if(sel){sel.sh=!sel.sh;updUI();req()}};$('t_sh').onclick=tog;$('p_sh').onclick=tog;
const front=()=>{if(sel){layers.splice(layers.indexOf(sel),1);layers.push(sel);req()}};$('t_front').onclick=front;$('p_front').onclick=front;
const del=()=>{if(sel){if(sel.vid)sel.el.pause();layers.splice(layers.indexOf(sel),1);select(null);renderTL(true)}};$('t_del').onclick=del;$('p_del').onclick=del;
$('m_fr').onclick=()=>{inner=false;updUI();req()};$('m_in').onclick=()=>{inner=true;updUI();req()};
$('t_edit').onclick=()=>{if(sel&&sel.t==='text')editText(sel)};
$('addt').onclick=()=>{
  const L={t:'text',text:'Ketik di sini',fi:0,al:'center',fill:'#ffffff',stroke:'#000000',sw:12,sh:false,x:.5,y:.5,size:.08,rot:0,_w:0,_h:0};
  layers.push(L);loadF(L);select(L);editText(L);
};
$('fadd').addEventListener('change',e=>{
  [...e.target.files].forEach((f,idx)=>{
    const u=URL.createObjectURL(f),i=new Image();
    i.onload=()=>{const k=Math.min(1,1000/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');
      c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);
      const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);
      const o=(idx%3-1)*.06,L={t:'img',bid:uid(),el:c,shape:'asli',iz:1,ix:0,iy:0,x:.5+o,y:.5+o,wf:.35,rot:0,bw:6,bc:'#ffffff',rad:6,sh:true,_w:0,_h:0,_mx:0,_my:0,start:mode==='video'?Tnow():0,end:null};
      layers.push(L);inner=false;select(L)};
    i.src=u});
  e.target.value='';
});

/* ---------- tombol +/- dan panah untuk ukuran dan posisi bingkai foto/video kecil ---------- */
const isImg=()=>!!sel&&sel.t==='img';
const f1=v=>String(Math.round(v*10)/10);
function syncNudge(){
  if(!isImg())return;const act=document.activeElement;
  [['p_szn',sel.wf*100],['p_izn',sel.iz*100],['p_xn',sel.x*100],['p_yn',sel.y*100]].forEach(([id,v])=>{if(act!==$(id))$(id).value=f1(v)});
  $('p_modet').textContent=inner?'Isi foto':'Bingkai';
}
function setSize(v){
  if(!isImg())return;v=+v;if(!isFinite(v)){syncNudge();return}
  v=clamp(Math.round(v*10)/10,3,150);sel.wf=v/100;
  $('p_size').value=Math.min(100,v);$('p_size_v').textContent=Math.round(Math.min(100,v));syncNudge();renderX();req();
}
function setZoom(v){
  if(!isImg())return;v=+v;if(!isFinite(v)){syncNudge();return}
  v=clamp(Math.round(v),100,500);sel.iz=v/100;$('p_iz').value=v;$('p_iz_v').textContent=v;syncNudge();req();
}
function setPos(x,y){
  if(!isImg())return;x=+x;y=+y;if(!isFinite(x)||!isFinite(y)){syncNudge();return}
  sel.x=clamp(x,0,100)/100;sel.y=clamp(y,0,100)/100;syncNudge();renderX();req();
}
function nudge(dx,dy){
  if(!isImg())return;
  if(inner){const sx=sel._mx||0,sy=sel._my||0;sel.ix=clamp((sel.ix||0)+dx*.02,-sx,sx);sel.iy=clamp((sel.iy||0)+dy*.02,-sy,sy)}
  else{sel.x=clamp(sel.x+dx*.005,0,1);sel.y=clamp(sel.y+dy*.005,0,1)}
  syncNudge();req();
}
function holdBtn(id,fn){
  const b=$(id);let t=0,iv=0;
  const stop=()=>{clearTimeout(t);clearInterval(iv)};
  b.addEventListener('pointerdown',e=>{e.preventDefault();fn();stop();t=setTimeout(()=>{iv=setInterval(fn,80)},380)});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>b.addEventListener(ev,stop));
}
holdBtn('p_szm',()=>isImg()&&setSize(sel.wf*100-1));holdBtn('p_szp',()=>isImg()&&setSize(sel.wf*100+1));
holdBtn('p_izm',()=>isImg()&&setZoom(sel.iz*100-5));holdBtn('p_izp',()=>isImg()&&setZoom(sel.iz*100+5));
holdBtn('p_l',()=>nudge(-1,0));holdBtn('p_r',()=>nudge(1,0));holdBtn('p_u',()=>nudge(0,-1));holdBtn('p_d',()=>nudge(0,1));
$('p_szn').addEventListener('change',()=>setSize($('p_szn').value));
$('p_izn').addEventListener('change',()=>setZoom($('p_izn').value));
['p_xn','p_yn'].forEach(id=>$(id).addEventListener('change',()=>setPos($('p_xn').value,$('p_yn').value)));
['p_szn','p_izn','p_xn','p_yn'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$(id).blur()}}));
['m_fr','m_in'].forEach(id=>$(id).addEventListener('click',()=>setTimeout(syncNudge,0)));
document.addEventListener('pointerup',()=>setTimeout(syncNudge,60),true);

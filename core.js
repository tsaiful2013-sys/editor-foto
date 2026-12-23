
const $=id=>document.getElementById(id);
const FONTS=[
{n:'Playfair Tegak',f:'"Playfair Display"',w:700,i:0},{n:'Playfair Miring',f:'"Playfair Display"',w:400,i:1},
{n:'Cormorant Tegak',f:'"Cormorant Garamond"',w:600,i:0},{n:'Cormorant Miring',f:'"Cormorant Garamond"',w:600,i:1},
{n:'Cinzel',f:'Cinzel',w:600,i:0},{n:'Baskerville Miring',f:'"Libre Baskerville"',w:400,i:1},
{n:'Lora Miring',f:'Lora',w:500,i:1},{n:'Great Vibes',f:'"Great Vibes"',w:400,i:0},
{n:'Allura',f:'Allura',w:400,i:0},{n:'Parisienne',f:'Parisienne',w:400,i:0},
{n:'Dancing Script',f:'"Dancing Script"',w:700,i:0},{n:'Montserrat',f:'Montserrat',w:600,i:0},
{n:'Bodoni Tegak',f:'"Bodoni Moda"',w:600,i:0},{n:'Bodoni Miring',f:'"Bodoni Moda"',w:500,i:1},
{n:'DM Serif',f:'"DM Serif Display"',w:400,i:0},{n:'DM Serif Miring',f:'"DM Serif Display"',w:400,i:1},
{n:'Abril Fatface',f:'"Abril Fatface"',w:400,i:0},{n:'Italiana',f:'Italiana',w:400,i:0},{n:'Marcellus',f:'Marcellus',w:400,i:0},
{n:'Sacramento',f:'Sacramento',w:400,i:0},{n:'Alex Brush',f:'"Alex Brush"',w:400,i:0},{n:'Tangerine',f:'Tangerine',w:700,i:0},
{n:'Satisfy',f:'Satisfy',w:400,i:0},{n:'Cookie',f:'Cookie',w:400,i:0},{n:'Yellowtail',f:'Yellowtail',w:400,i:0},
{n:'Pacifico',f:'Pacifico',w:400,i:0},{n:'Kaushan',f:'"Kaushan Script"',w:400,i:0},{n:'Courgette',f:'Courgette',w:400,i:0},
{n:'Lobster',f:'Lobster',w:400,i:0},{n:'Caveat',f:'Caveat',w:700,i:0},{n:'Permanent Marker',f:'"Permanent Marker"',w:400,i:0},{n:'Amatic',f:'"Amatic SC"',w:700,i:0},
{n:'Poppins',f:'Poppins',w:600,i:0},{n:'Raleway',f:'Raleway',w:700,i:0},{n:'Josefin',f:'"Josefin Sans"',w:600,i:0},{n:'Quicksand',f:'Quicksand',w:700,i:0},
{n:'Oswald',f:'Oswald',w:600,i:0},{n:'Bebas Neue',f:'"Bebas Neue"',w:400,i:0},{n:'Anton',f:'Anton',w:400,i:0},{n:'Righteous',f:'Righteous',w:400,i:0},
{n:'Parfumerie Script',f:'"Parfumerie Script","Ballet","Pinyon Script"',w:400,i:0},{n:'Ballet',f:'Ballet',w:400,i:0},{n:'Pinyon Script',f:'"Pinyon Script"',w:400,i:0},
{n:'Luxurious Script',f:'"Luxurious Script"',w:400,i:0},{n:'Monsieur La Doulaise',f:'"Monsieur La Doulaise"',w:400,i:0},{n:'Imperial Script',f:'"Imperial Script"',w:400,i:0}
];
const SHAPES=[['asli','Asli'],['kotak','Kotak'],['p34','Potret 3:4'],['l43','Lanskap 4:3'],['bulat','Bulat'],['oval','Oval'],['hati','Hati']];
const COLORS=['#ffffff','#111111','#d4af37','#f5e6c8','#8c3b2e','#e75480','#1f3a5f','#2e7d5b'];
const RATIOS={'9:16':[720,1280],'16:9':[1280,720],'1:1':[720,720],'4:5':[720,900]};
const NFX={hi:0,sd:0,vb:0,wm:0,tn:0,hu:0,bw:0,fd:0,vg:0,gr:0,crv:null};
const PRE={up:2,sharp:60,den:25,br:5,ct:12,sat:10,...NFX},NEU={up:1,sharp:0,den:0,br:0,ct:0,sat:0,...NFX};
let ptf={s:1,x:0,y:0,r:0},curTab='fix',rateMul=1;
const BGD={m:'solid',c1:'#000000',c2:'#1f3a5f',blur:60,ang:180};let bgs={...BGD},pcrop={x:0,y:0,w:1,h:1};
let mode=null,img=null,proc=null,showOrig=false,busy=false,pend=false,fxDirty=false,fxDraft=false,phTex=null,phSrc=null;
let clips=[],cur=0,playing=false,vids={},gains={},actx=null,recDest=null,voGain=null,vos=[],voSrcs=[],voMr=null,voStart=0,exRec=null,exCancel=false,exporting=false,resBlob=null,resExt='jpg';
let previewing=false,W=720,H=1280,layers=[],sel=null,ds=1,editing=null,inner=false,gridN=0,raf=0,fitMode='cover';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=s=>{s=Math.max(0,s);return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')};
const spdOf=c=>c.spd||1,len=c=>(c.b-c.a)/spdOf(c),total=()=>clips.reduce((s,c)=>s+len(c),0),startOf=i=>clips.slice(0,i).reduce((s,c)=>s+len(c),0);
const vid=i=>vids[clips[i].src];
const Tnow=()=>clips.length?startOf(cur)+clamp((vid(cur).currentTime-clips[cur].a)/spdOf(clips[cur]),0,len(clips[cur])):0;
const fstr=(L,px)=>{const F=FONTS[L.fi];return((F.i||L.iy)?'italic ':'')+(L.bd?Math.max(700,F.w):F.w)+' '+px+'px '+F.f+', serif'};
const loadF=L=>{document.fonts.load(fstr(L,40),L.text||'A').then(()=>req()).catch(()=>{})};
const eW=L=>(L.el.videoWidth||L.el.width)*(L.crop?L.crop.w:1),eH=L=>(L.el.videoHeight||L.el.height)*(L.crop?L.crop.h:1);
const arOf=L=>({asli:eW(L)/eH(L),kotak:1,p34:.75,l43:4/3,bulat:1,oval:.75,hati:1})[L.shape];
const hasWork=()=>mode==='foto'?!!img:clips.length>0;

/* ---------- menu awal, konfirmasi keluar ---------- */
let cfFn=null;
/* tombol Back menutup jendela yang sedang terbuka, bukan keluar dari editor */
const ovStack=[];let ignorePop=0;
function ovOpen(hide){let ok=true;try{history.pushState({ov:1},'','#w')}catch(e){ok=false}ovStack.push({hide,ok})}
function ovClose(hide){const i=ovStack.findIndex(o=>o.hide===hide);if(i<0)return;const o=ovStack.splice(i,1)[0];if(o.ok){ignorePop++;try{history.back()}catch(e){ignorePop--}}}
const hideCf=()=>{$('cf').hidden=true;cfFn=null};
function ask(msg,yes,fn){$('cft').textContent=msg;$('cfy').textContent=yes;cfFn=fn;$('cf').hidden=false;ovOpen(hideCf)}
$('cfn').onclick=()=>{hideCf();ovClose(hideCf)};
$('cfy').onclick=()=>{const f=cfFn;hideCf();ovClose(hideCf);if(f)f()};
function reset(){
  closeRec();pause();clips=[];layers=[];vos=[];selVO=null;sel=null;inner=false;cur=0;img=null;proc=null;mode=null;showOrig=false;ptf={s:1,x:0,y:0,r:0};bgs={...BGD};pcrop={x:0,y:0,w:1,h:1};
  for(const k in vids){try{vids[k].removeAttribute('src');vids[k].load();URL.revokeObjectURL(k)}catch(e){}}
  vids={};gains={};thumbs={};$('tlclips').innerHTML='';$('vstore').innerHTML='';$('app').hidden=true;$('start').hidden=false;document.querySelectorAll('#start .go').forEach(b=>b.classList.remove('hit'));
  projId=null;dirty=false;undoS=[];redoS=[];lastSnap=null;renderProjects();
}
const LEAVE='Kembali ke menu awal? Proyek ini tersimpan otomatis dan bisa dibuka lagi dari layar pertama.';
$('bnew').onclick=()=>ask(LEAVE,'Keluar',leaveApp);
window.addEventListener('beforeunload',e=>{if(dirty){saveProject();e.preventDefault();e.returnValue=''}});
window.addEventListener('popstate',()=>{
  if(ignorePop>0){ignorePop--;return}
  if(ovStack.length){const o=ovStack.pop();try{o.hide(true)}catch(e){}return}
  if(!hasWork()||$('app').hidden)return;
  try{history.pushState({ed:1},'','#edit')}catch(e){}
  ask(LEAVE,'Keluar',leaveApp);
});
function setFx(o){
  if('sharp' in o){const z={};
    if(!('hi' in o))Object.assign(z,NFX,{ptf:{s:1,x:0,y:0,r:0}});
    if(('ptf' in o||z.ptf)&&!('bgs' in o)){z.bgs={...BGD};z.pcrop={x:0,y:0,w:1,h:1}}
    o={...z,...o}}
  for(const k in o){
    if(k==='crv'){crvSet(o[k]);continue}
    if(k==='ptf'){ptf={...o[k]};continue}
    if(k==='bgs'){bgs={...BGD,...o[k]};bgUI();continue}
    if(k==='pcrop'){setPcrop(o[k]);continue}
    $(k).value=o[k];const b=$(k).parentNode.querySelector('b');if(b)b.textContent=o[k]}
}
function begin(m,keep){
  layers=[];sel=null;inner=false;proc=null;clips=[];cur=0;vos=[];selVO=null;showOrig=false;ptf={s:1,x:0,y:0,r:0};bgs={...BGD};pcrop={x:0,y:0,w:1,h:1};if(m==='video')img=null;
  mode=m;const v=m==='video';if(!keep){newProject(m);gridN=0;$('gridsel').value='0'}
  ['clip','vo','sub','fx'].forEach(t=>document.querySelector('#rail [data-t="'+t+'"]').hidden=!v);
  $('tbar').hidden=!v;$('tl').hidden=!v;$('ttool').hidden=!v;$('panel').classList.toggle('v',v);$('up').hidden=v;
  $('hfoto').hidden=v;$('ph_reset').hidden=v;$('bcrop').textContent=v?'✂ Crop klip':'✂ Crop foto';$('hvid').hidden=!v;$('ovlbl').hidden=!v;$('foto_out').hidden=v;$('vid_out').hidden=!v;
  setFx(v?NEU:PRE);renderVO();
  $('start').hidden=true;$('app').hidden=false;showTab(v?'clip':'fix');updUI();
  try{history.pushState({ed:1},'','#edit')}catch(e){}
  requestAnimationFrame(fit);
}

/* dipindah dari panel.js: dipanggil saat dimuat oleh overlay.js dan subtitle.js, jadi harus sudah ada lebih dulu */
function swatches(id,fn){
  const el=$(id);COLORS.forEach(c=>{const b=document.createElement('button');b.className='dot';b.style.background=c;b.onclick=()=>fn(c);el.appendChild(b)});
  const i=document.createElement('input');i.type='color';i.className='dot';i.value='#ffffff';i.oninput=()=>fn(i.value);el.appendChild(i);
}
function bind(id,fn){const el=$(id);el.oninput=()=>{if(!sel)return;fn(+el.value);$(id+'_v').textContent=el.value;if(editing)posTa();renderX();req()}}

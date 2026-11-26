/* ---------- pratinjau layar penuh dan anti-pilih teks ---------- */
function hidePv(){
  if(!previewing)return;previewing=false;$('pv').hidden=true;pause();
  try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen()}catch(e){}
  if(mode==='video')updTime();req();
}
function closePv(){hidePv();ovClose(hidePv)}
function openPreview(){
  if(!mode||previewing||(mode==='video'&&!clips.length))return;
  if(editing)$('ted').blur();
  pause();select(null);previewing=true;
  const pc=$('pvcv');pc.width=W;pc.height=H;$('pvhint').style.opacity=1;$('pv').hidden=false;
  clearTimeout(openPreview._t);openPreview._t=setTimeout(()=>{$('pvhint').style.opacity=0},3000);
  try{const e=$('pv');if(e.requestFullscreen)e.requestFullscreen().catch(()=>{})}catch(e){}
  ovOpen(hidePv);draw();
  if(mode==='video'){if(Tnow()>=total()-.1)seekT(0);play();updTime(true)}
}
$('bpv').onclick=openPreview;
$('pv').addEventListener('click',()=>{if(mode==='video'){playing?pause():play()}});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&previewing)closePv()});
document.addEventListener('contextmenu',e=>{const t=e.target&&e.target.tagName;if(t!=='INPUT'&&t!=='TEXTAREA')e.preventDefault()});
document.addEventListener('selectstart',e=>{const n=e.target&&(e.target.nodeType===3?e.target.parentNode:e.target),t=n&&n.tagName;if(t!=='INPUT'&&t!=='TEXTAREA')e.preventDefault()});
renderProjects();

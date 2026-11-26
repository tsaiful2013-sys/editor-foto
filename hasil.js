/* ---------- hasil, bagikan, simpan ---------- */
function showResult(video){
  $('ovimg').hidden=video;$('ovv').hidden=!video;
  if(resUrl)URL.revokeObjectURL(resUrl);resUrl=URL.createObjectURL(resBlob);
  if(video){$('ovv').src=resUrl;$('ovt').textContent='Video siap ('+resExt.toUpperCase()+', '+(resBlob.size/1048576).toFixed(1)+' MB)'}
  else{$('ovimg').src=resUrl;$('ovt').textContent='Foto siap'}
  $('fname').value=safeName(projName)||'hasil';$('fext').textContent='.'+resExt;$('ovh').textContent='Nama file otomatis diawali StudioVideo_Hasil_ agar mudah dicari.';$('ov').hidden=false;ovOpen(hideOv);
}
async function tryShare(){
  const f=new File([resBlob],(safeName($('fname').value)||'hasil')+'.'+resExt,{type:resBlob.type});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return true}}
  catch(e){if(e&&e.name==='AbortError')return true}
  return false;
}
async function getPhoto(){
  sel=null;updUI();exporting=true;draw();
  const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.95));exporting=false;draw();return b;
}
$('bview').onclick=async()=>{if(!proc)return;resBlob=await getPhoto();resExt='jpg';showResult(false)};
$('bshare').onclick=async()=>{if(!proc)return;resBlob=await getPhoto();resExt='jpg';if(!await tryShare())showResult(false)};
$('ovs').onclick=async()=>{if(resBlob&&!await tryShare())alert('Bagikan langsung tidak didukung di sini. Pakai tombol Simpan ke perangkat.')};
const hideOv=()=>{$('ov').hidden=true;$('ovv').pause()};
$('ovx').onclick=()=>{hideOv();ovClose(hideOv)};

async function exportV(){
  if(!clips.length)return;pause();ensureAudio();await actx.resume();
  const mimes=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];
  const mt=window.MediaRecorder&&mimes.find(m=>MediaRecorder.isTypeSupported(m));
  if(!mt){$('exst').textContent='Browser ini tidak mendukung perekaman video. Coba buka di Chrome.';return}
  sel=null;updUI();exporting=true;exCancel=false;$('lock').hidden=false;
  seekT(0);await new Promise(r=>setTimeout(r,400));draw();
  const cs=cv.captureStream(30);recDest.stream.getAudioTracks().forEach(t=>cs.addTrack(t));
  const ch=[];exRec=new MediaRecorder(cs,{mimeType:mt,videoBitsPerSecond:6e6});
  exRec.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
  exRec.onstop=()=>{exporting=false;$('lock').hidden=true;draw();
    if(exCancel){$('exst').textContent='Dibatalkan.';return}
    const type=mt.split(';')[0];resExt=type.includes('mp4')?'mp4':'webm';resBlob=new Blob(ch,{type});
    showResult(true);$('exst').textContent='Selesai.'};
  exRec.start(500);play();
}
function finishExport(){setTimeout(()=>{if(exRec&&exRec.state!=='inactive')exRec.stop()},350)}
$('bexp').onclick=exportV;
$('lockx').onclick=()=>{exCancel=true;pause();if(exRec&&exRec.state!=='inactive')exRec.stop()};

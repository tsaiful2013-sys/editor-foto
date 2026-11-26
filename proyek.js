/* --- penyimpanan proyek (IndexedDB) --- */
let _db=null;
const dbp=()=>_db||(_db=new Promise((ok,no)=>{const r=indexedDB.open('studio-fv',1);
  r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('projects',{keyPath:'id'});d.createObjectStore('blobs')};
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(st,md,fn)=>{const d=await dbp();return new Promise((ok,no)=>{const t=d.transaction(st,md),rq=fn(t.objectStore(st));t.oncomplete=()=>ok(rq&&rq.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})};
const dbPut=(st,v,k)=>tx(st,'readwrite',s=>k===undefined?s.put(v):s.put(v,k));
const dbGet=(st,k)=>tx(st,'readonly',s=>s.get(k));
const dbAll=st=>tx(st,'readonly',s=>s.getAll());
const dbDel=(st,k)=>tx(st,'readwrite',s=>s.delete(k));
const dbKeys=st=>tx(st,'readonly',s=>s.getAllKeys());
function newProject(m){
  projId=uid();projCreated=Date.now();savedKeys=new Set();
  const d=new Date();projName=(m==='foto'?'Foto ':'Video ')+d.toLocaleDateString('id-ID',{day:'numeric',month:'short'})+' '+d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
}
const setStat=t=>{const e=$('savest');if(e)e.textContent=t};
const markDirty=()=>{if(!mode||!projId||restoring||!storeOK)return;dirty=true;clearTimeout(saveT);saveT=setTimeout(saveProject,1500)};
const canvasBlob=c=>new Promise(r=>c.toBlob(r,'image/webp',.92));
function wavBlob(b){
  const n=b.length,ch=Math.min(2,b.numberOfChannels),sr=b.sampleRate,d=new DataView(new ArrayBuffer(44+n*ch*2));
  const ws=(o,t)=>{for(let i=0;i<t.length;i++)d.setUint8(o+i,t.charCodeAt(i))};
  ws(0,'RIFF');d.setUint32(4,36+n*ch*2,true);ws(8,'WAVE');ws(12,'fmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,ch,true);d.setUint32(24,sr,true);d.setUint32(28,sr*ch*2,true);d.setUint16(32,ch*2,true);d.setUint16(34,16,true);ws(36,'data');d.setUint32(40,n*ch*2,true);
  const dd=[];for(let c=0;c<ch;c++)dd.push(b.getChannelData(c));let p=44;
  for(let i=0;i<n;i++)for(let c=0;c<ch;c++){const v=Math.max(-1,Math.min(1,dd[c][i]));d.setInt16(p,v<0?v*32768:v*32767,true);p+=2}
  return new Blob([d],{type:'audio/wav'});
}
async function putBlobs(){
  const jobs=[],seen=new Set(),add=(k,g)=>{if(!k||seen.has(k)||savedKeys.has(k))return;seen.add(k);jobs.push([k,g])};
  if(mode==='foto')add('img',()=>imgFile);else clips.forEach(c=>add(c.sid,()=>c.file));
  layers.forEach(L=>{if(L.t==='img')add(L.bid,L.vid?()=>L.file:()=>canvasBlob(L.el))});
  vos.forEach(o=>add(o.bk,()=>o.blob||wavBlob(o.buf)));
  for(const[k,g]of jobs){const b=await g();if(b){await dbPut('blobs',b,projId+'|'+k);savedKeys.add(k)}}
}
function makeThumb(){try{const c=document.createElement('canvas'),k=160/Math.max(W,H);c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));c.getContext('2d').drawImage($('cv'),0,0,c.width,c.height);return c.toDataURL('image/jpeg',.6)}catch(e){return''}}
async function saveProject(){
  if(!mode||!projId||restoring||!storeOK)return;
  clearTimeout(saveT);if(saving){saveT=setTimeout(saveProject,800);return}
  saving=true;setStat('Menyimpan…');
  try{await putBlobs();await dbPut('projects',{id:projId,mode,name:projName,created:projCreated,updated:Date.now(),thumb:makeThumb(),state:serState()});dirty=false;setStat('Proyek tersimpan otomatis')}
  catch(e){console.error(e);setStat('Gagal menyimpan. Penyimpanan perangkat mungkin penuh.')}
  saving=false;
}
function leaveApp(){saveProject().then(reset,reset)}
$('bsave').onclick=()=>{checkpoint();saveProject()};
$('bname').onclick=()=>dlgAsk('Nama proyek',projName,v=>{projName=v;markDirty();setStat('Nama proyek diubah')});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveProject()});
window.addEventListener('pagehide',()=>{saveProject()});
let dlgFn=null;
const hideDlg=()=>{$('dlg').hidden=true;dlgFn=null};
function dlgAsk(t,v,fn){$('dlgt').textContent=t;$('dlgi').value=v||'';dlgFn=fn;$('dlg').hidden=false;ovOpen(hideDlg);setTimeout(()=>{$('dlgi').focus();$('dlgi').select()},60)}
$('dlgn').onclick=()=>{hideDlg();ovClose(hideDlg)};
$('dlgy').onclick=()=>{const v=safeName($('dlgi').value),f=dlgFn;hideDlg();ovClose(hideDlg);if(f&&v)f(v)};

const blobImg=b=>new Promise(res=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);res(i)};i.onerror=()=>res(null);i.src=u});
const blobCanvas=b=>new Promise(res=>{const u=URL.createObjectURL(b),i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;c.getContext('2d').drawImage(i,0,0);URL.revokeObjectURL(u);res(c)};i.onerror=()=>res(null);i.src=u});
async function openProject(id){
  if(!storeOK)return;
  let rec;try{rec=await dbGet('projects',id)}catch(e){return}
  if(!rec)return;
  toast('Membuka proyek…');restoring=true;
  try{
    const st=rec.state;projId=rec.id;projName=rec.name;projCreated=rec.created;savedKeys=new Set();
    const bl=async k=>{const b=await dbGet('blobs',id+'|'+k);if(b)savedKeys.add(k);return b};
    const mkLayers=async()=>{
      const out=[];
      for(const sv of st.layers){
        const L={...sv,_w:0,_h:0,_mx:0,_my:0};
        if(L.t==='img'){
          const b=await bl(L.bid);if(!b)continue;
          if(L.vid){const o=await addOv(new File([b],'overlay',{type:b.type}));if(!o)continue;Object.assign(o,sv,{el:o.el,g:o.g,file:b,_w:0,_h:0,_mx:0,_my:0});out.push(o);continue}
          L.el=await blobCanvas(b);if(!L.el)continue;
        }
        out.push(L);
      }
      return out;
    };
    if(rec.mode==='foto'){
      const b=await bl('img');if(!b)throw 'no img';
      img=await blobImg(b);imgFile=b;begin('foto',true);
      gridN=st.grid||0;$('gridsel').value=String(gridN);setFx(st.fx);layers=await mkLayers();setPhotoSize();photoChanged(false);
    }else{
      begin('video',true);const bySid={};
      for(const cs of st.clips){
        let base=bySid[cs.sid];
        if(!base){const b=await bl(cs.sid);if(!b)continue;base=bySid[cs.sid]=await addVideo(new File([b],cs.name||'video',{type:b.type}));if(!base)continue;genThumbs(base)}
        clips.push({...cs,src:base.src,file:base.file,dur:base.dur,w:base.w,h:base.h,tf:{...(cs.tf||TF0())},kf:(cs.kf||[]).map(k=>({...k}))});
      }
      if(!clips.length)throw 'no clips';
      gridN=st.grid||0;$('gridsel').value=String(gridN);setFx(st.fx);fitMode=st.fit||'cover';$('fitm').value=fitMode;setRatio(st.ratio||'9:16');
      layers=await mkLayers();ensureAudio();const dec={};
      for(const ov of st.vos){const b=await bl(ov.bk);if(!b)continue;if(!dec[ov.bk])dec[ov.bk]=await actx.decodeAudioData(await b.arrayBuffer());vos.push({...ov,buf:dec[ov.bk],blob:b})}
      cur=0;renderTL();renderVO();updClipUI();updTime();requestAnimationFrame(()=>{fit();seekT(0)});
    }
    layers.forEach(L=>{if(L.fi!==undefined)loadF(L)});
    updUI();ckInit(true);restoring=false;toast('Proyek dibuka',1500);
  }catch(e){console.error(e);restoring=false;toast('Proyek tidak bisa dibuka',2500);reset()}
}
async function renderProjects(){
  const box=$('plist');if(!box)return;
  if(!storeOK){$('projs').hidden=true;return}
  let rs=[];try{rs=await dbAll('projects')}catch(e){storeOK=false;$('projs').hidden=true;return}
  rs.sort((a,b)=>b.updated-a.updated);$('projs').hidden=!rs.length;box.innerHTML='';
  rs.forEach(r=>{
    const d=document.createElement('div');d.className='pj';
    d.innerHTML='<div class="pt"></div><div class="pn"><b></b><span></span></div><div class="pb"><button class="pe" title="Ganti nama">✎</button><button class="px" title="Hapus">🗑</button></div>';
    if(r.thumb)d.querySelector('.pt').style.backgroundImage='url('+r.thumb+')';
    d.querySelector('b').textContent=r.name;
    d.querySelector('span').textContent=(r.mode==='foto'?'Foto':'Video')+' · '+new Date(r.updated).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
    d.querySelector('.pt').onclick=d.querySelector('.pn').onclick=()=>openProject(r.id);
    d.querySelector('.pe').onclick=()=>dlgAsk('Ganti nama proyek',r.name,async v=>{r.name=v;await dbPut('projects',r);renderProjects()});
    d.querySelector('.px').onclick=()=>ask('Hapus proyek "'+r.name+'"? Ini tidak bisa dibatalkan.','Hapus',async()=>{
      try{await dbDel('projects',r.id);for(const k of await dbKeys('blobs')){if(String(k).indexOf(r.id+'|')===0)await dbDel('blobs',k)}}catch(e){}
      renderProjects()});
    box.appendChild(d);
  });
}

/* --- simpan ke perangkat --- */
$('ovd').onclick=()=>{
  if(!resBlob)return;const n=(safeName($('fname').value)||'hasil')+'.'+resExt,a=document.createElement('a');
  a.href=resUrl;a.download=n;document.body.appendChild(a);a.click();a.remove();
  $('ovh').textContent='Menyimpan "'+n+'". Jika tidak muncul, buka halaman ini di Chrome atau pakai tombol Bagikan.';
};


/* ---------- folder penyimpanan, awalan nama file, file proyek, pembersih cache ---------- */
const FSA=typeof window.showDirectoryPicker==='function';
const PRE_HASIL='StudioVideo_Hasil_',PRE_PROYEK='StudioVideo_Proyek_';
let dirHandle=null;
const withPre=(n,p)=>n.indexOf(p)===0?n:p+n;
function folderStat(){
  const t=!FSA?'Browser ini tidak bisa memilih folder. File diunduh ke folder Unduhan dengan awalan '+PRE_PROYEK+' dan '+PRE_HASIL+' supaya mudah dicari dan dihapus.'
    :dirHandle?'Folder penyimpanan: '+dirHandle.name:'Folder belum dipilih. File diunduh dengan awalan '+PRE_PROYEK+' atau '+PRE_HASIL+'.';
  const e=$('folderst');if(e)e.textContent=t;
}
async function loadDir(){if(FSA){try{dirHandle=(await dbGet('blobs','__dir__'))||null}catch(e){dirHandle=null}}folderStat()}
async function pickDir(){
  if(!FSA){toast('Browser ini tidak bisa memilih folder. File diunduh dengan awalan StudioVideo_.',3500);return}
  try{const h=await window.showDirectoryPicker({mode:'readwrite',id:'studiovideo'});dirHandle=h;await dbPut('blobs',h,'__dir__');folderStat();toast('Folder dipilih: '+h.name,2500)}
  catch(e){if(e&&e.name!=='AbortError')toast('Folder tidak bisa dipilih',2500)}
}
async function dirReady(){
  if(!dirHandle)return false;
  try{let p=await dirHandle.queryPermission({mode:'readwrite'});if(p!=='granted')p=await dirHandle.requestPermission({mode:'readwrite'});return p==='granted'}catch(e){return false}
}
async function writeOut(base,ext,blob,kind){
  const full=withPre((safeName(base)||'hasil')+'.'+ext,kind==='proyek'?PRE_PROYEK:PRE_HASIL);
  if(dirHandle&&await dirReady()){
    try{const fh=await dirHandle.getFileHandle(full,{create:true}),w=await fh.createWritable();await w.write(blob);await w.close();return{where:'folder',name:full}}catch(e){console.error(e)}
  }
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=full;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),60000);
  return{where:'unduh',name:full};
}
$('ovd').onclick=async()=>{
  if(!resBlob)return;const r=await writeOut($('fname').value||'hasil',resExt,resBlob,'hasil');
  $('ovh').textContent=r.where==='folder'?'Disimpan di folder pilihan: '+r.name:'Mengunduh "'+r.name+'". Cari di folder Unduhan. Jika tidak muncul, buka halaman ini di Chrome atau pakai tombol Bagikan.';
};

/* file proyek (.svproj): satu file berisi data proyek dan semua media */
async function packProject(id){
  const rec=await dbGet('projects',id),keys=(await dbKeys('blobs')).filter(k=>String(k).indexOf(id+'|')===0),parts=[],meta=[];
  for(const k of keys){const b=await dbGet('blobs',k);if(b){meta.push({k:String(k).slice(id.length+1),t:b.type,s:b.size});parts.push(b)}}
  const head=new TextEncoder().encode(JSON.stringify({v:1,rec,blobs:meta})),len=new Uint8Array(4);new DataView(len.buffer).setUint32(0,head.length);
  return new Blob([new TextEncoder().encode('SVP1'),len,head,...parts],{type:'application/octet-stream'});
}
async function unpackProject(file){
  const h=new Uint8Array(await file.slice(0,8).arrayBuffer());
  if(new TextDecoder().decode(h.slice(0,4))!=='SVP1')throw new Error('bukan file proyek');
  const hl=new DataView(h.buffer).getUint32(4),head=JSON.parse(await file.slice(8,8+hl).text()),nid=uid();let off=8+hl;
  for(const m of head.blobs){await dbPut('blobs',file.slice(off,off+m.s,m.t),nid+'|'+m.k);off+=m.s}
  const rec=head.rec;rec.id=nid;rec.name=(rec.name||'Proyek')+' (impor)';rec.updated=Date.now();await dbPut('projects',rec);return nid;
}
async function exportProject(auto){
  if(!mode||!projId||!storeOK)return;if(auto&&!dirHandle)return;
  try{setStat('Menyiapkan file proyek…');await saveProject();const b=await packProject(projId),r=await writeOut(projName,'svproj',b,'proyek');
    setStat(r.where==='folder'?'File proyek disimpan di folder: '+r.name:'File proyek diunduh: '+r.name)}
  catch(e){console.error(e);setStat('File proyek gagal disimpan.')}
}
async function importProject(file){
  if(!file||!storeOK)return;toast('Membuka file proyek…');
  try{if(mode)await saveProject();const id=await unpackProject(file);await renderProjects();toast('Proyek diimpor',1500);openProject(id)}
  catch(e){console.error(e);toast('File proyek tidak valid',3000)}
}
$('bsave').onclick=()=>{checkpoint();saveProject().then(()=>{if(dirHandle)exportProject(true)})};
$('bexpp').onclick=()=>exportProject(false);
$('bfolder').onclick=$('bfolder2').onclick=pickDir;
['impf','impf2'].forEach(id=>$(id).addEventListener('change',e=>{importProject(e.target.files[0]);e.target.value=''}));

/* pembersih file sementara: blob yatim di IndexedDB dan cache aplikasi; proyek tersimpan tidak dihapus */
function refKeys(rec){
  const s=rec.state||{},k=[];if(rec.mode==='foto')k.push('img');
  (s.clips||[]).forEach(c=>{if(c.sid)k.push(c.sid)});(s.layers||[]).forEach(L=>{if(L.t==='img'&&L.bid)k.push(L.bid)});(s.vos||[]).forEach(o=>{if(o.bk)k.push(o.bk)});
  return k;
}
function cleanCache(){
  ask('Bersihkan sisa data kerja? Proyek yang tersimpan TIDAK dihapus. Yang dibuang: data sementara yang tidak terpakai dan cache aplikasi. Model suara offline tidak ikut dihapus.','Bersihkan',async()=>{
    toast('Membersihkan…');let freed=0,n=0;
    try{if(mode&&projId)await saveProject()}catch(e){}
    try{
      const recs=await dbAll('projects'),keep=new Set(['__dir__']);
      recs.forEach(r=>refKeys(r).forEach(k=>keep.add(r.id+'|'+k)));
      for(const k of await dbKeys('blobs')){
        if(keep.has(String(k)))continue;
        const b=await dbGet('blobs',k);freed+=(b&&b.size)||0;n++;await dbDel('blobs',k);
        if(projId&&String(k).indexOf(projId+'|')===0&&typeof savedKeys!=='undefined')savedKeys.delete(String(k).slice(projId.length+1));
      }
    }catch(e){console.error(e)}
    try{if(window.caches){for(const k of await caches.keys())if(!/transformers/i.test(k))await caches.delete(k)}}catch(e){}
    let msg='Selesai. '+(n?'Dibebaskan sekitar '+(freed/1048576).toFixed(1)+' MB.':'Tidak ada data sementara yang tersisa.');
    try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();msg+=' Terpakai '+Math.round((e.usage||0)/1048576)+' MB.'}}catch(e){}
    toast(msg,4500);
  });
}
$('bclean').onclick=$('bclean2').onclick=cleanCache;
loadDir();

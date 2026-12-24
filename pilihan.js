/* ---------- pilihan: pengganti daftar pilihan bawaan browser (kecil, bisa digulir, ada keterangan) ---------- */
const PKD={
  c_tin:{lab:'Masuk',strip:/^Masuk:\s*/,desc:{none:'Tanpa transisi',fade:'Muncul perlahan dari layar hitam',fadew:'Muncul lewat kilat putih',slide_l:'Meluncur masuk dari sisi kiri',slide_r:'Meluncur masuk dari sisi kanan',slide_u:'Meluncur masuk dari atas',slide_d:'Meluncur masuk dari bawah',zoom_up:'Tumbuh dari kecil sambil muncul',zoom_dn:'Menyusut dari besar sambil muncul',wipe_l:'Tirai terbuka dari kiri ke kanan',wipe_u:'Tirai terbuka dari atas ke bawah',spin:'Berputar sambil muncul'}},
  c_tout:{lab:'Keluar',strip:/^Keluar:\s*/,desc:{none:'Tanpa transisi',fade:'Menghilang perlahan ke layar hitam',fadew:'Menghilang lewat kilat putih',slide_l:'Meluncur keluar ke sisi kiri',slide_r:'Meluncur keluar ke sisi kanan',slide_u:'Meluncur keluar ke atas',slide_d:'Meluncur keluar ke bawah',zoom_up:'Membesar sambil menghilang',zoom_dn:'Mengecil sambil menghilang',wipe_l:'Tirai menutup ke arah kanan',wipe_u:'Tirai menutup ke arah bawah',spin:'Berputar sambil menghilang'}},
  ratio:{lab:'',desc:{'9:16':'Vertikal penuh: TikTok, Reels, Shorts','16:9':'Lanskap: YouTube dan TV','1:1':'Persegi: feed Instagram','4:5':'Potret: feed Instagram dan Facebook'}},
  fitm:{lab:'',desc:{cover:'Gambar memenuhi layar; tepi yang berlebih terpotong',contain:'Seluruh gambar terlihat; sisanya diisi latar'}},
  exp_res:{lab:'',desc:{'1080':'Paling tajam. Ekspor lebih lama dan butuh HP yang kuat','720':'Lebih ringan dan cepat; kualitas tetap baik'}},
  up:{lab:'',desc:{'1':'Ukuran sama dengan foto asli','2':'Dua kali lebih besar, hasil lebih halus','3':'Tiga kali lebih besar; berat di HP biasa'}},
  gridsel:{lab:'',desc:{'0':'Tanpa garis bantu','3':'Garis bantu 3×3 untuk komposisi','4':'Garis bantu 4×4','6':'Garis bantu 6×6, lebih rapat'}}
};
const PK=[];let pkPop=null,pkBg=null,pkCur=null;
const pkName=(P,o)=>P.d.strip?o.textContent.replace(P.d.strip,''):o.textContent;
function pkSync(P){const o=P.sel.options[P.sel.selectedIndex];P.v.textContent=o?pkName(P,o):'';P.w.hidden=!!P.sel.hidden}
function pkClose(){if(pkPop){pkPop.remove();pkPop=null}if(pkBg){pkBg.remove();pkBg=null}pkCur=null}
function pkHide(){pkClose()}
function pkOpenPop(P){
  if(pkCur===P){pkClose();ovClose(pkHide);return}
  pkClose();
  pkBg=document.createElement('div');pkBg.id='pkbg';pkBg.onclick=()=>{pkClose();ovClose(pkHide)};document.body.appendChild(pkBg);
  const pop=document.createElement('div');pop.className='pkp';
  [...P.sel.options].forEach(o=>{
    const it=document.createElement('div'),n=document.createElement('b'),s=document.createElement('small');
    it.className='pki'+(o.value===P.sel.value?' on':'');n.textContent=pkName(P,o);it.appendChild(n);
    s.textContent=P.d.desc[o.value]||'';if(s.textContent)it.appendChild(s);
    it.onclick=()=>{P.sel.value=o.value;P.sel.dispatchEvent(new Event('change',{bubbles:true}));pkSync(P);pkClose();ovClose(pkHide)};
    pop.appendChild(it);
  });
  document.body.appendChild(pop);pkPop=pop;pkCur=P;
  const r=P.b.getBoundingClientRect(),vw=window.innerWidth,vh=window.innerHeight,w=Math.min(Math.max(r.width,240),vw-16);
  pop.style.width=w+'px';pop.style.left=Math.max(8,Math.min(r.left,vw-w-8))+'px';
  const below=vh-r.bottom-8,above=r.top-8,up=below<170&&above>below;
  pop.style.maxHeight=Math.max(120,Math.min(220,up?above:below))+'px';
  if(up)pop.style.bottom=(vh-r.top+4)+'px';else pop.style.top=(r.bottom+4)+'px';
  const on=pop.querySelector('.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest'});
  ovOpen(pkHide);
}
function pkEnhance(id){
  const sel=$(id),d=PKD[id];if(!sel||!d||!sel.parentNode)return;
  const w=document.createElement('div'),b=document.createElement('button'),l=document.createElement('span'),v=document.createElement('b'),a=document.createElement('i');
  w.className='pk';if(sel.style.flex)w.style.flex=sel.style.flex;
  b.type='button';b.className='pkb';l.className='pkl';l.textContent=d.lab?d.lab+':':'';v.className='pkv';a.textContent='▾';
  b.appendChild(l);b.appendChild(v);b.appendChild(a);w.appendChild(b);
  sel.style.display='none';sel.parentNode.insertBefore(w,sel);
  const P={sel,d,b,v,w};PK.push(P);b.onclick=()=>pkOpenPop(P);pkSync(P);
}
Object.keys(PKD).forEach(pkEnhance);
const syncClipFx1=syncClipFx;syncClipFx=function(){syncClipFx1();PK.forEach(pkSync)};
setInterval(()=>PK.forEach(pkSync),500);   /* ikut berubah bila nilai diatur oleh kode lain (buka proyek, ganti klip) */

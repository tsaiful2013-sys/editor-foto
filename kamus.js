/* ---------- kamus: penyaring teks subtitle otomatis + layar periksa sebelum masuk video ----------
   Semua berjalan di HP (gratis, tanpa internet). Kamus saya, koreksi yang Anda ajarkan, dan pengaturan
   disimpan di localStorage dan tidak terhapus oleh pembaruan aplikasi. */
const KM_BAWAAN=`GORDEN: gorden, tirai, vitrase, blackout, dimout, smokring, lipit, kupu-kupu, wave, rel gorden, rel tirai, rel besi, rel aluminium, rel tembaga, bracket, braket, hook, kait, tassel, tali pengikat, ring gorden, finial, tiang gorden, kain gorden, katun, linen, velvet, beludru, satin, jacquard, sheer, voile, organza, roman blind, vertical blind, horizontal blind, wallpaper, stiker dinding, karpet, permadani, sofa, bantal sofa, sarung bantal, sprei, bed cover, selimut, kasur, jendela, kusen, plafon, gypsum, vinyl, parket, keramik, granit, dekorasi, interior, ruang tamu, kamar tidur, minimalis, klasik, elegan, mewah, jahitan, pemasangan, custom, anti panas, anti silau, tembus pandang, mudah dicuci, kain tebal, kain tipis, Nani Gorden, Banda Aceh, Aceh Besar, Aceh
INTERNET: modem, router, WiFi, MiFi, portabel, mobile WiFi, hotspot, 4G, 5G, LTE, kuota, paket data, kartu perdana, SIM card, nano SIM, antena, sinyal, bandwidth, Mbps, Telkomsel, Indosat, Smartfren, by.U, IndiHome, fiber optik, ONT, repeater, extender, access point, port LAN, kabel LAN, password, unlimited, tanpa batas, kecepatan, stabil, jaringan, koneksi, streaming, download, upload, gaming, internet, online, offline, Bluetooth, tethering
ELEKTRONIK: handphone, smartphone, Android, iPhone, charger, fast charging, powerbank, kabel data, Type-C, USB, earphone, headset, speaker, TWS, smartwatch, laptop, tablet, kamera, CCTV, tripod, ring light, mikrofon, flashdisk, memori, SSD, monitor, keyboard, mouse, printer, proyektor, smart TV, remote, baterai, lampu LED, LED, stop kontak, colokan, kabel roll, terminal listrik, adaptor, kipas angin, dispenser, rice cooker, blender, mixer, air fryer, setrika, vacuum cleaner, mesin cuci, kulkas, microwave, oven, kompor, pemanas air, humidifier, diffuser, drone, gimbal, senter, jam tangan, elektronik, listrik, watt, volt
PERTUKANGAN: bor, mata bor, bor listrik, bor baterai, obeng, obeng listrik, tang, palu, gergaji, meteran, waterpass, kunci pas, kunci inggris, kunci L, baut, mur, sekrup, paku, lem kayu, sealant, silikon, lakban, isolasi, kuas, roller, amplas, dempul, semen, pasir, bata, nat, cutter, gerinda, tangga, kotak perkakas, sarung tangan, helm proyek, kacamata safety, selang, keran, pipa, pipa PVC, lem pipa, shower, kloset, wastafel, engsel, grendel, gembok, kunci pintu, handle pintu, rolling door, kawat, kabel listrik, saklar, MCB, tukang, bengkel, renovasi, perkakas, toolkit, stapler tembak, mesin las, kompresor, mesin serut, pelitur, plamir, kuas cat, cat tembok, cat kayu, thinner
RUMAH TANGGA: panci, wajan, teflon, spatula, pisau, talenan, termos, tumbler, botol minum, toples, rak piring, rak sepatu, lemari, laci, keranjang, ember, gayung, sapu, kain lap, sikat, tempat sampah, hanger, gantungan baju, jemuran, penjepit, gelas, piring, mangkuk, sendok, garpu, kotak makan, lunch box, organizer, rak dinding, cermin, jam dinding, vas bunga, handuk, matras, keset, tempat bumbu, saringan, parutan, panci presto, wajan anti lengket, kompor gas, selang gas, regulator, galon, timba, serbet, celemek, rak bumbu, tatakan, nampan, cetakan kue, loyang
AJAKAN: beli, checkout, keranjang kuning, klik, link di bio, link di profil, pesan sekarang, order, diskon, promo, gratis ongkir, ongkir, cashback, voucher, flash sale, stok terbatas, buruan, kehabisan, garansi, original, terlaris, best seller, review, rekomendasi, murah, hemat, terjangkau, berkualitas, awet, praktis, anti air, anti karat, anti bocor, premium, estetik, kekinian, wajib punya, solusi, rahasia, cek, coba, lihat, buktikan, segera, COD, bayar di tempat, hubungi, pengiriman, seluruh Indonesia, ready stock, varian, pilihan warna, tersedia, kupon, potongan harga, harga spesial, harga promo, jangan lewatkan, kesempatan, racun belanja, unboxing, testimoni, rating, bintang lima, terjamin, tekan, pencet, penasaran, langsung, terpercaya, pilihan terbaik, cocok, lengkap, gratis
MEREK: Shopee, Tokopedia, Lazada, Bukalapak, TikTok, TikTok Shop, WhatsApp, Instagram, Facebook, YouTube, Google, Samsung, Xiaomi, Oppo, Vivo, realme, Infinix, Huawei, Tecno, Apple, Philips, Panasonic, Polytron, Miyako, Cosmos, Maspion, Oxone, Bosch, Makita, Stanley, Krisbow, Nippon Paint, Dulux, Avian, Tenda, TP-Link, Mikrotik, Kenmaster, Sharp`;
const KM_BENIH=`gordon = gorden
gordyn = gorden
gordin = gorden
gorton = gorden
gordeng = gorden
korden = gorden
gorden-gorden = gorden-gorden
nani gordon = Nani Gorden
nani gorden = Nani Gorden
banda ace = Banda Aceh
vitras = vitrase
fitrase = vitrase
vitrage = vitrase
fitras = vitrase
smoking = smokring
smok ring = smokring
smoke ring = smokring
smokering = smokring
smokrin = smokring
blek aut = blackout
black out = blackout
blekaut = blackout
blak aut = blackout
dim out = dimout
dimaut = dimout
taksel = tassel
tasel = tassel
tasle = tassel
wi-fi = WiFi
wifi = WiFi
wai fai = WiFi
waifai = WiFi
mifi = MiFi
mi fi = MiFi
maifai = MiFi
ruter = router
rauter = router
power bank = powerbank
chek out = checkout
check out = checkout
cekout = checkout
cek out = checkout
chekout = checkout
shopi = Shopee
shope = Shopee
shopee = Shopee
tokopedia = Tokopedia
toko pedia = Tokopedia
tik tok = TikTok
tik-tok = TikTok
tiktok = TikTok
tiktok shop = TikTok Shop
whatsap = WhatsApp
whatsapp = WhatsApp
cod = COD
tipe c = Type-C
type c = Type-C
tipe-c = Type-C
hedset = headset
blutut = Bluetooth
blu tooth = Bluetooth
bluetooth = Bluetooth
smart fren = Smartfren
smartfren = Smartfren
indi home = IndiHome
indihome = IndiHome
siaomi = Xiaomi
syaomi = Xiaomi
xiaomi = Xiaomi
real me = realme
sam sung = Samsung
water pass = waterpass
flashsale = flash sale
cash back = cashback
bestseller = best seller
redi stok = ready stock
vaucer = voucher
garantsi = garansi`;
const KM_AMAN=new Set(`mangkok sampai sedang selamat silakan model modal bahan bahas kabar kalau karena dengan untuk dalam adalah banyak sangat sudah belum harga murah bagus produk pakai paket pasang pesan lipat paling pilih pilihan warna ukuran lebar tinggi panjang bentuk cocok sesuai semua setiap selalu sekali sedikit sebuah beberapa bersama berikut kembali kenapa kapan dimana bagaimana mengapa supaya agar namun tetapi hanya hampir lebih sering jarang mudah susah cepat lambat besar kecil ringan berat tebal tipis halus kasar lembut kuat lemah baru bekas rumah kamar ruang dapur pintu lantai dinding atap kayu besi plastik kaca terang gelap panas dingin bersih kotor bisa dapat harus boleh mampu ingin butuh perlu punya miliki lihat tonton dengar bicara bilang tanya jawab beli jual bayar kirim terima ambil taruh letak simpan buang ganti ubah tambah kurang naik turun masuk keluar buka tutup nyala mati hidup rusak sehat sakit senang sedih marah takut berani pintar bodoh kaya miskin mahal tahun bulan minggu waktu pagi siang sore malam kemarin besok nanti tadi sekarang`.split(' '));
const KM={voc:{},vocl:[],kor:{},phr:[],skip:false,n:0};
const kmGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const kmPut=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const kmSkel=s=>s.replace(/[aeiou]/g,'').replace(/(.)\1+/g,'$1');
function kmLev(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  let prev=[];for(let j=0;j<=b.length;j++)prev.push(j);
  for(let i=1;i<=a.length;i++){
    const cur=[i];let mn=i;
    for(let j=1;j<=b.length;j++){const v=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));cur.push(v);if(v<mn)mn=v}
    if(mn>max)return max+1;prev=cur;
  }
  return prev[b.length];
}
const kmCore=w=>w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
function kmParseKor(txt){
  const out=[];String(txt||'').split(/\n/).forEach(l=>{const m=l.match(/^\s*(.+?)\s*(?:=|→|->)\s*(.+?)\s*$/);if(m&&m[1]&&m[2])out.push([m[1],m[2]])});return out;
}
function kmBuild(){
  const voc={},add=t=>{String(t).split(/\s+/).forEach(w=>{const c=kmCore(w);if(!c)return;const lo=c.toLowerCase();if(!voc[lo]||(/[A-Z]/.test(c)&&!/[A-Z]/.test(voc[lo])))voc[lo]=c})};
  KM_BAWAAN.split('\n').forEach(l=>{const i=l.indexOf(':');(i>=0?l.slice(i+1):l).split(',').forEach(add)});
  String(kmGet('sv_km_terms','')).split('\n').forEach(add);
  const kor={},phr=[],put=(a,b)=>{const src=a.toLowerCase().split(/\s+/).map(kmCore).filter(Boolean);if(!src.length||src.join(' ')===b.toLowerCase())return;
    if(src.length===1)kor[src[0]]=b;else phr.push({src,dst:b})};
  kmParseKor(KM_BENIH).forEach(([a,b])=>put(a,b));
  kmParseKor(kmGet('sv_km_kor','')).forEach(([a,b])=>put(a,b));
  phr.sort((x,y)=>y.src.length-x.src.length);
  KM.voc=voc;KM.vocl=Object.keys(voc).filter(t=>t.length>=5&&!/\d/.test(t));KM.kor=kor;KM.phr=phr;KM.n=Object.keys(voc).length;
}
function kmCase(src,dst){
  if(/[A-Z]/.test(dst))return dst;
  if(src&&src[0]===src[0].toUpperCase()&&src[0]!==src[0].toLowerCase()&&src!==src.toUpperCase())return dst.charAt(0).toUpperCase()+dst.slice(1);
  return dst;
}
function kmFixWord(core){
  const lo=core.toLowerCase();
  if(lo.length<3||/\d/.test(lo))return null;
  if(KM.kor[lo])return KM.kor[lo];
  const v=KM.voc[lo];
  if(v)return(/[A-Z]/.test(v)&&v!==core)?v:null;
  if(lo.length<5||KM_AMAN.has(lo))return null;
  let best=null,bd=9;
  for(const t of KM.vocl){
    if(t[0]!==lo[0]||Math.abs(t.length-lo.length)>2||KM_AMAN.has(t))continue;
    const d=kmLev(lo,t,2),sk=kmSkel(t);
    if(sk.length>=4&&kmSkel(lo)===sk&&(d<=1||(d<=2&&lo.length>=8))&&d<bd){bd=d;best=t}
  }
  if(best)return KM.voc[best];
  const m=core.match(/^(.{4,}?)(-nya|-ku|-mu|nya)$/i);   /* gordennya, gordon-nya, gordenku */
  if(m&&m[1].length>=4){const f=kmFixWord(m[1]);if(f)return f+m[2]}
  return null;
}
function kmTok(s){return String(s).split(/\s+/).filter(Boolean).map(w=>{const m=w.match(/^([^\p{L}\p{N}]*)([\s\S]*?)([^\p{L}\p{N}]*)$/u);return{pre:m[1],core:m[2],post:m[3]}})}
function kmFixPhrase(p){
  const toks=kmTok(p.text),out=[],ch=[],wt=(p.wt&&p.wt.length===toks.length)?p.wt:null,nwt=wt?[]:null;
  for(let i=0;i<toks.length;){
    let hit=null;
    for(const e of KM.phr){
      const n=e.src.length;if(i+n>toks.length)continue;let ok=true;
      for(let k=0;k<n;k++)if(toks[i+k].core.toLowerCase()!==e.src[k]){ok=false;break}
      if(ok){hit={n,dst:e.dst};break}
    }
    if(!hit){const f=kmFixWord(toks[i].core);if(f&&f!==toks[i].core)hit={n:1,dst:f}}
    if(hit){
      const srcTxt=toks.slice(i,i+hit.n).map(t=>t.core).join(' '),dw=kmCase(toks[i].core,hit.dst).split(' ');
      if(srcTxt!==dw.join(' ')){
        ch.push([srcTxt,dw.join(' ')]);
        dw.forEach((w,k)=>out.push({pre:k===0?toks[i].pre:'',core:w,post:k===dw.length-1?toks[i+hit.n-1].post:''}));
        if(nwt){
          const a=wt[i].t0,b=wt[i+hit.n-1].t1;
          if(dw.length===hit.n)for(let k=0;k<hit.n;k++)nwt.push(wt[i+k]);
          else{const d=(b-a)/dw.length;dw.forEach((w,k)=>nwt.push({t0:a+d*k,t1:a+d*(k+1)}))}
        }
        i+=hit.n;continue;
      }
    }
    out.push(toks[i]);if(nwt)nwt.push(wt[i]);i++;
  }
  return{text:out.map(t=>t.pre+t.core+t.post).join(' '),ch,wt:nwt};
}
function kmApply(ph){
  return ph.map(p=>{
    const r=kmFixPhrase(p),q={...p,raw:p.raw||p.text,text:r.text,ch:r.ch};
    if(r.wt)q.wt=r.wt;return q;
  });
}
/* belajar dari koreksi: kata asli hasil mesin -> kata yang Anda tulis */
function kmLearn(p,final){
  const a=kmTok(p.raw||p.text),b=kmTok(final),c=kmTok(p.text);let src=null;
  if(a.length===b.length)src=a;else if(c.length===b.length)src=c;
  if(!src)return 0;
  const known=new Set(kmParseKor(kmGet('sv_km_kor','')).map(x=>x[0].toLowerCase())),add=[];
  src.forEach((s,i)=>{
    const x=s.core.toLowerCase(),y=b[i].core;
    if(!x||x===y.toLowerCase()||x.length<3||y.length<3)return;
    if(!/^\p{L}+(?:-\p{L}+)*$/u.test(x)||!/^\p{L}+(?:-\p{L}+)*$/u.test(y))return;
    if(KM.voc[x]||known.has(x))return;
    if(kmLev(x,y.toLowerCase(),Math.max(2,Math.round(x.length*.45)))>Math.max(2,Math.round(x.length*.45)))return;
    known.add(x);add.push(x+' = '+y);
  });
  if(add.length)kmPut('sv_km_kor',(kmGet('sv_km_kor','').trim()+'\n'+add.join('\n')).trim());
  return add.length;
}
/* ---------- layar periksa ---------- */
const KR={ph:[],rows:[],done:null,learned:0};
function hideKr(){$('krv').hidden=true}
function closeKr(){hideKr();ovClose(hideKr)}
const krFit=t=>{t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px'};
function krFitAll(){KR.rows.forEach(r=>krFit(r.inp))}
const krTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function krRender(){
  const box=$('kr_list');box.innerHTML='';KR.rows=[];
  KR.ph.slice().sort((a,b)=>a.t0-b.t0).forEach(p=>{
    const row=document.createElement('div'),tm=document.createElement('span'),inp=document.createElement('textarea'),xd=document.createElement('button');
    row.className='kr'+((p.ch&&p.ch.length)?' chg':'');tm.className='kt';tm.textContent=krTime(p.t0);
    inp.className='kn';inp.rows=1;inp.value=p.text;inp.spellcheck=false;
    inp.addEventListener('input',()=>{if(inp.value.indexOf('\n')>=0)inp.value=inp.value.replace(/\n+/g,' ');krFit(inp)});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()});
    xd.className='kb';xd.textContent='✕';xd.title='Buang kalimat ini';
    const r={p,inp,gone:false};xd.onclick=()=>{r.gone=true;row.style.display='none'};
    row.appendChild(tm);row.appendChild(inp);row.appendChild(xd);box.appendChild(row);KR.rows.push(r);
  });
}
function kamusReview(ph0,done){
  const auto=kmGet('sv_km_auto','1')==='1',ph=auto?kmApply(ph0):ph0.map(p=>({...p,raw:p.raw||p.text,ch:[]}));
  if(kmGet('sv_km_cek','1')!=='1'){done(ph);return}
  KR.ph=ph;KR.done=done;krRender();
  const n=ph.filter(p=>p.ch&&p.ch.length).length;
  $('kr_hint').textContent=ph.length+' kalimat'+(n?', '+n+' diubah otomatis (berwarna kuning)':'')+'. Perbaiki yang masih salah, lalu tekan Masukkan ke video.';
  $('krv').hidden=false;ovOpen(hideKr);requestAnimationFrame(krFitAll);
}
$('kr_ok').onclick=()=>{
  const out=[];let learned=0;
  KR.rows.forEach(r=>{
    if(r.gone)return;const t=r.inp.value.replace(/\s+/g,' ').trim();if(!t)return;
    const q={...r.p};if(t!==r.p.text){learned+=kmLearn(r.p,t);q.text=t}out.push(q);
  });
  const cb=KR.done;KR.done=null;if(learned)kmBuild();closeKr();
  if(learned)toast(learned+' koreksi diingat untuk lain kali',2500);
  if(cb)cb(out);
};
$('kr_no').onclick=closeKr;
$('kr_all').onclick=()=>{
  const f=$('kr_f').value.trim(),r=$('kr_r').value.trim();if(!f)return;
  const re=new RegExp('(^|[^\\p{L}\\p{N}])'+f.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}\\p{N}])','giu');let n=0;
  KR.rows.forEach(x=>{const t=x.inp.value.replace(re,(m,a)=>{n++;return a+r});x.inp.value=t;krFit(x.inp)});
  if(n&&r&&/^\p{L}+(?:-\p{L}+)*$/u.test(f)&&f.length>=3){const known=kmParseKor(kmGet('sv_km_kor','')).some(z=>z[0].toLowerCase()===f.toLowerCase());if(!known){kmPut('sv_km_kor',(kmGet('sv_km_kor','').trim()+'\n'+f.toLowerCase()+' = '+r).trim());kmBuild()}}
  toast(n+' kata diganti',2000);
};
/* ---------- editor kamus ---------- */
function hideKm(){$('kmd').hidden=true}
function closeKm(){hideKm();ovClose(hideKm)}
function openKm(){
  $('km_terms').value=kmGet('sv_km_terms','');$('km_kor').value=kmGet('sv_km_kor','');
  $('km_auto').checked=kmGet('sv_km_auto','1')==='1';$('km_cek').checked=kmGet('sv_km_cek','1')==='1';
  $('km_info').textContent='Kamus bawaan berisi sekitar '+KM.n+' istilah (gorden, internet, elektronik, pertukangan, rumah tangga, kata ajakan beli). Tambahkan istilah atau koreksi Anda sendiri di bawah.';
  $('kmd').hidden=false;ovOpen(hideKm);
}
function kmSave(){
  kmPut('sv_km_terms',$('km_terms').value.trim());kmPut('sv_km_kor',$('km_kor').value.trim());
  kmPut('sv_km_auto',$('km_auto').checked?'1':'0');kmPut('sv_km_cek',$('km_cek').checked?'1':'0');kmBuild();
}
$('km_save').onclick=()=>{kmSave();toast('Kamus tersimpan',1800);closeKm()};
$('km_close').onclick=closeKm;
$('km_exp').onclick=()=>{
  kmSave();const d={app:'studio-foto-video',terms:kmGet('sv_km_terms',''),kor:kmGet('sv_km_kor',''),auto:kmGet('sv_km_auto','1'),cek:kmGet('sv_km_cek','1')};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,1)],{type:'application/json'}));a.download='kamus-saya.json';document.body.appendChild(a);a.click();a.remove();
};
$('km_imp').onclick=()=>$('km_file').click();
$('km_file').onchange=async()=>{
  const f=$('km_file').files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());if(typeof d.terms==='string')$('km_terms').value=d.terms;if(typeof d.kor==='string')$('km_kor').value=d.kor;toast('Kamus dimuat. Tekan Simpan untuk menyimpan.',3000)}
  catch(e){toast('Berkas kamus tidak bisa dibaca.',2500)}
  $('km_file').value='';
};
$('asub_kamus').onclick=openKm;$('kr_kamus').onclick=openKm;
/* ---------- sambungan ke alur subtitle otomatis ---------- */
const addSubsRaw=addSubsFromPhrases;
addSubsFromPhrases=function(ph){return addSubsRaw(KM.skip||kmGet('sv_km_auto','1')!=='1'?ph:kmApply(ph))};   /* jalur lain (rekam voice over) hanya dikoreksi otomatis */
$('sb_use').onclick=()=>{
  kamusReview(SBS.phrases,ph=>{
    let n=0;KM.skip=true;try{n=addSubsFromPhrases(ph)}finally{KM.skip=false}
    closeSb();showTab('sub');
    if(n){if(kmGet('sv_km_cek','1')!=='1')setTimeout(openNsk,380);else toast(n+' subtitle dimasukkan. Untuk mengedit lagi, tekan tombol Naskah.',3500)}else toast('Tidak ada subtitle yang bisa dibuat dari hasil ini.',3000);
  });
};
kmBuild();
/* minta browser menjaga data situs (model suara, proyek) agar tidak dibersihkan sendiri saat penyimpanan HP penuh */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}

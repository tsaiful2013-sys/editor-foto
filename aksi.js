/* ---------- tombol Potong / Hapus / Bisukan / Geser mengikuti pita (slider) yang aktif ----------
   Klip, Animasi, Efek, Perbaiki, Simpan -> klip utama. Suara -> voice over. Teks -> teks. Sub -> subtitle.
   Overlay -> foto/video overlay. Stiker -> stiker. */
const AKS_T={txt:'text',sub:'sub',pic:'img',stk:'stk'},AKS_N={text:'teks',sub:'subtitle',img:'overlay',stk:'stiker'},AKS_STEP=.1;
const AKS={f:null};   /* pita yang terakhir diketuk: 'klip' | 'vo' | 'item'; null = ikut tab */
function aksTarget(){
  if(mode!=='video')return{k:'klip'};
  const isItem=sel&&(sel.t==='text'||sel.t==='sub'||sel.t==='img'||sel.t==='stk');
  if(AKS.f==='klip')return{k:'klip'};
  if(AKS.f==='vo'&&selVO)return{k:'vo',o:selVO};
  if(AKS.f==='item'&&isItem)return{k:'item',o:sel};
  if(curTab==='vo')return selVO?{k:'vo',o:selVO}:{k:'kosong',n:'voice over'};
  const t=AKS_T[curTab];
  if(t)return(sel&&sel.t===t)?{k:'item',o:sel}:{k:'kosong',n:AKS_N[t]};
  return{k:'klip'};
}
const aksMsg=t=>toast('Pilih dulu pita '+t.n+' yang mau dipakai (ketuk pitanya).',2800);
function aksSync(){
  const mu=$('c_mute');if(!mu)return;
  const tg=aksTarget();
  if(tg.k==='klip'){const c=clips[cur];mu.hidden=!!(c&&c.photo);if(c)mu.textContent=c.mute?'Bunyikan':'Bisukan'}
  else if(tg.k==='vo'){mu.hidden=false;mu.textContent=tg.o.vm!=null?'Bunyikan':'Bisukan'}
  else if(tg.k==='item'){const o=tg.o,aud=o.t==='img'&&o.vid;mu.hidden=!aud;if(aud)mu.textContent=o.mute?'Bunyikan':'Bisukan'}
  else mu.hidden=true;
}
function aksShift(dir,mult){
  const tg=aksTarget();if(tg.k!=='vo'&&tg.k!=='item')return;
  const d=dir*AKS_STEP*mult;
  if(tg.k==='vo'){const o=tg.o;o.start=clamp(o.start+d,0,Math.max(0,total()-.2));try{$('v_start').value=o.start;$('v_start_v').textContent=o.start.toFixed(1)}catch(e){}renderX();return}
  const L=tg.o,w=winOf(L);
  if(L.end==null&&!L.vid)L.end=w.e;
  const dd=Math.min(Math.max(d,-w.s),Math.max(0,total()-w.e));if(!dd)return;
  L.start=(L.start||0)+dd;if(L.end!=null&&!L.vid)L.end+=dd;
  if(L.t==='sub'&&L.wt)L.wt=L.wt.map(z=>({...z,t0:z.t0+dd,t1:z.t1+dd}));
  renderX();req();
}
const aksOld={split:$('c_split').onclick,del:$('c_del').onclick,mute:$('c_mute').onclick,left:$('c_left').onclick,right:$('c_right').onclick};
$('c_split').onclick=()=>{
  const t=aksTarget();
  if(t.k==='klip'){const s=sel;sel=null;try{aksOld.split()}finally{sel=s}return}   /* sel dikosongkan agar yang terpotong pasti klip utama */
  if(t.k==='vo'){$('v_split').onclick();return}
  if(t.k==='item'){splitX();return}
  aksMsg(t);
};
$('c_del').onclick=()=>{
  const t=aksTarget();
  if(t.k==='klip')return aksOld.del();
  if(t.k==='vo')return $('v_del').onclick();
  if(t.k==='item'){pause();if(t.o.t==='sub')delSel();else del();try{renderX()}catch(e){}checkpoint();return}
  aksMsg(t);
};
$('c_mute').onclick=()=>{
  const t=aksTarget();
  if(t.k==='klip')return aksOld.mute();
  if(t.k==='vo'){
    const o=t.o;if(o.vm==null){o.vm=o.vol==null?1:o.vol;o.vol=0}else{o.vol=o.vm;o.vm=null}
    try{$('v_vol').value=Math.round((o.vol||0)*100);$('v_vol_v').textContent=$('v_vol').value}catch(e){}
    renderX();aksSync();checkpoint();return;
  }
  if(t.k==='item'&&t.o.t==='img'&&t.o.vid){t.o.mute=!t.o.mute;applyOv();aksSync();checkpoint()}
};
/* Geser kiri/kanan: klip utama = tukar urutan; pita lain = geser waktunya (tahan tombol untuk menggeser terus) */
let aksT=null,aksI=null;
const aksStop=()=>{clearTimeout(aksT);clearInterval(aksI);aksT=aksI=null};
[['c_left',-1,aksOld.left],['c_right',1,aksOld.right]].forEach(([id,dir,old])=>{
  const b=$(id);
  b.onclick=()=>{const t=aksTarget();if(t.k==='klip')return old();if(t.k==='kosong')aksMsg(t)};
  b.addEventListener('pointerdown',()=>{
    const t=aksTarget();if(t.k!=='vo'&&t.k!=='item')return;
    aksShift(dir,1);let n=0;aksStop();
    aksT=setTimeout(()=>{aksI=setInterval(()=>{n++;aksShift(dir,n>12?4:2)},90)},380);
  });
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>{if(aksT||aksI){aksStop();checkpoint()}}));
});
/* mengetuk pita langsung menjadikannya sasaran tombol, tanpa harus membuka tabnya */
$('tlclips').addEventListener('pointerdown',e=>{if(e.target.closest('.cb')){AKS.f='klip';aksSync()}},true);
$('tlx').addEventListener('pointerdown',e=>{if(e.target.closest('.ab'))AKS.f='vo';else if(e.target.closest('.xb'))AKS.f='item';aksSync()},true);
const showTab3=showTab;showTab=function(t){AKS.f=null;showTab3(t);aksSync()};
const select3=select;select=function(L){select3(L);aksSync()};
setInterval(aksSync,300);aksSync();

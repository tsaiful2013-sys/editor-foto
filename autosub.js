/* ---------- subtitle otomatis (Web Speech API, bahasa Indonesia id-ID) ---------- */
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
const srOK=()=>!!SRC;
const sr={want:false,rec:null,o:null,last:'',hintT:0};
const capFirst=t=>t.charAt(0).toUpperCase()+t.slice(1);
function srUIReset(){
  $('rph').children[0].textContent=rc.kind==='sub'?'🔊 Tangkap suara video':'🎙 Rekam suara';
  $('rp_auto').disabled=!srOK();$('rp_auto').checked=srOK();
  $('rp_autot').textContent=srOK()?'Subtitle otomatis (id-ID)':'Subtitle otomatis (browser ini tidak mendukung)';
  $('rp_live').textContent=rc.kind==='sub'?'Putar lewat speaker (bukan headset) dan dekatkan mikrofon agar suara video terdengar.':'';
}
function srBegin(){
  sr.want=true;sr.last='';clearTimeout(sr.hintT);
  sr.o={
    onLive:t=>{if(rc.ph!=='idle')$('rp_live').textContent='“'+t+'”'},
    onPhrase:(t,t0,t1)=>{if(rc.ph==='idle')return;rc.subs.push({text:capFirst(t),t0,t1});$('rp_msg').textContent=rc.subs.length+' kalimat terdeteksi'},
    onError:m=>{if(rc.ph!=='idle')$('rp_msg').textContent=m}
  };
  $('rp_live').textContent='Mendengarkan…';
  sr.hintT=setTimeout(()=>{if(rc.ph==='rec'&&!rc.subs.length)$('rp_msg').textContent='Belum ada teks terdeteksi. Pastikan internet aktif dan suara terdengar jelas. Di sebagian HP mikrofon tidak bisa dipakai bersamaan dengan rekaman, ketik naskah lewat tombol Naskah bila perlu.'},9000);
  srSpawn();
}
function srStopSession(){sr.want=false;if(sr.rec){try{sr.rec.stop()}catch(e){}}}
function srHold(){srStopSession()}
function srEnd(){clearTimeout(sr.hintT);srStopSession()}
function srResume(){if(!sr.o||sr.want||!srOK())return;if(rc.kind==='sub'||$('rp_auto').checked){sr.want=true;srSpawn()}}
function srSpawn(){
  if(!sr.want||!SRC)return;
  const r=new SRC();sr.rec=r;r.lang='id-ID';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
  const seen={},done={};let pend=null;
  const commit=(t,t0)=>{t=String(t).trim();if(!t||t===sr.last)return;sr.last=t;sr.o.onPhrase(t,t0,Tnow())};
  r.onresult=e=>{
    for(let i=e.resultIndex;i<e.results.length;i++){
      const res=e.results[i],t=res[0].transcript;if(!t.trim()||done[i])continue;
      if(seen[i]===undefined)seen[i]=Tnow();
      if(res.isFinal){done[i]=true;pend=null;commit(t,seen[i])}
      else{pend={t,t0:seen[i]};sr.o.onLive(t)}
    }
  };
  r.onerror=e=>{
    const m={'not-allowed':'Izin mikrofon untuk pengenalan suara ditolak.','service-not-allowed':'Pengenalan suara tidak diizinkan di browser ini.',
      'audio-capture':'Mikrofon sedang dipakai. Subtitle otomatis tidak aktif, rekaman suara tetap jalan. Coba mode Dari suara video atau ketik naskah.',
      'network':'Pengenalan suara butuh internet.','language-not-supported':'Bahasa Indonesia belum didukung di perangkat ini.'}[e.error];
    if(m){sr.want=false;sr.o.onError(m)}
  };
  r.onend=()=>{
    if(pend){const p=pend;pend=null;commit(p.t,p.t0)}
    if(sr.want&&sr.rec===r)setTimeout(srSpawn,150);
  };
  try{r.start()}catch(err){}
}

/* ---------- membuat layer subtitle dari hasil suara atau naskah ---------- */
function subTpl(){
  const d={fi:0,al:'center',fill:'#ffffff',hl:'#ffd84a',stroke:'#000000',sw:14,sh:true,n:2,x:.5,y:.8,size:.055,rot:0};
  const src=(sel&&sel.t==='sub')?sel:[...layers].reverse().find(L=>L.t==='sub');
  if(src)for(const k in d)if(src[k]!==undefined)d[k]=src[k];
  return d;
}
const mkSub=(text,start,end,tpl)=>({t:'sub',text,start,end,...tpl,_w:0,_h:0,_act:false});
const subsSorted=()=>layers.filter(L=>L.t==='sub').sort((a,b)=>a.start-b.start);
function addSubsFromPhrases(ph){
  const tpl=subTpl(),T=total();let prev=0,first=null,n=0;
  ph.slice().sort((a,b)=>a.t0-b.t0).forEach(p=>{
    const nw=p.text.split(/\s+/).filter(Boolean).length;
    const s=Math.max(0,p.t0-.6,prev);let e=Math.max(p.t1-.2,s+Math.max(.8,nw*.28));
    e=Math.min(e,T);if(e-s<.4)return;
    const L=mkSub(p.text,s,e,tpl);layers.push(L);if(!first)first=L;prev=e;n++;
  });
  if(first){loadF(first);renderTL(true);renderSL();select(first);checkpoint()}
  return n;
}
function splitScript(t){
  const out=[];
  String(t).split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(line=>{
    if(line.split(/\s+/).length<=18){out.push(line);return}
    line.split(/(?<=[.!?…;:])\s+/).forEach(p=>{const w=p.split(/\s+/).filter(Boolean);for(let i=0;i<w.length;i+=10)out.push(w.slice(i,i+10).join(' '))});
  });
  return out;
}

/* ---------- kotak naskah: koreksi atau tempel naskah ---------- */
const hideNsk=()=>{$('nsk').hidden=true};
function openNsk(){
  if(mode!=='video')return;
  $('nsk_t').value=subsSorted().map(L=>L.text.replace(/\s*\n\s*/g,' ')).join('\n');
  $('nsk').hidden=false;ovOpen(hideNsk);setTimeout(()=>$('nsk_t').focus(),60);
}
function applyNsk(){
  const lines=splitScript($('nsk_t').value),ex=subsSorted();
  hideNsk();ovClose(hideNsk);
  if(!lines.length&&!ex.length)return;
  if(lines.length===ex.length)ex.forEach((L,i)=>{L.text=lines[i]});
  else{
    const tpl=subTpl();let s0=ex.length?Math.min(...ex.map(L=>L.start)):Tnow(),e0=ex.length?Math.max(...ex.map(L=>L.end)):total();
    if(e0-s0<1){s0=0;e0=Math.max(total(),1)}
    layers=layers.filter(L=>L.t!=='sub');sel=null;
    const wts=lines.map(l=>l.length+2),tot=wts.reduce((a,b)=>a+b,0)||1;let t=s0;
    lines.forEach((l,i)=>{const d=(e0-s0)*wts[i]/tot;layers.push(mkSub(l,t,t+d,tpl));t+=d});
  }
  const f=subsSorted()[0];if(f)loadF(f);
  renderTL(true);renderSL();select(f||null);checkpoint();toast(lines.length+' subtitle diterapkan',2500);
}
$('asub_txt').onclick=openNsk;
$('nsk_n').onclick=()=>{hideNsk();ovClose(hideNsk)};
$('nsk_y').onclick=applyNsk;
$('asub_vid').onclick=()=>{
  if(mode!=='video'||!clips.length)return;pause();
  if(clips[cur]&&clips[cur].mute){toast('Klip ini sedang dibisukan. Bunyikan dulu agar suaranya bisa didengar.',3000);return}
  openRec('sub');
};

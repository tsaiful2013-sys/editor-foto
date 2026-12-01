/* --- urungkan dan ulangi --- */
const FXK=['up','sharp','den','br','ct','sat','hi','sd','vb','wm','tn','hu','bw','fd','vg','gr'];
const fxVals=()=>{const o={};FXK.forEach(k=>o[k]=+$(k).value);o.crv=crvGet();o.ptf={...ptf};o.bgs={...bgs};o.pcrop={...pcrop};return o};
function lightObj(o,skip){const r={};for(const k in o){if(k[0]==='_'||skip.indexOf(k)>=0)continue;r[k]=o[k]}return r}
function serState(){
  return{fx:fxVals(),grid:gridN,ratio:$('ratio').value,fit:fitMode,
    clips:clips.map(c=>({...lightObj(c,['src','file','kf','tf']),tf:{...c.tf},kf:(c.kf||[]).map(k=>({...k}))})),
    layers:layers.map(L=>lightObj(L,['el','g','file'])),
    vos:vos.map(o=>lightObj(o,['buf','blob']))};
}
const cpClip=c=>({...c,tf:{...c.tf},kf:(c.kf||[]).map(k=>({...k}))});
const snapFull=()=>({clips:clips.map(cpClip),layers:layers.map(L=>({...L})),vos:vos.map(o=>({...o})),fx:fxVals(),ratio:$('ratio').value,fit:fitMode,grid:gridN});
const sigNow=()=>JSON.stringify(serState());
const updUR=()=>{$('bundo').disabled=!undoS.length;$('bredo').disabled=!redoS.length};
function ckInit(nodirty){undoS=[];redoS=[];lastSnap=snapFull();lastSig=sigNow();updUR();if(!nodirty)markDirty()}
function checkpoint(){
  if(!mode||restoring||!lastSnap)return;
  const s=sigNow();if(s===lastSig)return;
  undoS.push(lastSnap);if(undoS.length>80)undoS.shift();redoS=[];lastSnap=snapFull();lastSig=s;updUR();markDirty();
}
function applySnap(s){
  restoring=true;pause();
  clips=s.clips.map(cpClip);layers=s.layers.map(L=>({...L}));vos=s.vos.map(o=>({...o}));sel=null;selVO=null;
  setFx(s.fx);gridN=s.grid;$('gridsel').value=String(gridN);fitMode=s.fit;$('fitm').value=fitMode;
  if(mode==='video'){setRatio(s.ratio);cur=clamp(cur,0,Math.max(0,clips.length-1));renderTL();renderVO();updClipUI();if(clips.length)seekT(Tnow())}
  else{setPhotoSize();proc=null;photoChanged(false)}
  updUI();req();restoring=false;
}
function undo(){checkpoint();if(!undoS.length)return;redoS.push(snapFull());applySnap(undoS.pop());lastSnap=snapFull();lastSig=sigNow();updUR();markDirty()}
function redo(){if(!redoS.length)return;undoS.push(snapFull());applySnap(redoS.pop());lastSnap=snapFull();lastSig=sigNow();updUR();markDirty()}
$('bundo').onclick=undo;$('bredo').onclick=redo;
['pointerup','pointercancel','change','click','focusout'].forEach(ev=>document.addEventListener(ev,()=>{clearTimeout(ckTm);ckTm=setTimeout(checkpoint,40)},true));


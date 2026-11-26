/* ---------- voice over: rekam dan edit ---------- */
let selVO=null;
function renderVO(){
  const o=selVO;$('vbtn').hidden=!o;$('vctl2').hidden=!o;
  if(o){const set=(id,v)=>{$(id).value=v;$(id+'_v').textContent=(+v).toFixed(1)};
    $('v_start').max=Math.max(1,total());set('v_start',o.start);$('v_a').max=$('v_b').max=o.buf.duration;set('v_a',o.a);set('v_b',o.b);
    $('v_vol').value=o.vol*100;$('v_vol_v').textContent=Math.round(o.vol*100);document.querySelectorAll('#lnrow button').forEach(b=>b.classList.toggle('on',+b.dataset.ln===(o.lane||0)))}
  renderX();
}
$('v_start').oninput=()=>{const o=selVO;if(!o)return;pause();o.start=+$('v_start').value;$('v_start_v').textContent=o.start.toFixed(1);renderX()};
$('v_a').oninput=()=>{const o=selVO;if(!o)return;pause();o.a=Math.min(+$('v_a').value,o.b-.2);$('v_a').value=o.a;$('v_a_v').textContent=o.a.toFixed(1);renderX()};
$('v_b').oninput=()=>{const o=selVO;if(!o)return;pause();o.b=Math.max(+$('v_b').value,o.a+.2);$('v_b').value=o.b;$('v_b_v').textContent=o.b.toFixed(1);renderX()};
$('v_vol').oninput=()=>{const o=selVO;if(!o)return;o.vol=+$('v_vol').value/100;$('v_vol_v').textContent=$('v_vol').value};
$('v_split').onclick=()=>{
  pause();const T=Tnow(),has=o=>T-o.start>.05&&(o.b-o.a)-(T-o.start)>.05;
  const o=(selVO&&has(selVO))?selVO:vos.find(has);
  if(!o){alert('Geser garis tengah ke bagian rekaman suara dulu, lalu tekan Belah.');return}
  const rel=T-o.start,n={...o,id:uid(),start:T,a:o.a+rel};o.b=o.a+rel;vos.splice(vos.indexOf(o)+1,0,n);selVO=n;renderVO();
};
$('v_del').onclick=()=>{if(!selVO)return;pause();vos.splice(vos.indexOf(selVO),1);selVO=vos[0]||null;renderVO()};
$('v_go').onclick=()=>{if(selVO)seekT(selVO.start+.01)};
$('vo_rec').onclick=()=>{if(!clips.length)return;pause();openRec()};


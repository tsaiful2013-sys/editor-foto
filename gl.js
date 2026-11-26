/* ---------- penajaman video (WebGL, real time) ---------- */
let gl=null,glc=null,gltex=null,glFail=false;const U={};
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS='precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 px;uniform float sh,dn,br,cf,sa;'+
'void main(){vec3 c=texture2D(t,v).rgb,b1=vec3(0.),b2=vec3(0.);'+
'for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec3 s=texture2D(t,v+vec2(float(i),float(j))*px).rgb;b2+=s;if(i>=-1&&i<=1&&j>=-1&&j<=1)b1+=s;}'+
'b1/=9.;b2/=25.;c=mix(c,b1,dn);c=c+sh*2.*(c-b2);c=cf*(c+br-.5)+.5;float g=dot(c,vec3(.299,.587,.114));c=g+(c-g)*sa;gl_FragColor=vec4(clamp(c,0.,1.),1.);}';
function initGL(){
  if(gl)return gl;if(glFail)return null;
  try{
    glc=document.createElement('canvas');gl=glc.getContext('webgl',{preserveDrawingBuffer:true});if(!gl)throw'nogl';
    const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
    const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw'link';gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    gltex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,gltex);
    [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([k,x])=>gl.texParameteri(gl.TEXTURE_2D,k,x));
    ['px','sh','dn','br','cf','sa'].forEach(n=>U[n]=gl.getUniformLocation(p,n));
    const t=gl.getUniformLocation(p,'t');gl.uniform1i(t,0);
  }catch(e){gl=null;glFail=true;$('hvid').textContent='Penajaman video tidak didukung di perangkat ini.';console.error(e)}
  return gl;
}
const fxOn=()=>+$('sharp').value||+$('den').value||+$('br').value||+$('ct').value||+$('sat').value;
function glFrame(v){
  if(!initGL())return null;
  const vw=v.videoWidth,vh=v.videoHeight,k=Math.min(1,1280/Math.max(vw,vh)),w=Math.round(vw*k),h=Math.round(vh*k);
  if(glc.width!==w||glc.height!==h){glc.width=w;glc.height=h}
  gl.viewport(0,0,w,h);gl.bindTexture(gl.TEXTURE_2D,gltex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v)}catch(e){return null}
  const ct=+$('ct').value*2.55;
  gl.uniform2f(U.px,1/vw,1/vh);gl.uniform1f(U.sh,+$('sharp').value/100);gl.uniform1f(U.dn,+$('den').value/100);
  gl.uniform1f(U.br,+$('br').value/100);gl.uniform1f(U.cf,(259*(ct+255))/(255*(259-ct)));gl.uniform1f(U.sa,1+ +$('sat').value/100);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return glc;
}

/* ---------- penajaman foto (WebGL, real time) ---------- */
function setPhotoSize(){const up=+$('up').value;let w=img.naturalWidth*up,h=img.naturalHeight*up;const k=Math.min(1,2400/Math.max(w,h));W=Math.round(w*k);H=Math.round(h*k)}
function photoGL(draft){
  if(!initGL())return false;
  const sc=draft?.5:1,w=Math.max(1,Math.round(W*sc)),h=Math.max(1,Math.round(H*sc));
  if(glc.width!==w||glc.height!==h){glc.width=w;glc.height=h}
  gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE0);
  if(!phTex){phTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,phTex);
    [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([k,x])=>gl.texParameteri(gl.TEXTURE_2D,k,x))}
  gl.bindTexture(gl.TEXTURE_2D,phTex);
  if(phSrc!==img){
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    let s=img;const mt=gl.getParameter(gl.MAX_TEXTURE_SIZE),m=Math.max(img.naturalWidth,img.naturalHeight);
    if(m>mt){const k=mt/m,c=document.createElement('canvas');c.width=Math.floor(img.naturalWidth*k);c.height=Math.floor(img.naturalHeight*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);s=c}
    try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s)}catch(e){return false}
    phSrc=img;
  }
  const ct=+$('ct').value*2.55;
  gl.uniform2f(U.px,1/w,1/h);gl.uniform1f(U.sh,+$('sharp').value/100);gl.uniform1f(U.dn,+$('den').value/100);
  gl.uniform1f(U.br,+$('br').value/100);gl.uniform1f(U.cf,(259*(ct+255))/(255*(259-ct)));gl.uniform1f(U.sa,1+ +$('sat').value/100);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return true;
}
function rebuildPhoto(){
  fxDirty=false;
  if(!proc||proc.width!==W||proc.height!==H){proc=document.createElement('canvas');proc.width=W;proc.height=H}
  const c=proc.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(fxOn()&&photoGL(fxDraft))c.drawImage(glc,0,0,W,H);else c.drawImage(img,0,0,W,H);
}
function photoChanged(draft){
  if(mode!=='foto'||!img)return;
  if(initGL()){fxDraft=!!draft;fxDirty=true;req()}
  else if(!draft)process();
}


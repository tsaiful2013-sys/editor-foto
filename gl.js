/* ---------- penajaman video (WebGL, real time) ---------- */
let gl=null,glc=null,gltex=null,glFail=false,lutTex=null,lutDirty=true;const U={};
const VS='attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const FS=['#ifdef GL_FRAGMENT_PRECISION_HIGH','precision highp float;','#else','precision mediump float;','#endif',
'varying vec2 v;uniform sampler2D t,lut;uniform vec2 px;uniform float sh,dn,br,cf,sa,hi,sd,vb,wm,tn,hu,bw,fd,vg,gr,ul;',
'const vec3 LW=vec3(.299,.587,.114);',
'void main(){vec3 c=texture2D(t,v).rgb,b1=vec3(0.),b2=vec3(0.);',
'for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec3 s=texture2D(t,v+vec2(float(i),float(j))*px).rgb;b2+=s;if(i>=-1&&i<=1&&j>=-1&&j<=1)b1+=s;}',
'b1/=9.;b2/=25.;c=mix(c,b1,dn);c=c+sh*2.*(c-b2);',
'c=cf*(c+br-.5)+.5;',
'float l=dot(c,LW);',
'c+=sd*.3*pow(clamp(1.-l,0.,1.),2.)+hi*.3*l*l;',
'c*=vec3(1.+wm*.12+tn*.04,1.-tn*.1,1.-wm*.12+tn*.04);',
'if(hu!=0.){float a=hu*3.14159/180.,cs=cos(a),sn=sin(a);',
'float Y=dot(c,LW),I=dot(c,vec3(.596,-.274,-.322)),Q=dot(c,vec3(.211,-.523,.312));',
'float I2=I*cs-Q*sn,Q2=I*sn+Q*cs;',
'c=vec3(Y+.956*I2+.621*Q2,Y-.272*I2-.647*Q2,Y-1.106*I2+1.703*Q2);}',
'l=dot(c,LW);float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));',
'float ks=sa+vb*(1.-clamp((mx-mn)*1.5,0.,1.));c=l+(c-l)*ks;',
'c=mix(c,vec3(dot(c,LW)),bw);',
'c=c*(1.-fd*.2)+fd*.1;',
'if(ul>.5){c=clamp(c,0.,1.);c=vec3(texture2D(lut,vec2(c.r*.99609+.00195,.5)).r,texture2D(lut,vec2(c.g*.99609+.00195,.5)).g,texture2D(lut,vec2(c.b*.99609+.00195,.5)).b);}',
'vec2 d=v-.5;c*=1.-vg*dot(d,d)*2.*.9;',
'float nz=fract(sin(dot(v*1000.,vec2(12.9898,78.233)))*43758.5453);c+=(nz-.5)*gr*.3;',
'gl_FragColor=vec4(clamp(c,0.,1.),1.);}'].join('\n');
function initGL(){
  if(gl)return gl;if(glFail)return null;
  try{
    glc=document.createElement('canvas');gl=glc.getContext('webgl',{preserveDrawingBuffer:true});if(!gl)throw'nogl';
    glc.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;glc=null;gltex=null;lutTex=null;lutDirty=true;if(window.jagaLog)jagaLog('webgl','Konteks WebGL hilang (biasanya karena memori penuh); dibuat ulang otomatis')},false);
    const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
    const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,VS));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw'link';gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    gltex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,gltex);
    [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([k,x])=>gl.texParameteri(gl.TEXTURE_2D,k,x));
    ['px','sh','dn','br','cf','sa','hi','sd','vb','wm','tn','hu','bw','fd','vg','gr','ul','lut'].forEach(n=>U[n]=gl.getUniformLocation(p,n));
    const t=gl.getUniformLocation(p,'t');gl.uniform1i(t,0);gl.uniform1i(U.lut,1);
    lutTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lutTex);
    [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(([k,x])=>gl.texParameteri(gl.TEXTURE_2D,k,x));
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(1024));gl.activeTexture(gl.TEXTURE0);
  }catch(e){gl=null;glFail=true;$('hvid').textContent='Penajaman video tidak didukung di perangkat ini.';console.error(e)}
  return gl;
}
const FXS=['sharp','den','br','ct','sat','hi','sd','vb','wm','tn','hu','bw','fd','vg','gr'],FXV=id=>+$(id).value;
const fxOn=()=>FXS.some(k=>FXV(k))||crvActive();
function uploadLut(){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,lutTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,1,0,gl.RGBA,gl.UNSIGNED_BYTE,crvLut());gl.activeTexture(gl.TEXTURE0);lutDirty=false}
function setFxU(pw,ph){
  const ct=FXV('ct')*2.55;
  gl.uniform2f(U.px,pw,ph);gl.uniform1f(U.sh,FXV('sharp')/100);gl.uniform1f(U.dn,FXV('den')/100);
  gl.uniform1f(U.br,FXV('br')/100);gl.uniform1f(U.cf,(259*(ct+255))/(255*(259-ct)));gl.uniform1f(U.sa,1+FXV('sat')/100);
  ['hi','sd','vb','wm','tn','bw','fd','vg','gr'].forEach(k=>gl.uniform1f(U[k],FXV(k)/100));
  gl.uniform1f(U.hu,FXV('hu'));
  const u=crvActive();gl.uniform1f(U.ul,u?1:0);if(u&&lutDirty)uploadLut();
}
function glFrame(v){
  if(gl&&gl.isContextLost&&gl.isContextLost()){gl=null;glc=null;gltex=null;lutTex=null;lutDirty=true;if(window.jagaLog)jagaLog('webgl','Konteks WebGL hilang (biasanya karena memori penuh); dibuat ulang otomatis')}
  if(!initGL())return null;
  const vw=v.videoWidth,vh=v.videoHeight,k=Math.min(1,1280/Math.max(vw,vh)),w=Math.round(vw*k),h=Math.round(vh*k);
  if(glc.width!==w||glc.height!==h){glc.width=w;glc.height=h}
  gl.viewport(0,0,w,h);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,gltex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v.dr||v)}catch(e){return null}
  setFxU(1/vw,1/vh);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(gl.isContextLost&&gl.isContextLost())return null;return glc;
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
  setFxU(1/w,1/h);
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


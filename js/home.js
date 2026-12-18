{
  const nav = document.querySelector('nav');
  const menu = nav.querySelector('.nav-toggle');
  const narrow = window.matchMedia('(max-width:920px)');
  function setMenu(open){
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  }
  menu.hidden = false;
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!nav.contains(event.target) || event.target.closest('a')) setMenu(false);
  });
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false);
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true'){
      setMenu(false);
      menu.focus();
    }
  });
  narrow.addEventListener('change', () => setMenu(false));
}


{
  const links = [...document.querySelectorAll('nav a[href^="#"]')];
  const sections = links.map(link => document.querySelector(link.hash));
  let current;
  function updateLocation() {
    // The final section can be too short to reach the top of the viewport.
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const marker = Math.max(96, window.innerHeight * 0.32);
    let index = sections.length - 1;
    if (!bottom) {
      while (index > 0 && sections[index].getBoundingClientRect().top > marker) index--;
    }
    const next = links[index];
    if (next === current) return;
    current?.removeAttribute('aria-current');
    next.setAttribute('aria-current', 'location');
    current = next;
  }
  window.addEventListener('scroll', updateLocation, {passive:true});
  window.addEventListener('resize', updateLocation);
  window.addEventListener('pageshow', updateLocation);
  new ResizeObserver(updateLocation).observe(document.body);
  updateLocation();
}

const preference=matchMedia('(prefers-reduced-motion: reduce)');
const motionButton=document.getElementById('motion');
let paused=preference.matches;
try{
 if(localStorage.getItem('motion-paused')==='true')paused=true;
}catch{}
function setPaused(value){
 paused=value;
 document.documentElement.classList.toggle('paused',paused);
 const label=paused?'Enable motion':'Pause motion';
 motionButton.querySelector('span').textContent=label;
 motionButton.hidden=false;
 document.dispatchEvent(new Event('motionchange'));
}
setPaused(paused);
motionButton.addEventListener('click',()=>{
 setPaused(!paused);
 try{localStorage.setItem('motion-paused',String(paused))}catch{}
});
preference.addEventListener('change',e=>{if(e.matches)setPaused(true)});
document.addEventListener('motionchange',restartIdle);
// Procedural rotunda. All the geometry is illustrative.
const scan = document.querySelector('#scan'), ctx = scan.getContext('2d');
let seed=128;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const TAU=Math.PI*2, pts=[];
function dot(x,y,z,v,w=1){
 const noise=0.008+(rnd()<0.033?rnd()*.26:0);
 pts.push([x+noise*(rnd()-.5),y+noise*(rnd()-.5),z+noise*(rnd()-.5),v*(.27+.73*rnd()),w]);
}
function lathe(r,y,h,n,gain,ox=0,oz=0,windowed=false){
 for(let i=0;i<n;i++){
  let a=TAU*rnd(),t=rnd(),u=(a*16/TAU)%1-.5;
  if(windowed && (Math.abs(u)<.21 && t>.09 && t<.54+.16*Math.sqrt(1-(u/.21)**2) || (Math.abs(u)<.17 && t>.77 && t<.92)))continue;
  let rad=typeof r==='number'?r:r(t);
  dot(ox+rad*Math.cos(a),y+h*t,oz+rad*Math.sin(a),gain*(windowed && (Math.abs(u)>.41 || t%0.085<.01)?1.8:1));
 }
}
function ring(r,y,v=1.25,n=650){lathe(r,y,.005,n,v)}
// Plinth, rusticated lower walls and main drum.
for(let i=0;i<5;i++){ring(1.13-i*.029,i*.029);lathe(1.13-i*.029,i*.029,.029,400,.48)}
lathe(1,.14,.55,12500,.7,0,0,true);
for(let i=0;i<8;i++)ring(1.01,.14+i*.071,.7,400);
lathe(.925,.7,.91,16500,.72,0,0,true);
for(let [r,y] of [[1.055,.68],[1.065,.72],[1,.76],[1,1.4],[1.015,1.56],[1.063,1.6],[1.06,1.64],[1,1.69],[1,1.79],[.84,1.82]])ring(r,y);
for(let i=0;i<16;i++){
 let a=i*TAU/16;
 for(let side of [-1,1]){
  let x=.98*Math.cos(a+side*.048),z=.98*Math.sin(a+side*.048);
  lathe(t=>.038-.009*t,.75,.76,540,1.35,x,z);
  for(let y of [.76,.8,1.5,1.54])lathe(.046,y,.022,78,1.6,x,z);
 }
 for(let j=0;j<7;j++){
  const b=a+j*TAU/112;
  lathe(.01,1.69,.1,26,1.2,.99*Math.cos(b),.99*Math.sin(b));
 }
 // Window arches and cornices.
 for(let j=0;j<175;j++){
  let b=a+Math.PI/16+.098*Math.cos(TAU*j/175);
  let h=1.19+.155*Math.abs(Math.sin(TAU*j/175));
  dot(.945*Math.cos(b),h,.945*Math.sin(b),1.38);
 }
}
lathe(.82,1.8,.18,2600,.7,0,0,true);
ring(.84,1.97);ring(.85,2);
for(let i=0;i<19000;i++){
 const a=TAU*rnd(),t=rnd()*1.37,r=.83*Math.cos(t),rib=(a*16/TAU)%1<.05;
 dot((r+(rib?.012:0))*Math.cos(a),2+.76*Math.sin(t),(r+(rib?.012:0))*Math.sin(a),rib?1.8:.76);
}
ring(.19,2.75,1.3,230);lathe(.14,2.75,.18,890,1.08);
ring(.165,2.93,1.3,170);lathe(t=>.164*Math.cos(t*1.57),2.94,.12,600,1.4);
lathe(.008,3.05,.21,94,1.9);
for(let i=0;i<16500;i++){
 let a=rnd()*TAU,r=1.07+1.22*Math.pow(rnd(),1.5);
 let x=r*Math.cos(a),z=r*Math.sin(a);
 dot(x,(rnd()-.5)*.025,z,Math.max(0,2.22-r)*(.25+(Math.abs((x*4)%1)<.05||Math.abs((z*4)%1)<.05?.85:.18)));
}
let angle=.22,tilt=.24,spin=0;
const figure=scan.parentElement;
function moveCamera(progress,travel){
 const nextSpin=progress*Math.PI*.66;
 const exit=innerWidth-figure.getBoundingClientRect().left+8;
 // Rotate the model in 3D before accelerating its departure to the right.
 const offset=exit*progress*progress;
 const drift=Math.min(travel*.2,innerWidth>920?46:18);
 scan.style.transform=progress===0?'none':
   'translate3d('+offset+'px,'+drift+'px,0)';
 scan.style.visibility=progress===1?'hidden':'visible';
 if(nextSpin!==spin){
   spin=nextSpin;
   if(progress<1) draw();
 }
}
let buffer;
const gradient=[[116,176,242],[78,235,222],[237,245,224],[255,214,157]];
function draw(){
 let d=Math.min(devicePixelRatio,2),s=Math.round(scan.clientWidth*d);
 if(scan.width!==s){scan.width=s;scan.height=Math.round(s*.88)}
 const h=scan.height,k=s*.225,c=Math.cos(angle+spin),b=Math.sin(angle+spin);
 const pitch=tilt+.12*Math.sin(spin),ct=Math.cos(pitch),st=Math.sin(pitch);
 if(!buffer || buffer.width!==s || buffer.height!==h) buffer=ctx.createImageData(s,h);
 const pixels=buffer.data;
 pixels.fill(0);
 for(let n=0;n<pts.length;n++){
  const point=pts[n],x=point[0],y=point[1],z=point[2],l=point[3];
  const X=x*c-z*b,Z=x*b+z*c;
  const u=Math.round(s*.5+k*X),v=Math.round(h*.5-k*((y-1.49)*ct-Z*st));
  if(u<0||v<0||u>=s-2||v>=h-2)continue;
  const lit=Math.max(0,Math.min(1, .52-X*.32+Z*.16));
  const color=gradient[Math.min(3,Math.floor(lit*3.45))];
  const alpha=Math.min(255,l*(Z<-.12?46:122+lit*128)*(1.03+Z*.16));
  if(alpha<6)continue;
  let j=4*(u+v*s);
  for(let i=0;i<(d>1.3?4:1);i++){
   let m=j+4*((i%2)+(i>1?s:0));
   if(pixels[m+3]<alpha){
    pixels[m]=color[0];pixels[m+1]=color[1];pixels[m+2]=color[2];pixels[m+3]=alpha;
   }
  }
 }
 ctx.putImageData(buffer,0,0);
}
let start,frame;
function render(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
let idleFrame=0,previous=0,resumeAfter=0;
function rotateIdle(now){
 idleFrame=0;
 if(paused || document.hidden || window.scrollY>0 || start || scan===document.activeElement) return;
 if(now>=resumeAfter && now-previous>=40){
   angle+=Math.min(65,now-previous)*.000095;
   previous=now;
   draw();
 }
 idleFrame=requestAnimationFrame(rotateIdle);
}
function restartIdle(){
 cancelAnimationFrame(idleFrame);
 previous=performance.now();
 resumeAfter=previous+1500;
 idleFrame=requestAnimationFrame(rotateIdle);
}
scan.onpointerdown=e=>{start=[e.clientX,e.clientY,angle,tilt];scan.setPointerCapture(e.pointerId)};
scan.onpointermove=e=>{if(start){angle=start[2]+(e.clientX-start[0])*.009;tilt=Math.min(.65,Math.max(.03,start[3]+(e.clientY-start[1])*.004));render()}};
scan.onpointerup=e=>{
 if(start && Math.hypot(e.clientX-start[0],e.clientY-start[1])<5){
   angle+=e.offsetX<scan.clientWidth/2?-.16:.16;
   render();
 }
};
scan.onlostpointercapture=()=>{start=null;restartIdle()};
scan.onblur=restartIdle;
scan.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='Home'){angle=.22;tilt=.24;}
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowLeft'?-.12:.12;
 else tilt=Math.max(.03,Math.min(.65,tilt+(e.key==='ArrowUp'?.06:-.06)));
 render();
};
document.addEventListener('visibilitychange',restartIdle);
window.addEventListener('scroll',()=>{if(window.scrollY<=0)restartIdle()},{passive:true});
new ResizeObserver(render).observe(scan);render();
restartIdle();
/* =========================================================================
   Stable-fluids solver (WebGL2). Navier–Stokes via advection + vorticity
   confinement + Jacobi pressure projection. Adapted, compact implementation.
   ========================================================================= */
(function(){
  const canvas = document.getElementById('airflow');
  const scene = canvas.parentElement;
  const hero = document.querySelector('.hero');
  const contrast = matchMedia('(prefers-contrast: more), (forced-colors: active)');
  let distance = 0;
  let startFrame = null, active = false, simulate = null;
  function position() {
    startFrame = null;
    distance = Math.max(0,window.scrollY);
    const duration = Math.min(430,hero.offsetHeight*.62);
    const t = Math.min(1, distance/duration);
    const fade = t*t*(3-2*t);
    moveCamera(paused ? 0 : t, Math.min(distance,duration));
    hero.style.setProperty('--glow',1-fade);
    scene.style.opacity = fade;
    const play = !document.hidden && !paused && !contrast.matches && distance > 0;
    if (play === active) return;
    active = play;
    if (active && !simulate) simulate = createFlow();
    if (simulate) simulate(active);
  }
  function schedule() {
    if (startFrame===null) startFrame=requestAnimationFrame(position);
  }
  document.addEventListener('visibilitychange',position);
  document.addEventListener('motionchange',position);
  contrast.addEventListener('change',position);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  new ResizeObserver(schedule).observe(document.body);
  schedule();

  function createFlow(){
  const config = {
    SIM_RESOLUTION: 140,
    DYE_RESOLUTION: 1024,
    DENSITY_DISSIPATION: 1.4,
    VELOCITY_DISSIPATION: 0.28,
    PRESSURE: 0.8,
    PRESSURE_ITERATIONS: 20,
    CURL: 26,
    SPLAT_RADIUS: 0.24,
    SPLAT_FORCE: 6200,
    FLOW: 43,           // steady upward drift so the car reads as moving through fluid
    PAN_PER_SCREEN: 0.55, // how far the fluid world pans per screen-height of scroll
    CAR_EMIT: 0.05      // how strongly the car edge stirs the fluid (like the cursor)
  };

  const carOn = true;
  let pan = 0, lastPan = 0;
  function fail(reason){
    canvas.hidden=true;
    console.debug('[airflow]',reason);
    return () => {};
  }
  const gl = canvas.getContext('webgl2', {alpha:true, depth:false, stencil:false, antialias:false, preserveDrawingBuffer:false});
  if (!gl){ return fail('no webgl2'); }
  const ext = {
    colorBufferFloat: gl.getExtension('EXT_color_buffer_float'),
    halfFloatLinear: gl.getExtension('OES_texture_float_linear')
  };
  if (!ext.colorBufferFloat){ return fail('no EXT_color_buffer_float'); }

  const texType = gl.HALF_FLOAT;
  const filtering = ext.halfFloatLinear ? gl.LINEAR : gl.NEAREST;

  /* ---- shaders ---- */
  const baseVertex = `
    precision highp float;
    attribute vec2 aPosition;
    varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
    uniform vec2 texelSize;
    void main(){
      vUv = aPosition*0.5+0.5;
      vL = vUv - vec2(texelSize.x,0.0);
      vR = vUv + vec2(texelSize.x,0.0);
      vT = vUv + vec2(0.0,texelSize.y);
      vB = vUv - vec2(0.0,texelSize.y);
      gl_Position = vec4(aPosition,0.0,1.0);
    }`;

  const clearShader = `
    precision mediump float; precision mediump sampler2D;
    varying vec2 vUv; uniform sampler2D uTexture; uniform float value;
    void main(){ gl_FragColor = value * texture2D(uTexture, vUv); }`;

  const displayShader = `
    precision highp float; precision highp sampler2D;
    varying vec2 vUv; uniform sampler2D uTexture; uniform sampler2D uMask;
    uniform float uCarOn; uniform float uPan;
    void main(){
      // fluid is a wrapping world panned vertically by scroll; car stays fixed on screen
      vec3 c = texture2D(uTexture, vec2(vUv.x, fract(vUv.y + uPan))).rgb;
      // gentle tone curve so glow stays rich but not blown out
      c = c / (c + vec3(0.55)) * 0.67;
      if(uCarOn > 0.5){
        float solid = texture2D(uMask, vUv).r;          // car mask in fixed screen space
        float s = smoothstep(0.42, 0.58, solid);         // anti-aliased (smooth) edge
        c = mix(c, vec3(0.0), s);                         // solid black car
      }
      gl_FragColor = vec4(c, 1.0);
    }`;

  const boundaryShader = `
    precision highp float; precision highp sampler2D;
    varying vec2 vUv; uniform sampler2D uVelocity; uniform sampler2D uMask;
    uniform float flow; uniform float dt; uniform float uPan;
    void main(){
      // obstacle lives in the panned world so it stays under the on-screen car
      float solid = texture2D(uMask, vec2(vUv.x, fract(vUv.y - uPan))).r;
      float m = 1.0 - step(0.5, solid);   // hard: 0 inside car, 1 in fluid
      vec2 v = texture2D(uVelocity, vUv).xy;
      v += vec2(0.0, flow*dt);   // steady upward drift
      v *= m;                    // zero velocity inside the car so flow deflects around it
      gl_FragColor = vec4(v, 0.0, 1.0);
    }`;

  // physically block the dye inside the car so ink piles/parts around it
  const dyeMaskShader = `
    precision highp float; precision highp sampler2D;
    varying vec2 vUv; uniform sampler2D uTexture; uniform sampler2D uMask; uniform float uPan;
    void main(){
      float solid = texture2D(uMask, vec2(vUv.x, fract(vUv.y - uPan))).r;
      float m = 1.0 - step(0.5, solid);
      gl_FragColor = texture2D(uTexture, vUv) * m;
    }`;

  const splatShader = `
    precision highp float; precision highp sampler2D;
    varying vec2 vUv; uniform sampler2D uTarget; uniform float aspectRatio;
    uniform vec3 color; uniform vec2 point; uniform float radius;
    void main(){
      vec2 p = vUv - point.xy; p.x *= aspectRatio;
      vec3 splat = exp(-dot(p,p)/radius) * color;
      vec3 base = texture2D(uTarget, vUv).xyz;
      gl_FragColor = vec4(base+splat, 1.0);
    }`;

  const advectionShader = `
    precision highp float; precision highp sampler2D;
    varying vec2 vUv;
    uniform sampler2D uVelocity; uniform sampler2D uSource;
    uniform vec2 texelSize; uniform vec2 dyeTexelSize;
    uniform float dt; uniform float dissipation;
    vec4 bilerp(sampler2D sam, vec2 uv, vec2 tsize){
      vec2 st = uv/tsize - 0.5; vec2 iuv = floor(st); vec2 fuv = fract(st);
      vec4 a=texture2D(sam,(iuv+vec2(0.5,0.5))*tsize);
      vec4 b=texture2D(sam,(iuv+vec2(1.5,0.5))*tsize);
      vec4 c=texture2D(sam,(iuv+vec2(0.5,1.5))*tsize);
      vec4 d=texture2D(sam,(iuv+vec2(1.5,1.5))*tsize);
      return mix(mix(a,b,fuv.x),mix(c,d,fuv.x),fuv.y);
    }
    void main(){
    #ifdef MANUAL_FILTERING
      vec2 coord = vUv - dt*bilerp(uVelocity,vUv,texelSize).xy*texelSize;
      vec4 result = bilerp(uSource,coord,dyeTexelSize);
    #else
      vec2 coord = vUv - dt*texture2D(uVelocity,vUv).xy*texelSize;
      vec4 result = texture2D(uSource,coord);
    #endif
      float decay = 1.0 + dissipation*dt;
      gl_FragColor = result/decay;
    }`;

  const divergenceShader = `
    precision mediump float; precision mediump sampler2D;
    varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
    uniform sampler2D uVelocity;
    void main(){
      float L=texture2D(uVelocity,vL).x;
      float R=texture2D(uVelocity,vR).x;
      float T=texture2D(uVelocity,vT).y;
      float B=texture2D(uVelocity,vB).y;
      vec2 C=texture2D(uVelocity,vUv).xy;
      if(vL.x<0.0){L=-C.x;}
      if(vR.x>1.0){R=-C.x;}
      // vertical axis is periodic (the fluid world wraps), so no top/bottom wall
      float div=0.5*(R-L+T-B);
      gl_FragColor=vec4(div,0.0,0.0,1.0);
    }`;

  const curlShader = `
    precision mediump float; precision mediump sampler2D;
    varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
    uniform sampler2D uVelocity;
    void main(){
      float L=texture2D(uVelocity,vL).y;
      float R=texture2D(uVelocity,vR).y;
      float T=texture2D(uVelocity,vT).x;
      float B=texture2D(uVelocity,vB).x;
      float vorticity=R-L-T+B;
      gl_FragColor=vec4(0.5*vorticity,0.0,0.0,1.0);
    }`;

  const vorticityShader = `
    precision highp float; precision highp sampler2D;
    varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
    uniform sampler2D uVelocity; uniform sampler2D uCurl;
    uniform float curl; uniform float dt;
    void main(){
      float L=texture2D(uCurl,vL).x;
      float R=texture2D(uCurl,vR).x;
      float T=texture2D(uCurl,vT).x;
      float B=texture2D(uCurl,vB).x;
      float C=texture2D(uCurl,vUv).x;
      vec2 force=0.5*vec2(abs(T)-abs(B),abs(R)-abs(L));
      force/=length(force)+0.0001;
      force*=curl*C; force.y*=-1.0;
      vec2 vel=texture2D(uVelocity,vUv).xy;
      vel+=force*dt; vel=min(max(vel,-1000.0),1000.0);
      gl_FragColor=vec4(vel,0.0,1.0);
    }`;

  const pressureShader = `
    precision mediump float; precision mediump sampler2D;
    varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
    uniform sampler2D uPressure; uniform sampler2D uDivergence;
    void main(){
      float L=texture2D(uPressure,vL).x;
      float R=texture2D(uPressure,vR).x;
      float T=texture2D(uPressure,vT).x;
      float B=texture2D(uPressure,vB).x;
      float divergence=texture2D(uDivergence,vUv).x;
      float pressure=(L+R+B+T-divergence)*0.25;
      gl_FragColor=vec4(pressure,0.0,0.0,1.0);
    }`;

  const gradientSubtractShader = `
    precision mediump float; precision mediump sampler2D;
    varying vec2 vUv; varying vec2 vL; varying vec2 vR; varying vec2 vT; varying vec2 vB;
    uniform sampler2D uPressure; uniform sampler2D uVelocity;
    void main(){
      float L=texture2D(uPressure,vL).x;
      float R=texture2D(uPressure,vR).x;
      float T=texture2D(uPressure,vT).x;
      float B=texture2D(uPressure,vB).x;
      vec2 velocity=texture2D(uVelocity,vUv).xy;
      velocity.xy-=vec2(R-L,T-B);
      gl_FragColor=vec4(velocity,0.0,1.0);
    }`;

  /* ---- gl helpers ---- */
  function compile(type, src){
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)){
      console.error(gl.getShaderInfoLog(s)); return null;
    }
    return s;
  }
  function program(vsSrc, fsSrc){
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, fs);
    gl.bindAttribLocation(p, 0, 'aPosition');
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p, gl.LINK_STATUS)){ console.error(gl.getProgramInfoLog(p)); return null; }
    const uniforms = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for(let i=0;i<n;i++){ const name = gl.getActiveUniform(p,i).name; uniforms[name]=gl.getUniformLocation(p,name); }
    return {program:p, uniforms};
  }

  const vertSrc = baseVertex;
  const advSrc = ext.halfFloatLinear ? advectionShader : ('#define MANUAL_FILTERING\n'+advectionShader);

  const progs = {
    clear: program(vertSrc, clearShader),
    display: program(vertSrc, displayShader),
    splat: program(vertSrc, splatShader),
    advection: program(vertSrc, advSrc),
    divergence: program(vertSrc, divergenceShader),
    curl: program(vertSrc, curlShader),
    vorticity: program(vertSrc, vorticityShader),
    pressure: program(vertSrc, pressureShader),
    gradient: program(vertSrc, gradientSubtractShader),
    boundary: program(vertSrc, boundaryShader),
    dyeMask: program(vertSrc, dyeMaskShader)
  };
  for(const k in progs){ if(!progs[k]){ return fail('shader compile failed: '+k); } }

  /* fullscreen quad */
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, -1,1, 1,1, 1,-1]), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0,1,2, 0,2,3]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  function blit(target){
    if(target==null){ gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER,null); }
    else { gl.viewport(0,0,target.width,target.height); gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo); }
    gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
  }

  function createFBO(w,h,internal,format,type,param){
    gl.activeTexture(gl.TEXTURE0);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0,0,w,h); gl.clear(gl.COLOR_BUFFER_BIT);
    return { tex, fbo, width:w, height:h, texelSizeX:1/w, texelSizeY:1/h,
      attach(id){ gl.activeTexture(gl.TEXTURE0+id); gl.bindTexture(gl.TEXTURE_2D, tex); return id; } };
  }
  function createDoubleFBO(w,h,internal,format,type,param){
    let fbo1 = createFBO(w,h,internal,format,type,param);
    let fbo2 = createFBO(w,h,internal,format,type,param);
    return {
      width:w, height:h, texelSizeX:1/w, texelSizeY:1/h,
      get read(){return fbo1;}, set read(v){fbo1=v;},
      get write(){return fbo2;}, set write(v){fbo2=v;},
      swap(){ const t=fbo1; fbo1=fbo2; fbo2=t; }
    };
  }

  let dye, velocity, divergence, curl, pressure;
  const RGBA = gl.RGBA16F, RG = gl.RG16F, R = gl.R16F;

  function getResolution(res){
    let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
    if(aspect < 1) aspect = 1/aspect;
    const min = Math.round(res), max = Math.round(res*aspect);
    return gl.drawingBufferWidth > gl.drawingBufferHeight ? {width:max, height:min} : {width:min, height:max};
  }

  // copy one FBO's contents into another (rescales), so the field survives a resize
  function copyTo(src, dst){
    const p = progs.clear; gl.useProgram(p.program);
    gl.uniform1i(p.uniforms.uTexture, src.attach(0));
    gl.uniform1f(p.uniforms.value, 1.0);
    blit(dst);
  }

  // wrap a double-FBO's textures vertically (REPEAT on T) for the toroidal pan
  function setVerticalRepeat(dbl){
    [dbl.read, dbl.write].forEach(function(f){
      gl.bindTexture(gl.TEXTURE_2D, f.tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    });
  }

  function release(...targets){
    for(const t of targets) if(t){gl.deleteTexture(t.tex);gl.deleteFramebuffer(t.fbo);}
  }
  function initFramebuffers(){
    const simRes = getResolution(config.SIM_RESOLUTION);
    const dyeRes = getResolution(config.DYE_RESOLUTION);
    const oldDye = dye, oldVel = velocity;
    dye      = createDoubleFBO(dyeRes.width, dyeRes.height, RGBA, gl.RGBA, texType, filtering);
    velocity = createDoubleFBO(simRes.width, simRes.height, RG, gl.RG, texType, filtering);
    // wrap vertically so the world is a seamless torus the scroll can pan through
    setVerticalRepeat(dye); setVerticalRepeat(velocity);
    // preserve the existing ink/velocity across a resize instead of clearing to black
    if(oldDye) copyTo(oldDye.read, dye.read);
    if(oldVel) copyTo(oldVel.read, velocity.read);
    release(oldDye?.read,oldDye?.write,oldVel?.read,oldVel?.write,
            divergence,curl,pressure?.read,pressure?.write);
    divergence = createFBO(simRes.width, simRes.height, R, gl.RED, texType, gl.NEAREST);
    curl       = createFBO(simRes.width, simRes.height, R, gl.RED, texType, gl.NEAREST);
    pressure   = createDoubleFBO(simRes.width, simRes.height, R, gl.RED, texType, gl.NEAREST);
    setVerticalRepeat(pressure);   // periodic pressure solve -> no seam at the wrap
  }

  function resizeCanvas(){
    const w = Math.floor(canvas.clientWidth * Math.min(window.devicePixelRatio||1, 1.5));
    const h = Math.floor(canvas.clientHeight * Math.min(window.devicePixelRatio||1, 1.5));
    if(canvas.width!==w || canvas.height!==h){ canvas.width=w; canvas.height=h; return true; }
    return false;
  }

  /* ---- optional decorative obstacle mask ---- */
  let carMaskTex = null;
  let carMaskHasImage = false;          // becomes true once the image is baked into the mask
  let carEmitPts = [];                  // perimeter points (screen-normalised) the car stirs from
  const carImg = new Image();
  carImg.src = 'data:image/png;base64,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';
  function buildCarMask(){
    const cw = Math.max(160, canvas.width);
    const chh = Math.max(160, canvas.height);
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = chh;
    const x2d = cv.getContext('2d');
    x2d.clearRect(0,0,cw,chh);
    // Pre-baked mask (white shape on black).
    // Drawn centred and scaled; .r channel reads 1 inside the car, 0 elsewhere.
    // Until the image has decoded the mask stays empty (no car drawn).
    if(carImg.naturalWidth > 0){
      const dw = Math.min(cw, chh * carImg.width / carImg.height);
      const dh = dw * (carImg.height / carImg.width);  // car length -> vertical extent
      x2d.fillStyle = '#000';
      x2d.fillRect(0,0,cw,chh);
      x2d.imageSmoothingEnabled = true;
      x2d.drawImage(carImg, cw/2 - dw/2, chh/2 - dh/2, dw, dh);   // crisp, no blur

      // collect perimeter points (fluid pixels touching the car) for car-driven stirring
      carEmitPts = [];
      try {
        const data = x2d.getImageData(0,0,cw,chh).data;
        const rAt = (px,py)=> data[(py*cw+px)*4];
        const stp = Math.max(2, Math.round(chh/240));
        for(let py=stp; py<chh-stp; py+=stp){
          for(let px=stp; px<cw-stp; px+=stp){
            if(rAt(px,py) < 128 &&
              (rAt(px+stp,py)>=128 || rAt(px-stp,py)>=128 || rAt(px,py+stp)>=128 || rAt(px,py-stp)>=128)){
              carEmitPts.push({ u: px/cw, v: 1 - py/chh });   // screen-normalised, v up
            }
          }
        }
      } catch(e){ carEmitPts = []; }
    }
    if(!carMaskTex) carMaskTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, carMaskTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  resizeCanvas();
  initFramebuffers();
  buildCarMask();

  /* ---- color: a CFD-style pressure palette (cool blues → teal, rare warm) ---- */
  function HSVtoRGB(h,s,v){
    let r,g,b; const i=Math.floor(h*6), f=h*6-i, p=v*(1-s), q=v*(1-f*s), t=v*(1-(1-f)*s);
    switch(i%6){case 0:r=v,g=t,b=p;break;case 1:r=q,g=v,b=p;break;case 2:r=p,g=v,b=t;break;
      case 3:r=p,g=q,b=v;break;case 4:r=t,g=p,b=v;break;case 5:r=v,g=p,b=q;break;}
    return {r,g,b};
  }
  function fieldColor(){
    // hue weighted toward 0.50–0.58 (cyan/teal/blue), occasional amber
    let hue, sat=0.85, val=1.0;
    const roll = Math.random();
    if(roll < 0.05){ hue = 0.08 + Math.random()*0.04; sat=0.9; }      // amber
    else if(roll < 0.62){ hue = 0.46 + Math.random()*0.06; }            // teal/cyan
    else { hue = 0.55 + Math.random()*0.07; }                          // blue
    const c = HSVtoRGB(hue, sat, val);
    c.r*=0.16; c.g*=0.16; c.b*=0.16;
    return c;
  }

  function correctRadius(radius){
    const aspect = canvas.width/canvas.height;
    if(aspect>1) radius*=aspect;
    return radius;
  }

  function splat(x,y,dx,dy,color){
    const p = progs.splat; gl.useProgram(p.program);
    gl.uniform1i(p.uniforms.uTarget, velocity.read.attach(0));
    gl.uniform1f(p.uniforms.aspectRatio, canvas.width/canvas.height);
    gl.uniform2f(p.uniforms.point, x, y);
    gl.uniform3f(p.uniforms.color, dx, dy, 0.0);
    gl.uniform1f(p.uniforms.radius, correctRadius(config.SPLAT_RADIUS/100));
    blit(velocity.write); velocity.swap();

    gl.uniform1i(p.uniforms.uTarget, dye.read.attach(0));
    gl.uniform3f(p.uniforms.color, color.r, color.g, color.b);
    blit(dye.write); dye.swap();
  }

  /* pointer */
  const pointer = { x:0, y:0, dx:0, dy:0, down:false, moved:false, color:fieldColor() };
  function updatePointer(px,py){
    const x = px/canvas.clientWidth;
    const y = 1 - py/canvas.clientHeight;
    pointer.dx = (x - pointer.x) * config.SPLAT_FORCE * 0.55;
    pointer.dy = (y - pointer.y) * config.SPLAT_FORCE * 0.55;
    pointer.x = x; pointer.y = y;
    pointer.moved = Math.abs(pointer.dx) > 0 || Math.abs(pointer.dy) > 0;
  }
  window.addEventListener('pointermove', e=>{
    if(!active) return;
    const r=canvas.getBoundingClientRect();
    const x=e.clientX-r.left, y=e.clientY-r.top;
    if(!pointer.init){pointer.init=true; pointer.x=x/r.width; pointer.y=1-y/r.height;return;}
    updatePointer(x,y);
    pointer.color=fieldColor();
  }, {passive:true});
  document.addEventListener('pointerleave',()=>pointer.init=false);

  /* ---- sim step ---- */
  let lastTime = Date.now();
  function step(dt){
    gl.disable(gl.BLEND);

    // curl
    let p = progs.curl; gl.useProgram(p.program);
    gl.uniform2f(p.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    blit(curl);

    // vorticity
    p = progs.vorticity; gl.useProgram(p.program);
    gl.uniform2f(p.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(p.uniforms.uCurl, curl.attach(1));
    gl.uniform1f(p.uniforms.curl, config.CURL);
    gl.uniform1f(p.uniforms.dt, dt);
    blit(velocity.write); velocity.swap();

    // divergence
    p = progs.divergence; gl.useProgram(p.program);
    gl.uniform2f(p.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    blit(divergence);

    // clear pressure (dissipate)
    p = progs.clear; gl.useProgram(p.program);
    gl.uniform1i(p.uniforms.uTexture, pressure.read.attach(0));
    gl.uniform1f(p.uniforms.value, config.PRESSURE);
    blit(pressure.write); pressure.swap();

    // pressure jacobi
    p = progs.pressure; gl.useProgram(p.program);
    gl.uniform2f(p.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(p.uniforms.uDivergence, divergence.attach(0));
    for(let i=0;i<config.PRESSURE_ITERATIONS;i++){
      gl.uniform1i(p.uniforms.uPressure, pressure.read.attach(1));
      blit(pressure.write); pressure.swap();
    }

    // gradient subtract
    p = progs.gradient; gl.useProgram(p.program);
    gl.uniform2f(p.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(p.uniforms.uPressure, pressure.read.attach(0));
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(1));
    blit(velocity.write); velocity.swap();

    // car obstacle + steady upward drift (toggleable)
    if(carOn){
      p = progs.boundary; gl.useProgram(p.program);
      gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, carMaskTex);
      gl.uniform1i(p.uniforms.uMask, 1);
      gl.uniform1f(p.uniforms.flow, config.FLOW);
      gl.uniform1f(p.uniforms.dt, dt);
      gl.uniform1f(p.uniforms.uPan, pan);
      blit(velocity.write); velocity.swap();
    }

    // advect velocity
    p = progs.advection; gl.useProgram(p.program);
    gl.uniform2f(p.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    if(!ext.halfFloatLinear) gl.uniform2f(p.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(p.uniforms.uSource, velocity.read.attach(0));
    gl.uniform1f(p.uniforms.dt, dt);
    gl.uniform1f(p.uniforms.dissipation, config.VELOCITY_DISSIPATION);
    blit(velocity.write); velocity.swap();

    // advect dye
    gl.uniform2f(p.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
    if(!ext.halfFloatLinear) gl.uniform2f(p.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
    gl.uniform1i(p.uniforms.uVelocity, velocity.read.attach(0));
    gl.uniform1i(p.uniforms.uSource, dye.read.attach(1));
    gl.uniform1f(p.uniforms.dissipation, config.DENSITY_DISSIPATION);
    blit(dye.write); dye.swap();

    // block dye inside the car so ink visibly piles and parts around it
    if(carOn){
      p = progs.dyeMask; gl.useProgram(p.program);
      gl.uniform1i(p.uniforms.uTexture, dye.read.attach(0));
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, carMaskTex);
      gl.uniform1i(p.uniforms.uMask, 1);
      gl.uniform1f(p.uniforms.uPan, pan);
      blit(dye.write); dye.swap();
    }
  }

  function render(){
    gl.disable(gl.BLEND);
    const p = progs.display; gl.useProgram(p.program);
    gl.uniform1i(p.uniforms.uTexture, dye.read.attach(0));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, carMaskTex);
    gl.uniform1i(p.uniforms.uMask, 1);
    gl.uniform1f(p.uniforms.uCarOn, carOn ? 1.0 : 0.0);
    gl.uniform1f(p.uniforms.uPan, pan);
    blit(null);
  }

  function applyPointer(){
    if(pointer.moved){
      pointer.moved = false;
      // map the cursor's screen position into the panned world so the splat lands under it
      // (positive modulo so it stays in [0,1) for any pan, including negative)
      const wy = (((pointer.y + pan) % 1) + 1) % 1;
      splat(pointer.x, wy, pointer.dx, pointer.dy, pointer.color);
    }
  }

  /* the car stirs the fluid the same way the cursor does: splatting velocity + ink
     around its silhouette as it travels (downward) through the field */
  function carEmit(){
    const dPan = pan - lastPan; lastPan = pan;
    if(!carOn || !carEmitPts.length) return;
    const speed = Math.abs(dPan);
    if(speed < 0.0008) return;                       // car essentially stationary -> no stirring
    const mag = Math.min(speed, 0.03) / 0.03;        // 0..1 motion intensity
    const sp = config.SPLAT_FORCE * config.CAR_EMIT * mag;
    const dirY = dPan > 0 ? -1 : 1;                  // direction the car travels through the field
    const n = 2 + Math.round(mag * 6);
    for(let i=0;i<n;i++){
      const p = carEmitPts[(Math.random()*carEmitPts.length)|0];
      const wy = (((p.v + pan) % 1) + 1) % 1;        // edge point in the panned world
      splat(p.u, wy,
        (Math.random()-0.5) * sp * 0.6,              // lateral jitter
        dirY * sp,                                   // pushed along the car's travel direction
        fieldColor());
    }
  }

  /* ambient: seed splats and gently keep it alive when idle */
  function ambientSplat(strength){
    const x = Math.random(), y = Math.random();
    const ang = Math.random()*Math.PI*2;
    const f = config.SPLAT_FORCE * strength;
    splat(x, y, Math.cos(ang)*f, Math.sin(ang)*f, fieldColor());
  }
  for(let i=0;i<7;i++) ambientSplat(0.18 + Math.random()*0.2);
  for(let i=0;i<8;i++) ambientSplat(0.18 + Math.random()*0.2);   // extra seeds so the world has ink to reveal
  let idleTimer = 0, jetTimer=0;
  // Feed the flow at the front wing even when the page is still.
  function feed(dt){
    jetTimer-=dt;
    if(jetTimer>0) return;
    jetTimer=0.11;
    const scale=Math.min(1, canvas.width / (canvas.height * .5625));
    const y=((.5-.37*scale+pan)%1+1)%1;
    const spread=scale*canvas.height/canvas.width;
    for(const side of [-1,1]){
      splat(.5+side*spread*(.07+Math.random()*.08), y,side*28,110+Math.random()*100,fieldColor());
    }
  }

  /* scroll pans the fluid world vertically; the car stays fixed on screen */
  function applyScroll(){
    const target = -(distance / Math.max(1, window.innerHeight)) * config.PAN_PER_SCREEN;
    pan += (target - pan) * 0.12;   // smooth easing toward the scroll-driven pan
  }

  let animation=0;
  function loop(){
    if(!active) return;
    const now = Date.now();
    const dt = Math.min((now-lastTime)/1000,1/30);
    lastTime = now;
    if(resizeCanvas()) {
      initFramebuffers();
      carMaskHasImage=false;
    }
    if(!carMaskHasImage && carImg.naturalWidth>0) {
      buildCarMask();
      carMaskHasImage=true;
    }
    idleTimer+=dt;
    if(idleTimer>2) { ambientSplat(.2); idleTimer=0; }
    applyPointer();
    applyScroll();
    carEmit();
    feed(dt);
    step(dt);
    render();
    animation=requestAnimationFrame(loop);
  }
  return function toggle(on){
    cancelAnimationFrame(animation);
    pointer.init=false;
    pointer.moved=false;
    if(on) {
      lastTime=Date.now();
      animation=requestAnimationFrame(loop);
    }
  };
  }
})();

// True 3D WebGL scene: perspective coastal circuit, box-built karts, chase camera.
// No libraries: hand-rolled shaders, matrices and primitive geometry, fully offline.
const VS=`attribute vec3 p;attribute vec3 n;attribute vec3 c;varying vec3 vC;varying vec3 vN;varying float vZ;
uniform mat4 m;uniform mat4 v;uniform mat4 pr;
void main(){vec4 w=m*vec4(p,1.);vec4 vw=v*w;vC=c;vN=mat3(m)*n;vZ=-vw.z;gl_Position=pr*vw;}`;
const FS=`precision mediump float;varying vec3 vC;varying vec3 vN;varying float vZ;
void main(){vec3 L=normalize(vec3(-.45,.85,.55));float d=.52+.48*max(dot(normalize(vN),L),0.);
vec3 col=vC*d;float f=clamp((vZ-70.)/130.,0.,.55);col=mix(col,vec3(.62,.85,1.),f);
gl_FragColor=vec4(col,1.);}`;
// --- mat4 helpers (column-major) ---
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;}
const T=(x,y,z)=>{const m=I();m[12]=x;m[13]=y;m[14]=z;return m;};
const S=(x,y,z)=>{const m=I();m[0]=x;m[5]=y;m[10]=z;return m;};
function R(ax,a){const m=I(),c=Math.cos(a),s=Math.sin(a);
  if(ax===0){m[5]=c;m[6]=s;m[9]=-s;m[10]=c;}else if(ax===1){m[0]=c;m[2]=-s;m[8]=s;m[10]=c;}
  else{m[0]=c;m[1]=s;m[4]=-s;m[5]=c;}return m;}
function persp(fov,asp,n,f){const t=1/Math.tan(fov/2),m=new Array(16).fill(0);
  m[0]=t/asp;m[5]=t;m[10]=(f+n)/(n-f);m[11]=-1;m[14]=2*f*n/(n-f);return m;}
function look(e,c,up=[0,1,0]){const z=norm(sub(e,c)),x=norm(cross(up,z)),y=cross(z,x);
  return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1];}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
// --- geometry builders: each returns {pos,nor,col} flat arrays ---
function quad(P,N,C,a,b,c,d,col){const n=norm(cross(sub(b,a),sub(d,a)));
  for(const v of[a,b,c,a,c,d]){P.push(...v);N.push(...n);C.push(...col);}}
function boxGeo(w,h,d,col){const P=[],N=[],C=[],x=w/2,y=h/2,z=d/2;
  quad(P,N,C,[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],col);
  quad(P,N,C,[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z],col);
  quad(P,N,C,[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z],col);
  quad(P,N,C,[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z],col);
  quad(P,N,C,[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],col);
  quad(P,N,C,[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],col);
  return{P,N,C};}
function cylGeo(r,h,col,seg=14,r2){const P=[],N=[],C=[];r2=r2??r;
  for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2;
    const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    quad(P,N,C,[ca*r,-h/2,sa*r],[cb*r,-h/2,sb*r],[cb*r2,h/2,sb*r2],[ca*r2,h/2,sa*r2],col);
    quad(P,N,C,[0,h/2,0],[ca*r2,h/2,sa*r2],[cb*r2,h/2,sb*r2],[cb*r2,h/2,sb*r2],col);
    quad(P,N,C,[0,-h/2,0],[cb*r,-h/2,sb*r],[ca*r,-h/2,sa*r],[ca*r,-h/2,sa*r],col);}
  return{P,N,C};}
function sphGeo(r,col,seg=14,rings=9){const P=[],N=[],C=[];
  const pt=(i,j)=>{const ph=j/rings*Math.PI,th=i/seg*Math.PI*2;
    return[r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th)];};
  for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){
    const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1);
    for(const v of[a,c,b,a,d,c]){P.push(...v);N.push(...norm(v));C.push(...col);}}
  return{P,N,C};}

export class Scene3D{
  constructor(canvas){
    const gl=this.gl=canvas.getContext('webgl',{antialias:true});
    const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;};
    const pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));
    gl.linkProgram(pr);gl.useProgram(pr);this.pr=pr;
    this.loc={p:gl.getAttribLocation(pr,'p'),n:gl.getAttribLocation(pr,'n'),c:gl.getAttribLocation(pr,'c'),
      m:gl.getUniformLocation(pr,'m'),v:gl.getUniformLocation(pr,'v'),pr:gl.getUniformLocation(pr,'pr')};
    gl.enable(gl.DEPTH_TEST);
    this.cache=new Map();
  }
  geo(key,make){if(!this.cache.has(key)){const g=make(),gl=this.gl,bufs={};
    for(const[k,arr]of[['p',g.P],['n',g.N],['c',g.C]]){const b=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
      bufs[k]=b;}bufs.count=g.P.length/3;this.cache.set(key,bufs);}
    return this.cache.get(key);}
  draw(geo,m){const gl=this.gl,L=this.loc;
    for(const k of['p','n','c']){gl.bindBuffer(gl.ARRAY_BUFFER,geo[k]);
      gl.enableVertexAttribArray(L[k]);gl.vertexAttribPointer(L[k],3,gl.FLOAT,false,0,0);}
    gl.uniformMatrix4fv(L.m,false,m);gl.drawArrays(gl.TRIANGLES,0,geo.count);}
  box(w,h,d,color,m){this.draw(this.geo(`b${w},${h},${d},${color}`,()=>boxGeo(w,h,d,hex(color))),m);}
  cyl(r,h,color,m,seg=14,r2){this.draw(this.geo(`c${r},${h},${color},${seg},${r2}`,()=>cylGeo(r,h,hex(color),seg,r2)),m);}
  cone(r,h,color,m){this.cyl(r,h,color,m,12,0.01);}
  sph(r,color,m){this.draw(this.geo(`s${r},${color}`,()=>sphGeo(r,hex(color))),m);}
  // one kart, rear toward +z, ground at y=0
  kart(x,y,z,yaw,lean,color,suit,flame,t,scale=1){
    const base=mul(T(x,y,z),mul(R(1,yaw),mul(R(2,lean),S(scale,scale,scale))));
    const at=(dx,dy,dz,extra=I())=>mul(base,mul(T(dx,dy,dz),extra));
    this.box(3.1,.16,4.4,'#22262e',at(0,.06,0));                       // shadow plate
    if(flame>0)for(const dx of[-.62,.62]){                              // exhaust flames
      this.cone(.34,1.9*flame,'#ff7b00',at(dx,.62,2.9,R(0,Math.PI/2)));
      this.cone(.2,1.25*flame,'#ffe45e',at(dx,.62,2.65,R(0,Math.PI/2)));}
    for(const[dx,dz,r,w]of[[-1.42,1.25,.78,.62],[1.42,1.25,.78,.62],[-1.28,-1.45,.58,.5],[1.28,-1.45,.58,.5]]){
      const spin=R(0,t*9);
      this.cyl(r,w,'#14161c',at(dx,r,dz,mul(R(2,Math.PI/2),spin)),18); // tire
      this.cyl(r*.52,w+.06,'#e8edf5',at(dx,r,dz,R(2,Math.PI/2)),14);   // hub
      this.cyl(r*.2,w+.12,'#22262e',at(dx,r,dz,R(2,Math.PI/2)),10);}
    this.box(2.5,.62,3.9,color,at(0,.78,.1));                           // chassis
    this.box(1.7,.5,1.5,color,at(0,.66,-2.15));                         // nose
    this.box(.72,.2,1.6,'#ffffff',at(0,.95,-2.1));                      // nose stripe
    this.box(.62,.66,1.9,'#ffffff',at(-1.28,.8,.35));                   // side pods
    this.box(.62,.66,1.9,'#ffffff',at(1.28,.8,.35));
    this.box(1.5,1.25,.42,'#1b2a44',at(0,1.55,1.32,R(0,-.16)));         // seat back
    this.box(1.06,1.05,.72,suit,at(0,1.62,.72,R(0,-.1)));               // driver torso
    for(const dx of[-.72,.72])                                          // arms
      this.cyl(.17,1.15,suit,at(dx,1.62,-.05,mul(R(0,1.15),R(2,dx<0?.35:-.35))),10);
    this.cyl(.52,.14,'#141a26',at(0,1.5,-.62,R(0,1.25)),18);            // steering wheel
    this.sph(.63,color,at(0,2.55,.62));                                 // helmet
    this.box(.84,.36,.3,'#10233f',at(0,2.6,.08));                       // visor
    this.box(.24,.18,1.0,'#ffffff',at(0,3.14,.62));                       // helmet stripe
    for(const dx of[-1.05,1.05])this.box(.16,.85,.16,'#141a26',at(dx,1.72,1.78));
    this.box(3.15,.18,.78,color,at(0,2.22,1.86,R(0,.18)));              // spoiler wing
    for(const dx of[-.62,.62])this.cyl(.17,.55,'#9aa7ba',at(dx,.62,2.15,R(0,Math.PI/2)),10);
    this.box(.8,.8,.1,'#ffffff',at(0,1.0,2.12));                     // number plate
  }
  palm(x,z,s,t){const sway=Math.sin(t*1.3+x)*.05;
    this.cyl(.22*s,4.6*s,'#8a5a2b',mul(T(x,2.3*s,z),R(2,.14+sway)),8);
    const top=[x-Math.sin(.14+sway)*4.6*s,4.7*s,z];
    for(let i=0;i<6;i++){const a=i/6*Math.PI*2;
      this.sph(1.05*s,'#1fa84f',mul(T(top[0]+Math.cos(a)*1.5*s,top[1]+.35*s,top[2]+Math.sin(a)*1.5*s),S(1.7,.42,.8)));}
    this.sph(1.2*s,'#27c95e',mul(T(top[0],top[1]+.75*s,top[2]),S(1.6,.5,1.6)));
    this.sph(.34*s,'#7a4a21',T(top[0],top[1]-.25*s,top[2]));}
  render(o){
    const gl=this.gl,t=o.t,curve=o.curve??0;
    gl.viewport(0,0,1280,720);gl.clearColor(.36,.72,1,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const px=o.px??0;
    const eye=o.eye??[px*.55,5.3,12.6],ctr=o.ctr??[px*.85,1.4,-16];
    gl.uniformMatrix4fv(this.loc.v,false,look(eye,ctr));
    gl.uniformMatrix4fv(this.loc.pr,false,persp(1.08,1280/720,.1,420));
    const cx=z=>curve*.0016*z*z;                                       // road centre line
    // ground, sea, beach
    this.box(340,.1,340,'#37c24d',T(0,-.06,-90));
    this.box(150,.12,340,'#19b8d6',T(118,.0,-90));
    this.box(16,.13,340,'#ffe6a3',T(46,.0,-90));
    for(let i=0;i<9;i++)this.box(340,.02,7,i%2?'#2da843':'#41cc57',T(0,.005,6-i*17)); // mow stripes
    // mountains + snow caps
    for(const[x,z,r,h,c]of[[-58,-150,42,40,'#5b8fd6'],[-8,-168,52,50,'#4a7fc9'],[52,-155,40,36,'#7fb2e8'],[-105,-120,36,30,'#6fa3dd']]){
      this.cone(r,h,c,T(x,h/2,z));this.cone(r*.34,h*.34,'#ffffff',T(x,h*.83,z));}
    this.sph(7,'#fff3a6',T(66,42,-150));                               // sun
    for(const[x,y,z,s]of[[-38,30,-120,1],[8,36,-140,.8],[44,28,-110,.9],[-70,24,-95,.7]])
      for(const[dx,dy,r]of[[0,0,5],[5,-.8,3.6],[-5,-.6,3.8],[2,1.6,3.2]])
        this.sph(r*s,'#ffffff',mul(T(x+dx*s+Math.sin(t*.25+x)*1.6,y+dy*s,z),S(1.5,.55,1)));
    // road ribbon: rumble, asphalt, centre dashes, following the curve
    const seg=4,half=7.2;
    for(let z=10;z>-170;z-=seg){const z2=z-seg,i=Math.round(-z/seg);
      const strip=(hw,y,col)=>{const P=[],N=[],C=[];
        quad(P,N,C,[cx(z)-hw,y,z],[cx(z)+hw,y,z],[cx(z2)+hw,y,z2],[cx(z2)-hw,y,z2],hex(col));
        this.draw(this.geo(`q${z},${hw},${col}`,()=>({P,N,C})),I());};
      strip(half*1.16,.03,i%2?'#ff3b30':'#ffffff');
      strip(half,.06,i%2?'#4a5568':'#59667a');
      if(i%2===0)strip(.32,.09,'#ffe45e');
      strip(.22,.09,'#ffffff'); // (centre overwritten below by dashes rhythm)
    }
    // grandstands with crowd dots + hot-air balloons (festival depth, both sides)
    for(const side of[-1,1])for(let tier=0;tier<4;tier++){
      this.box(3.2,1.1,34,tier%2?'#ff6b35':'#19b8d6',T(side*(17+tier*2.6),1+tier*1.5,-34));
      for(let i=0;i<26;i++){const z=-19-i*1.25;
        this.sph(.42,['#ff4d6d','#ffcf00','#ffffff','#2ec4b6','#7b61ff'][(i+tier)%5],
          T(side*(17+tier*2.6),1.85+tier*1.5+((i*7)%3)*.12,z));}}
    for(const[x,y,z,c]of[[-34,26,-95,'#ff4d6d'],[30,31,-115,'#ffcf00'],[-16,34,-135,'#2ec4b6']]){
      this.sph(4.6,c,mul(T(x+Math.sin(t*.3+x)*2,y,z),S(1,1.15,1)));
      this.box(1.6,1.4,1.6,'#8a5a2b',T(x+Math.sin(t*.3+x)*2,y-6.2,z));}
    // checkered start line across the road
    for(let i=0;i<10;i++)for(let j=0;j<2;j++)
      this.box(1.44,.1,1.1,(i+j)%2?'#10233f':'#ffffff',T(cx(-9)-6.5+i*1.44,.1,-9-j*1.1));
    // gantry
    const gz=-52,gx=cx(gz);
    for(const dx of[-8.6,8.6])this.box(.7,8.6,.7,'#10233f',T(gx+dx,4.3,gz));
    this.box(18.6,2.2,.8,'#ffcf00',T(gx,8.9,gz));
    for(let i=0;i<14;i++)this.box(1.32,.85,.86,i%2?'#10233f':'#ffffff',T(gx-8.6+i*1.32,7.55,gz));
    // palms, flags, item boxes
    for(const[x,z,s]of[[-13,-14,1.1],[13.5,-20,1],[-15,-34,1.25],[15,-42,1.15],[-14,-56,1.3],[16,-70,1.2],[-17,-86,1.4],[18,-98,1.3]])
      this.palm(x+cx(z)*.85,z,s,t);
    for(let i=0;i<7;i++){const z=-16-i*15,x=cx(z)+(i%2?10.5:-10.5);
      this.cyl(.09,4.6,'#10233f',T(x,2.3,z),6);
      this.box(1.9,1,.08,['#ff4d6d','#ffcf00','#2ec4b6'][i%3],mul(T(x+(i%2?-.95:.95),4.15,z),R(1,Math.sin(t*3+i)*.25)));}
    for(const[dx,z]of[[-3.4,-16],[3.6,-27],[0,-42],[-2.8,-58]]){
      const m=mul(T(cx(z)+dx,1.9+Math.sin(t*3+z)*.22,z),mul(R(1,t*1.6+z),R(0,.5)));
      this.box(2,2,2,'#ffb300',m);this.box(.45,1.4,.12,'#ffffff',mul(m,T(0,0,1.04)));this.box(1.2,.45,.12,'#ffffff',mul(m,T(0,.48,1.04)));this.sph(.34,'#fff3a6',mul(m,T(0,1.35,0)));}
    // rival karts ahead
    const rivals=o.rivals??[[-3.6,-13,'#ff4d6d','#8a1c3a'],[3.7,-19,'#2ec4b6','#0f5f58'],[-1.2,-27,'#7b61ff','#3a2a8a'],[2.6,-36,'#ff7b00','#8a3d00'],[-3,-46,'#00a8ff','#004a7a']];
    for(const[dx,z,c,s]of rivals)this.kart(cx(z)+dx,0,z,Math.atan2(cx(z-6)-cx(z),6)*.6,Math.sin(t*2+z)*.05,c,s,.35,t,1.02);
    if(o.podium){ // finish: podium blocks + karts on top, front camera set by caller
      const pod=[[0,2.6,'#ffcf00'],[-6.4,1.8,'#cfd8e3'],[6.4,1.8,'#e09a5a']];
      for(const[x,h,c]of pod)this.box(5.4,h,5.4,c,T(x,h/2,0));
      this.kart(0,2.6,0,Math.PI,0,'#ffcf00','#1e6fd9',.5,t,1.05);
      this.kart(-6.4,1.8,0,Math.PI,0,'#ff4d6d','#8a1c3a',0,t,.95);
      this.kart(6.4,1.8,0,Math.PI,0,'#2ec4b6','#0f5f58',0,t,.95);
    }else if(o.grid){ // starting grid: 8 karts, two staggered columns, player front-left
      const cols=[['#ffcf00','#1e6fd9'],['#ff4d6d','#8a1c3a'],['#2ec4b6','#0f5f58'],['#7b61ff','#3a2a8a'],
        ['#ff7b00','#8a3d00'],['#00a8ff','#004a7a'],['#3ddc84','#0f6b3a'],['#ff2e9a','#8a0050']];
      cols.forEach(([c,su],i)=>{const x=(i%2?3.6:-3.6),z=-2-Math.floor(i/2)*9.5-(i%2)*3;
        this.kart(cx(z)+x,0,z,0,0,c,su,i===0?.6:0,t,1.08);});
    }else{
      // player kart, giant in chase view
      this.kart(px,Math.abs(Math.sin(t*7))*.05,0,o.yaw??0,o.lean??0,'#ffcf00','#1e6fd9',o.flame??.85,t,1.3);
    }
  }
}

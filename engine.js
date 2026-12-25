/* Poster reel engine. Scenes go in a separate file, loaded after this one. All times are absolute seconds. */
const W=1080,H=1920,cv=document.getElementById('c'),X=cv.getContext('2d');
const C={coral:'#ff5b3a',petrol:'#0b5a57',por:'#f4f6ee',lemon:'#f7df3e',sky:'#8fd8ff',ink:'#05282a',mut:'#a9d3cc',pass:'#7ee2a8',fail:'#ff8b72'};
const G={petrol:['#12807a','#032b2d'],coral:['#ff7350','#e2401f'],lemon:['#ffee5c','#f5c91f'],black:['#24393c','#070d0e']};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(t,a,d)=>cl((t-a)/d),E=p=>1-Math.pow(1-p,4),IO=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,mix=(a,b,p)=>a+(b-a)*p;
let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const fmt=n=>Math.round(n).toLocaleString('en-US');
/* ---------- 2D ---------- */
function rr(x,y,w,h,r,f,st){X.beginPath();X.roundRect(x,y,w,h,r);if(f){X.fillStyle=f;X.fill()}if(st){X.strokeStyle=st;X.lineWidth=3;X.stroke()}}
const imgs={};function load(u){return imgs[u]||(imgs[u]=new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=u}))}
const fr=(dir,i,ext='jpg')=>load(`${dir}/${String(i).padStart(3,'0')}.${ext}`);
/* ---------- 3D ---------- */
const gl=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});gl.setSize(W,H,false);gl.outputEncoding=THREE.sRGBEncoding;gl.setClearColor(0,0);
const col=h=>new THREE.Color(h).convertSRGBToLinear();
function scene(){const s=new THREE.Scene;s.add(new THREE.HemisphereLight(0xffffff,0x35585a,.75));const d=new THREE.DirectionalLight(0xfff4e6,.85);d.position.set(-4,7,8);s.add(d);return s}
function bev(w,h,d,r,b){const s=new THREE.Shape,x=w/2-b,y=h/2-b,q=Math.max(.001,r-b);s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:r>.3?3:1,curveSegments:r>.3?6:1});g.translate(0,0,-(d-2*b)/2);return g}
const mat=o=>new THREE.MeshStandardMaterial({roughness:.5,metalness:0,...o});
const cubeG=bev(.92,.92,.92,.12,.09),O=new THREE.Object3D;
function inst(s,n){const m=new THREE.InstancedMesh(cubeG,mat({}),n);m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,col('#fff'));s.add(m);return m}
function put(m,i,x,y,z,s,rx=0,ry=0,rz=0){O.position.set(x,y,z);O.rotation.set(rx,ry,rz);O.scale.setScalar(Math.max(s,.0001));O.updateMatrix();m.setMatrixAt(i,O.matrix)}
function shoot(s,cam){gl.render(s,cam);X.drawImage(gl.domElement,0,0)}
function cells(txt,max,ls=.03){let best;const c=document.createElement('canvas');c.width=400;c.height=160;const g=c.getContext('2d',{willReadFrequently:true});
 for(let s=8;s<120;s+=.25){g.clearRect(0,0,400,160);g.font=`800 ${s}px FD`;g.letterSpacing=s*ls+'px';g.fillText(txt,4,130);const d=g.getImageData(0,0,400,160).data,l=[];for(let y=0;y<160;y++)for(let x=0;x<400;x++)if(d[(y*400+x)*4+3]>120)l.push([x,-y]);if(l.length<=max)best=l;else break}
 const xs=best.map(a=>a[0]),ys=best.map(a=>a[1]),mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2;best.w=Math.max(...xs)-Math.min(...xs)+1;best.forEach(a=>{a[0]-=mx;a[1]-=my});return best}
function camAt(fov,z){const c=new THREE.PerspectiveCamera(fov,W/H,1,2000);c.position.z=z;return c}
const PAPER=['#fbfaf5','#d9dad0'],DARK=['#14191b','#050708'];
function bg(g){const r=X.createRadialGradient(W*.5,H*.42,0,W*.5,H*.42,H*.62);r.addColorStop(0,g[0]);r.addColorStop(1,g[1]);X.fillStyle=r;X.fillRect(-200,-200,W+400,H+400)}
const K='#0b1113';
/* words blur in one by one */
function wd(t,txt,x,y,s,t0,o={}){if(t<t0)return;const ls=o.ls??-.034,w=o.w||(s>120?700:480);X.save();X.font=`${w} ${s}px FD`;X.letterSpacing=s*ls+'px';const ws=txt.split(' ');let sp=X.measureText(' ').width,tw=ws.reduce((a,q)=>a+X.measureText(q).width,0)+sp*(ws.length-1);const mx=o.mx||930;if(tw>mx){X.restore();return wd(t,txt,x,y,s*mx/tw,t0,{...o,w})}
 let cx=o.al=='c'?x-tw/2:o.al=='r'?x-tw:x;X.textAlign='left';X.textBaseline='alphabetic';const out=o.t1?P(t,o.t1,.16):0;
 ws.forEach((q,i)=>{const p=E(P(t,t0+i*(o.st??.11),.36)),ww=X.measureText(q).width;if(p>0&&out<1){X.save();X.globalAlpha=Math.min(1,p*1.1)*(1-out);const bl=(1-p)*s*.16+out*s*.12;if(bl>.6)X.filter=`blur(${bl.toFixed(1)}px)`;else if(o.glow){X.shadowColor=o.gc||'rgba(255,255,255,.5)';X.shadowBlur=s*.2}
  X.fillStyle=(o.hl&&o.hl[i])||o.c||C.por;X.fillText(q,cx+(1-p)*s*.22,y);X.restore()}cx+=ww+sp});X.restore()}
const pair=(t,a,b,x,y,sa,sb,t0,o={})=>{const n=a.split(' ').length;wd(t,a,x,y,sa,t0,{...o,...(o.a||{})});wd(t,b,x,y+sb*.86,sb,t0+(o.d??n*.11+.04),{...o,...(o.b||{})})};
function line(x1,y1,x2,y2,p,c,w=3){if(p<=0)return;X.strokeStyle=c;X.lineWidth=w;X.lineCap='butt';X.beginPath();X.moveTo(x1,y1);X.lineTo(mix(x1,x2,p),mix(y1,y2,p));X.stroke()}
function corner(x,y,sx,sy,l,p,c){line(x,y,x+sx*l,y,p,c);line(x,y,x,y+sy*l*1.4,p,c)}
function bars(x,y,w,h,p,c){X.fillStyle=c;let q=x,i=0;while(q<x+w*p){const a=[4,2,7,3,2,5,9,2,3,6][i%10],b=[3,5,2,4,6,2,3,4][i%8];X.fillRect(q,y,a,h);q+=a+b;i++}}
function mono(txt,x,y,s,c,a=1,al='left'){if(a<=0)return;X.save();X.globalAlpha*=a;X.font=`600 ${s}px JB`;X.letterSpacing='0px';X.textAlign=al;X.textBaseline='alphabetic';X.fillStyle=c;X.fillText(txt,x,y);X.restore()}
let TOTAL=7;/* set per film */
function tag(t,n,name,t0,c,ac=C.coral){const p=E(P(t,t0,.4));if(p<=0)return;X.save();X.globalAlpha=p;mono(`${n}/${TOTAL}`,80,262,44,ac);X.font='600 44px FD';X.letterSpacing='-1px';X.fillStyle=c;X.textAlign='left';X.fillText(name,190,262);X.restore();line(80,290,960,290,E(P(t,t0,.8)),c,2)}
function disc(x,y,r,p,c){if(p<=0)return;X.fillStyle=c;X.beginPath();X.arc(x,y,r*p,0,7);X.fill()}
function dash(x,y,r,a0,p,c){if(p<=0)return;X.save();X.strokeStyle=c;X.lineWidth=2;X.setLineDash([4,12]);X.beginPath();X.arc(x,y,r,a0,a0+p*6.283);X.stroke();X.restore()}
function sel(x,y,w,h,p,c){if(p<=0)return;X.save();X.globalAlpha*=p;X.strokeStyle=c;X.lineWidth=3;X.strokeRect(x,y,w,h);[[0,0],[w,0],[0,h],[w,h],[w/2,0],[w/2,h]].forEach(q=>{X.fillStyle='#fff';X.fillRect(x+q[0]-9,y+q[1]-9,18,18);X.strokeRect(x+q[0]-9,y+q[1]-9,18,18)});X.restore()}
function ghost(txt,x,y,s,c,a){X.save();X.globalAlpha=a;X.font=`700 ${s}px FD`;X.letterSpacing=-s*.06+'px';X.textAlign='left';X.textBaseline='alphabetic';X.fillStyle=c;X.fillText(txt,x,y);X.restore()}
async function pic(u,x,y,w,o={}){const im=await load(u),h=w*im.height/im.width;X.save();if(o.a!=null)X.globalAlpha=o.a;if(o.f)X.filter=o.f;X.drawImage(im,x,y,w,h);X.restore();return h}
const S=[];const add=(a,b,g,fn,o={})=>S.push({a,b,g,fn,fx:o.fx??W/2,fy:o.fy??700,tr:o.tr||'zoom'});
const T2=document.createElement('canvas');T2.width=W;T2.height=H;const Y=T2.getContext('2d');
function lens(sc,bl,fx,fy,a=1){Y.filter='none';Y.globalAlpha=1;Y.drawImage(cv,0,0);X.save();X.setTransform(1,0,0,1,0,0);X.filter=bl>.5?`blur(${bl.toFixed(1)}px)`:'none';X.translate(fx,fy);X.scale(sc,sc);X.drawImage(T2,-fx,-fy);X.restore()}
async function render(t){X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.filter='none';X.shadowBlur=0;X.setLineDash([]);const s=S.find(s=>t>=s.a-1e-6&&t<s.b-1e-6),i=S.indexOf(s);X.save();bg(s.g);const z=1+.022*P(t,s.a,s.b-s.a);if(i&&i<S.length-1){X.translate(W/2,H*.45);X.scale(z,z);X.translate(-W/2,-H*.45)}await s.fn(t);X.restore();
 const o=P(t,s.b-.2,.2),n=1-P(t,s.a,.24);if(o>0&&s.tr!='none')lens(1+o*o*2.2,o*o*26,s.fx,s.fy);else if(n>0&&i)lens(1+n*n*.45,n*n*30,W/2,H*.45)}
async function shot(t,q=.93){await render(t);return cv.toDataURL('image/jpeg',q)}
const ready=()=>(async()=>{await Promise.all(['480','500','600','700','800'].map(w=>document.fonts.load(w+' 40px FD')).concat(document.fonts.load('600 40px JB')));if(typeof build=='function')build();return S.length?S[S.length-1].b:0})();

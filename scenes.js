/* The film: eleven fixed slots, 44 seconds. A slot with no data shows another real stat, so the music always fits. */
const DUR=44,N=1800,CORAL=['#ff7350','#e2401f'];let hook,stack,ring,medal;
const size=(txt,s,w,ls=-.034)=>{X.save();X.font=`${w} ${s}px FD`;X.letterSpacing=s*ls+'px';const r=X.measureText(txt).width;X.restore();return r};
/* huge word on one line, or two balanced lines when one would be too small */
function split(txt,s,mx){const ws=txt.split(/\s+/).filter(Boolean);if(ws.length<2||size(txt,s,700)<=mx*1.5)return[ws.join(' ')];let best,bw=1e9;for(let i=1;i<ws.length;i++){const a=ws.slice(0,i).join(' '),b=ws.slice(i).join(' '),w=Math.max(size(a,s,700),size(b,s,700));if(w<bw){bw=w;best=[a,b]}}return best}
function big(t,txt,x,y,s,t0,o={}){const mx=o.mx||880,ls=split(txt,s,mx),k=Math.min(s,...ls.map(l=>s*mx/size(l,s,700)));ls.forEach((l,i)=>wd(t,l,x,y+k*.86+i*k*1.0,k,t0+i*.18,{w:700,...o,mx:mx+4}));return y+k*.86+(ls.length-1)*k}
function para(t,txt,x,y,s,t0,o={}){const mx=o.mx||880,out=[];let l='';for(const w of txt.split(/\s+/)){if(size((l+' '+w).trim(),s,o.w||480)>mx&&l){out.push(l);l=w}else l=(l+' '+w).trim()}if(l)out.push(l);const n=o.lines||2;if(out.length>n){out.length=n;out[n-1]=out[n-1].replace(/[\s,.;:]*\S*$/,'')+'...'}out.forEach((q,i)=>wd(t,q,x,y+i*s*1.22,s,t0+i*.15,{st:.04,...o,mx:mx+20}));return y+out.length*s*1.22}
function setup(){
 {const s=scene(),g=new THREE.Group;s.add(g);const geo=bev(7,7,.62,.7,.1);geo.rotateX(-Math.PI/2);const sl=['#39464a','#6b7a7d','#a6b0b0','#dfe3dc','#ff5b3a'].map(c=>{const m=new THREE.Mesh(geo,mat({color:col(c)}));g.add(m);return m});const cam=new THREE.PerspectiveCamera(24,W/H,1,200);cam.position.set(0,17,41);cam.lookAt(0,0,0);stack={s,g,sl,cam}}
 {const s=scene(),g=new THREE.Group;s.add(g);const m=inst(g,520),b=[];for(let i=0;i<520;i++){m.setColorAt(i,col(['#ffffff','#c9cfca','#8a9698','#59656a',C.coral][i%13==0?4:i%4]));b.push([R()*6.283,R()*6.283,.35+R()*.75,R()*6,R()])}ring={s,g,m,b,cam:camAt(30,108)}}
 {const s=scene(),g=new THREE.Group;s.add(g);const poly=(n,r,q=1)=>{const h=new THREE.Shape;for(let i=0;i<n;i++){const a=Math.PI/2+i*2*Math.PI/n,k=i%2?r*q:r;h[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}h.closePath();return h},ex=(h,d,b)=>new THREE.ExtrudeGeometry(h,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:5});
  const body=new THREE.Mesh(ex(poly(6,5),1,.28),mat({color:col(C.coral)})),rim=new THREE.Mesh(ex(poly(6,4.1),.2,.1),mat({color:col('#0b1113')})),star=new THREE.Mesh(ex(poly(10,2.7,.45),.5,.16),mat({color:col('#f4f6ee')}));body.position.z=-.5;rim.position.z=.75;star.position.z=1.05;g.add(body,rim,star);medal={s,g,body,cam:camAt(30,72)}}}
function starPath(x,y,r){X.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,k=i%2?r*.45:r;X.lineTo(x+Math.cos(a)*k,y+Math.sin(a)*k)}X.closePath()}
/* the level reveal. Everything sits inside y 270 to 1620, so the same frame can be saved as a 4:5 badge */
function levelPoster(a,b,D){const q=D.rank;add(a,b,PAPER,t=>{const u=t-a,{s,g,body,cam}=medal,p=E(P(u,.15,1));mono(`@${D.login} / ${D.year}`,80,330,36,K,P(u,.1,.3));wd(t,'my engineering level',80,430,76,a+.1,{c:K});big(t,q.name,80,440,230,a+.4,{c:K});
  dash(540,960,288,u*.25,E(P(u,.3,.9)),K);body.material.color.copy(col(LEVELS[q.level-1][2]));g.rotation.set(.12,(1-p)*-9+Math.sin(u*1.3)*.32,0);g.scale.setScalar(Math.max(.001,p));shoot(s,cam);
  for(let i=0;i<5;i++){const e=E(P(u,1+i*.16,.3)),on=i<q.level;starPath(300+i*120,1330,46*(on?.5+.5*e:1));if(on&&e>0){X.fillStyle=C.coral;X.fill()}else{X.strokeStyle='#9aa09a';X.lineWidth=3;X.stroke()}}
  mono(`${Math.round(q.score*E(P(u,.6,1.2)))} / 1000`,540,1435,44,K,P(u,.6,.2),'center');const w=q.badges.slice(0,3).join('   ');line(80,1475,1000,1475,E(P(u,1.5,.6)),K,3);
  if(w)wd(t,w,540,1535,42,a+1.6,{al:'c',c:K,w:600,mx:900,st:.05});if(D.ai)wd(t,`${AI_LEVELS[D.ai]} (self-rated)`,540,1602,42,a+2,{al:'c',c:K,mx:900})},{fx:540,fy:960})}
function buildHook(year,count,best){
 if(hook){hook.m.material.dispose();hook.s.remove(hook.m)}
 const s=scene(),m=inst(s,N),box=c=>{const ys=c.map(a=>a[1]);return Math.max(...ys)-Math.min(...ys)+1};
 const yr=cells(String(year),900),f=cells(count,900),one=best?cells(best,300,.12):[],ky=77/yr.w,k=Math.min(73/f.w,34/box(f)),kk=best?Math.min(54/one.w,34/box(one)):1,fill=(c,q)=>{const o=[];for(let l=0;l<2;l++)for(const p of c)if(o.length<N)o.push([p[0]*q,p[1]*q,-l*q]);return o};
 const Y0=fill(yr,ky),F0=fill(f,k),mixed=n=>[...Array(n).keys()].sort(()=>R()-.5),oy=mixed(N),pick=new Map(mixed(Math.min(f.length,N)).slice(0,one.length).map((v,i)=>[v,i])),B=[];
 /* a small number has fewer front cells than the next one needs, so borrow any cube */
 for(let i=0;pick.size<one.length;i++)if(!pick.has(N-1-i))pick.set(N-1-i,pick.size);
 for(let i=0;i<N;i++){const a=R()*6.283,r=14+R()*48,y=Y0[oy[i]],t=F0[i];B.push({y:y||[0,0,-4],yo:y?1:0,t:t||[0,0,-4],to:t?1:0,s:[Math.cos(a)*r*.75,Math.sin(a)*r*1.25,-60+R()*200],d:.05+R()*.45,r:[R()*6,R()*6,R()*6],b:pick.has(i)?pick.get(i):-1,c:['#ffffff','#f4f6ee','#e3e6df','#c9cfca','#aab3b0','#87918f','#f4f6ee'][Math.floor(R()*7)],v:R()})}
 hook={s,m,B,k,ky,one,kk,cam:camAt(30,285)}}
/* 0 year, 2.35 count, 5 best day. rev: cubes fly in and settle as the year, so the end meets the start */
function drawHook(t,rev){const{s,m,B,k,ky,one,kk,cam}=hook;
 for(let i=0;i<N;i++){const b=B[i],yy=b.y[1]+2;let x,y,z,sc,q;
  if(rev!=null){const p=E(P(rev,b.d*.9,1));q=1-p;x=mix(b.s[0]*1.6,b.y[0],p);y=mix(b.s[1]*1.6,yy,p);z=mix(b.s[2],b.y[2],p);sc=mix(1.5,ky*b.yo,p)*Math.min(1,rev*4)}
  else{const p=IO(P(t,2.35+b.d*.7,.62)),a=Math.sin(p*Math.PI);q=a*.8;const w=Math.max(0,1-Math.abs(t-.55-b.y[0]*.011)*4.5)*2+Math.max(0,1-Math.abs(t-1.55-b.y[0]*.011)*4.5)*1.4;x=mix(b.y[0],b.t[0],p)+a*b.s[0]*.35;y=mix(yy,b.t[1],p)+a*b.s[1]*.3;z=mix(b.y[2],b.t[2],p)+a*(20+b.v*50)+w*7;sc=mix(ky*b.yo,k*b.to,p)+a*.4}
  let rx=b.r[0]*q,ry=b.r[1]*q,rz=b.r[2]*q;const u4=t-5;
  if(rev==null&&u4>0&&one.length){if(b.b>=0){const e=E(P(u4,.05+b.v*.2,.6)),T=one[b.b];x=mix(x,T[0]*kk,e);y=mix(y,T[1]*kk,e);z=mix(z,30,e)+Math.sin(e*3.14)*30;sc=mix(sc,kk*.98,e);rx=ry=(1-e)*e*4}else{const u=Math.max(0,u4-b.v*.3);y-=u*u*170;z-=u*20;rx+=u*5*b.v;rz+=u*4}}
  put(m,i,x,y,z,sc,rx,ry,rz)}
 m.instanceMatrix.needsUpdate=true;const st=rev==null&&t>=5?2:1;if(m.done!=st){B.forEach((b,i)=>m.setColorAt(i,col(st==2&&b.b>=0?C.coral:b.c)));m.instanceColor.needsUpdate=true;m.done=st}
 s.rotation.y=rev!=null?0:Math.sin(t*.9)*.09;cam.position.z=285-(rev!=null?0:P(t,0,7)*12);shoot(s,cam)}
function title(g,D){X.save();X.globalAlpha=g;if(g<1)X.filter=`blur(${(1-g)*20}px)`;const c=(txt,y,s,w,cl_,ls,sh)=>{X.font=`${w} ${s}px FD`;X.letterSpacing=ls+'px';X.textAlign='center';X.textBaseline='alphabetic';X.fillStyle=cl_;X.shadowColor=sh;X.shadowBlur=40;const mw=X.measureText(txt).width;if(mw>900)X.font=`${w} ${s*900/mw}px FD`;X.fillText(txt,W/2,y)};
 c('what I built this year',560,70,480,C.por,-3,'rgba(255,255,255,.45)');c('Wrapup',1345,270,700,C.coral,-15,'rgba(255,91,58,.5)');c('@'+D.login,1480,60,480,'#aab3b0',-1.5,'transparent');X.restore()}
function windowed(u,b,p,cx,cy){const im=b.img,w=920,h=Math.min(860,Math.max(420,w*im.height/im.width)),k=Math.max(w/im.width,h/im.height);X.save();X.translate(cx,cy+(1-p)*460);X.transform(1,-.045+u*.01,.03,1,0,0);X.scale(.95+u*.012,.95+u*.012);X.shadowColor='rgba(255,91,58,.35)';X.shadowBlur=80;rr(-w/2-10,-h/2-66,w+20,h+76,30,'#1b2326');X.shadowBlur=0;[0,1,2].forEach(j=>disc(-w/2+22+j*32,-h/2-34,9,1,'#59656a'));X.beginPath();X.roundRect(-w/2,-h/2,w,h,[0,0,22,22]);X.clip();X.drawImage(im,-im.width*k/2,-h/2,im.width*k,im.height*k);X.restore()}
function buildPoster(a,b_,n,D,dark){const b=D.builds[n],fg=dark?C.por:K,glow=dark?1:0;
 add(a,b_,dark?DARK:PAPER,t=>{const u=t-a,p=E(P(u,.05,.6));
  if(dark)ghost(b.name.split(' ')[0],-30-u*30,1880,380,C.por,.07);
  if(b.img)windowed(u,b,p,540,1090);
  else if(n%3==0){const{s,g,sl,cam}=stack,op=IO(P(u,1.5,.8));g.rotation.y=.5+u*.2;sl.forEach((q,i)=>{const p=E(P(u,.25+i*.16,.4));q.visible=p>0;q.position.y=(i-2)*mix(.72,1.4,op)-.8+(1-p)*2;q.scale.setScalar(.25+.62*p)});shoot(s,cam)}
  else if(n%3==1){disc(560,1080,360,p,C.coral);dash(560,1080,440,u*.3,E(P(u,.2,.9)),fg);wd(t,(b.name.match(/[\p{L}\p{N}]/u)||['#'])[0].toUpperCase(),560,1260,520,a+.2,{al:'c',c:K})}
  else{const{s,g,m,b:bb,cam}=ring;bb.forEach((c,i)=>{const e=E(P(u,.1+c[4]*.7,.9)),A=c[0]+u*.5,rr_=11+Math.cos(c[1]+u)*3.2,far=(1-e)*40;put(m,i,Math.cos(A)*(rr_+far),Math.sin(c[1]+u)*3.2+(1-e)*(c[4]-.5)*50,Math.sin(A)*(rr_+far),c[2]*e,c[3]+u,c[3]+u*.7,0)});m.instanceMatrix.needsUpdate=true;g.rotation.set(.75,0,.25);g.position.y=-2.6;shoot(s,cam)}
  tag(t,n+1,b.meta||D.year+' build',a+.1,fg);wd(t,['','then ','and '][n]+(b.old?'I worked on':'I built'),80,400,84,a+.15,{c:fg,glow});big(t,b.name,80,420,200,a+.4,{c:fg,glow});if(b.desc)para(t,b.desc,80,1600,56,a+.9,{c:dark?'#c9cfca':K})},{fx:540,fy:1090})}
/* any single stat: a word or a number, with one block per unit when they fit */
function statPoster(a,b,q,gnd){const dark=gnd==DARK,fg=dark?C.por:K,ac=gnd==CORAL?C.por:C.coral;
 add(a,b,gnd,t=>{const u=t-a,num=typeof q.v=='number';wd(t,q.small,80,400,84,a+.1,{c:fg,glow:dark,mx:880});
  if(num){const v=Math.round(q.v*E(P(u,.35,1.1))),tx=fmt(v),full=fmt(q.v),s=Math.min(400,400*880/size(full,400,700));X.save();X.globalAlpha=P(u,.3,.25);X.font=`700 ${s}px FD`;X.letterSpacing=-s*.034+'px';X.textAlign='left';X.textBaseline='alphabetic';X.fillStyle=fg;X.fillText(tx,70,440+s*.8);X.restore();
   if(q.v<=700&&!q.plain){const c=Math.max(5,Math.ceil(Math.sqrt(q.v*880/700))),st=Math.min(110,880/c),rows=Math.ceil(q.v/c),y0=880;for(let i=0;i<q.v;i++){const p=E(P(u,.45+i/q.v*1,.3));if(p<=0)break;const z=st*.8*p;X.fillStyle=i==q.v-1?ac:dark?'#c9cfca':K;X.beginPath();X.roundRect(80+(i%c)*st+(st-z)/2,y0+Math.floor(i/c)*st+(st-z)/2,z,z,z*.16);X.fill()}wd(t,q.one,80,Math.min(1720,y0+rows*st+90),56,a+1.2,{c:dark?'#aab3b0':K,mx:880})}
   else{disc(700,1330,330,E(P(u,.2,.7)),ac);dash(700,1330,410,u*.3,E(P(u,.3,.9)),fg);if(q.sub)wd(t,q.sub,80,1000,62,a+1.1,{c:dark?'#aab3b0':K,mx:880})}}
  else{disc(720,1300,350,E(P(u,.2,.7)),ac);dash(720,1300,430,u*.3,E(P(u,.3,.9)),fg);const y=big(t,q.v,80,430,240,a+.4,{c:fg,glow:dark});if(q.sub)wd(t,q.sub,80,y+110,62,a+1,{c:dark?'#aab3b0':K,mx:880})}
  corner(1000,1800,-1,-1,110,E(P(u,.3,.6)),fg)},{fx:700,fy:1300})}
function film(D){
 S.length=0;TOTAL=D.builds.length;const c=D.cal&&D.cal.total?D.cal:null,total=c?c.total:D.manual||0,best=c&&c.best;
 const head=total?[fmt(total),total==1?'contribution':'contributions',c?`on ${c.active} day${c.active>1?'s':''} of the year`:'on GitHub']:D.publicRepos?[fmt(D.publicRepos),D.publicRepos==1?'public repo':'public repos','on GitHub']:[String(D.year),'on GitHub','day one'];
 const key=[D.year,head[0],best&&best.count].join();if(!hook||hook.key!=key){buildHook(D.year,head[0],best?fmt(best.count):'');hook.key=key}
 const spare=[];if(c){if(c.active>1)spare.push({small:'days I showed up',v:c.active,one:'one block per day'});spare.push({small:'I build most on',v:WEEKDAYS[c.weekday],sub:'my busiest day of the week'})}
 if(D.stars>=5)spare.push({small:'stars on my repos',v:D.stars,one:'one block per star, all time',sub:'all time'});if(D.followers>=20)spare.push({small:'people following along',v:D.followers,one:'one block per person',sub:'on GitHub'});
 if(total&&D.publicRepos)spare.push({small:'public repos so far',v:D.publicRepos,one:'one block per repo, all time',sub:'all time'});
 spare.push({small:'on GitHub since',v:String(D.since),sub:D.since==D.year?'my first year':`${D.year-D.since} year${D.year-D.since>1?'s':''} of building`},{small:'one thing is certain',v:'still building'},{small:'every project is',v:'still learning'},{small:'next up',v:'something new'},{small:'find me at',v:'@'+D.login},{small:'see you in',v:String(D.year+1)},{small:'made of',v:'small commits'},{small:'thanks for',v:'watching'},{small:'that was',v:String(D.year)});
 const other=(a,b,g)=>statPoster(a,b,spare.shift()||{small:'more in',v:String(D.year+1)},g);
 /* 1 title, count, best day */
 add(0,7,DARK,t=>{const g=1-P(t,2.2,.2);if(t<2.5)ghost(String(D.year),-60-t*26,1830,560,C.por,.07*g);drawHook(t);if(g>0){title(g,D);corner(80,240,1,1,120,E(P(t,.1,.6)),C.por);corner(1000,1660,-1,-1,120,E(P(t,.2,.6)),C.por)}const e=best?{t1:4.85}:{};
  wd(t,`my ${D.year} in code`,W/2,560,92,2.75,{al:'c',glow:1,...e});wd(t,head[1],W/2,1330,130,3.05,{al:'c',glow:1,w:700,mx:880,...e});wd(t,head[2],W/2,1420,56,3.6,{al:'c',c:'#aab3b0',...e});
  if(best){wd(t,'my biggest day',W/2,560,92,5.15,{al:'c',glow:1});wd(t,`${best.d} ${MONTHS[best.m]}`,W/2,1400,170,5.6,{al:'c',glow:1,mx:880})}},{fy:900});
 /* 2 the year, one block per day */
 if(c)add(7,11,PAPER,t=>{const u=t-7,sw=9.1,cw=27,rh=68,x0=122,y0=790;wd(t,'my longest streak',80,400,84,7.1,{c:K,t1:sw});big(t,`${c.streak.n} day${c.streak.n>1?'s':''}`,80,420,230,7.4,{c:K,t1:sw});wd(t,'my busiest month',80,400,84,sw+.1,{c:K});big(t,MONTHS[c.month],80,420,230,sw+.4,{c:K});
   const top=Math.max(1,best.count);MONTHS.forEach((m,i)=>mono(m[0],80,y0+i*rh+42,32,K,E(P(u,.2+i*.05,.3))));
   c.days.forEach((d,i)=>{const p=E(P(u,.25+i*.0032,.35));if(p<=0)return;const v=Math.sqrt(d.count/top),on=t<sw?i>=c.streak.a&&i<=c.streak.b&&u>1.2+(i-c.streak.a)/c.streak.n*.4:d.m==c.month&&d.count>0,w=22*p,h=54*p;X.fillStyle=on?C.coral:d.count?`rgba(11,17,19,${.22+.78*v})`:'rgba(11,17,19,.07)';X.beginPath();X.roundRect(x0+(d.d-1)*cw+(22-w)/2,y0+d.m*rh+(54-h)/2,w,h,4);X.fill()});
   wd(t,'every block is one day',80,1700,56,8,{c:K})},{fx:540,fy:1200});else other(7,11,PAPER);
 /* 3 to 5 builds */
 [[11,14.5],[14.5,18],[18,21.5]].forEach(([a,b],i)=>D.builds[i]?buildPoster(a,b,i,D,i!=1):other(a,b,i==1?PAPER:DARK));
 /* 6 languages */
 if(D.langs.length)add(21.5,25,PAPER,t=>{const u=t-21.5,m=D.langs[0][1];disc(860,1500,300,E(P(u,.1,.7)),C.coral);wd(t,'mostly written in',80,400,84,21.6,{c:K});big(t,D.langs[0][0],80,420,230,22,{c:K});D.langs.forEach(([l,n],i)=>{const T=.8+i*.22,y=890+i*200;wd(t,l,80,y,84,21.5+T,{c:K,w:600,mx:620});mono(`${n} repo${n>1?'s':''}`,960,y,40,K,P(u,T+.1,.3),'right');X.fillStyle=K;X.fillRect(80,y+34,880*n/m*E(P(u,T,.7)),26)})},{fx:540,fy:1000});else other(21.5,25,PAPER);
 /* 7 merged */
 if(D.merged)statPoster(25,28,{small:'pull requests merged',v:D.merged,one:'one block per pull request',sub:'in '+D.year},DARK);else other(25,28,DARK);
 /* 8 misses */
 if(D.misses.length)add(28,31.5,PAPER,t=>{const u=t-28;disc(880,1420,300,E(P(u,.2,.7)),C.coral);pair(t,'not everything','worked out',80,400,96,220,28.1,{c:K,mx:880});D.misses.forEach((q,i)=>{const T=.9+i*.45,y=890+i*250;wd(t,q,80,y,140,28+T,{c:K,st:.07,w:700,mx:860});line(80,y+90,960,y+90,E(P(u,T,.6)),K,3)})},{fx:300,fy:830});else other(28,31.5,PAPER);
 /* 9 reach: areas to scale */
 const rc=[['LinkedIn impressions',D.liN],['Instagram views',D.igN]].filter(q=>q[1]>0).sort((a,b)=>b[1]-a[1]);
 if(rc.length)add(31.5,35,CORAL,t=>{const u=t-31.5,R1=390,R2=rc[1]?R1*Math.sqrt(rc[1][1]/rc[0][1]):0;wd(t,'and people watched',80,400,120,31.6,{c:K,w:700,mx:880});wd(t,(D.period||`in ${D.year}`)+(rc[1]?', circles to scale':''),80,480,54,32,{c:K});
   const A=[430,980],ang=.85,B=[A[0]+Math.cos(ang)*(R1+R2*.72),A[1]+Math.sin(ang)*(R1+R2*.72)];if(B[0]+R2>1020)B[0]=1020-R2;disc(A[0],A[1],R1,Math.sqrt(IO(P(u,.2,1.2))),K);if(R2)disc(B[0],B[1],R2,Math.sqrt(IO(P(u,.5,1.2))),C.por);
   const lab=(q,x,y,r,cl_,d)=>{const s=Math.min(150,r*.5),e=IO(P(u,d,1.2));X.save();X.globalAlpha=P(u,d+.2,.2);X.textAlign='center';X.fillStyle=cl_;X.font=`700 ${s}px FD`;X.letterSpacing=-s*.045+'px';X.fillText(fmt(q[1]*e),x,y);X.font='500 44px FD';X.letterSpacing='-1px';X.fillText(q[0],x,y+Math.max(58,s*.45));X.restore()};
   lab(rc[0],A[0]-20,A[1]-30,R1,C.por,.2);if(rc[1]){if(R2>170)lab(rc[1],B[0],B[1]+10,R2,K,.5);else wd(t,`${fmt(rc[1][1])} ${rc[1][0]}`,80,1640,64,32.6,{c:K,w:600,mx:880})}},{fx:430,fy:980});else other(31.5,35,CORAL);
 /* 10 level */
 if(D.rank&&D.showLevel!==false)levelPoster(35,39,D);else other(35,39,PAPER);
 /* 11 question, handles, then back to frame 0 */
 const hs=[['GitHub',D.login],['LinkedIn',D.li],['Instagram',D.ig]].filter(q=>q[1]);
 add(39,44,DARK,t=>{const u=t-39,o=1-P(u,2.6,.2);
  if(o>0){const p=E(P(u,.05,.5));if(D.face){X.save();X.globalAlpha=p*o;X.beginPath();X.arc(540,470+(1-p)*70,150,0,7);X.clip();X.drawImage(D.face,390,320+(1-p)*70,300,300);X.restore();dash(540,470+(1-p)*70,176,u*.4,p*o,C.por)}
   pair(t,'what should I',`build in ${D.year+1}`,W/2,810,100,200,39.15,{al:'c',glow:1,t1:41.6,mx:880,b:{al:'c',c:C.coral,gc:'rgba(255,91,58,.5)'}});
   hs.forEach(([l,h],i)=>{const y=1190+i*130,q=E(P(u,.8+i*.15,.4))*o;if(q<=0)return;X.save();X.globalAlpha=q;line(80,y-78,1000,y-78,1,'#3a4548',2);X.restore();mono(l,80,y,36,'#aab3b0',q);X.save();X.globalAlpha=q;X.fillStyle=C.por;X.textAlign='right';let s=62;const w=size(h,s,600);if(w>640)s*=640/w;X.font=`600 ${s}px FD`;X.letterSpacing=-s*.03+'px';X.fillText(h,1000,y);X.restore()})}
  if(u>2.6)drawHook(0,(u-2.6)*1.05);const g=P(u,3.85,.4);if(g>0){ghost(String(D.year),-60,1830,560,C.por,.07*g);title(g,D)}},{tr:'none'})}

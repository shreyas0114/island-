document.fonts.load('60px Pac').catch(()=>{}).then(()=>{
const C=CONTENT, T=THREE, $=s=>document.querySelector(s);
const renderer=new T.WebGLRenderer({canvas:$('#c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene(); scene.background=new T.Color(0x0d0b30); scene.fog=new T.Fog(0x0d0b30,70,210);
const cam=new T.PerspectiveCamera(55,1,.1,600);
scene.add(new T.HemisphereLight(0xb9a6ff,0x3a2450,.85));
const sun=new T.DirectionalLight(0xffd9ec,.55); sun.position.set(10,30,20); scene.add(sun);

const mats={}, lam=c=>mats[c]||(mats[c]=new T.MeshLambertMaterial({color:c})), glow=c=>mats['g'+c]||(mats['g'+c]=new T.MeshBasicMaterial({color:c}));
function add(parent,geo,mat,x=0,y=0,z=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
const box=(p,w,h,d,c,x,y,z,g)=>add(p,new T.BoxGeometry(w,h,d),g?glow(c):lam(c),x,y,z);
const cyl=(p,a,b,h,c,x,y,z,g,s=24)=>add(p,new T.CylinderGeometry(a,b,h,s),g?glow(c):lam(c),x,y,z);
const ball=(p,r,c,x,y,z,g)=>add(p,new T.SphereGeometry(r,16,12),g?glow(c):lam(c),x,y,z);

/* sky, sea, moon */
const sea=add(scene,new T.PlaneGeometry(900,900),new T.MeshPhongMaterial({color:0x123a78,shininess:90,specular:0x8877ff}),0,-1.2,0); sea.rotation.x=-Math.PI/2;
{const a=[];for(let i=0;i<900;i++){const t=Math.random()*6.283,r=250;a.push(Math.cos(t)*r,8+Math.random()*130,Math.sin(t)*r)}
const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));scene.add(new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.3,fog:false})));}
const moon=add(scene,new T.SphereGeometry(9,32,24),new T.MeshBasicMaterial({color:0xfff3d6,fog:false}),60,62,-190);

/* text + images */
function textSprite(parent,text,x,y,z,w,color='#fff',halo='#ff4f9d'){
  const cv=document.createElement('canvas');cv.width=1024;cv.height=200;const k=cv.getContext('2d');
  let s=110;do{k.font=`${s}px Pac, cursive`;s-=4}while(k.measureText(text).width>960);
  k.textAlign='center';k.textBaseline='middle';k.shadowColor=halo;k.shadowBlur=28;k.fillStyle=color;k.fillText(text,512,100);k.fillText(text,512,100);
  const m=add(parent,new T.PlaneGeometry(w,w*200/1024),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,fog:false}),x,y,z);return m}
function picture(parent,key,w,h,x,y,z,info){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);
  box(g,w+.35,h+.35,.15,0xffe3b0,0,0,-.1,true);
  const mat=new T.MeshBasicMaterial({color:0xffffff}),m=add(g,new T.PlaneGeometry(w,h),mat);
  new T.TextureLoader().load(TEX[key],t=>{const a=t.image.width/t.image.height,b=w/h; /* cover-crop */
    if(a>b){t.repeat.set(b/a,1);t.offset.set((1-b/a)/2,0)}else{t.repeat.set(1,a/b);t.offset.set(0,(1-a/b)*.65)}
    mat.map=t;mat.needsUpdate=true});
  m.userData=info;clickables.push(m);return g}
const clickables=[];

/* little characters */
function person(girl){
  const g=new T.Group(),skin=0xc98d6b,hair=0x1b1216,legs=[],arms=[];
  for(const s of[-1,1]){const l=new T.Group();l.position.set(s*.22,.9,0);g.add(l);box(l,.3,.9,.32,girl?0xc98d6b:0xf1ead9,0,-.45,0);box(l,.34,.16,.46,0x3b2733,0,-.86,.06);legs.push(l)}
  if(girl){cyl(g,.36,.8,1.05,0x9c1739,0,.95,0);cyl(g,.8,.82,.09,0xffc857,0,.47,0,true);box(g,.62,.62,.4,0xf7f1ec,0,1.78,0);
    const d=box(g,.18,1.5,.05,0xe84f8c,0,1.55,.24);d.rotation.z=-.45;const e=box(g,.07,1.5,.06,0x22a6b3,.09,1.55,.25);e.rotation.z=-.45}
  else{box(g,.8,1.3,.46,0xf4ecd8,0,1.45,0);box(g,.06,.7,.02,0xcdbb90,0,1.75,.24)}
  for(const s of[-1,1]){const a=new T.Group();a.position.set(s*(girl?.44:.52),2.0,0);g.add(a);box(a,.2,.8,.22,girl?skin:0xf4ecd8,0,-.36,0);box(a,.18,.18,.2,skin,0,-.82,0);arms.push(a)}
  const h=new T.Group();h.position.y=2.55;g.add(h);ball(h,.46,skin,0,0,0);
  const cap=add(h,new T.SphereGeometry(.5,20,14,0,6.283,0,1.25),lam(hair),0,.03,-.03);cap.rotation.x=-.28;
  if(girl){box(h,.9,.95,.28,hair,0,-.34,-.33);for(const s of[-1,1])box(h,.16,.75,.4,hair,s*.43,-.26,-.06);ball(h,.04,0xe0304f,0,.14,.45,true)}
  else{const b=add(h,new T.SphereGeometry(.475,20,10,0,6.283,2.2,.95),lam(0x2a1b1c));b.rotation.x=-.25}
  for(const s of[-1,1])ball(h,.055,0x140d10,s*.16,.02,.43,true);
  box(h,.18,.04,.04,0x7a2438,0,-.17,.43,true);
  g.userData={legs,arms,head:h};return g}
const boy=person(false),girl=person(true);scene.add(boy,girl);

/* props */
function palm(p,x,z,s=1){const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(s);p.add(g);
  const tr=cyl(g,.18,.34,5,0x6b4636,0,2.5,0,false,8);tr.rotation.z=.08;
  for(let i=0;i<7;i++){const l=new T.Group();l.position.set(-.2,5,0);l.rotation.y=i*.9;g.add(l);const f=add(l,new T.ConeGeometry(.45,3,4),lam(0x1f8a6a),1.4,-.25,0);f.rotation.z=-1.8;f.scale.z=.25}}
function lantern(p,x,z){box(p,.5,.15,.5,0x2b2140,x,.1,z);box(p,.36,.5,.36,0xffc45e,x,.42,z,true);box(p,.5,.12,.5,0x2b2140,x,.74,z)}
function lights(p,x1,x2,y,z){box(p,.18,y,.18,0x3a2a55,x1,y/2,z);box(p,.18,y,.18,0x3a2a55,x2,y/2,z);
  for(let i=0;i<=20;i++){const t=i/20;ball(p,.12,[0xffd86b,0xff8fbd,0x8fe3ff][i%3],x1+(x2-x1)*t,y-Math.sin(t*Math.PI)*.9,z,true)}}

/* ring of islands */
const N=C.stops.length,R=58,stations=[],angle=i=>i/N*Math.PI*2;
const onRing=(a,r=R)=>new T.Vector3(Math.sin(a)*r,0,Math.cos(a)*r);
for(let a=0;a<Math.PI*2;a+=1.25/R){const p=onRing(a);const k=box(scene,3.4,.22,1.1,0x8a5a44,p.x,-.12,p.z);k.rotation.y=a+Math.PI/2;k.rotation.y=a}
for(let i=0;i<N*5;i++){const a=(i+.5)/(N*5)*Math.PI*2;for(const r of[R-2,R+2]){const p=onRing(a,r);lantern(scene,p.x,p.z)}}
C.stops.forEach((s,i)=>{
  const g=new T.Group();g.position.copy(onRing(angle(i)));g.rotation.y=angle(i);scene.add(g);stations.push(g); /* local -z faces the island centre */
  g.rotation.y=angle(i)+Math.PI; /* local -z points outward */
  cyl(g,12,13,1,0x3a2f63,0,-.65,-4,false,40);cyl(g,12.3,12.3,.12,0x5fd6e8,0,-1.05,-4,true,40);
  palm(g,-10.5,-7,1.1);palm(g,10.5,-6,.95);
});

/* 0 welcome */
{const g=stations[0];for(const s of[-1,1]){cyl(g,.25,.3,6,0x6b4636,s*4.6,3,-4);for(let i=0;i<9;i++)ball(g,.28,i%2?0xff7fb0:0xffd1e3,s*4.6+Math.sin(i*2)*.35,1+i*.6,-3.8,true)}
 box(g,10,2.5,.3,0x2c1c46,0,6.4,-4);textSprite(g,'Welcome, Chinu',0,6.7,-3.8,9.4);textSprite(g,`${C.realName}  &  ${C.me}`,0,5.7,-3.8,6,'#ffe3a3','#ff9d4d');lights(g,-9,9,8.6,-6)}
/* 1 gallery */
{const g=stations[1];box(g,17,11,.4,0x3b1d42,0,5.5,-9);textSprite(g,'Our Memories',0,11.9,-8.5,10);
 C.photos.forEach(([k,cap],i)=>{const top=i<4,x=top?(i-1.5)*3.8:(i-5)*3.8;picture(g,k,3.1,4.1,x,top?7.8:3,-8.6,{type:'photo',i,st:1})})}
/* 2 cinema */
{const g=stations[2];textSprite(g,'Chinu Cinema',0,9.6,-8,10,'#fff','#4fc3ff');
 C.videos.forEach(([k],i)=>{const x=(i-1.5)*3.9,p=picture(g,k,3.2,5.6,x,4.4,-8+Math.abs(i-1.5)*.7,{type:'video',i,st:2});p.rotation.y=-(i-1.5)*.14;
  const tri=add(p,new T.CircleGeometry(.55,3),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85}),0,0,.05);
  box(g,.2,1.6,.2,0x3a2a55,x,.8,p.position.z)});for(let i=-6;i<=6;i+=2)box(g,1.2,.6,.8,0x9c1739,i*1.1,.3,-2.5)}
/* 3 dance */
const tiles=[];let ring3;
{const g=stations[3];for(let x=0;x<6;x++)for(let z=0;z<4;z++){const m=add(g,new T.BoxGeometry(1.9,.12,1.9),new T.MeshBasicMaterial(),(x-2.5)*2,.02,2.6-z*2);tiles.push({m,k:x+z})}
 ring3=add(g,new T.TorusGeometry(6,.18,8,60,Math.PI),glow(0xff5fd0),0,.2,-6);add(g,new T.TorusGeometry(6.6,.1,8,60,Math.PI),glow(0x6be7ff),0,.2,-6);
 textSprite(g,'Dance With Me',0,8.3,-6,10);lights(g,-9,9,5,-8)}
/* 4 ferris wheel */
const wheel=new T.Group(),cabins=[];
{const g=stations[4];wheel.position.set(0,7.6,-9);g.add(wheel);
 add(wheel,new T.TorusGeometry(6,.12,8,64),glow(0x9ad9ff));add(wheel,new T.TorusGeometry(4.6,.07,8,64),glow(0xff8fbd));
 for(let i=0;i<10;i++){const a=i/10*6.283,sp=box(wheel,6,.07,.07,0xbfa8ff,Math.cos(a)*3,Math.sin(a)*3,0,true);sp.rotation.z=a;
  const c=new T.Group();c.position.set(Math.cos(a)*6,Math.sin(a)*6,.2);wheel.add(c);box(c,1,.8,.8,[0xff5fa2,0xffb457,0x6be7ff][i%3],0,-.55,0);cyl(c,0,.75,.35,0xffffff,0,0,0,false,6);cabins.push(c)}
 for(const s of[-1,1]){const l=box(g,.35,8.4,.35,0x8d7ac4,s*2,3.8,-9.3);l.rotation.z=s*.27}}
/* 5 lantern heart + letter */
let env;
{const g=stations[5];for(let i=0;i<40;i++){const t=i/40*6.283,x=16*Math.sin(t)**3,y=13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t);ball(g,.2,0xffb6d5,x*.42,.25,-y*.36-2,true);if(i%4==0)lantern(g,x*.52,-y*.45-2)}
 env=new T.Group();env.position.set(0,3.6,-5);g.add(env);box(env,3.6,2.3,.2,0xfff1dc,0,0,0);
 for(const s of[-1,1]){const l=box(env,2.14,.07,.05,0xd99ab0,s*.9,.45,.13,true);l.rotation.z=s*.57}ball(env,.34,0xe0304f,0,-.05,.15,true);
 env.children[0].userData={type:'letter',st:5};clickables.push(env.children[0]);lights(g,-8,8,7.5,-9)}
/* 6 finale */
{const g=stations[6];for(let i=0;i<7;i++){const a=(i-3)*.33;picture(g,C.photos[i][0],2,2.7,Math.sin(a)*11,2.1,-Math.cos(a)*11+2,{type:'photo',i,st:6}).rotation.y=-a}
 for(let x=-6;x<=6;x+=1.5)lantern(g,x,-3.5)}

/* fireworks */
const bursts=[];
function firework(){const g=stations[cur],c=new T.Vector3((Math.random()-.5)*(camW<1?11:26),10+Math.random()*8,-12-Math.random()*6);g.localToWorld(c);
  const p=[],v=[];for(let i=0;i<110;i++){const d=new T.Vector3().randomDirection().multiplyScalar(4+Math.random()*3);v.push(d);p.push(c.x,c.y,c.z)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const m=new T.Points(geo,new T.PointsMaterial({color:new T.Color().setHSL(Math.random(),.9,.65),size:.38,transparent:true,depthWrite:false,fog:false}));
  scene.add(m);bursts.push({m,v,t:0});boom()}

/* original music made in the browser (or drop your own at assets/music.mp3) */
let ac,master,muted=false,ducked=false,own=null;
function note(f,t,d,v,type='sine'){const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(v,t+.03);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a).connect(master);o.start(t);o.stop(t+d)}
function synth(){let next=ac.currentTime+.1,step=0;const chords=[[261.6,329.6,392],[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7]];
  setInterval(()=>{while(next<ac.currentTime+.6){const ch=chords[(step>>3)%4];if(step%8==0){ch.forEach(f=>note(f,next,3,.05,'triangle'));note(ch[0]/2,next,2.4,.09)}
    note(ch[[0,1,2,1,2,0,2,1][step%8]]*2,next,.9,.06);next+=.36;step++}},200)}
function startMusic(){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.connect(ac.destination);
  const a=new Audio('assets/music.mp3');a.loop=true;a.play().then(()=>{own=a;vol()}).catch(()=>synth())}
function vol(){const off=muted||ducked;if(master)master.gain.value=off?0:1;if(own){own.muted=off;own.volume=.6}$('#mute').textContent=muted?'🔇':'🔊'}
function boom(){if(ac&&!muted&&!ducked){note(90+Math.random()*60,ac.currentTime,.5,.12);note(900+Math.random()*900,ac.currentTime+.05,.35,.025,'triangle')}}

/* modals */
const body=$('#body');
function open(html){body.innerHTML=html;$('#modal').hidden=false;$('#modal').scrollTop=0}
function close(){body.innerHTML='';$('#modal').hidden=true;ducked=false;vol()}
function grid(type){const list=type=='photo'?C.photos:C.videos;
  open('<div class="grid">'+list.map(([k,c],i)=>`<div class="pola" data-type="${type}" data-i="${i}"><img src="${TEX[k]}" alt="">${type=='video'?'▶ ':''}${c}</div>`).join('')+'</div>')}
function show(type,i){const list=type=='photo'?C.photos:C.videos,n=list.length;i=(i+n)%n;const[k,c]=list[i];
  ducked=type=='video';vol();
  const media=type=='photo'?`<img src="assets/photos/${k}.jpg" alt="${c}">`:`<video src="assets/videos/${k}.mp4" poster="${TEX[k]}" controls autoplay playsinline ${k=='v1'?'loop':''}></video>`;
  open(`<div class="big">${media}<p>${c}</p><div class="nav"><button data-type="${type}" data-i="${i-1}">‹ Prev</button><button class="ghost" data-grid="${type}">All</button><button data-type="${type}" data-i="${i+1}">Next ›</button></div></div>`)}
body.onclick=e=>{const b=e.target.closest('[data-i],[data-grid]');if(!b)return;b.dataset.grid?grid(b.dataset.grid):show(b.dataset.type,+b.dataset.i)};
const letter=()=>open('<div class="letter">'+C.letter.map((p,i)=>`<p style="animation-delay:${i*.9}s">${p}</p>`).join('')+'</div>');
$('#close').onclick=close;addEventListener('keydown',e=>{if(e.key=='Escape')close()});

/* journey */
let cur=0,from=0,walk=null,dancing=false,fwUntil=0;
function card(){const s=C.stops[cur];$('#t').textContent=s.title;$('#x').textContent=s.text;$('#t').hidden=$('#x').hidden=!s.title;
  $('#next').textContent=s.btn;$('#extra').textContent=s.extra||'';$('#extra').hidden=!s.extra;$('#back').hidden=cur==0;
  $('#card').hidden=false;$('#final').hidden=cur!=N-1;[...$('#dots').children].forEach((d,i)=>d.className=i==cur?'on':'')}
function go(to){if(walk)return;from=cur;cur=to;dancing=false;$('#card').hidden=$('#final').hidden=true;
  let d=angle(to)-angle(from);if(d>Math.PI)d-=6.283;if(d<-Math.PI)d+=6.283;walk={t:0,a:angle(from),d,dur:3.6}}
$('#next').onclick=()=>go((cur+1)%N);$('#back').onclick=()=>go((cur+N-1)%N);
$('#extra').onclick=()=>{const id=C.stops[cur].id;
  if(id=='gallery'||id=='finale')grid('photo');else if(id=='movies')grid('video');else if(id=='letter')letter();
  else if(id=='dance'){dancing=!dancing;$('#extra').textContent=dancing?'Stop 😅':'Dance! 💃'}else fwUntil=clock+7};
C.stops.forEach(()=>$('#dots').appendChild(document.createElement('i')));
$('#yr').textContent=C.year;
function countdown(){const ms=new Date(C.year,0,1)-Date.now();if(ms<=0){$('#count').textContent="It's here! 🎉";return}
  const s=ms/1000|0;$('#count').textContent=`${s/86400|0}d ${s/3600%24|0}h ${s/60%60|0}m ${s%60}s to go`}
setInterval(countdown,1000);countdown();
$('#go').onclick=()=>{$('#start').hidden=true;$('#hud').hidden=false;startMusic();card()};
$('#mute').onclick=()=>{muted=!muted;vol()};

const ray=new T.Raycaster();
$('#c').onclick=e=>{if(walk||!$('#start').hidden)return;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
  const h=ray.intersectObjects(clickables).find(h=>h.object.userData.st==cur);if(!h)return;const u=h.object.userData;u.type=='letter'?letter():show(u.type,u.i)};

/* camera fit: keep each scene's width visible on tall phones */
let camW=1,dist=22;
function resize(){const w=innerWidth,h=innerHeight;camW=w/h;renderer.setSize(w,h,false);cam.aspect=camW;
  cam.fov=Math.min(72,Math.max(50,2*Math.atan(Math.tan(.36)/camW)*180/Math.PI));
  dist=Math.max(19,9.4/(Math.tan(cam.fov*Math.PI/360)*camW)-7);
  cam.setViewOffset(w,h,0,h*.07,w,h);cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const camPos=new T.Vector3(),look=new T.Vector3(),lookNow=new T.Vector3(),ease=t=>t<.5?2*t*t:1-2*(1-t)**2;
let clock=0,last=performance.now(),nextFw=0,first=true;
function place(o,pos,face){o.position.copy(pos);o.rotation.y=face}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;clock+=dt;
  let moving=false;
  if(walk){walk.t+=dt/walk.dur;const k=ease(Math.min(1,walk.t)),a=walk.a+walk.d*k,dir=Math.sign(walk.d),face=a+dir*Math.PI/2;
    const p=onRing(a);place(boy,onRing(a,R-.7),face);place(girl,onRing(a,R+.7),face);
    camPos.copy(onRing(a-dir*13/R,R-5));camPos.y=7;look.copy(onRing(a+dir*5/R));look.y=2;moving=true;
    if(walk.t>=1){walk=null;card()}}
  else{const g=stations[cur];g.updateMatrixWorld();
    place(boy,g.localToWorld(new T.Vector3(-.85,0,1)),g.rotation.y);place(girl,g.localToWorld(new T.Vector3(.85,0,1)),g.rotation.y);
    const hi=cur==4||cur==6, sway=Math.sin(clock*.25)*1.2;
    camPos.copy(g.localToWorld(new T.Vector3(sway,hi?6:7,Math.min(dist,cur==6?30:46))));look.copy(g.localToWorld(new T.Vector3(0,cur==6?7:cur==4?6.5:4.6,-5)));}
  const k=first?1:1-Math.exp(-dt*3);first=false;cam.position.lerp(camPos,k);lookNow.lerp(look,k);cam.lookAt(lookNow);
  [boy,girl].forEach((o,i)=>{const u=o.userData,s=Math.sin(clock*8+i);u.legs[0].rotation.x=moving?s*.6:0;u.legs[1].rotation.x=moving?-s*.6:0;
    u.arms[0].rotation.set(moving?-s*.5:0,0,-.08);u.arms[1].rotation.set(moving?s*.5:0,0,.08);u.head.rotation.z=moving?0:Math.sin(clock*1.5+i*2)*.07;
    o.position.y=moving?Math.abs(s)*.1:0;
    if(!moving&&dancing){o.position.y=Math.abs(Math.sin(clock*6))*.5;o.rotation.y+=Math.sin(clock*2+i*3)*1.4;u.arms[0].rotation.z=-2.3-s*.4;u.arms[1].rotation.z=2.3+s*.4}
    else if(!moving&&cur==6){u.arms[i].rotation.z=(i?1:-1)*(2.5+Math.sin(clock*5)*.3)}});
  wheel.rotation.z=clock*.2;cabins.forEach(c=>c.rotation.z=-wheel.rotation.z);
  tiles.forEach(t=>t.m.material.color.setHSL((t.k*.13+Math.floor(clock*(dancing?4:1))*.17)%1,.75,dancing?.6:.42));
  env.position.y=3.6+Math.sin(clock*1.6)*.3;env.rotation.y=Math.sin(clock*.7)*.25;
  if(!walk&&(cur==6||cur==4)&&clock>nextFw){firework();nextFw=clock+(cur==6||clock<fwUntil?.45:1.8)}
  for(let i=bursts.length-1;i>=0;i--){const b=bursts[i],a=b.m.geometry.attributes.position;b.t+=dt;
    b.v.forEach((v,j)=>{v.y-=2.5*dt;v.multiplyScalar(1-dt*.9);a.setXYZ(j,a.getX(j)+v.x*dt,a.getY(j)+v.y*dt,a.getZ(j)+v.z*dt)});a.needsUpdate=true;b.m.material.opacity=1-b.t/2.2;
    if(b.t>2.2){scene.remove(b.m);b.m.geometry.dispose();b.m.material.dispose();bursts.splice(i,1)}}
  renderer.render(scene,cam);requestAnimationFrame(frame)}
/* draw signs after the font is ready is handled by preloading it */
requestAnimationFrame(frame);
window.__jump=i=>{cur=i;walk=null;first=true;card()};
});

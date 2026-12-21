'use strict';
/* CLOUDBREAKER v8 — tow rain clouds down to burning valleys, bright daylight.
   Law: every cloud on the cable sinks the tug 120 ft/min. Release = rain + climb.
   Deterministic staged shots (?shot=cover|rain|valley|debrief), offline, vendored three. */
const Q=new URLSearchParams(location.search),SHOT=Q.get('shot')||'';
let seed=20261220;const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),
 lerp=(a,b,t)=>a+(b-a)*t,fmt=n=>Math.round(n).toLocaleString('en-US');
const $=id=>document.getElementById(id);

const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(SHOT?1:Math.min(devicePixelRatio,1.75));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.02;
const scene=new THREE.Scene();scene.fog=new THREE.Fog(0xc4ecf4,2200,5200);
const camera=new THREE.PerspectiveCamera(54,16/10,.1,6000);
const sun=new THREE.DirectionalLight(0xfff1d2,1.55);sun.position.set(-700,900,420);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-620,right:620,top:620,bottom:-620,far:2600});
scene.add(sun,new THREE.HemisphereLight(0xbfe8ff,0x4a9a52,.55));
const fill=new THREE.DirectionalLight(0xcfeaff,.38);fill.position.set(650,320,-520);scene.add(fill);

/* daylight sky dome: azure zenith -> cyan -> warm pale horizon + sun disc */
scene.add(new THREE.Mesh(new THREE.SphereGeometry(3800,28,16),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,
 vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y;
  vec3 c=mix(vec3(.88,.95,.86),vec3(.30,.78,.94),smoothstep(-.04,.34,h));
  c=mix(c,vec3(.04,.42,.90),smoothstep(.30,.92,h));
  float s=pow(max(dot(d,normalize(vec3(-.58,.42,.34))),0.),160.);
  float glow=pow(max(dot(d,normalize(vec3(-.58,.22,.34))),0.),6.);
  gl_FragColor=vec4(c+vec3(1.,.94,.72)*s*1.6+vec3(1.,.82,.42)*glow*.30,1.);}`})));

const M=(c,r=.72,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const flat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.95,flatShading:true});
function box(w,h,d,c,x=0,y=0,z=0,ry=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),typeof c==='number'?M(c):c);
 o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;return o}
function cyl(rt,rb,h,c,x=0,y=0,z=0,seg=16){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),typeof c==='number'?M(c):c);
 o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
function sph(r,c,x=0,y=0,z=0,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(r,30,20),typeof c==='number'?M(c):c);
 o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;return o}
function tube(a,b,r,c){const d=b.clone().sub(a),len=d.length(),
 o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,12),typeof c==='number'?M(c):c);
 o.position.copy(a).add(b).multiplyScalar(.5);
 o.quaternion.setFromUnitVectors(V3(0,1,0),d.normalize());o.castShadow=true;return o}
function labelSprite(text,sub,color='#ffd166'){const cv=document.createElement('canvas');cv.width=512;cv.height=150;
 const g=cv.getContext('2d');g.fillStyle='rgba(7,44,68,.88)';g.beginPath();g.roundRect(6,6,500,138,26);g.fill();
 g.strokeStyle=color;g.lineWidth=5;g.stroke();g.textAlign='center';
 g.fillStyle='#fff';g.font='800 52px Arial';g.fillText(text,256,68);
 g.fillStyle=color;g.font='800 40px Arial';g.fillText(sub,256,122);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,depthTest:false}));
 sp.renderOrder=10;
 sp.scale.set(196,57,1);return sp}

/* ---------- world layout: 14 named valleys on 14 islands ---------- */
const VALLEYS=['Sawah Kering','Lembah Api','Teras Biru','Kampung Asap','Bukit Garam','Sungai Mati',
 'Padang Lonceng','Kebun Retak','Muara Panas','Lereng Abu','Dataran Sunyi','Taman Bara','Pesisir Kering','Puncak Debu'];
const SPOTS=[[-560,-430,330],[120,-720,360],[720,-430,320],[-880,90,300],[-240,-120,380],[400,-60,340],
 [920,150,310],[-640,620,340],[-60,500,390],[580,620,330],[1120,-680,300],[-1220,-300,290],[1180,540,300],[40,1080,320]];
function heightAt(x,z){let y=-6;
 for(const[cx,cz,R]of SPOTS){const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz);if(d>R*1.25)continue;
  const a=Math.atan2(dz,dx),t=d/R,
  ridge=Math.pow(Math.abs(Math.sin(a*3+cx*.011)),1.7)*.5+Math.pow(Math.abs(Math.sin(a*7+cz*.013)),2)*.24,
  h=Math.pow(Math.max(0,1-t),1.5)*(118+ridge*150)+Math.sin(a*9+cx)*5*Math.max(0,1-t);
  y=Math.max(y,h-6)}
 return y}

/* sea: bright turquoise, sun-glitter path toward the warm sun */
const sea=new THREE.Mesh(new THREE.PlaneGeometry(6400,6400,40,40),
 new THREE.MeshStandardMaterial({color:0x0898c0,roughness:.34,metalness:.08}));
sea.rotation.x=-Math.PI/2;sea.position.y=-5;sea.receiveShadow=true;
{const p=sea.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*.011)*Math.cos(p.getY(i)*.009)*3.2);
 sea.geometry.computeVertexNormals()}
scene.add(sea);
{const glit=new THREE.InstancedMesh(new THREE.PlaneGeometry(34,1.7),
  new THREE.MeshBasicMaterial({color:0xfff3c4,transparent:true,opacity:.55}),300),d=new THREE.Object3D();
 for(let i=0;i<300;i++){const t=rnd();
  d.position.set(-2100+t*2600+(rnd()-.5)*700,1.2,-1500+t*2100+(rnd()-.5)*900);
  d.rotation.set(-Math.PI/2,0,-.5+(rnd()-.5)*.5);d.scale.set(.5+rnd()*1.4,1,1);
  d.updateMatrix();glit.setMatrixAt(i,d.matrix)}
 scene.add(glit)}

const valleys=[];
function island(cx,cz,R,dry){
 const seg=80,rings=16,pos=[],col=[],idx=[];
 for(let j=0;j<=rings;j++)for(let i=0;i<=seg;i++){const a=i/seg*Math.PI*2,t=j/rings,
  x=cx+Math.cos(a)*R*t*1.12,z=cz+Math.sin(a)*R*t*1.12,y=heightAt(x,z);
  pos.push(x,y,z);
  const stops=dry?[[0,0xf2dc9e],[26,0xe0b04a],[70,0xd19a34],[130,0xb87a2c],[190,0xd8ecf8]]
   :[[0,0xf2dc9e],[26,0x4cbc4c],[70,0x2fa84a],[130,0x1e8a44],[190,0xd8ecf8]];
  let c=new THREE.Color(stops[stops.length-1][1]);
  for(let k=1;k<stops.length;k++)if(y<=stops[k][0]){
   c=new THREE.Color(stops[k-1][1]).lerp(new THREE.Color(stops[k][1]),
    clamp((y-stops[k-1][0])/(stops[k][0]-stops[k-1][0]),0,1));break}
  col.push(c.r,c.g,c.b)}
 for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const a=j*(seg+1)+i,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 geo.setIndex(idx);geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94}));
 m.receiveShadow=m.castShadow=true;scene.add(m);
 /* foam shoreline */
 const foam=new THREE.Mesh(new THREE.RingGeometry(R*.94,R*1.1,56),
  new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,side:THREE.DoubleSide}));
 foam.rotation.x=-Math.PI/2;foam.position.set(cx,1.6,cz);scene.add(foam);
 /* terraced fields seated on the real heightfield */
 for(let k=0;k<12;k++){const a=rnd()*6.28,rr=R*(.3+rnd()*.46),
   x=cx+Math.cos(a)*rr,z=cz+Math.sin(a)*rr,y=heightAt(x,z);if(y<20)continue;
  const f=box(52+rnd()*46,3.2,24+rnd()*20,
   dry?[0xe0b04a,0xc98a2c,0xecc95e][k%3]:[0x4cbc4c,0x1e9e52,0x84d63e][k%3],x,y+1.6,z,a);
  f.rotation.z=(rnd()-.5)*.1;scene.add(f)}
 /* river ribbon from high ground to shore */
 const ra=rnd()*6.28,rp=[];
 for(let k=0;k<=8;k++){const t=k/8,x=cx+Math.cos(ra)*R*t*1.02,z=cz+Math.sin(ra)*R*t*1.02;
  rp.push(V3(x,Math.max(2,heightAt(x,z)+1.4),z))}
 const river=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp),24,4.4,6),
  new THREE.MeshStandardMaterial({color:dry?0x8ab8c4:0x28c2e0,roughness:.25,metalness:.1}));
 scene.add(river);
 /* village houses on the slope */
 for(let k=0;k<10;k++){const a=rnd()*6.28,rr=R*(.24+rnd()*.4),
   x=cx+Math.cos(a)*rr,z=cz+Math.sin(a)*rr,y=heightAt(x,z);if(y<22)continue;
  const house=new THREE.Group();
  house.add(box(18,13,16,[0xfff3d2,0xffc98a,0xd8f2c4][k%3],0,6.5,0));
  house.add(box(6,8,1.6,0x6a4028,0,4,8.4));
  const roof=new THREE.Mesh(new THREE.ConeGeometry(16,11,4),flat(k%2?0xd63c2e:0x128a9e));
  roof.position.y=18.5;roof.rotation.y=.78;roof.castShadow=true;house.add(roof);
  house.position.set(x,y,z);house.rotation.y=rnd()*3;scene.add(house)}
}
SPOTS.forEach((s,i)=>{const dry=i%3!==2;island(s[0],s[1],s[2],dry);
 const ha=34+Math.round(rnd()*30);
 valleys.push({name:VALLEYS[i],pos:V3(s[0],heightAt(s[0],s[1])+26,s[1]),dry,saved:!dry,
  fire:i%3===0,timer:38+rnd()*64,wet:0,ha,
  reward:Math.round((900+ha*24)/100)*100,group:null,label:null})});

/* pines + broadleaf only where the ground is real */
const trunkG=new THREE.CylinderGeometry(1.7,2.6,14,10),leafG=new THREE.ConeGeometry(12,34,14),
 blobG=new THREE.IcosahedronGeometry(13,1);
const trunks=new THREE.InstancedMesh(trunkG,M(0x8a5c38),520),
 leaves=new THREE.InstancedMesh(leafG,M(0x147a38,.9),380),
 blobs=new THREE.InstancedMesh(blobG,M(0x28a844,.9),140);
{const d=new THREE.Object3D();let ti=0,li=0,bi=0,guard=0;
 while(ti<520&&guard++<6000){const s=SPOTS[ti%14],a=rnd()*6.28,r=60+rnd()*s[2]*.82,
  x=s[0]+Math.cos(a)*r,z=s[1]+Math.sin(a)*r,y=heightAt(x,z);if(y<18)continue;
  const sc=.55+rnd()*.85;d.rotation.set(0,rnd()*3,0);d.scale.set(sc,sc,sc);
  d.position.set(x,y+6*sc,z);d.updateMatrix();trunks.setMatrixAt(ti++,d.matrix);
  d.position.y=y+27*sc;d.updateMatrix();
  if(ti%4===0&&bi<140)blobs.setMatrixAt(bi++,d.matrix);
  else if(li<380)leaves.setMatrixAt(li++,d.matrix)}
 trunks.count=ti;leaves.count=li;blobs.count=bi}
trunks.castShadow=leaves.castShadow=blobs.castShadow=true;scene.add(trunks,leaves,blobs);

/* distant ridged ranges, not cones */
for(let i=0;i<15;i++){const a=i/15*6.28+.2,
 geo=new THREE.ConeGeometry(420+rnd()*280,560+rnd()*430,44,7),p=geo.attributes.position;
 for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),ang=Math.atan2(z,x),
  n=1+Math.sin(ang*5+i*2.7)*.16+Math.sin(ang*11+y*.01)*.09;
  p.setX(k,x*n);p.setZ(k,z*n)}
 geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,M(i%2?0x3a8a66:0x4078a8,.92));
 m.position.set(Math.cos(a)*2480,90,Math.sin(a)*2480);m.rotation.y=rnd()*3;scene.add(m);
 const cap=new THREE.Mesh(new THREE.ConeGeometry(105,175,30),M(0xffffff,.85));
 cap.position.copy(m.position);cap.position.y+=m.geometry.parameters.height/2-70;scene.add(cap)}

/* fire fronts: layered flame billboards + embers + smoke over scorched
   ground, name beacons on burning valleys — no cones */
function flameTexture(){const cv=document.createElement('canvas');cv.width=128;cv.height=192;
 const g=cv.getContext('2d');
 const tongue=(cx,w,h,col,a)=>{const gr=g.createLinearGradient(0,192,0,192-h);
  gr.addColorStop(0,col);gr.addColorStop(1,'rgba(255,120,0,0)');
  g.fillStyle=gr;g.globalAlpha=a;g.beginPath();
  g.moveTo(cx-w,192);g.quadraticCurveTo(cx-w*.72,192-h*.55,cx,192-h);
  g.quadraticCurveTo(cx+w*.72,192-h*.55,cx+w,192);g.closePath();g.fill()};
 tongue(64,58,186,'rgba(214,40,0,.95)',.95);
 tongue(38,34,140,'rgba(240,93,4,.95)',.9);tongue(92,32,128,'rgba(240,93,4,.95)',.9);
 tongue(64,36,150,'rgba(255,150,10,.98)',.95);
 tongue(64,16,88,'rgba(255,190,60,.95)',.9);
 tongue(64,7,46,'rgba(255,240,190,.95)',.9);
 const t=new THREE.CanvasTexture(cv);return t}
function smokeTexture(){const cv=document.createElement('canvas');cv.width=cv.height=128;
 const g=cv.getContext('2d');
 for(let i=0;i<16;i++){const x=24+rnd()*80,y=34+rnd()*60,r=16+rnd()*26,
  gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,'rgba(120,128,140,.5)');gr.addColorStop(1,'rgba(120,128,140,0)');
  g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,6.29);g.fill()}
 return new THREE.CanvasTexture(cv)}
const FLAME_TEX=flameTexture(),SMOKE_TEX=smokeTexture();
function buildFire(v){const g=new THREE.Group(),flames=[];
 const scorch=new THREE.Mesh(new THREE.CircleGeometry(84,32),
  new THREE.MeshBasicMaterial({color:0x2a1408,transparent:true,opacity:.38,depthWrite:false}));
 scorch.rotation.x=-Math.PI/2;scorch.position.y=3;scorch.scale.set(1.5,.62,1);g.add(scorch);
 /* tall layered tongues standing on a curved front line — from high
    angles this reads as a wall of flame, never a ringed disc */
 for(let i=0;i<34;i++){const t=i/33,x=(t-.5)*252+(rnd()-.5)*22,
  z=Math.sin(t*Math.PI)*-46+(rnd()-.5)*30,
  h=(64+rnd()*58)*(0.72+Math.sin(t*Math.PI)*.5),w=h*(.3+rnd()*.12),
  sp=new THREE.Sprite(new THREE.SpriteMaterial({map:FLAME_TEX,transparent:true,
   opacity:.52+rnd()*.3,depthWrite:false,blending:THREE.AdditiveBlending}));
  sp.position.set(x,h*.42,z);sp.scale.set(w,h,1);
  sp.userData={w,h,phase:rnd()*6.28};g.add(sp);flames.push(sp)}
 for(let i=0;i<12;i++){const t=rnd(),x=(t-.5)*220,z=26+rnd()*36,
  h=38+rnd()*34,w=h*.34,
  sp=new THREE.Sprite(new THREE.SpriteMaterial({map:FLAME_TEX,transparent:true,
   opacity:.44+rnd()*.24,depthWrite:false,blending:THREE.AdditiveBlending}));
  sp.position.set(x,h*.42,z);sp.scale.set(w,h,1);
  sp.userData={w,h,phase:rnd()*6.28};g.add(sp);flames.push(sp)}
 const emberGeo=new THREE.BufferGeometry(),ep=[];
 for(let i=0;i<70;i++){const a=rnd()*6.28,r=rnd()*115;
  ep.push(Math.cos(a)*r,20+rnd()*190,Math.sin(a)*r)}
 emberGeo.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));
 g.add(new THREE.Points(emberGeo,new THREE.PointsMaterial({color:0xffb84d,size:4.2,
  transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending})));
 for(let i=0;i<8;i++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:SMOKE_TEX,
   transparent:true,opacity:.5,depthWrite:false}));
  const sc=120+rnd()*110;sp.position.set((rnd()-.5)*150,130+i*34,(rnd()-.5)*150);
  sp.scale.set(sc,sc*.72,1);g.add(sp)}
 const glow=new THREE.PointLight(0xff7722,1.9,620);glow.position.y=76;g.add(glow);
 g.userData.flames=flames;
 g.position.copy(v.pos);g.visible=v.fire&&!v.saved;scene.add(g);v.group=g;
 const lab=labelSprite(v.name.toUpperCase(),'BURNS '+Math.round(v.timer)+' SEC','#ff8c42');
 lab.position.copy(v.pos).add(V3(0,232,0));lab.visible=false;scene.add(lab);v.label=lab}
valleys.forEach(buildFire);

/* wind gates: brass hoops, flying through grants sink relief */
const gates=[];
for(let i=0;i<6;i++){const g=new THREE.Group(),
 tor=new THREE.Mesh(new THREE.TorusGeometry(60,5,16,72),
  new THREE.MeshStandardMaterial({color:0xffaa00,emissive:0xa86400,emissiveIntensity:.85,metalness:.5,roughness:.28}));
 g.add(tor);
 const tor2=new THREE.Mesh(new THREE.TorusGeometry(52,1.8,10,72),
  new THREE.MeshBasicMaterial({color:0xfff3c4}));
 g.add(tor2);
 for(let k=0;k<12;k++){const a=k/12*6.28;g.add(sph(6.4,new THREE.MeshBasicMaterial({color:0xfff0b0}),Math.cos(a)*60,Math.sin(a)*60,0))}
 const disc=new THREE.Mesh(new THREE.CircleGeometry(57,36),
  new THREE.MeshBasicMaterial({color:0xbdf2ff,transparent:true,opacity:.16,side:THREE.DoubleSide}));
 g.add(disc);
 const glab=labelSprite('WIND GATE','SINK RELIEF +300');
 glab.position.set(30,66,0);glab.scale.set(118,35,1);g.add(glab);
 g.position.set(-780+i*315,320+((i*83)%170),-460+((i*211)%820));
 g.rotation.y=i*.7;scene.add(g);gates.push({g,cool:0})}


/* home strip: graded runway, piano keys, edge lights, windsock, hangar —
   the landing/refit point, labelled in-world */
{const cx=SPOTS[4][0],cz=SPOTS[4][1],y=heightAt(cx,cz)+3,strip=new THREE.Group();
 const deck=box(340,4,52,0x3c4c5c,0,0,0);strip.add(deck);
 for(let i=-7;i<=7;i++)strip.add(box(17,4.6,3.6,0xf6e3c8,i*22,0,0));
 [-1,1].forEach(sd=>{strip.add(box(340,4.6,3,0xffd166,0,0,sd*23.5));
  for(let i=0;i<5;i++)strip.add(box(22,4.6,4.4,0xffffff,-152,0,sd*(6.5+i*4)));
  for(let i=0;i<9;i++)strip.add(sph(2.6,new THREE.MeshBasicMaterial({color:0xffe2a0}),
   -160+i*40,5,sd*26))});
 const sock=cyl(1.4,1.4,40,0x8a8a96,138,20,44,7);strip.add(sock);
 const cone=new THREE.Mesh(new THREE.ConeGeometry(7.5,32,10),flat(0xff7b24));
 cone.rotation.z=1.35;cone.position.set(153,38,44);strip.add(cone);
 strip.add(box(58,26,42,0xd63c2e,-128,13,-66));
 strip.add(box(34,20,2.4,0x24313a,-128,10,-44.4));
 const hroof=new THREE.Mesh(new THREE.ConeGeometry(43,19,4),flat(0x128a9e));
 hroof.position.set(-128,35,-66);hroof.rotation.y=.78;strip.add(hroof);
 const slab=labelSprite('HOME STRIP','LAND · REFIT','#7fd4c1');
 slab.position.set(-128,86,-66);slab.scale.set(230,67,1);slab.name='striplabel';strip.add(slab);
 strip.position.set(cx,y,cz);strip.rotation.y=.6;scene.add(strip)}

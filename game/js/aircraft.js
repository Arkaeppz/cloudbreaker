/* ---------- towable rain clouds: cumulus mass, flat dark base, harness ---------- */
function makeCloud(scale=1,rainy=true){const g=new THREE.Group();
 const top=new THREE.MeshStandardMaterial({color:rainy?0xfbeed2:0xf0d4b4,roughness:1}),
  mid=new THREE.MeshStandardMaterial({color:rainy?0xe8cdb2:0xdcc0a4,roughness:1}),
  base=new THREE.MeshStandardMaterial({color:0x5d4d78,roughness:1});
 const puffs=[[0,14,0,44],[40,4,10,34],[-42,2,-6,36],[18,30,-18,32],[-22,28,16,30],
  [68,-6,-14,25],[-72,-8,12,26],[8,42,4,26],[-8,-12,26,28],[30,-13,-26,27]];
 puffs.forEach((p,i)=>g.add(sph(p[3],i>7?base:i>4?mid:top,p[0],p[1],p[2],1.3,.68,1)));
 /* tow harness: brass ring + bridle lines under the base */
 const ring=new THREE.Mesh(new THREE.TorusGeometry(17,2.6,8,24),M(0xc9973f,.3,.75));
 ring.rotation.x=Math.PI/2;ring.position.y=-34;g.add(ring);
 [[-52,-16,0],[52,-16,0],[0,-16,40],[0,-16,-40]].forEach(p=>
  g.add(tube(V3(p[0],p[1],p[2]),V3(0,-34,0),1.1,0x8a6a3a)));
 /* rain shaft: slanted streaks + grey veil */
 const rain=new THREE.Group(),rm=new THREE.LineBasicMaterial({color:0xaee6ff,transparent:true,opacity:.8});
 for(let i=0;i<130;i++){const x=(rnd()-.5)*165,z=(rnd()-.5)*82,y=-40-rnd()*36,
   geo=new THREE.BufferGeometry().setFromPoints([V3(x,y,z),V3(x-9,y-74,z)]);
  rain.add(new THREE.Line(geo,rm))}
 const veil=new THREE.Mesh(new THREE.CylinderGeometry(86,104,190,20,1,true),
  new THREE.MeshBasicMaterial({color:0x9fc8e0,transparent:true,opacity:.07,side:THREE.DoubleSide,depthWrite:false}));
 veil.position.y=-128;rain.add(veil);
 rain.visible=false;g.add(rain);g.userData.rain=rain;g.scale.setScalar(scale);return g}
const clouds=[];
for(let i=0;i<18;i++){const c=makeCloud(.85+rnd()*.6);
 c.position.set(-1100+rnd()*2200,360+rnd()*300,-1000+rnd()*2000);
 c.userData={rain:c.userData.rain,water:72+Math.round(rnd()*28),towed:false,
  home:c.position.clone(),phase:rnd()*6.28};
 scene.add(c);clouds.push(c)}
for(let i=0;i<13;i++){const c=makeCloud(1.6+rnd()*1.6,false);
 c.position.set(-2000+rnd()*4000,700+rnd()*460,-2000+rnd()*4000);scene.add(c)}

/* ---------- hero rain-tug: lathe hull, airfoil wings, human pilot ---------- */
function airfoilWing(span,chord,thick,mat){const s=new THREE.Shape();
 s.moveTo(-chord/2,0);s.quadraticCurveTo(-chord/2,thick,chord*.12,thick*.82);
 s.quadraticCurveTo(chord/2,thick*.3,chord/2,0);
 s.quadraticCurveTo(chord/2,-thick*.32,-chord/2,0);
 const geo=new THREE.ExtrudeGeometry(s,{depth:span,bevelEnabled:true,bevelThickness:1.6,bevelSize:1.6,bevelSegments:1,steps:1});
 const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;return m}
function decal(text){const cv=document.createElement('canvas');cv.width=512;cv.height=128;
 const g=cv.getContext('2d');g.clearRect(0,0,512,128);g.textAlign='center';
 g.fillStyle='#5e1626';g.font='900 74px Arial';g.fillText(text,256,86);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(52,13),
  new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));
 return m}
function makePlane(){const g=new THREE.Group(),
 cream=M(0xf6e7c4,.46,.08),wine=M(0x571426,.42,.16),brass=M(0xc9973f,.28,.78),
 dark=M(0x24313a,.55),skin=M(0xc98a62,.62),coat=M(0xb85c2e,.72);
 /* lathe fuselage, nose +X */
 const pts=[[0.1,-64],[7,-60],[12.5,-44],[16,-22],[17.4,2],[16.4,24],[13.5,42],[9,54],[4.5,62],[0.1,66]]
  .map(p=>new THREE.Vector2(p[0],p[1]));
 const hull=new THREE.Mesh(new THREE.LatheGeometry(pts,26),cream);
 hull.rotation.z=-Math.PI/2;hull.castShadow=hull.receiveShadow=true;g.add(hull);
 [-30,-6,20].forEach(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(x===20?16.6:17.2,.75,6,30),wine);
  r.rotation.y=Math.PI/2;r.position.x=x;g.add(r)});
 const cheat=box(74,3.4,34.6,wine,-4,-4.5,0);cheat.scale.z=.98;g.add(cheat);
 [-1,1].forEach(sd=>{const d=decal('CB-14');d.position.set(-24,5,sd*16.9);
  d.rotation.y=sd>0?0:Math.PI;g.add(d)});
 /* engine cowling, spinner, prop + blur disc */
 const cowl=cyl(9.5,13.5,20,wine,58,0,0,20);cowl.rotation.z=Math.PI/2;g.add(cowl);
 const spinner=new THREE.Mesh(new THREE.ConeGeometry(6.5,17,16),brass);
 spinner.rotation.z=-Math.PI/2;spinner.position.x=76;spinner.castShadow=true;g.add(spinner);
 const prop=new THREE.Group();
 for(let i=0;i<3;i++){const hold=new THREE.Group(),
   blade=box(2,54,7.5,dark,0,27,0);blade.rotation.y=.5;hold.add(blade);
   hold.rotation.x=i*2.094;prop.add(hold)}
 const blur=new THREE.Mesh(new THREE.CircleGeometry(56,36),
  new THREE.MeshBasicMaterial({color:0x2c3644,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));
 blur.rotation.y=Math.PI/2;prop.add(blur);prop.position.x=71;g.add(prop);g.userData.prop=prop;
 [-1,1].forEach(sd=>{const ex=cyl(1.7,2.1,17,dark,48,-9,sd*10,8);
  ex.rotation.z=1.15;g.add(ex)});
 /* low dihedral wings with ribs + brass tips + nav lights */
 [-1,1].forEach(sd=>{const w=airfoilWing(88,38,6.5,wine);
  w.position.set(-2,9,sd>0?6:-94);w.rotation.x=sd*-.085;g.add(w);
  for(let r=0;r<5;r++){const rib=box(39,1.5,2,cream,-2,12.6-Math.abs(r-2)*.4,sd*(20+r*17));
   rib.rotation.x=sd*-.085;g.add(rib)}
  g.add(box(30,3.4,15,brass,-2,15.5,sd*90));
  g.add(sph(3.2,new THREE.MeshBasicMaterial({color:sd>0?0x44ff88:0xff4444}),-2,16,sd*97));
  const strut=tube(V3(8,-12,sd*10),V3(2,8,sd*52),1.5,dark);g.add(strut)});
 /* tail: airfoil stabiliser + shaped fin + rudder stripe */
 const stab=airfoilWing(66,24,4.4,wine);stab.position.set(-56,7,-33);g.add(stab);
 const finShape=new THREE.Shape();finShape.moveTo(-14,0);finShape.quadraticCurveTo(-12,30,4,34);
 finShape.quadraticCurveTo(14,20,13,0);finShape.lineTo(-14,0);
 const fin=new THREE.Mesh(new THREE.ExtrudeGeometry(finShape,{depth:3.4,bevelEnabled:false}),wine);
 fin.position.set(-58,8,-1.7);fin.castShadow=true;g.add(fin);
 g.add(box(9,26,4.2,brass,-63,21,0));
 const tw=new THREE.Mesh(new THREE.TorusGeometry(5.5,2.2,8,16),dark);
 tw.position.set(-58,-15,0);g.add(tw);
 /* faired gear: legs, spats, spoked wheels */
 [-1,1].forEach(sd=>{g.add(tube(V3(14,-10,sd*9),V3(19,-27,sd*25),2.2,dark));
  g.add(tube(V3(-4,-11,sd*9),V3(19,-27,sd*25),1.7,dark));
  const spat=sph(12,wine,19,-25,sd*26,1.35,.95,.42);g.add(spat);
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(10.5,3.6,9,22),dark);
  wheel.position.set(19,-29,sd*27);wheel.castShadow=true;g.add(wheel);
  const hub=cyl(3.4,3.4,5.5,brass,19,-29,sd*27,12);hub.rotation.x=Math.PI/2;g.add(hub);
  for(let k=0;k<4;k++){const sp=box(1.4,19,1.2,brass,19,-29,sd*29.6);sp.rotation.z=k*.785;g.add(sp)}});
 /* open cockpit: instrument panel with lit gauges, coaming, seat */
 const rim=new THREE.Mesh(new THREE.TorusGeometry(12.5,2,8,24),wine);
 rim.rotation.x=Math.PI/2;rim.position.set(12,15.5,0);rim.scale.set(1.25,1,1);g.add(rim);
 const screen=sph(10,new THREE.MeshStandardMaterial({color:0xaadcf0,transparent:true,opacity:.42,roughness:.1,metalness:.2}),
  25,19,0,.55,.85,.95);g.add(screen);
 g.add(box(3,13,21,dark,23,13,0));
 {const cv=document.createElement('canvas');cv.width=256;cv.height=160;
  const c2=cv.getContext('2d');c2.fillStyle='#16202a';c2.fillRect(0,0,256,160);
  [[42,44],[128,44],[214,44],[42,118],[128,118],[214,118]].forEach((d,i)=>{
   c2.beginPath();c2.arc(d[0],d[1],31,0,6.29);c2.fillStyle='#0c141c';c2.fill();
   c2.lineWidth=5;c2.strokeStyle='#c9973f';c2.stroke();
   for(let k=0;k<9;k++){const a=.75+k*.62;
    c2.beginPath();c2.moveTo(d[0]+Math.cos(a)*23,d[1]+Math.sin(a)*23);
    c2.lineTo(d[0]+Math.cos(a)*28,d[1]+Math.sin(a)*28);
    c2.lineWidth=3;c2.strokeStyle='#f6e7c4';c2.stroke()}
   const na=.75+((i*1.37)%4.4);c2.beginPath();c2.moveTo(d[0],d[1]);
   c2.lineTo(d[0]+Math.cos(na)*24,d[1]+Math.sin(na)*24);
   c2.lineWidth=4;c2.strokeStyle='#ff8c42';c2.stroke()});
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(20,12.5),
   new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
  panel.position.set(21.3,13.5,0);panel.rotation.y=-Math.PI/2;panel.rotation.x=0;
  panel.rotateX(-.18);g.add(panel)}
 g.add(box(7,17,15,M(0x4a2e1c,.8),-2,13,0));
 /* adult pilot: long torso, broad shoulders, small head, jaw + hair,
    leather jacket with collar/zip/belt, goggles on the eyes, cream scarf */
 const pilot=new THREE.Group(),jacket=M(0x9a5526,.78),glove=M(0x3a2a1c,.8),
  leather=M(0x4a2013,.7),hair=M(0x2e1c12,.85);
 const torso=cyl(8.2,10.6,30,jacket,0,2,0,16);torso.rotation.z=.08;torso.scale.z=.82;pilot.add(torso);
 pilot.add(sph(8.8,jacket,1,15,0,1,.62,1.42));            /* shoulder line */
 pilot.add(cyl(3.4,4,6,skin,2.4,19.5,0,10));              /* neck */
 pilot.add(box(2.4,26,1.8,dark,8,3,0));                   /* zip placket */
 const belt=new THREE.Mesh(new THREE.TorusGeometry(10.2,1.5,6,20),leather);
 belt.rotation.x=Math.PI/2;belt.position.y=-9;belt.scale.set(1,1,.82);pilot.add(belt);
 [-1,1].forEach(sd=>{const col=box(9,7,2.2,leather,5,16.5,sd*4.6);
  col.rotation.set(sd*.5,-sd*.35,.5);pilot.add(col)});    /* jacket collar */
 const head=sph(6.1,skin,2.6,26,0,.98,1.14,.88);pilot.add(head);
 pilot.add(box(6.4,4.6,7.6,skin,4.4,21.6,0));             /* jaw / chin block */
 pilot.add(sph(3.4,hair,-.6,22.4,0,.8,.9,1.05));          /* hair at the nape */
 const nose=new THREE.Mesh(new THREE.ConeGeometry(1.25,3.8,10),skin);
 nose.rotation.z=-Math.PI/2;nose.position.set(8.6,25,0);pilot.add(nose);
 pilot.add(box(1.6,1.5,4.6,hair,7.6,22.9,0));             /* moustache */
 [-1,1].forEach(sd=>{pilot.add(sph(1.7,skin,2.4,25.6,sd*5.5,.5,.85,.38))});
 const cap=sph(6.6,leather,1.8,29.6,0,1.04,.58,.96);pilot.add(cap);
 pilot.add(box(9.5,1.3,8.4,leather,7.8,28.9,0));          /* cap peak */
 [-1,1].forEach(sd=>pilot.add(box(7,6.5,1.8,leather,1.6,26.2,sd*5.9))); /* ear flaps */
 [-1,1].forEach(sd=>{const lens=cyl(2.9,2.9,2,brass,7.9,27,sd*3.1,16);
  lens.rotation.z=Math.PI/2;pilot.add(lens);
  const glass=cyl(2.3,2.3,2.2,new THREE.MeshStandardMaterial({color:0x1e3a4c,roughness:.1,metalness:.35}),
   8,27,sd*3.1,16);glass.rotation.z=Math.PI/2;pilot.add(glass)});
 pilot.add(box(1.8,1.4,3.4,brass,8.2,27.2,0));            /* goggle bridge */
 const strap=new THREE.Mesh(new THREE.TorusGeometry(6.5,.95,6,22),dark);
 strap.rotation.x=Math.PI/2.12;strap.position.set(2,27.8,0);pilot.add(strap);
 const scarfRing=new THREE.Mesh(new THREE.TorusGeometry(5.6,2.1,8,18),M(0xf2d492,.9));
 scarfRing.rotation.x=Math.PI/2.25;scarfRing.position.set(2,18.6,0);pilot.add(scarfRing);
 [-1,1].forEach(sd=>{                                     /* arms to the stick */
  pilot.add(tube(V3(2,13,sd*10.6),V3(11,3,sd*11.4),3.4,jacket));
  pilot.add(tube(V3(11,3,sd*11.4),V3(18.4,-3.4,sd*5.6),2.8,jacket));
  pilot.add(sph(3.2,glove,19,-4,sd*5.4,1.1,.8,1))});
 pilot.add(tube(V3(19,-12,0),V3(18.6,0,0),1.6,dark));
 pilot.add(sph(2.6,glove,18.6,1,0));
 const scarf1=box(20,1.6,8.5,M(0xf2d492,.9),-12,18.8,2);scarf1.rotation.z=.16;pilot.add(scarf1);
 const scarf2=box(15,1.5,7.5,M(0xe8c47e,.9),-25,20.6,4);scarf2.rotation.z=.3;pilot.add(scarf2);
 const scarf3=box(10,1.4,6.4,M(0xf2d492,.9),-34,23.4,6);scarf3.rotation.z=.46;pilot.add(scarf3);
 pilot.position.set(9,14.5,0);g.add(pilot);
 /* rain tank, spray bar, tow winch */
 const tank=cyl(8.6,8.6,44,brass,-16,-18.5,0,18);tank.rotation.z=Math.PI/2;g.add(tank);
 [-30,-16,-2].forEach(x=>{const band=new THREE.Mesh(new THREE.TorusGeometry(8.8,1,6,20),dark);
  band.rotation.y=Math.PI/2;band.position.set(x,-18.5,0);g.add(band)});
 g.add(box(5,4,118,dark,-34,-26,0));
 for(let i=-5;i<=5;i++)g.add(cyl(1.1,2.3,8.5,brass,-34,-32,i*11.5,8));
 const winch=cyl(7.5,7.5,17,dark,-50,-7,0,16);winch.rotation.x=Math.PI/2;g.add(winch);
 [-1,1].forEach(sd=>{const disc=cyl(10,10,2,brass,-50,-7,sd*9.5,18);
  disc.rotation.x=Math.PI/2;g.add(disc)});
 return g}
const plane=makePlane();plane.scale.setScalar(1.42);scene.add(plane);

/* tow ropes: sagging catenary tubes, rebuilt per frame from winch to harness */
const ropes=[];
for(let i=0;i<4;i++){const geo=new THREE.BufferGeometry().setFromPoints([V3(),V3(),V3()]);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffd166}));
 line.visible=false;line.frustumCulled=false;scene.add(line);ropes.push(line)}
function updateRopes(){ropes.forEach((r,i)=>{const c=S.towed[i];r.visible=!!c;if(!c)return;
 const a=V3(S.pos.x-Math.cos(S.heading)*74,S.pos.y-10,S.pos.z-Math.sin(S.heading)*74),
  b=c.position.clone().add(V3(0,-34*c.scale.x,0)),
  mid=a.clone().add(b).multiplyScalar(.5);mid.y-=26;
 r.geometry.setFromPoints(new THREE.QuadraticBezierCurve3(a,mid,b).getPoints(14))})}


/* ---------- towable rain clouds: cumulus mass, flat dark base, harness ---------- */
function makeCloud(scale=1,rainy=true){const g=new THREE.Group();
 const top=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}),
  mid=new THREE.MeshStandardMaterial({color:rainy?0xeaf6ff:0xfff6e2,roughness:1}),
  base=new THREE.MeshStandardMaterial({color:rainy?0x7aa8c8:0xa8c8dc,roughness:1});
 const puffs=[[0,14,0,44],[40,4,10,34],[-42,2,-6,36],[18,30,-18,32],[-22,28,16,30],
  [68,-6,-14,25],[-72,-8,12,26],[8,42,4,26],[-8,-12,26,28],[30,-13,-26,27]];
 puffs.forEach((p,i)=>g.add(sph(p[3],i>7?base:i>4?mid:top,p[0],p[1],p[2],1.3,.68,1)));
 /* tow harness: brass ring + bridle lines under the base */
 const ring=new THREE.Mesh(new THREE.TorusGeometry(17,2.6,8,24),M(0xc9973f,.3,.75));
 ring.rotation.x=Math.PI/2;ring.position.y=-34;g.add(ring);
 [[-52,-16,0],[52,-16,0],[0,-16,40],[0,-16,-40]].forEach(p=>
  g.add(tube(V3(p[0],p[1],p[2]),V3(0,-34,0),1.1,0x8a6a3a)));
 /* rain shaft: slanted streaks + grey veil */
 const rain=new THREE.Group(),rm=new THREE.LineBasicMaterial({color:0x1e6ab8,transparent:true,opacity:.92});
 for(let i=0;i<130;i++){const x=(rnd()-.5)*165,z=(rnd()-.5)*82,y=-40-rnd()*36,
   geo=new THREE.BufferGeometry().setFromPoints([V3(x,y,z),V3(x-9,y-74,z)]);
  rain.add(new THREE.Line(geo,rm))}
 const veil=new THREE.Mesh(new THREE.CylinderGeometry(86,104,190,20,1,true),
  new THREE.MeshBasicMaterial({color:0x7ab8dc,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}));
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
 const geo=new THREE.ExtrudeGeometry(s,{depth:span,bevelEnabled:true,bevelThickness:1.6,bevelSize:1.6,bevelSegments:3,steps:1});
 const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;return m}
function decal(text){const cv=document.createElement('canvas');cv.width=512;cv.height=128;
 const g=cv.getContext('2d');g.clearRect(0,0,512,128);g.textAlign='center';
 g.fillStyle='#0d5a6a';g.font='900 74px Arial';g.fillText(text,256,86);
 const m=new THREE.Mesh(new THREE.PlaneGeometry(52,13),
  new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true}));
 return m}
function makePlane(){const g=new THREE.Group(),
 phys=(c,r=.38)=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:.06,
  clearcoat:.38,clearcoatRoughness:.42}),
 cream=phys(0xfff1d6,.34),teal=phys(0x07485c,.52),tealDk=M(0x084a58,.5,.08),
 rust=phys(0x9e3c1e,.46),brass=M(0xd99a26,.3,.8),steel=M(0x33424e,.42,.55),
 dark=M(0x1e262e,.6,.2),skin=M(0xb97a52,.62),tyre=M(0x23282e,.92);
 /* lathe fuselage, nose +X, smooth multi-point profile */
 const pts=[[0.1,-66],[5,-63],[9.5,-52],[13,-36],[15.6,-18],[16.6,0],[16.2,16],
  [14.6,30],[12,42],[8.6,52],[4.8,60],[0.1,64]].map(p=>new THREE.Vector2(p[0],p[1]));
 const hull=new THREE.Mesh(new THREE.LatheGeometry(pts,40),cream);
 hull.rotation.z=-Math.PI/2;hull.castShadow=hull.receiveShadow=true;g.add(hull);
 /* flush cheatlines + rings seated on the hull surface, nothing floating */
 [-1,1].forEach(sd=>{g.add(box(58,3.2,1.4,rust,-8,-3,sd*16.1));
  g.add(box(58,1.3,1.4,brass,-8,-6.4,sd*15.4));
  const d=decal('CB-14');d.position.set(-26,5.5,sd*15.2);
  d.rotation.y=sd>0?0:Math.PI;g.add(d)});
 [-34,26].forEach(x=>{const r=new THREE.Mesh(new THREE.TorusGeometry(x<0?13.4:15.6,.8,8,40),teal);
  r.rotation.y=Math.PI/2;r.position.x=x;g.add(r)});
 /* engine cowling, spinner, shaped prop blades + faint blur disc */
 const cowl=cyl(8.8,13,19,teal,54,0,0,28);cowl.rotation.z=Math.PI/2;g.add(cowl);
 const cowlRing=new THREE.Mesh(new THREE.TorusGeometry(10.6,1.1,8,32),rust);
 cowlRing.rotation.y=Math.PI/2;cowlRing.position.x=61;g.add(cowlRing);
 const spinner=new THREE.Mesh(new THREE.ConeGeometry(6.2,16,24),brass);
 spinner.rotation.z=-Math.PI/2;spinner.position.x=73;spinner.castShadow=true;g.add(spinner);
 const prop=new THREE.Group(),bs=new THREE.Shape();
 bs.moveTo(-3.2,5);bs.quadraticCurveTo(-4.4,28,-1.4,47);
 bs.quadraticCurveTo(0,50.5,1.6,47);bs.quadraticCurveTo(4.2,26,3.2,5);
 bs.quadraticCurveTo(0,2.6,-3.2,5);
 const bladeGeo=new THREE.ExtrudeGeometry(bs,{depth:1.7,bevelEnabled:true,
  bevelThickness:.55,bevelSize:.55,bevelSegments:2,steps:1});
 for(let i=0;i<3;i++){const hold=new THREE.Group(),
   blade=new THREE.Mesh(bladeGeo,dark);
   blade.rotation.y=Math.PI/2;blade.rotateY(.42);blade.castShadow=true;hold.add(blade);
   const tip=box(2.5,7.5,5.6,brass,0,44.5,0);tip.rotation.y=.42;hold.add(tip);
   hold.rotation.x=i*2.094;prop.add(hold)}
 const blur=new THREE.Mesh(new THREE.CircleGeometry(51,48),
  new THREE.MeshBasicMaterial({color:0x2c3644,transparent:true,opacity:.09,side:THREE.DoubleSide,depthWrite:false}));
 blur.rotation.y=Math.PI/2;prop.add(blur);prop.position.x=68;g.add(prop);g.userData.prop=prop;
 [-1,1].forEach(sd=>{const ex=tube(V3(50,-6,sd*9),V3(36,-13,sd*12.5),1.9,steel);g.add(ex)});
 /* dihedral wings: rounded tips, flush rib lines, aileron split, tip band,
    cream leading edge, V-struts from the lower longeron to the spar */
 [-1,1].forEach(sd=>{const wg=new THREE.Group();wg.position.set(0,7,0);
  wg.rotation.x=sd>0?-.07:.07;g.add(wg);
  const w=airfoilWing(92,34,5.6,teal);w.position.set(-2,0,sd>0?5:-97);wg.add(w);
  const tip=sph(10,teal,-2,1.2,sd*96,1.65,.3,.78);wg.add(tip);
  wg.add(box(31,6.4,4.2,rust,-2,1,sd*85));
  wg.add(tube(V3(14.6,2.2,sd*6),V3(14.6,2.2,sd*94),1.05,cream));
  for(let r=0;r<6;r++)wg.add(box(27,.55,1.15,tealDk,-3,4.35,sd*(17+r*14)));
  wg.add(box(1.15,.6,54,tealDk,-15.6,3.4,sd*63));
  wg.add(sph(3,new THREE.MeshBasicMaterial({color:sd>0?0x44ff88:0xff5544}),-2,2.4,sd*101));
  g.add(tube(V3(7,-12,sd*9),V3(3,9.5,sd*53),1.45,steel));
  g.add(tube(V3(-11,-12.5,sd*9),V3(-9,9.5,sd*53),1.3,steel));
  g.add(sph(2.3,brass,3,9.5,sd*53));g.add(sph(2.1,brass,-9,9.5,sd*53))});
 /* tail: airfoil stabiliser + shaped fin, rust rudder, brass stripe */
 const stab=airfoilWing(64,22,4,teal);stab.position.set(-56,6,-32);g.add(stab);
 [-1,1].forEach(sd=>g.add(sph(8,teal,-56,6.8,sd*33,1.35,.26,.7)));
 const finShape=new THREE.Shape();finShape.moveTo(-15,0);
 finShape.quadraticCurveTo(-14,26,-2,33);finShape.quadraticCurveTo(9,30,12,12);
 finShape.quadraticCurveTo(13,4,12,0);finShape.lineTo(-15,0);
 const fin=new THREE.Mesh(new THREE.ExtrudeGeometry(finShape,
  {depth:3.2,bevelEnabled:true,bevelThickness:.7,bevelSize:.7,bevelSegments:3}),teal);
 fin.position.set(-57,7,-1.6);fin.castShadow=true;g.add(fin);
 g.add(box(7.5,24,4.6,rust,-66,18,0));
 g.add(box(2,22,4.8,brass,-61.5,18,0));
 /* landing gear, built on the axle: V-legs from fuselage hardpoints meet
    AT the axle ends, through-axle, full tyre + rim + spokes + hub visible,
    teardrop spat only over the tyre crown, never covering the wheel face */
 const axleY=-27,axleX=18;
 g.add(tube(V3(axleX,axleY,-29),V3(axleX,axleY,29),1.8,steel));
 [-1,1].forEach(sd=>{const az=sd*28;
  g.add(tube(V3(27,-10.5,sd*8),V3(axleX,axleY,az),2.45,steel));
  g.add(tube(V3(1,-13,sd*8),V3(axleX,axleY,az),2.05,steel));
  g.add(tube(V3(14,-14.5,sd*6),V3(axleX,axleY,az),1.35,steel));
  g.add(sph(3,brass,27,-10.5,sd*8));g.add(sph(2.8,brass,1,-13,sd*8));
  g.add(sph(3.4,brass,axleX,axleY,az));
  const spat=sph(8.6,teal,15,-19.5,az,1.5,.55,.5);g.add(spat);
  g.add(box(20,1.9,1.2,rust,15,-18.2,az+sd*4.4));
  const wheel=new THREE.Mesh(new THREE.TorusGeometry(8.6,3.4,18,44),tyre);
  wheel.position.set(axleX,axleY,az);wheel.castShadow=true;g.add(wheel);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(5.9,1.05,10,36),brass);
  rim.position.set(axleX,axleY,az+sd*2.9);g.add(rim);
  const hub=cyl(3.6,3.6,6.4,brass,axleX,axleY,az,18);hub.rotation.x=Math.PI/2;g.add(hub);
  for(let k=0;k<6;k++){const sp=box(1.3,15,1.1,steel,axleX,axleY,az+sd*2.8);
   sp.rotation.z=k*Math.PI/6;g.add(sp)}
  g.add(sph(2.1,rust,axleX,axleY,az+sd*3.7))});
 /* tailwheel on its own strut + fork */
 g.add(tube(V3(-55,-7,0),V3(-60,-19,0),1.7,steel));
 [-1,1].forEach(sd=>g.add(tube(V3(-60,-18,sd*2.6),V3(-60,-22.5,sd*2.6),1.05,steel)));
 const tw=new THREE.Mesh(new THREE.TorusGeometry(5,2.3,10,24),tyre);
 tw.position.set(-60,-22.5,0);tw.castShadow=true;g.add(tw);
 const twhub=cyl(2.2,2.2,5.6,brass,-60,-22.5,0,12);twhub.rotation.x=Math.PI/2;g.add(twhub);
 /* open cockpit: coaming, windscreen, gauge panel, seat, headrest fairing */
 const rim=new THREE.Mesh(new THREE.TorusGeometry(12,2,10,36),rust);
 rim.rotation.x=Math.PI/2;rim.position.set(11,15,0);rim.scale.set(1.3,1,1);g.add(rim);
 const screen=sph(10,new THREE.MeshPhysicalMaterial({color:0xbfe6f4,transparent:true,
  opacity:.38,roughness:.08,metalness:.1,clearcoat:.8}),24,19,0,.5,.85,.92);g.add(screen);
 g.add(box(3,13,20,dark,22.5,12.5,0));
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
  const panel=new THREE.Mesh(new THREE.PlaneGeometry(19,12),
   new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
  panel.position.set(20.8,13,0);panel.rotation.y=-Math.PI/2;panel.rotateX(-.16);g.add(panel)}
 g.add(box(6,15,14,M(0x4a2e1c,.8),-3,12,0));
 g.add(sph(9,teal,-13,15.5,0,1.5,.85,.72));
 /* pilot: adult proportions, rust jacket, goggles on the eyes, cream scarf
    streaming in connected overlapping segments from the neck ring */
 const pilot=new THREE.Group(),jacket=M(0x6e3418,.62),glove=M(0x3a2a1c,.8),
  leather=M(0x4a2013,.68),hair=M(0x2e1c12,.85);
 const torso=cyl(7.8,10.2,29,jacket,0,1.5,0,24);torso.rotation.z=.07;torso.scale.z=.8;pilot.add(torso);
 pilot.add(sph(8.4,jacket,1,14.5,0,1,.6,1.38));
 pilot.add(cyl(3.1,3.7,5.5,skin,2.3,18.8,0,14));
 pilot.add(box(2.2,24,1.7,dark,7.7,2.5,0));
 const belt=new THREE.Mesh(new THREE.TorusGeometry(9.8,1.45,8,28),leather);
 belt.rotation.x=Math.PI/2;belt.position.y=-8.5;belt.scale.set(1,1,.8);pilot.add(belt);
 [-1,1].forEach(sd=>{const col=box(8.5,6.5,2,leather,4.8,15.8,sd*4.3);
  col.rotation.set(sd*.5,-sd*.35,.5);pilot.add(col)});
 const head=sph(5.7,skin,2.6,25,0,.98,1.13,.88);pilot.add(head);
 pilot.add(box(5.8,4.2,6.9,skin,4.2,20.9,0));
 pilot.add(sph(3.1,hair,-.5,21.8,0,.8,.9,1.02));
 const nose=new THREE.Mesh(new THREE.ConeGeometry(1.15,3.5,12),skin);
 nose.rotation.z=-Math.PI/2;nose.position.set(8.1,24.1,0);pilot.add(nose);
 pilot.add(box(1.5,1.4,4.2,hair,7.2,22.2,0));
 [-1,1].forEach(sd=>pilot.add(sph(1.55,skin,2.4,24.7,sd*5.05,.5,.85,.38)));
 const cap=sph(6.15,leather,1.7,28.4,0,1.03,.56,.95);pilot.add(cap);
 pilot.add(box(9,1.25,7.8,leather,7.4,27.7,0));
 [-1,1].forEach(sd=>pilot.add(box(6.4,6,1.7,leather,1.5,25.3,sd*5.4)));
 [-1,1].forEach(sd=>{const lens=cyl(2.7,2.7,2,brass,7.5,26,sd*2.9,20);
  lens.rotation.z=Math.PI/2;pilot.add(lens);
  const glass=cyl(2.1,2.1,2.3,new THREE.MeshPhysicalMaterial({color:0x1e3a4c,
   roughness:.08,metalness:.3,clearcoat:.9}),7.6,26,sd*2.9,20);
  glass.rotation.z=Math.PI/2;pilot.add(glass)});
 pilot.add(box(1.7,1.3,3.1,brass,7.8,26.2,0));
 const strap=new THREE.Mesh(new THREE.TorusGeometry(6.05,.9,8,28),dark);
 strap.rotation.x=Math.PI/2.12;strap.position.set(2,26.8,0);pilot.add(strap);
 const scarfMat=M(0xf2d492,.9);
 const scarfRing=new THREE.Mesh(new THREE.TorusGeometry(5.3,2,10,24),scarfMat);
 scarfRing.rotation.x=Math.PI/2.25;scarfRing.position.set(2,17.9,0);pilot.add(scarfRing);
 [[-6.5,17.6,1.2,16,.06],[-15.5,18.3,2.6,14,.16],[-23.5,19.6,4,11,.3]].forEach(s=>{
  const seg=box(s[3],2.5,8.6,scarfMat,s[0],s[1],s[2]);seg.rotation.z=s[4];pilot.add(seg)});
 [-1,1].forEach(sd=>{
  pilot.add(tube(V3(2,12.5,sd*10.2),V3(10,2.5,sd*11.2),3.25,jacket));
  pilot.add(tube(V3(10,2.5,sd*11.2),V3(17.6,-3.6,sd*5.4),2.65,jacket));
  pilot.add(sph(3.05,glove,18.2,-4.1,sd*5.2,1.1,.8,1))});
 pilot.add(tube(V3(18.4,-12,0),V3(18.1,-.5,0),1.55,dark));
 pilot.add(sph(2.45,glove,18.1,.4,0));
 pilot.scale.setScalar(.74);pilot.position.set(8,9.5,0);g.add(pilot);
 /* rain tank strapped under the hull, spray bar on support struts, winch */
 const tank=cyl(8.2,8.2,42,brass,-16,-18,0,26);tank.rotation.z=Math.PI/2;g.add(tank);
 [-29,-16,-3].forEach(x=>{const band=new THREE.Mesh(new THREE.TorusGeometry(8.45,.95,8,30),dark);
  band.rotation.y=Math.PI/2;band.position.set(x,-18,0);g.add(band);
  g.add(tube(V3(x,-11,0),V3(x,-15.5,0),1.6,steel))});
 g.add(box(4.6,3.6,112,steel,-34,-25,0));
 [-1,1].forEach(sd=>g.add(tube(V3(-25,-13,sd*9),V3(-34,-25,sd*38),1.5,steel)));
 for(let i=-5;i<=5;i++){const noz=cyl(1,2.2,8,brass,-34,-31,i*11,12);g.add(noz)}
 g.add(box(13,9,15,steel,-49,-8,0));
 const winch=cyl(7,7,16,dark,-49,-8,0,22);winch.rotation.x=Math.PI/2;g.add(winch);
 [-1,1].forEach(sd=>{const disc=cyl(9.4,9.4,2,brass,-49,-8,sd*9,26);
  disc.rotation.x=Math.PI/2;g.add(disc)});
 return g}
const plane=makePlane();plane.scale.setScalar(1.42);scene.add(plane);

/* tow ropes: sagging catenary tubes, rebuilt per frame from winch to harness */
const ropes=[];
for(let i=0;i<4;i++){const geo=new THREE.BufferGeometry().setFromPoints([V3(),V3(),V3()]);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0x7a3c00}));
 line.visible=false;line.frustumCulled=false;scene.add(line);ropes.push(line)}
function updateRopes(){ropes.forEach((r,i)=>{const c=S.towed[i];r.visible=!!c;if(!c)return;
 const a=V3(S.pos.x-Math.cos(S.heading)*74,S.pos.y-10,S.pos.z-Math.sin(S.heading)*74),
  b=c.position.clone().add(V3(0,-34*c.scale.x,0)),
  mid=a.clone().add(b).multiplyScalar(.5);mid.y-=26;
 r.geometry.setFromPoints(new THREE.QuadraticBezierCurve3(a,mid,b).getPoints(14))})}


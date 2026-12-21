/* ---------- staged shots: hero left-third, dilemma in the bottom strip ---------- */
function stage(name){
 const cfgs={
  cover:{pos:V3(-430,392,310),heading:-.52,tow:2,alt:1840,saved:4,score:6420,camF:168,camS:218,camU:76},
  rain:{pos:V3(-702,438,197),heading:-.6,tow:3,alt:1510,saved:7,score:9870,rain:true,camF:-345,camS:172,camU:112},
  valley:{pos:V3(520,352,470),heading:2.5,tow:1,alt:1180,saved:9,score:12440,camF:212,camS:382,camU:80},
  debrief:{pos:V3(-240,286,660),heading:-.18,tow:0,alt:940,saved:11,score:18940,camF:235,camS:478,camU:112}};
 const c=cfgs[name]||cfgs.cover;
 S.pos.copy(c.pos);S.heading=c.heading;S.alt=c.alt;S.saved=c.saved;S.score=c.score;
 S.speed=140-c.tow*14;S.rainLitres=38400;S.haSaved=612;S.towedCount=17;S.closestStall=42;
 S.ropeCap=3;S.throttle=68;S.fuel=74;S.hull=92;S.front=2.4;
 S.engine=0;S.drag=0;S.tank=1;S.wing=0;S.compassBoost=4;S.crew=false;S.owned={};S.skipBonus=false;
 /* mission state staged from the real systems: three burning valleys priced */
 const stageMissions={'Sawah Kering':[41,63],'Muara Panas':[58,42],'Lembah Api':[74,33]};
 valleys.forEach(v=>{const m=stageMissions[v.name];
  if(m){v.fire=true;v.saved=false;v.timer=m[0];v.ha=m[1];
   v.reward=Math.round((900+v.ha*24)/100)*100}
  else if(name==='valley'){v.fire=false}
  if(v.group)v.group.visible=v.fire&&!v.saved});
 if(name==='valley'){/* board breadth: 3 burning, 2 dry in the front's path, 3 saved */
  const dryStage={'Kampung Asap':[96,48],'Kebun Retak':[118,39]},
   savedStage={'Teras Biru':51,'Bukit Garam':44,'Sungai Mati':57};
  valleys.forEach(v=>{const d=dryStage[v.name],sv=savedStage[v.name];
   if(d){v.fire=false;v.saved=false;v.timer=d[0];v.ha=d[1]}
   else if(!stageMissions[v.name]){v.fire=false;v.saved=true;if(sv)v.ha=sv}
   if(d||sv)v.reward=Math.round((900+v.ha*24)/100)*100;
   if(v.group)v.group.visible=v.fire&&!v.saved})}
 S.mission=valleys.find(v=>v.name==='Sawah Kering');
 $('board').hidden=name!=='valley';document.body.classList.toggle('board-open',name==='valley');
 $('help').style.display=(name==='valley'||name==='debrief')?'none':'';
 S.towed=[];clouds.forEach(x=>{x.userData.towed=false;x.userData.rain.visible=false;x.visible=true});
 for(let i=0;i<c.tow;i++){const cl=clouds[i];cl.userData.towed=true;S.towed.push(cl);
  cl.userData.water=[86,78,64][i];
  cl.scale.setScalar(name==='rain'?.44:.58);
  const back=name==='rain'?360+i*175:238+i*148,sideOff=name==='rain'?(i-1)*150+80:(i-1)*118-30;
  if(name==='cover'){/* towed pair swings wide upper-left, ropes readable */
   const px=Math.sin(c.heading),pz=-Math.cos(c.heading),off=-245+i*115,bk=175+i*115;
   cl.scale.setScalar(.5);
   cl.position.copy(S.pos).add(V3(-Math.cos(c.heading)*bk+px*off,34+i*30,
    -Math.sin(c.heading)*bk+pz*off))}
  else if(name==='rain'){/* raining pair ahead-below the tug, shafts on the valley */
   const px=Math.sin(c.heading),pz=-Math.cos(c.heading),off=-170+i*165,fw=215+i*115;
   cl.position.copy(S.pos).add(V3(Math.cos(c.heading)*fw+px*off,-52-i*14,
    Math.sin(c.heading)*fw+pz*off))}
  else cl.position.copy(S.pos).add(V3(-Math.cos(c.heading)*back,66+i*30,
   -Math.sin(c.heading)*back+sideOff));
  cl.userData.rain.visible=!!c.rain}
 if(name==='cover'){const third=clouds[5];third.scale.setScalar(.8);
  third.position.copy(S.pos).add(V3(Math.cos(c.heading)*560+Math.sin(c.heading)*-430,248,
   Math.sin(c.heading)*560-Math.cos(c.heading)*-430));third.userData.water=92}
 plane.position.copy(S.pos);plane.rotation.set(name==='cover'?.42:.06,-S.heading,name==='cover'?-.20:-.05);
 if(plane.userData.prop)plane.userData.prop.rotation.x=.7;
 const fwd=V3(Math.cos(c.heading),0,Math.sin(c.heading)),
  side=V3(Math.sin(c.heading),0,-Math.cos(c.heading));
 camera.position.copy(S.pos).add(fwd.multiplyScalar(c.camF)).add(side.multiplyScalar(c.camS));
 camera.position.y+=c.camU;
 const lookOff=name==='valley'?-230:name==='debrief'?255:0;
 camera.lookAt(S.pos.x-Math.cos(c.heading)*40+Math.sin(c.heading)*lookOff,S.pos.y-34,
  S.pos.z-Math.sin(c.heading)*40-Math.cos(c.heading)*lookOff);
 camera.updateMatrixWorld();
 if(name==='cover'){const gt=gates[0].g,dir=new THREE.Vector3(),right=new THREE.Vector3();
  camera.getWorldDirection(dir);right.crossVectors(dir,V3(0,1,0)).normalize();
  gt.position.copy(camera.position).add(dir.multiplyScalar(390)).add(right.clone().multiplyScalar(112));
  gt.position.y+=10;gt.scale.setScalar(1.02);gt.lookAt(camera.position);
  const glab=gt.children[gt.children.length-1];if(glab&&glab.isSprite)glab.scale.set(84,25,1);
  /* towed pair placed in camera space: upper-left, ropes cross the frame */
  const d2=new THREE.Vector3();camera.getWorldDirection(d2);
  S.towed.forEach((cl,i)=>{cl.scale.setScalar(.74-i*.08);
   cl.position.copy(camera.position).add(d2.clone().multiplyScalar(470+i*80))
    .add(right.clone().multiplyScalar(-275+i*150));cl.position.y+=78+i*42});
  /* burning valley foreground lower-left: the priced loser in frame */
  const fv=valleys.find(v=>v.name==='Sawah Kering');
  if(fv&&fv.group){fv.group.visible=true;fv.group.scale.setScalar(1.25);
   fv.group.position.copy(camera.position).add(d2.clone().multiplyScalar(760))
    .add(right.clone().multiplyScalar(-385));fv.group.position.y-=138;
   if(fv.label){fv.label.visible=true;fv.label.scale.set(190,56,1);
    fv.label.position.copy(fv.group.position).add(V3(0,190,0))}}}
 valleys.forEach(v=>{if(v.group&&v.name!=='Sawah Kering'&&v.pos.distanceTo(camera.position)<(name==='cover'?380:620))v.group.visible=false});
 if(name==='rain')valleys.forEach(v=>{if(v.group)v.group.visible=v.name==='Sawah Kering'});
 gates.forEach((gt,i)=>gt.g.visible=i===0);
 const slab=scene.getObjectByName('striplabel');if(slab)slab.visible=name==='rain';
 valleys.forEach(v=>{if(!v.label)return;
  const p=v.label.position.clone().project(camera);
  v.label.visible=v.name==='Sawah Kering'&&name==='cover'?true:!!(name==='cover'&&v.fire&&!v.saved&&
   v.pos.distanceTo(S.pos)>520&&v.pos.distanceTo(S.pos)<1150&&Math.abs(p.x)<.8&&p.y<.86)});
 clouds.forEach(c=>{if(!c.userData.towed&&c.position.distanceTo(camera.position)<900){c.position.y+=920;c.position.x+=620}});
 const titles={cover:'TOW THE THIRD CLOUD?',rain:'RAIN NOW OR CARRY ON?',
  valley:'RAIN NOW OR FLY ON?',debrief:''};
 $('dtitle').textContent=titles[name]||titles.cover;
 if(name==='rain'){$('dleft').innerHTML='<b>RAIN HERE</b><em>Lembah Api</em><span>climb <strong>+360</strong> · fire out</span>';
  $('dright').innerHTML='<b>CARRY ON</b><em>Sawah Kering</em><span>burns <strong>41s</strong></span>'}
 if(name==='valley'){$('dleft').innerHTML='<b>RAIN NOW</b><em>Sawah Kering</em><span>save <strong>+2,400</strong> · 63 HA</span>';
  $('dright').innerHTML='<b>FLY ON</b><em>Muara Panas</em><span>burns <strong>58s</strong></span>';
  renderBoard()}
 if(name==='debrief'){S.over=false;S.refitSel=0;S.owned={5:true,6:true};endGame(true);
  document.querySelector('#debrief .route').textContent='●—●—●—●—●—●—●—●—●—●—●—○—○—○'}
 if(name==='rain'){const gt=gates[0].g,dir=new THREE.Vector3(),right=new THREE.Vector3();
  camera.getWorldDirection(dir);right.crossVectors(dir,V3(0,1,0)).normalize();
  gt.position.copy(camera.position).add(dir.multiplyScalar(1180)).add(right.multiplyScalar(300));
  gt.position.y+=64;gt.scale.setScalar(1.6);gt.lookAt(camera.position)}
 if(name!=='debrief'&&name!=='cover'&&name!=='rain'){const gt=gates[0].g;
  const ahead=name==='rain'?660:640,side=name==='rain'?28:150;
  gt.position.copy(S.pos).add(V3(Math.cos(c.heading)*ahead+Math.sin(c.heading)*side,
   name==='rain'?26:54,Math.sin(c.heading)*ahead-Math.cos(c.heading)*side));
  gt.scale.setScalar(name==='rain'?1.3:1);
  gt.rotation.set(0,-c.heading+Math.PI/2+(name==='cover'?.85:0),0)}
 updateRopes();updateHUD();renderer.render(scene,camera)}

function resize(){renderer.setSize(innerWidth,innerHeight);
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
let touch=null;
addEventListener('touchstart',e=>{if(e.target.tagName!=='BUTTON')touch=e.touches[0]},{passive:true});
addEventListener('touchmove',e=>{if(!touch)return;const t=e.touches[0];
 S.bank=clamp((t.clientX-touch.clientX)/150,-.8,.8);
 S.pitch=clamp((touch.clientY-t.clientY)/210,-.45,.45)},{passive:true});
addEventListener('touchend',()=>{S.bank*=.3;S.pitch*=.3;touch=null});

let last=performance.now();
function frame(now){requestAnimationFrame(frame);
 const dt=Math.min(.05,(now-last)/1000);last=now;
 if(SHOT){stage(SHOT);return}
 if(!S.paused&&!S.over){S.time+=dt;
  const pitchIn=(keys.arrowup||keys.w?1:0)-(keys.arrowdown||keys.s?1:0),
   bankIn=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0);
  if(pitchIn||bankIn){S.pitch=lerp(S.pitch,pitchIn*.42,dt*3);S.bank=lerp(S.bank,bankIn*.78,dt*3)}
  else{S.pitch=lerp(S.pitch,0,dt*1.6);S.bank=lerp(S.bank,0,dt*1.6)}
  S.heading+=S.bank*dt*.74*(S.wing?.85:1);
  S.throttle=clamp(S.throttle+((keys.shift?26:0)-(keys.control?26:0))*dt,24,100);
  S.fuel=Math.max(0,S.fuel-dt*.22*(S.engine?1.3:1));
  if(S.crew)S.hull=Math.min(100,S.hull+dt);
  const targetSpeed=(82+S.throttle*.86)+S.engine-S.drag-S.towed.length*14;
  S.speed=lerp(S.speed,targetSpeed,dt*2);
  if(S.boost>0)S.boost-=dt;
  const climb=S.pitch*540+(S.towed.length?0:180)-sinkRate();
  S.alt=clamp(S.alt+climb*dt,150,3200);
  S.closestStall=Math.min(S.closestStall,stallMargin());
  if(S.alt<=165){S.hull=Math.max(0,S.hull-9);toast('STALL — HULL '+Math.round(S.hull)+'% · DROP A CLOUD');beep(180,.4);
   if(S.towed.length)releaseCloud();S.alt=420}
  S.pos.x+=Math.cos(S.heading)*S.speed*dt;
  S.pos.z+=Math.sin(S.heading)*S.speed*dt;
  S.pos.y=lerp(S.pos.y,130+S.alt*.155,dt*2.2);
  S.pos.x=clamp(S.pos.x,-1500,1500);S.pos.z=clamp(S.pos.z,-1500,1500);
  S.front=Math.max(0,S.front-dt*.0055);
  if(S.front<=0)endGame(false);
  valleys.forEach(v=>{if(v.fire&&!v.saved){v.timer-=dt;
    if(v.label)v.label.visible=v.pos.distanceTo(S.pos)<1250;
    if(v.timer<0){v.timer=95;S.score=Math.max(0,S.score-250);S.combo=1;
     toast(v.name.toUpperCase()+' BURNED −250');beep(196,.35)}}});
  gates.forEach(gt=>{if(gt.cool>0)gt.cool-=dt;
   else if(gt.g.position.distanceTo(S.pos)<82){gt.cool=14;S.boost=S.compassBoost;S.score+=300;
    toast('WIND GATE · SINK RELIEF +300');beep(990,.25)}});
  if(S.raining>0){S.raining-=dt;
   S.towed.forEach(c=>{c.userData.water=Math.max(0,c.userData.water-dt*10);
    S.rainLitres+=dt*420*S.tank});
   const v=valleys.filter(x=>!x.saved)
    .sort((a,b)=>a.pos.distanceTo(S.pos)-b.pos.distanceTo(S.pos))[0];
   if(v&&v.pos.distanceTo(S.pos)<470){v.wet+=dt*S.towed.length;
    if(v.wet>2.2)saveValley(v,'rain')}
   if(S.raining<=0)S.towed.forEach(c=>c.userData.rain.visible=false)}
  clouds.forEach((c,i)=>{if(!c.userData.towed&&c.visible){
   c.position.y=c.userData.home.y+Math.sin(S.time*.5+c.userData.phase)*10;
   c.position.x+=Math.sin(S.time*.12+i)*dt*5}});
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0}
  if(S.boardT>0){S.boardT-=dt;if(S.boardT<=0){$('board').hidden=true;document.body.classList.remove('board-open')}}
 }
 plane.position.copy(S.pos);
 plane.rotation.set(S.bank*.5,-S.heading,-S.pitch);
 if(plane.userData.prop)plane.userData.prop.rotation.x+=dt*(S.paused?0:30);
 S.towed.forEach((c,i)=>{const target=S.pos.clone().add(V3(
   -Math.cos(S.heading)*(235+i*150),58+i*26+Math.sin(S.time*1.3+i)*7,
   -Math.sin(S.heading)*(235+i*150)+(i-1)*86));
  c.position.lerp(target,dt*2.1)});
 firesTick(dt);updateRopes();
 const back=V3(S.pos.x-Math.cos(S.heading)*285,S.pos.y+104,S.pos.z-Math.sin(S.heading)*285);
 camera.position.lerp(back,dt*2.3);
 camera.lookAt(S.pos.x+Math.cos(S.heading)*190,S.pos.y+6,S.pos.z+Math.sin(S.heading)*190);
 updateHUD();renderer.render(scene,camera)}
function firesTick(dt){valleys.forEach((v,i)=>{if(v.group&&v.group.visible)
  (v.group.userData.flames||[]).forEach(f=>{const u=f.userData,
   k=1+Math.sin(S.time*9+u.phase)*.13;f.scale.set(u.w*(2-k)*.96,u.h*k,1)})});
 gates.forEach((gt,i)=>gt.g.rotation.z+=dt*(.1+i*.015))}

if(SHOT)stage(SHOT);
else{[0,1].forEach(i=>{clouds[i].userData.towed=true;S.towed.push(clouds[i])});
 S.towedCount=2;camera.position.set(S.pos.x-300,S.pos.y+110,S.pos.z+260);
 requestAnimationFrame(frame)}
window.CB={S,valleys,clouds,gates,towOrRelease,releaseCloud,rainNow,stage,updateHUD,
 missionList,selectMission,selectRefit,applyRefit,endGame,saveValley,
 REFITS,renderBoard,renderRefits};

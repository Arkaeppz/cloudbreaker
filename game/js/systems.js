/* ---------- state + systems: tow law, missions, refit, HUD ---------- */
const S={pos:V3(-420,380,300),heading:-.55,pitch:0,bank:0,speed:112,alt:1840,towed:[],
 saved:4,score:6420,front:2.4,paused:false,muted:false,time:0,raining:0,boost:0,combo:1,
 rainLitres:0,haSaved:0,fuel:74,hull:92,throttle:68,towedCount:0,closestStall:999,over:false,
 ropeCap:3,mission:null,skipBonus:false,refitSel:0,boardT:0,
 engine:0,drag:0,tank:1,wing:0,compassBoost:4,crew:false,owned:{}};
const keys={};let toastT=0,audio=null;
function toast(t){const el=$('toast');el.textContent=t;el.style.opacity=1;toastT=2.6}
function beep(f=660,d=.18){if(S.muted)return;
 try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();
  const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;
  g.gain.setValueAtTime(.055,audio.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);
  o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d+.02)}catch(e){}}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;
 if(e.code==='Space'){e.preventDefault();towOrRelease()}
 const k=e.key.toLowerCase();
 if(k==='r')rainNow();if(k==='p'){S.paused=!S.paused;toast(S.paused?'PAUSED':'FLYING')}
 if(k==='m'){S.muted=!S.muted;toast(S.muted?'SOUND OFF':'SOUND ON')}
 if(k>='1'&&k<='9'){const i=+k-1;if(S.over)selectRefit(i);else selectMission(i)}
 if(k==='enter'&&S.over)applyRefit()});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
$('tTow').addEventListener('click',towOrRelease);
$('tRain').addEventListener('click',rainNow);
/* refit buttons are rendered by renderRefits() with their own handlers */

const sinkRate=()=>S.towed.length*120-(S.boost>0?120:0);
const stallMargin=()=>Math.max(0,Math.round((S.alt-650)/13.2)+S.wing);
function nearestCloud(max=460){let best=null,bd=max;
 clouds.forEach(c=>{if(c.userData.towed||c.userData.water<=4)return;
  const d=c.position.distanceTo(S.pos);if(d<bd){bd=d;best=c}});return best}

/* mission board: all 14 valleys ranked — burning by burn timer, then dry
   valleys the front will reach, then saved; top 8 rows shown, keys 1-8
   pick any unsaved valley as the guidance target */
function missionList(){const rank=v=>v.saved?2:v.fire?0:1;
 return [...valleys].sort((a,b)=>rank(a)-rank(b)||a.timer-b.timer).slice(0,8)}
function targetValley(){if(S.mission&&!S.mission.saved)return S.mission;
 return missionList().find(v=>!v.saved)||valleys.filter(v=>!v.saved)
  .sort((a,b)=>a.pos.distanceTo(S.pos)-b.pos.distanceTo(S.pos))[0]}
function selectMission(i){const v=missionList()[i];if(!v)return;
 if(v.saved){toast(v.name.toUpperCase()+' ALREADY SAVED');beep(220);return}
 S.mission=v;S.boardT=6;$('board').hidden=false;document.body.classList.add('board-open');renderBoard();
 toast('TARGET '+v.name.toUpperCase()+' · +'+fmt(v.reward));beep(740)}
function renderBoard(){$('boardrows').innerHTML=missionList().map((v,i)=>{
 const sel=S.mission===v,
  stat=v.saved?'SAVED ✓':v.fire?'BURNS '+Math.max(0,Math.round(v.timer))+'s · '+v.ha+' HA'
   :'DRY '+Math.max(0,Math.round(v.timer))+'s · '+v.ha+' HA';
 return '<div class="mrow'+(sel?' sel':'')+(v.saved?' done':'')+'">'+
  '<span class="mkey">'+(v.saved?'✓':i+1)+'</span>'+
  '<span class="mname">'+v.name.toUpperCase()+'</span>'+
  '<span class="mstat">'+stat+'</span>'+
  '<span class="mreward">+'+fmt(v.reward)+'</span></div>'}).join('');
 const burning=valleys.filter(v=>v.fire&&!v.saved).length;
 $('boardfoot').textContent='▶ '+(S.mission?S.mission.name.toUpperCase():'—')+
  ' · '+S.saved+'/14 SAVED · '+burning+' BURNING'}

function towOrRelease(){if(S.over)return;
 if(S.towed.length>=S.ropeCap){releaseCloud();return}
 const c=nearestCloud();
 if(!c){toast('NO CLOUD IN TOW RANGE — FLY CLOSER');beep(220);return}
 c.userData.towed=true;S.towed.push(c);S.towedCount++;
 toast('CLOUD TOWED · SINK −'+(S.towed.length*120)+' FT/MIN');beep(520)}
function saveValley(v,how){if(v.saved)return;v.saved=true;v.dry=false;v.fire=false;
 if(v.group)v.group.visible=false;if(v.label)v.label.visible=false;
 if(S.mission===v)S.mission=null;
 S.saved++;S.haSaved+=v.ha;
 const pts=S.skipBonus?v.reward:Math.round(v.reward*S.combo);
 if(S.skipBonus){S.skipBonus=false;toast(v.name.toUpperCase()+' SAVED +'+fmt(pts)+' · BONUS SKIPPED')}
 else{toast(v.name.toUpperCase()+' SAVED +'+fmt(pts)+(S.combo>1?' · COMBO ×'+S.combo.toFixed(1):''))}
 S.score+=pts;S.combo=Math.min(3,S.combo+.5);beep(880,.3);
 if(S.saved>=11)endGame(true)}
function releaseCloud(){const c=S.towed.pop();if(!c)return;
 c.userData.towed=false;c.userData.rain.visible=true;
 S.rainLitres+=c.userData.water*42*S.tank;
 const v=valleys.filter(x=>!x.saved)
  .sort((a,b)=>a.pos.distanceTo(c.position)-b.pos.distanceTo(c.position))[0];
 if(v&&v.pos.distanceTo(c.position)<460)saveValley(v,'release');
 else{toast('CLOUD RELEASED · CLIMB +180');beep(700)}
 setTimeout(()=>{c.userData.rain.visible=false;c.userData.water=0;c.visible=false},5200)}
function rainNow(){if(S.over)return;
 if(!S.towed.length){toast('TOW A CLOUD FIRST');beep(220);return}
 S.raining=4.5;S.towed.forEach(c=>c.userData.rain.visible=true);
 toast('RAINING · '+S.towed.length+' CLOUD'+(S.towed.length>1?'S':'')+' OPEN');beep(640)}

/* hangar refit: nine priced, mutually exclusive trades — pick one, pay its
   cost, fly on. Every item mutates a real flight system; owned items stay
   fitted and cannot be bought twice. */
const REFITS=[
 {name:'+1 ROPE',effect:'tow 4 clouds at once',cost:'sink −480 at full tow',
  apply(){S.ropeCap=4;return 'ROPE FITTED · TOW 4 · SINK −480'}},
 {name:'HULL +40%',effect:'repair the airframe',cost:'skip next rain bonus',
  apply(){S.hull=Math.min(100,S.hull+40);S.skipBonus=true;
   return 'HULL '+Math.round(S.hull)+'% · NEXT RAIN BONUS SKIPPED'}},
 {name:'FUEL +50%',effect:'longer sortie aloft',cost:'dry front +0.6 KM',
  apply(){S.fuel=Math.min(100,S.fuel+50);S.front+=.6;
   return 'FUEL '+Math.round(S.fuel)+'% · DRY FRONT +0.6 KM'}},
 {name:'ENGINE +18 KT',effect:'faster valley crossings',cost:'fuel burn +30%',
  apply(){S.engine+=18;return 'ENGINE TUNED · +18 KT · FUEL BURN +30%'}},
 {name:'RAIN TANK ×1.6',effect:'more litres per cloud',cost:'speed −6 KT',
  apply(){S.tank=1.6;S.drag+=6;return 'BIG TANK FITTED · RAIN ×1.6 · −6 KT'}},
 {name:'LIFT WING',effect:'stall margin +40 FT',cost:'turn rate −15%',
  apply(){S.wing=40;return 'LIFT WING FITTED · STALL +40 FT · TURN −15%'}},
 {name:'COMPASS',effect:'wind-gate relief 8s',cost:'−600 PTS',
  apply(){S.compassBoost=8;S.score=Math.max(0,S.score-600);
   return 'COMPASS FITTED · GATE RELIEF 8s · −600 PTS'}},
 {name:'FIREBREAK',effect:'every burn timer +25s',cost:'−800 PTS',
  apply(){valleys.forEach(v=>{if(v.fire&&!v.saved)v.timer+=25});
   S.score=Math.max(0,S.score-800);return 'FIREBREAKS CUT · ALL TIMERS +25s · −800 PTS'}},
 {name:'CREW CHIEF',effect:'hull repairs +1%/s',cost:'dry front +0.3 KM',
  apply(){S.crew=true;S.front+=.3;return 'CREW CHIEF ABOARD · HULL +1%/s · FRONT +0.3 KM'}}];
function renderRefits(){$('refits').innerHTML=REFITS.map((r,i)=>{
 const owned=!!S.owned[i];
 return '<button class="refit'+(owned?' owned':'')+'" data-i="'+i+'">'+
  '<span class="rtop"><span class="key">'+(owned?'✓':i+1)+'</span>'+
  '<span class="rmain">'+r.name+'</span></span>'+
  '<span class="reffect">'+r.effect+'</span>'+
  '<span class="rcost">'+(owned?'OWNED — FITTED':r.cost)+'</span></button>'}).join('');
 document.querySelectorAll('.refit').forEach(b=>b.addEventListener('click',()=>{
  selectRefit(+b.dataset.i);applyRefit()}));
 selectRefit(S.refitSel)}
function selectRefit(i){if(i<0||i>=REFITS.length)return;S.refitSel=i;
 document.querySelectorAll('.refit').forEach((b,j)=>b.classList.toggle('sel',j===i))}
function applyRefit(){if(!S.over)return;
 if(S.owned[S.refitSel]){toast(REFITS[S.refitSel].name+' ALREADY FITTED — PICK ANOTHER');beep(220);return}
 const msg=REFITS[S.refitSel].apply();S.owned[S.refitSel]=true;
 S.over=false;S.front=Math.max(S.front,1.6);
 $('debrief').hidden=true;$('hud').style.display='';$('help').style.display='';
 $('compass').style.display='';$('minimap').style.display='';toast(msg);beep(920,.3);updateHUD()}
renderRefits();

function endGame(won){if(S.over)return;S.over=true;
 const grade=S.saved>=12?'S':S.saved>=11?'A':S.saved>=9?'B':S.saved>=7?'C':'D',
  stars=S.saved>=12?5:S.saved>=10?4:S.saved>=8?3:S.saved>=6?2:1;
 const d=$('debrief');d.hidden=false;
 d.querySelector('h1').textContent=won?'THE RAIN CAME DOWN':'THE FRONT TOOK THE VALLEYS';
 d.querySelector('.grade').textContent=grade+' '+'★'.repeat(stars)+'☆'.repeat(5-stars);
 $('dbsub').innerHTML='YOU SAVED <b>'+S.saved+' / 14 VALLEYS</b> · DRY FRONT '+
  (S.front>0?'<b>'+S.front.toFixed(1)+' KM</b>':'<b>ARRIVED</b>');
 const rows=d.querySelectorAll('td');
 rows[1].textContent=fmt(S.rainLitres)+' L';rows[3].textContent=fmt(S.haSaved)+' HA';
 rows[5].textContent=S.towedCount;rows[7].textContent=(S.closestStall<900?S.closestStall:'—')+' FT';
 rows[9].textContent=fmt(S.score);
 d.querySelector('.route').textContent=valleys.map(v=>v.saved?'●':'○').join('—');
 renderRefits();
 $('hud').style.display='none';$('help').style.display='none';
 $('compass').style.display='none';$('minimap').style.display='none';$('board').hidden=true;document.body.classList.remove('board-open')}

const pad3=n=>String(((Math.round(n)%360)+360)%360).padStart(3,'0');
/* six analog dials: brass bezel, value arc, tick ring, red/low zone,
   needle from live state — flown instruments, not decoration */
function dialFace(g,c,R){const bez=g.createRadialGradient(c-R*.4,c-R*.45,R*.2,c,c,R);
 bez.addColorStop(0,'#f0c268');bez.addColorStop(.75,'#c9973f');bez.addColorStop(1,'#7a5518');
 g.beginPath();g.arc(c,c,R,0,6.29);g.fillStyle=bez;g.fill();
 const face=g.createRadialGradient(c,c-R*.3,R*.15,c,c,R);
 face.addColorStop(0,'#1a2c3e');face.addColorStop(1,'#0a141f');
 g.beginPath();g.arc(c,c,R-9,0,6.29);g.fillStyle=face;g.fill();
 g.beginPath();g.arc(c,c,R-9,Math.PI*1.05,Math.PI*1.65);
 g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.20)';g.stroke()}
function drawDial(id,frac,color,zone){const cv=$(id);if(!cv)return;
 const g=cv.getContext('2d'),W=cv.width,c=W/2,R=W/2-4;
 g.clearRect(0,0,W,W);dialFace(g,c,R);
 const a0=Math.PI*.75,a1=Math.PI*2.25,ang=f=>a0+(a1-a0)*clamp(f,0,1);
 g.lineCap='round';
 g.beginPath();g.arc(c,c,R-24,ang(0),ang(1));g.lineWidth=13;
 g.strokeStyle='rgba(127,212,193,.22)';g.stroke();
 if(zone&&zone[1]>zone[0]){g.beginPath();g.arc(c,c,R-24,ang(zone[0]),ang(zone[1]));
  g.strokeStyle='rgba(255,92,66,.9)';g.stroke()}
 g.beginPath();g.arc(c,c,R-24,ang(0),ang(Math.max(frac,.012)));
 g.strokeStyle=color;g.stroke();
 for(let k=0;k<=20;k++){const a=ang(k/20),big=k%5===0;
  g.beginPath();
  g.moveTo(c+Math.cos(a)*(R-(big?46:40)),c+Math.sin(a)*(R-(big?46:40)));
  g.lineTo(c+Math.cos(a)*(R-33),c+Math.sin(a)*(R-33));
  g.lineWidth=big?6:3.5;g.strokeStyle='#f6e7c4';g.stroke()}
 const na=ang(frac);
 g.beginPath();g.moveTo(c-Math.cos(na)*20,c-Math.sin(na)*20);
 g.lineTo(c+Math.cos(na)*(R-38),c+Math.sin(na)*(R-38));
 g.lineWidth=9;g.strokeStyle='#ffffff';g.stroke();
 g.beginPath();g.arc(c,c,12,0,6.29);g.fillStyle='#e8a81e';g.fill();
 g.beginPath();g.arc(c,c,5.5,0,6.29);g.fillStyle='#2a1408';g.fill()}
/* heading dial: fixed compass rose, needle on the live heading */
function drawCompass(hdg){const cv=$('dialHdg');if(!cv)return;
 const g=cv.getContext('2d'),W=cv.width,c=W/2,R=W/2-4;
 g.clearRect(0,0,W,W);dialFace(g,c,R);
 for(let k=0;k<36;k++){const a=k/36*Math.PI*2,big=k%9===0;
  g.beginPath();
  g.moveTo(c+Math.sin(a)*(R-(big?34:28)),c-Math.cos(a)*(R-(big?34:28)));
  g.lineTo(c+Math.sin(a)*(R-18),c-Math.cos(a)*(R-18));
  g.lineWidth=big?6:3;g.lineCap='round';
  g.strokeStyle=big?'#ffd166':'rgba(246,231,196,.75)';g.stroke()}
 g.font='900 40px Arial';g.textAlign='center';g.textBaseline='middle';
 [['N',0,'#ff8c42'],['E',90,'#f6e7c4'],['S',180,'#f6e7c4'],['W',270,'#f6e7c4']]
  .forEach(([t,d,col])=>{const a=d*Math.PI/180;
   g.fillStyle=col;g.fillText(t,c+Math.sin(a)*(R-56),c-Math.cos(a)*(R-56))});
 const na=hdg*Math.PI/180;
 g.beginPath();g.moveTo(c-Math.sin(na)*24,c+Math.cos(na)*24);
 g.lineTo(c+Math.sin(na)*(R-36),c-Math.cos(na)*(R-36));
 g.lineWidth=10;g.lineCap='round';g.strokeStyle='#7fe8d8';g.stroke();
 g.beginPath();g.arc(c,c,12,0,6.29);g.fillStyle='#e8a81e';g.fill();
 g.beginPath();g.arc(c,c,5.5,0,6.29);g.fillStyle='#2a1408';g.fill()}
function updateHUD(){const sink=sinkRate(),
 water=S.towed.length?Math.round(S.towed.reduce((a,c)=>a+c.userData.water,0)/S.towed.length):0;
 $('alt').textContent=fmt(S.alt);
 $('stallval').textContent=stallMargin();
 $('stall').textContent='FT MARGIN'+(S.boost>0?' · GATE RELIEF':'');
 $('sink').textContent=(sink>0?'−'+sink:'+'+Math.abs(sink||180));
 $('sinksub').textContent=S.towed.length+' CLOUD'+(S.towed.length===1?'':'S');
 $('tow').textContent=S.towed.length+' / '+S.ropeCap;
 $('drag').textContent=water+'% FULL';
 $('saved').textContent=S.saved+' / 14';
 $('firesub').textContent=valleys.filter(v=>v.fire&&!v.saved).length+' BURNING';
 const hdg=((S.heading*180/Math.PI)%360+360)%360;
 $('hdg').textContent=pad3(hdg)+'°';
 $('cM30').textContent=pad3(hdg-30);$('cM15').textContent=pad3(hdg-15);
 $('cP15').textContent=pad3(hdg+15);$('cP30').textContent=pad3(hdg+30);
 $('spd').textContent=fmt(S.score)+' PTS';
 $('spdval').textContent=Math.round(S.speed);
 $('hdgval').textContent=pad3(hdg)+'°';
 drawDial('dialAlt',S.alt/3200,'#ffd166',[0,.2]);
 drawDial('dialSpd',S.speed/200,'#7fd4c1',[.82,1]);
 drawCompass(hdg);
 drawDial('dialThr',S.throttle/100,'#ff8c42',null);
 drawDial('dialFuel',S.fuel/100,'#ffd166',[0,.22]);
 drawDial('dialHull',S.hull/100,'#2ec4a6',[0,.25]);
 $('front').textContent=S.front.toFixed(1)+' KM';
 const v=targetValley();
 if(v){const d=Math.round(v.pos.distanceTo(S.pos)),
   rel=Math.atan2(v.pos.z-S.pos.z,v.pos.x-S.pos.x)-S.heading,
   arrow=Math.abs(rel)<.4?'↑':rel>0?'↗':'↖';
  $('guide').textContent=v.name.toUpperCase()+' '+fmt(d)+' M '+arrow}
 for(const[id,val]of[['thr',S.throttle],['fuel',S.fuel],['hull',S.hull]])
  $(id+'pct').textContent=Math.round(val)+'%';
 if(!$('board').hidden)renderBoard();
 drawMinimap()}
let mmTick=0;
function drawMinimap(){if((mmTick++%6)&&!SHOT)return;
 const cv=$('mm');if(!cv||$('minimap').style.display==='none')return;
 const g=cv.getContext('2d'),W=cv.width,H=cv.height;
 const px=x=>(x+1600)/3200*W,pz=z=>(z+1600)/3200*H;
 g.clearRect(0,0,W,H);
 g.strokeStyle='rgba(255,140,66,.85)';g.lineWidth=3;g.beginPath();
 const fx=px(-1600+(1-S.front/3.2)*3200);g.moveTo(fx,0);g.lineTo(fx,H);g.stroke();
 valleys.forEach(v=>{g.beginPath();g.arc(px(v.pos.x),pz(v.pos.z),v.saved?5:8,0,6.29);
  g.fillStyle=v.saved?'#2ec4a6':v.fire?'#ff8c42':'#b9aede';g.fill()});
 const t=targetValley();
 if(t){g.strokeStyle='#ffd166';g.lineWidth=3;g.beginPath();
  g.arc(px(t.pos.x),pz(t.pos.z),15,0,6.29);g.stroke()}
 g.save();g.translate(px(S.pos.x),pz(S.pos.z));g.rotate(Math.atan2(Math.sin(S.heading),Math.cos(S.heading)));
 g.fillStyle='#fff';g.beginPath();g.moveTo(13,0);g.lineTo(-9,-8);g.lineTo(-9,8);g.closePath();g.fill();g.restore()}

const player={x:-115,z:65,yaw:1.435,pitch:.31,h:0,v:0,room:null,air:false,deck:false};
const modes=new Map(),events=new EventTarget();
const world=window.campus={scene,cam,player,entries,doors,spots,height,blocked,events,modes,mode:'explore',travel};
modes.set('explore',{tick(){}});
const keys=new Set(),p=player,panel=$('panel'),surface=renderer.domElement;
let drag=null,stickX=0,stickY=0,current=null,lastX=-999,lastZ=-999;
function landingBlocked(x,z){
 return gateSurface(x,z)?gateFixture(x,z):gateFoundation(x,z)||blocked(x,z)||!terraceFree(x,z)||!hallsFree(x,z)
}
function setView(air){arrived=true;if(p.air&&!air&&(p.x!==p.takeoff?.[0]||p.z!==p.takeoff?.[1])&&landingBlocked(p.x,p.z)){
 // Find a walkable landing in the same area before falling back to a destination.
 for(let r=.4;r<=6&&landingBlocked(p.x,p.z);r+=.4){
  for(let i=0;i<16;i++){
   const x=p.x+r*cos(i*PI/8),z=p.z+r*sin(i*PI/8);
   if(!landingBlocked(x,z)){p.x=x;p.z=z;break}
  }
 }
 if(landingBlocked(p.x,p.z)){
 let best=spots.reduce((a,b)=>hypot(a[3]-p.x,a[4]-p.z)<hypot(b[3]-p.x,b[4]-p.z)?a:b);p.x=best[3];p.z=best[4]}}
 if(air&&!p.air)p.takeoff=[p.x,p.z];
 if(p.air&&!air&&(p.x!==p.takeoff?.[0]||p.z!==p.takeoff?.[1])){
  p.deck=!!gateSurface(p.x,p.z);shopDeck=false
 }
 p.air=air;p.pitch=air?-.83:.06;$('view').innerHTML=(air?'걷기':'항공 보기')+' <kbd>V</kbd>'}
function travel([name,x,z,a,b]){
 if(name==='가천대역'){startStation();panel.close();return}
 if(landingBlocked(a,b))return;
 station.visible=false;p.station=false;shopDeck=false;p.deck=!!gateSurface(a,b);
 p.air=false;p.x=a;p.z=b;p.yaw=Math.atan2(x-a,b-z);p.v=p.h=0;p.room=null;inside.visible=false;outdoor.visible=true;setView(false);p.pitch=name==='가천관 오르막길'?.125:.17;panel.close();lastX=-999;
 events.dispatchEvent(new CustomEvent('travel',{detail:name}))
}
function interact(){
 if(p.station){leaveStation();return}
 if(current===portal){startStation(true);return}
 if(p.room){travel(p.room.spot);return}
 if(!current)return;
 arrived=true;p.room=current;furnish(current.name);p.x=0;p.z=9.6;p.yaw=0;p.pitch=0;p.h=p.v=0;outdoor.visible=false;inside.visible=true;
 if(titleSign){inside.remove(titleSign);titleSign.material.map.dispose();titleSign.material.dispose();titleSign.geometry.dispose()}
 root=inside;titleSign=sign(p.room.name+'   1F',0,2.45,2.17,4,0,'white','#0b589c');root=outdoor;
 events.dispatchEvent(new CustomEvent('enter',{detail:current.name}))
}
$('action').onclick=interact;
let photoMap=false;
$('satBtn').onclick=()=>{
 if(!window.ortho)return;
 photoMap=!photoMap;if(photoMap)loadSatellite();$('satBtn').textContent=photoMap?'일반 지도':'위성사진';
 draw($('big'),500,140,-180,1,true)
}
function draw(c,R,X,Z,scale,large){
 let ctx=c.getContext('2d');ctx.save();ctx.translate(R,R);ctx.scale(scale,scale);ctx.translate(-X,-Z);ctx.drawImage(large&&photoMap?window.ortho:map.canvas,-360,-680,1000,1000);
 if(p.station||large){
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#1187c9';ctx.lineWidth=3.4;ctx.setLineDash([5,5]);
 line(ctx,[[-226,155],...campusWalk]);ctx.stroke();
 ctx.strokeStyle='#b4551b';ctx.lineWidth=2.6;ctx.setLineDash([7,3]);
 line(ctx,[-271,-221.6,-192.9,gateEast].map(x=>[x,gateAxis(x)]).concat([roadAt(128,0)]));ctx.stroke();
 line(ctx,[[sideRoadX,64.2],[sideRoadX,100.9]]);ctx.stroke();
 ctx.strokeStyle='#00685b';ctx.lineWidth=2.2;ctx.setLineDash([3,2]);
 for(const path of [standWalk,libraryWalk]){line(ctx,[starXY(0,0),...path]);ctx.stroke()}
 ctx.restore()
 }
 spots.forEach(([name,x,z],i)=>{
 ctx.fillStyle='#1464cf';ctx.beginPath();ctx.arc(x,z,large?15:3,0,TAU);ctx.fill();
 ctx.fillStyle='white';ctx.font='bold 16px Arial';ctx.textAlign='center';if(large)ctx.fillText(i+1,x,z+5)
 });
 let x=p.station?-226:p.room?.x??p.x,z=p.station?161+p.z*.42:p.room?.z??p.z;ctx.translate(x,z);ctx.rotate(p.yaw);ctx.scale(1/scale,1/scale);
 ctx.beginPath();ctx.moveTo(0,-25);ctx.lineTo(17,18);ctx.lineTo(0,11);ctx.lineTo(-17,18);ctx.closePath();ctx.fillStyle='#0079ff';ctx.strokeStyle='white';ctx.lineWidth=8;ctx.stroke();ctx.fill();ctx.restore();
 ctx.font='bold 24px Arial';ctx.textAlign='center';ctx.fillStyle=large&&photoMap?'white':'#173d60';ctx.fillText('N',R,34)
}
spots.forEach((s,i)=>{let b=document.createElement('button');b.innerHTML='<strong>'+String(i+1).padStart(2,'0')+'</strong>'+s[0];b.onclick=()=>travel(s);$('list').append(b)});
function showMap(){if(panel.open)return panel.close();keys.clear();draw($('big'),500,140,-180,1,true);panel.showModal()}
$('big').onclick=e=>{let x=e.offsetX*1000/e.target.clientWidth-360,z=e.offsetY*1000/e.target.clientWidth-680;
 let s=spots.filter(s=>hypot(x-s[1],z-s[2])<25).sort((a,b)=>hypot(x-a[1],z-a[2])-hypot(x-b[1],z-b[2]))[0];if(s)return travel(s);
 x=clamp(x,-310,547);z=clamp(z,-630,226);
 for(let i=0;i<200;i++){let a=x+cos(i)*i*.26,b=z+sin(i)*i*.26;if(!landingBlocked(a,b))return travel(['',a,b-1,a,b])}}
$('mapBtn').onclick=$('radar').onclick=showMap;$('closeBtn').onclick=()=>panel.close();
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('view').onclick=()=>{if(p.room||p.station)interact();else setView(!p.air)};
onkeydown=e=>{
 if(e.code=='KeyM'&&!e.repeat)showMap();
 if(panel.open)return;
 if(e.code=='Space')e.preventDefault();keys.add(e.code);if(e.repeat)return;
 if(e.code=='KeyE'&&current)interact();
 if(e.code=='KeyV')$('view').click();
 if(e.code=='Space'&&!p.h&&!p.air)p.v=5.4;
 if(e.code=='KeyR')travel(spots.find(s=>s[0]==='무한대상'))
};
onkeyup=e=>keys.delete(e.code);onblur=()=>{keys.clear();stickX=stickY=0;drag=null};
surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
surface.onpointermove=e=>{if(!drag)return;p.yaw+=(e.clientX-drag[0])*.004;p.pitch=clamp(p.pitch-(e.clientY-drag[1])*.004,-1.54,1.43);drag=[e.clientX,e.clientY]};
surface.onlostpointercapture=()=>drag=null;
let pad=$('stick');pad.onpointerdown=e=>pad.setPointerCapture(e.pointerId);
pad.onpointermove=e=>{if(!pad.hasPointerCapture(e.pointerId))return;let r=pad.getBoundingClientRect();stickX=clamp((e.clientX-r.left-50)/36,-1,1);stickY=clamp((e.clientY-r.top-50)/36,-1,1);pad.firstChild.style.transform='translate('+stickX*30+'px,'+stickY*30+'px)'};
pad.onlostpointercapture=()=>{stickX=stickY=0;pad.firstChild.style.transform=''};
function free(x,z){
 if(p.station)return stationFree(x,z);
 if(!p.air&&!p.room){
  const access=gateAccess(x,z);
  if(access!==null)return access;
 }
 if(!p.air&&!p.room&&(!precinctFree(x,z)||!centralFree(x,z)||!chipFree(x,z)||!enginFree(x,z)||!techFree(x,z)||!bioFree(x,z)||!korFree(x,z)||!hallsFree(x,z)||!terraceFree(x,z)))return false;
 if(!p.room&&!p.air){
 if(x>-236.9&&x< -235.1&&z>105&&z<159&&abs((z-105)%9-4.5)<.86)return false;
 if(abs(x+226)<5.4&&z>164.5&&z<170)return false;
 }
 if(p.room)return !(abs(x)<.32&&z<2)&&!(types.books.visible&&abs(x)>11&&z<.5)&&abs(x)<12.6&&abs(z)<13.45&&!(abs(z-2)<.45&&(abs(x)<2.23||abs(x)>4.77))&&!(abs(z-8)<1.1&&abs(abs(x)-8)<2.25)&&!(abs(x)>1.73&&abs(x)<10.52&&z<-.35&&z>-9.65&&((.65-z)%2.4)>.9);
 return x>-327&&x<565&&z>-650&&z<245&&(p.air||(!blocked(x,z)&&!blocked(x+.27,z)&&!blocked(x-.27,z)&&!blocked(x,z+.27)&&!blocked(x,z-.27)))
}
const down=k=>+keys.has(k);
// One lamp serves whichever building is nearby. Changing the number of lights would recompile every material.
const roomLamp=new T.PointLight(0xffffff,0);outdoor.add(roomLamp);
const lampPlaces=[];
function registerLamp(e){
 const light=e.lamp,position=light.getWorldPosition(new V());light.removeFromParent();
 lampPlaces.push({e,light,position,reach:max(e.w,e.depth)+8})
}
function lightRoom(){
 let best=null,near=1;
 for(const q of lampPlaces){const k=hypot(p.x-q.e.x,p.z-q.e.z)/q.reach;if(k<near){near=k;best=q}}
 if(!best){roomLamp.intensity=0;return}
 const {color,intensity,distance,decay}=best.light;
 roomLamp.color.copy(color);Object.assign(roomLamp,{intensity,distance,decay});roomLamp.position.copy(best.position)
}
function setHudText(node,value){
 if(node.textContent!==value)node.textContent=value
}
let radarTime=-Infinity;
function tick(dt){
 let a=down('KeyD')-down('KeyA')+stickX,b=down('KeyW')-down('KeyS')-stickY;
 p.yaw+=(down('ArrowRight')-down('ArrowLeft'))*dt*1.9;p.pitch=clamp(p.pitch+(down('ArrowUp')-down('ArrowDown'))*dt*1.4,-1.54,1.43);
 let speed=dt*(p.air?45:down('ShiftLeft')||down('ShiftRight')?12:5)/max(1,hypot(a,b));
 let x=p.x+speed*(a*cos(p.yaw)+b*sin(p.yaw)),z=p.z+speed*(a*sin(p.yaw)-b*cos(p.yaw));
 if(p.station&&p.x>-3&&p.x<1&&p.z< -2&&p.z> -16)z+=dt*(p.x<-1?1.45:-1.45);
 const updateDeck=()=>{
  if(p.air||p.station||p.room)return;
  p.deck=!!gateSurface(p.x,p.z)&&(p.deck||p.x<=gateWest+.61||p.x>=gateEast-.61||p.z>=sideEnd-.61)
 };
 if(free(x,p.z)){p.x=x;updateDeck()}if(free(p.x,z)){p.z=z;updateDeck()}
 p.v-=15*dt;p.h=max(0,p.h+p.v*dt);if(!p.h)p.v=0;
 if(p.station&&p.z<-18.8)leaveStation();
 else if(!p.air&&!p.station&&!p.room&&p.z>=161.55&&p.z<163.8&&abs(p.x+226)<3.9){
  const offset=p.x+226,angle=p.yaw,look=p.pitch;
  startStation(true);p.x=clamp(offset,-2.78,3.76);p.yaw=angle;p.pitch=look;
 }
 let y=p.station?stationHeight(p.z):p.room?0:height(p.x,p.z);
 if(!p.air&&!p.station&&!p.room)y=approachFloor(p.x,p.z,terraceFloor(p.x,p.z,precinctFloor(p.x,p.z,y)));
 const wing=!p.air&&!p.station&&!p.room?entryAt(p.x,p.z):null;
 updateRooms();
 lightRoom();
 if(wing)y=wing.y+.09;
 else if(!p.air&&!p.station&&!p.room){
  for(const e of entries){
   if(abs(e.x-p.x)>20||abs(e.z-p.z)>20)continue;
   const [u,d]=entryLocal(e,p.x,p.z);
   // Portals stand on slopes, so their landing also runs out sideways.
   const side=e.reach?rise((e.w+2.5-abs(u))/2.5):abs(u)<e.w;
   if(d>.24&&d<3&&side)y+=(e.y+.09-y)*(1-rise((d-.24)/2.76))*side
  }
 }
 if(!wing&&!p.air&&!p.station&&!p.room)y=enginFloor(p.x,p.z,centralFloor(p.x,p.z,y));
 if(p.wing!==wing){
  if(p.wing)events.dispatchEvent(new CustomEvent('exit',{detail:p.wing.name}));
  if(wing)events.dispatchEvent(new CustomEvent('enter',{detail:wing.name}));
  p.wing=wing
 }
 // Interior batches are frustum-culled by Three.js. Keep exterior openings filled.

 const [hu,hd]=hallLocal(p.x,p.z);
 const lobby=!p.air&&!p.station&&!p.room&&abs(hu)<34&&hd<.17&&hd>-24;
 if(lobby!==!!p.inHall){
  p.inHall=lobby;events.dispatchEvent(new CustomEvent(lobby?'enter':'exit',{detail:'가천관'}))
 }
 if(!p.air&&!p.station&&!p.room&&abs(hu)<12&&hd>=-15&&hd<7)y=.08*clamp(7-hd,0,1);
 if(lobby)y=.08+(abs(hu)>24&&abs(hu)<25.85?1.85*clamp((-hd-8.99)/3.94,0,1):0);
 updateHallDoors(hu,hd,dt,!p.air&&!p.room&&!p.station);
 if(p.deck&&!p.air&&!p.station&&!p.room)y=gateFloor(p.x,p.z);
 setHudText($('elev'),!p.room&&!p.station?'　·　약 '+Math.round(y+surveyZero)+' m':'');
 cam.position.set(p.x,y+(p.air?102:1.75+p.h),p.z);sky.position.copy(cam.position);
 cam.rotation.set(p.pitch,-p.yaw,0,'YXZ');
 if(!p.room&&!p.station&&hypot(lastX-p.x,lastZ-p.z)>38){
 lastX=p.x;lastZ=p.z;sun.position.set(p.x-115,y+175,p.z+81);sun.target.position.set(p.x,y,p.z);renderer.shadowMap.needsUpdate=true
 }
 if(p.room||p.station){sun.target.position.set(0,0,0);sun.position.set(-115,175,81)}
 current=p.station?(p.z<-14?portal:null):!p.room&&!p.air&&hypot(p.x+226,p.z-161)<5.8?portal:p.room?(p.z>10&&abs(p.x)<4?p.room:null):!p.air&&doors.find(d=>hypot(p.x-d.x,p.z-d.z)<6);
 if($('action').hidden===!!current)$('action').hidden=!current;if(current)setHudText($('action'),p.station?'E　비전타워 광장으로':p.room?'E　밖으로 나가기':'E　'+current.name+' 입장');
 setHudText($('view').firstChild,p.room||p.station?'밖으로':p.air?'걷기 ':'항공 보기 ');
 let near=spots.reduce((a,s)=>hypot(p.x-s[1],p.z-s[2])<hypot(p.x-a[1],p.z-a[2])?s:a);
 setHudText($('place'),wing?wing.name+(wing.id===3606?' · B1 자작나무 라운지':wing.id===3900?(entryLocal(wing,p.x,p.z)[0]>6?' · 메이커스페이스':' · B3 로비'):' · '+(wing.floor||'1F')):lobby?'가천관 · 1F '+hallZone(hu,hd):!p.air&&!p.room&&!p.station&&abs(hu)<12&&hd>=.17&&hd<11?'가천관 · 걸어서 입장':p.station?(p.z>13?'가천대역 전용통로':'지하 분수광장'):p.room?p.room.name+' · 1F':approachLabel(p.x,p.z)||precinctLabel(p.x,p.z)|| (abs(VV(p.x,p.z))<10&&U(p.x,p.z)>0&&U(p.x,p.z)<134?'가천관 오르막길':p.x< -205&&p.z>89&&p.z<176?'비전타워 광장':hypot(p.x-near[1],p.z-near[2])>90?'캠퍼스 산책로':near[0]==='무한대상'||p.x>-118&&p.x<-54&&p.z>18&&p.z<96&& !current?'가천관 앞 잔디광장':near[0]));
 // Radar is independent of the 3D camera's frame cadence.
 if(arrived||performance.now()-radarTime>=50){
 radarTime=performance.now();
 draw($('radar'),180,p.station?-226:p.room?.x??p.x,p.station?161+p.z*.42:p.room?.z??p.z,p.air?.78:1.9,false);
 }
 if(p.station)animateStation(dt);modes.get(world.mode).tick(dt,world)
}
let last=0,still=false;
function frame(now){
 let dt=min(.05,(now-last)/1000);last=now;
 // The world is paused behind the map, so its last picture stays on screen.
 if(!panel.open||!still){
  if(!panel.open){adaptQuality(now,now-frameStamp);tick(dt)}
  frameStamp=now;
  if(arrived)uploadView(cam);
  blendScene();reflectScene();renderCampus();
  if(arrived)prevWall=null; // Redraw the reflection once the new shadows exist.
  arrived=false
 }
 still=panel.open;requestAnimationFrame(frame)
}
addEventListener('resize',()=>still=false);
// Textures sent to the GPU in one burst leave their transfer buffers allocated for good, several times the size
// of the textures. After a jump to a new place, upload what is in view one by one instead of during the draw.
let arrived=true;
const onGPU=t=>!!renderer.properties.get(t).__webglTexture,pixel=new Uint8Array(4);
const sync=()=>{const gl=renderer.getContext();gl.finish();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)};
let pendingPixels=0;
function upload(t){
 if(!t?.isTexture||t.isRenderTargetTexture||t.isFramebufferTexture||t.mapping!==T.UVMapping||onGPU(t))return;
 // Bound transfer buffers without forcing a synchronous readback for every label.
 const image=t.image,pixels=(image?.width||1)*(image?.height||1);
 renderer.initTexture(t);pendingPixels+=pixels;
 if(pendingPixels>=1048576){sync();pendingPixels=0}
}
function uploadView(camera){
 camera.updateMatrixWorld();
 const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 scene.updateMatrixWorld();
 scene.traverseVisible(o=>{
  if(!o.isMesh||!o.material.map&&!o.material.emissiveMap||o.frustumCulled&&!view.intersectsObject(o))return;
  upload(o.material.map);upload(o.material.emissiveMap)
 })
}
// The 4096 px ground is copied in strips for the same reason.
async function uploadGround(){
 const c=ground.canvas,W=c.width,H=128,strip=canvas(W,H),from=new T.CanvasTexture(strip.canvas),at=new T.Vector2();
 for(let y=0;y<W;y+=H){
  strip.drawImage(c,0,-y);at.y=W-y-H;groundMap.generateMipmaps=y+H===W;
  renderer.copyTextureToTexture(at,from,groundMap);if((y/H)%4===3)await new Promise(r=>setTimeout(r))
 }
 groundMap.generateMipmaps=false;c.width=c.height=strip.canvas.width=0
}
// Canvases are gone after upload, so a lost GPU context is recovered by reloading at the same place.
surface.addEventListener('webglcontextrestored',()=>{
 try{sessionStorage.setItem('place',JSON.stringify([p.x,p.z,p.yaw,p.pitch,p.station]))}catch(e){}
 location.reload()
});
async function resume(){
 try{
  const saved=JSON.parse(sessionStorage.getItem('place'));sessionStorage.removeItem('place');
  if(!saved)return;const [x,z,yaw,pitch,below]=saved;
  // On the web a room may still be downloading.
  for(let n=0,e=below?null:entryAt(x,z);e&&!e.hasCollisionPlan&&n<60;n++){e.ensureRoom();await new Promise(r=>setTimeout(r,100))}
  if(below)startStation();else if(!landingBlocked(x,z))travel(['',x,z-1,x,z]);else return;
  Object.assign(p,{yaw,pitch})
 }catch(e){}
}
// Nothing is drawn until the finished materials exist, so each shader is compiled once and in parallel.
textureReady.then(async()=>{
 joinStatic(outdoor,90,[rotor,...hallLeaves.map(l=>l.pivot.group)]);
 for(const o of [inside,...Object.values(types)])joinStatic(o,90,o===inside?Object.values(types):[]);
 initStreaming();
 const later=[inside,station];later.forEach(o=>scene.remove(o));
 const compiling=renderer.compileAsync(scene,cam).catch(e=>console.error(e));
 for(const t of baseTextures)upload(t);
 await Promise.all([uploadGround(),compiling]);
 scene.add(...later);await resume();$('boot').remove();
 last=performance.now();frame(last);window.photoReady=true
});

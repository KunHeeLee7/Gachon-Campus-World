const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const t=await browser.newPage({viewport:{width:1152,height:704}}),errors=[];
 t.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 t.on('console',e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text())}});
 await t.context().setOffline(true);
 await t.goto(require('url').pathToFileURL(process.cwd()+'/Gachon.html').href,{timeout:90000});
 await t.waitForFunction(()=>window.photoReady,null,{timeout:65000});
 console.log(await t.evaluate(()=>{
 let log=[];
 for(const e of entries){
  travel(spots.find(s=>s[0]===e.name));tick(0);
  const initial=entryLocal(e,p.x,p.z);
  keys.add('KeyW');for(let j=0;j<40;j++)tick(.05);keys.clear();
  if(p.wing!==e)throw Error('Door '+e.name+' '+initial);
  if([3606,3613,3614,3743,3644].includes(e.id))log.push([e.id,e.x,e.z,e.r,e.y,e.w])
 }
 // Station hall: every free cell must connect to the spawn, and each gate lane must stay open.
 startStation();
 {
  const step=.2,id=(i,j)=>i+','+j,seen=new Set([id(0,160)]),queue=[[0,160]];
  while(queue.length){
   const [i,j]=queue.pop();
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const k=id(i+a,j+b);
    if(!seen.has(k)&&(j+b)*step>-18.8&&free((i+a)*step,(j+b)*step)){seen.add(k);queue.push([i+a,j+b])}
   }
  }
  let open=0;
  for(let i=-75;i<=45;i++)for(let j=-93;j<=182;j++)if(free(i*step,j*step)){open++;if(!seen.has(id(i,j)))throw Error('Station pocket '+[i*step,j*step])}
  for(const [x,z] of stationColumns)if(free(x,z)||hypot(x+9,z-4.6)<4.95)throw Error('Station column '+[x,z]);
  if(free(-9,4.6)||free(2.35,12.6))throw Error('Station solid');
  for(const x of [-2.8,-1.48,0,1.5]){
   startStation();p.x=x;p.z=21;keys.add('KeyW');for(let j=0;j<44;j++)tick(.05);keys.clear();
   if(p.z>10.5)throw Error('Gate lane '+x+' '+p.z)
  }
  for(const x of [0,4]){
   startStation();p.x=x;p.z=0;keys.add('KeyW');for(let j=0;j<100&&p.station;j++)tick(.05);keys.clear();
   if(p.station)throw Error('Station climb '+x)
  }
  log.push(['station',open])
 }
 startStation();keys.add('KeyW');for(let j=0;j<231;j++)tick(.05);keys.clear();
 log.push(['exit',p.x,p.z,p.station]);
 if(p.station)throw Error('Station exit');
 const walk=route=>{
 for(const [x,z] of route){
  const dist=Math.hypot(x-p.x,z-p.z);if(dist<.01)continue;
  const n=Math.ceil(dist/.19);
  p.yaw=Math.atan2(x-p.x,p.z-z);keys.add('KeyW');
  for(let j=0;j<n;j++){
   const prev=cam.position.y;tick(dist/(5*n));
   if(Math.abs(cam.position.y-prev)>.32)throw Error('Height jump '+[p.x,p.z,prev,cam.position.y])
  }
  keys.clear();
  if(Math.hypot(p.x-x,p.z-z)>.02)throw Error('Blocked '+JSON.stringify({x,z,actual:[p.x,p.z],uv:uvStar(p.x,p.z)}))
 }
 };
 walk([...campusWalk,...standWalk]);log.push(['stands',cam.position.y]);
 walk([...standWalk.slice(0,-1).reverse(),starXY(0,0)]);
 const lib=entries.find(e=>e.id===3606);
 walk(libraryWalk);
 if(p.wing!==lib)throw Error('Library walk');
 // Library lounge: every free cell must be reachable from the doorway.
 {
  const step=.2,at=(i,j)=>{const u=i*step,d=-j*step;return [lib.x+lib.c*u+lib.s*d,lib.z-lib.s*u+lib.c*d]};
  const inside=(i,j)=>j>=2&&j*step<lib.depth&&Math.abs(i*step)<lib.w&&free(...at(i,j));
  const seen=new Set(['0,10']),queue=[[0,10]];
  while(queue.length){
   const [i,j]=queue.pop();
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+a)+','+(j+b);if(!seen.has(k)&&inside(i+a,j+b)){seen.add(k);queue.push([i+a,j+b])}}
  }
  const pockets=[];let open=0;
  for(let i=-65;i<=65;i++)for(let j=2;j<105;j++)if(inside(i,j)){open++;if(!seen.has(i+','+j))pockets.push([+(i*step).toFixed(1),+(j*step).toFixed(1)])}
  if(pockets.length)throw Error('Library pockets '+pockets.length+' '+JSON.stringify(pockets.slice(0,12)));
  for(const [u,b] of [[-3.5,-13.8],[-8.1,-1.4],[12.8,-13],[8.8,-7.2]])if(free(lib.x+lib.c*u+lib.s*b,lib.z-lib.s*u+lib.c*b))throw Error('Library solid '+[u,b]);
  log.push(['library',open])
 }
 // Central library: hall pockets, solid furniture, steps, ramp and gates.
 {
  const e=entries.find(q=>q.id===3644),at=(u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d],step=.2;
  p.station=p.air=p.room=false;[p.x,p.z]=at(0,20);
  const key=(i,j)=>i+','+j,ok=(i,j)=>Math.abs(i*step)<(j<0?13:16)&&j*step>-29&&j*step<22&&free(...at(i*step,j*step));
  const seen=new Set([key(0,90)]),queue=[[0,90]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)&&ok(i+a,j+b)){seen.add(k);queue.push([i+a,j+b])}}}
  const pockets=[];let open=0;
  for(let i=-64;i<=64;i++)for(let j=-144;j<-1;j++)if(ok(i,j)){open++;if(!seen.has(key(i,j)))pockets.push([+(i*step).toFixed(1),+(j*step).toFixed(1)])}
  if(pockets.length)throw Error('Central pockets '+pockets.length+' '+JSON.stringify(pockets.slice(0,20)));
  for(const [u,d] of [[9,-10],[-5,-12],[2.7,-16.1],[11.4,-22.7],[-8.9,2.5],[10,2]])if(free(...at(u,d)))throw Error('Central solid '+[u,d]);
  const eye=(u,d)=>{[p.x,p.z]=at(u,d);p.h=p.v=0;tick(0);return cam.position.y};
  let last=eye(9.2,12.4);for(let d=12.3;d>3;d-=.1){const h=eye(9.2,d);if(Math.abs(h-last)>.12)throw Error('Central ramp step '+d+' '+(h-last));last=h}
  last=eye(0,8);for(let d=7.9;d>-2;d-=.1){const h=eye(0,d);if(Math.abs(h-last)>.16)throw Error('Central steps '+d+' '+(h-last));last=h}
  eye(9.2,14);walk([at(9.2,3),at(6,3.1),at(0,3),at(0,-4),at(0,-9),at(-.5,-20.5)]);
  if(p.wing!==e)throw Error('Central ramp route');
  walk([at(0,-9),at(0,-4),at(0,3),at(0,18)]);log.push(['central',open,'ramp true'])
 }
 [p.x,p.z]=[lib.x+lib.s*2,lib.z+lib.c*2];tick(0);
 walk([[lib.x+lib.s*4,lib.z+lib.c*4],starXY(17.5,15),starXY(0,15),...campusWalk.slice(0,-2).reverse(),[-226,155]]);
 // Vision Tower: portal, lobby, makerspace and the space under the colonnade.
 {
  const e=entries.find(q=>q.id===3900),at=(u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d],step=.2;
  p.station=p.air=p.room=false;[p.x,p.z]=at(0,9);tick(0);
  const key=(i,j)=>i+','+j,ok=(i,j)=>i*step>(j<1?-31:-48)&&i*step<(j<1?31:4)&&j*step>-21&&j*step<12&&free(...at(i*step,j*step));
  const seen=new Set([key(0,45)]),queue=[[0,45]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)&&ok(i+a,j+b)){seen.add(k);queue.push([i+a,j+b])}}}
  const pockets=[];let open=0;
  for(let i=-240;i<=155;i++)for(let j=-105;j<60;j++)if(ok(i,j)){open++;if(!seen.has(key(i,j)))pockets.push([+(i*step).toFixed(1),+(j*step).toFixed(1)])}
  if(pockets.length)throw Error('Tower pockets '+pockets.length+' '+JSON.stringify(pockets.slice(0,20)));
  for(const [u,d] of [[6,-5],[18.6,-13.2],[2.5,3],[-5,8],[-12,.2],[-18.5,5.2]])if(free(...at(u,d)))throw Error('Tower solid '+[u,d]);
  walk([at(0,5),at(0,-7),at(3,-10.5),at(9.6,-10.4),at(20,-9.3),at(9.6,-10.4),at(3,-10.5),at(-12,-10.5),at(0,-10.5),at(0,9)]);
  log.push(['tower',open])
 }
 // College of Semiconductor: canopy, lobby and lounge, then the level road in front.
 {
  const e=entries.find(q=>q.id===3613),at=(u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d],step=.2;
  p.station=p.air=p.room=false;[p.x,p.z]=at(0,9);tick(0);
  const key=(i,j)=>i+','+j,ok=(i,j)=>Math.abs(i*step)<(j<1?13:19)&&j*step>-20&&j*step<12&&free(...at(i*step,j*step));
  const seen=new Set([key(0,45)]),queue=[[0,45]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)&&ok(i+a,j+b)){seen.add(k);queue.push([i+a,j+b])}}}
  const pockets=[];let open=0;
  for(let i=-95;i<=95;i++)for(let j=-100;j<60;j++)if(ok(i,j)){open++;if(!seen.has(key(i,j)))pockets.push([+(i*step).toFixed(1),+(j*step).toFixed(1)])}
  if(pockets.length)throw Error('Semiconductor pockets '+pockets.length+' '+JSON.stringify(pockets.slice(0,20)));
  for(const [u,d] of [[8.1,-2.5],[5,-2.1],[-6.4,-7],[-10.6,-2.2],[3.5,.8],[-4.1,3.3],[-8,0]])if(free(...at(u,d)))throw Error('Semiconductor solid '+[u,d]);
  walk([at(0,3),at(0,-7.5),at(9,-7.5),at(0,-7.5),at(0,-17),at(-9,-16),at(0,-10),at(0,9),at(20,9),at(-14,9),at(0,14)]);
  log.push(['semiconductor',open])
 }
 // Engineering 1: porch, steps and lobby.
 {
  const e=entries.find(q=>q.id===3614),at=(u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d],step=.2;
  p.station=p.air=p.room=false;[p.x,p.z]=at(2,13);tick(0);
  const key=(i,j)=>i+','+j,ok=(i,j)=>Math.abs(i*step)<12.2&&j*step>-15.5&&j*step<15&&free(...at(i*step,j*step));
  const seen=new Set([key(10,65)]),queue=[[10,65]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)&&ok(i+a,j+b)){seen.add(k);queue.push([i+a,j+b])}}}
  const pockets=[];let open=0;
  for(let i=-61;i<=61;i++)for(let j=-78;j<75;j++)if(ok(i,j)){open++;if(!seen.has(key(i,j)))pockets.push([+(i*step).toFixed(1),+(j*step).toFixed(1)])}
  if(pockets.length)throw Error('Engineering pockets '+pockets.length+' '+JSON.stringify(pockets.slice(0,20)));
  for(const [u,d] of [[-2.85,7.5],[-5,8.2],[9,5],[-9.5,5],[5.2,-5.2],[9.1,-2.4],[5,0]])if(free(...at(u,d)))throw Error('Engineering solid '+[u,d]);
  walk([at(2,7.5),at(0,3),at(0,-7),at(-10,-7.8),at(10,-7.8),at(0,-7.8),at(0,-14),at(0,4),at(-6,5),at(6,5),at(6,14),at(2,14)]);
  log.push(['engineering',open])
 }
 // Engineering 2: forecourt, lobby and lounge.
 {
  const e=entries.find(q=>q.id===3902),at=(u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d],step=.2;
  p.station=p.air=p.room=false;[p.x,p.z]=at(0,9);tick(0);
  const key=(i,j)=>i+','+j,ok=(i,j)=>Math.abs(i*step)<(j<1?11:15)&&j*step>-17&&j*step<11&&free(...at(i*step,j*step));
  const seen=new Set([key(0,45)]),queue=[[0,45]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)&&ok(i+a,j+b)){seen.add(k);queue.push([i+a,j+b])}}}
  const pockets=[];let open=0;
  for(let i=-75;i<=75;i++)for(let j=-85;j<55;j++)if(ok(i,j)){open++;if(!seen.has(key(i,j)))pockets.push([+(i*step).toFixed(1),+(j*step).toFixed(1)])}
  if(pockets.length)throw Error('Engineering 2 pockets '+pockets.length+' '+JSON.stringify(pockets.slice(0,20)));
  for(const [u,d] of [[22.68,3.78],[28.14,3.78],[33.18,3.78],[-22.38,3.78],[-27.74,3.78],[-32.68,3.78],[25,4.2],[-24.6,4.2]]){
   if(free(...at(u,d)))throw Error('Engineering 2 facade '+[u,d]);
   if(!techFree(...at(u,d+1.2)))throw Error('Engineering 2 pavement '+[u,d]);
  }
  for(const [u,d] of [[7.5,-2.6],[9.4,-6.4],[4.6,-9.8],[-10.3,-2.6],[4,0],[8,1.5],[4.9,5.6],[-4.6,5.6]])if(free(...at(u,d)))throw Error('Engineering 2 solid '+[u,d]);
  walk([at(0,3),at(0,-7.8),at(0,-12.8),at(9,-12.8),at(-9,-12.8),at(0,-12.8),at(0,9),at(28,9),at(-20,9),at(0,9),at(-28,6.5),at(0,9)]);
  log.push(['engineering2',open])
 }
  {
  const e=entries.find(q=>q.id===3901),at=(u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d],step=.2;
  p.station=p.air=p.room=false;[p.x,p.z]=at(0,5);tick(0);
  const key=(i,j)=>i+','+j,ok=(i,j)=>Math.abs(i*step)<(j<1?12:15)&&j*step>-13&&j*step<6.5&&free(...at(i*step,j*step));
  const seen=new Set([key(0,25)]),queue=[[0,25]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)&&ok(i+a,j+b)){seen.add(k);queue.push([i+a,j+b])}}}
  const pockets=[];let open=0;
  for(let i=-75;i<=75;i++)for(let j=-65;j<33;j++)if(ok(i,j)){open++;if(!seen.has(key(i,j)))pockets.push([+(i*step).toFixed(1),+(j*step).toFixed(1)])}
  if(pockets.length)throw Error('Bionano pockets '+pockets.length+' '+JSON.stringify(pockets.slice(0,20)));
  for(const [u,d] of [[4,2.05],[-4,2.05],[12,2.05],[35.4,2.05],[15.5,5],[6,0],[-9,-1.5],[5.6,-6.6],[-11.4,-4.4],[20,-2],[32,-2]])if(free(...at(u,d)))throw Error('Bionano solid '+[u,d]);
  walk([at(0,4),at(0,-4),at(0,-11.6),at(9,-11.6),at(9,-4),at(0,-4),at(0,-9),at(-9,-9),at(0,-9),at(0,3.6),at(33,3.6),at(0,3.6),at(-28,3.6),at(0,3.6)]);
  log.push(['bionano',open])
  }
 {
  const e=entries.find(q=>q.id===3903),at=(u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d],step=.2;
  p.station=p.air=p.room=false;[p.x,p.z]=at(0,5);tick(0);
  const key=(i,j)=>i+','+j,ok=(i,j)=>Math.abs(i*step)<(j<1?3.3:3.4)&&j*step>-14.6&&j*step<8&&free(...at(i*step,j*step));
  const seen=new Set([key(0,25)]),queue=[[0,25]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)&&ok(i+a,j+b)){seen.add(k);queue.push([i+a,j+b])}}}
  const pockets=[];let open=0;
  for(let i=-17;i<=17;i++)for(let j=-73;j<40;j++)if(ok(i,j)){open++;if(!seen.has(key(i,j)))pockets.push([+(i*step).toFixed(1),+(j*step).toFixed(1)])}
  if(pockets.length)throw Error('Korean Medicine pockets '+pockets.length+' '+JSON.stringify(pockets.slice(0,20)));
  for(const [u,d] of [[2.75,3.4],[-2.75,3.4],[2.8,0],[-2.8,-6.6],[-2.9,-12.6],[0,-14.5]])if(free(...at(u,d)))throw Error('Korean Medicine solid '+[u,d]);
  for(const [u,v] of [[20,8],[42.3,-.6],[53,10],[65,-1.2],[62.4,20],[9,-3.1]])if(free(...korAt(u,v)))throw Error('Korean Medicine wall '+[u,v]);
  walk([at(0,5),at(0,-4),at(0,-13.6),at(1.6,-10.4),at(0,-2),at(0,7)]);
  log.push(['korean medicine',open])
 }
 [p.x,p.z]=[-226,155];tick(0);
 // Freedom Plaza: climb to the upper shop walkway, return, then pass below it.
 {
  travel(spots.find(s=>s[0]==='프리덤광장'));
  const at=(u,v)=>[-209.18-v,125+u],level=()=>cam.position.y-1.75+12.4;
  const expect=(name,h)=>{tick(0);if(abs(level()-h)>.12)throw Error('Shop level '+name+' '+level())};
  walk([at(24,9.6),at(21.5,7.2),at(12,7.2)]);expect('landing',2);
  walk([at(2,7.2),at(-7,7.2),at(-11,6.2),at(-11,2),at(28,2)]);expect('walkway',4.62);
  for(const [u,v] of [[-11,8.3],[-33,2],[12,6.1],[20,.2]])if(free(...at(u,v)))throw Error('Shop rail '+[u,v]);
  walk([at(-3,2),at(-3,7.2),at(12,7.2),at(21.5,7.2),at(24,9.6)]);expect('return',.03);
  walk([at(24,3),at(20,1.6),at(-7,1.6),at(-10,9.6)]);expect('arcade',.03);
  if(free(...at(8,7.2)))throw Error('Stair underside');
  for(const x of [-234.2,-226,-223]){walk([[x,104]]);walk([[x,75],[x,66]]);walk([[x,75],[x,104]])}
  walk([[-226,155]]);log.push(['shops',true])
 }
 p.yaw=PI;keys.add('KeyW');for(let i=0;i<33;i++)tick(.05);keys.clear();
 if(!p.station)throw Error('Reverse');
 log.push(['reverse',p.station,p.x,p.z]);
 const go=name=>{travel(spots.find(s=>s[0]===name));tick(0)};
 const level=()=>cam.position.y-1.75;
 go('정문');
 walk([[-248,53.3],[-226,53.3]]);
 if(!p.deck||abs(level()-gateY)>.01||free(-226,46.3))throw Error('Gate road rail');
 const above=level();
 walk([[-226,72.2]]);
 if(!p.deck||abs(level()-lookoutY-.085)>.01||free(-226,74.5))throw Error('Lookout');
 for(const [,offset] of islands)if(free(-212,gateAxis(-212)+offset))throw Error('Gate island');
 walk([[-226,gateAxis(-226)-2],[-221.6,51.3],[-192.9,62],[sideRoadX,64.2],[sideRoadX,90]]);
 if(p.deck||abs(level()-gateY)>.15)throw Error('Service road');
 walk([[sideRoadX,64.2],[gateEast,65.2],roadAt(65,0)]);
 if(p.deck||abs(level()-roadY(65))>.02)throw Error('Road connection');
 walk([[gateEast,65.2],[-192.9,66],[-221.6,55.3],[-271,53.3]]);
 for(const [x,z] of [[sideRoadX+5.35,77],[gateWest+2,gateAxis(gateWest)+6.9],[-212,gateAxis(-212)]]){
  setView(true);p.x=x;p.z=z;setView(false);tick(0);
  if(!free(p.x,p.z)||hypot(p.x-x,p.z-z)>6)throw Error('Trapped landing '+[x,z,p.x,p.z])
 }
 const clickMap=(x,z)=>{
  showMap();const m=document.getElementById('big');
  m.onclick({offsetX:(x+360)*m.clientWidth/1000,offsetY:(z+680)*m.clientWidth/1000,target:m});tick(0)
 };
 clickMap(-231,72.2);
 if(!p.deck||p.z!==72.2||cos(p.yaw)>-.99)throw Error('Walkway marker');
 clickMap(-226,120);
 if(p.deck||p.z<100)throw Error('Plaza marker');
 log.push(['gate landings and map',true]);
 go('프리덤광장');
 walk([[-226,128],[-226,53.3]]);
 if(p.deck||abs(level()-starBase)>.05||above-level()<3.5)throw Error('Underpass');
 setView(true);tick(0);setView(false);tick(0);
 if(p.deck||abs(level()-starBase)>.05)throw Error('Underpass air toggle');
 log.push(['road, underpass',above,level()]);
 go('무한대상');
 if(!free(p.x,p.z)||VV(p.x,p.z)>-16)throw Error('Lawn spawn');
 for(let u=35;u<=122;u+=.5){
  for(const v of [-16,-14,-12,-11.1]){
   const [x,z]=roadAt(u,v);
   if(abs(height(x,z)-lawnY(u))>.18)throw Error('Lawn dip '+[u,v,height(x,z),lawnY(u)])
  }
  if(free(...roadAt(u,-10.45))||abs(height(...roadAt(u,-8))-roadY(u))>.05)throw Error('Retaining wall '+u)
 }
 walk([roadAt(85,-17),roadAt(85,-11.4)]);
 p.yaw=Math.atan2(rs,-rc);keys.add('KeyW');keys.add('ShiftLeft');
 for(let j=0;j<18;j++)tick(.05);
 keys.clear();
 if(VV(p.x,p.z)>-11||abs(level())>.04)throw Error('Lawn edge sprint');
 log.push(['lawn edge',level(),VV(p.x,p.z)]);
 // Stardom Plaza to the lawn by the main stair, the lane, the way through under the glass building, and back.
 {
  const uv=(u,v)=>starXY(u,v),stand=(u,v)=>{p.station=p.air=p.room=false;p.deck=false;shopDeck=false;p.h=p.v=0;[p.x,p.z]=uv(u,v);tick(0)};
  stand(3,-14);
  walk([uv(16.9,-14),uv(16.9,-11.4),uv(31,-11.4),uv(43.8,-11.4),uv(50,-11.4)]);
  if(abs(level()-.07)>.06)throw Error('Deck level '+level());
  walk([uv(66,-14),uv(80,-20),uv(86,-14.5),uv(94,-8)]);
  if(abs(level())>.08)throw Error('Lawn from deck '+level());
  walk([uv(86,-14.5),uv(80,-20),uv(66,-14),uv(50,-11.4),uv(43.8,-11.4),uv(16.9,-11.4),uv(16.9,-15.8),uv(43,-15.8)]);
  if(abs(level()+6.2)>.1)throw Error('Lane level '+level());
  walk([uv(16.9,-15.8),uv(0,-14),uv(0,-28),uv(0,-40)]);const behind=level();
  walk([uv(30,-40),uv(62,-40),uv(64,-20),uv(62,-40),uv(30,-40),uv(0,-40),uv(0,-14)]);
  if(abs(level()+6.18)>.05)throw Error('Return to plaza '+level());
  for(const [u,v] of [[30,-14.4],[30,-8.2],[44.6,-15.8],[30,-20],[-12,-20],[12,-20],[6.05,-22],[60,-4],[79,-30],[60,22.2],[45.4,8],[-24,-10]])if(free(...uv(u,v)))throw Error('Terrace solid '+[u,v]);
  for(const [u,v] of [[22,-3],[22.5,5],[22.5,14]])if(abs(height(...uv(u,v))+6.2)>.1)throw Error('Library front level '+[u,v]);
   for(const [u,v] of [[79,-29.5],[60,-4],[74,4.8],[30,-8.2]])if(!landingBlocked(...uv(u,v)))throw Error('Landing trap '+[u,v]);
   log.push(['main stair, lane, north way',behind])
 }
 // Graduate School of Education: broad steps between the pavement and the door.
 {
  const e=entries.find(q=>q.id===3643),at=(u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d];
  [p.x,p.z]=at(0,22);tick(0);const low=level();walk([at(0,16),at(0,9),at(0,3),at(0,-4)]);
  if(p.wing!==e||level()-low<2)throw Error('Education steps '+(level()-low));
  walk([at(0,3),at(0,22)]);if(free(...at(6.9,12))||free(...at(-6.9,12)))throw Error('Education cheek');log.push(['education steps',level()])
 }
 // AI Engineering: street, passage, courtyard and back. Every free cell of the court is reachable.
 {
  const way=[aiFront(29.4,9),aiFront(29.4,-8),[350.5,-477.3],[341,-464.5],[360,-470]];[p.x,p.z]=way[0];tick(0);walk(way);walk([...way].reverse());
  const step=.4,key=(i,j)=>i+','+j,ok=(i,j)=>inCourt(i*step,j*step)&&free(i*step,j*step),kerb=(i,j)=>{const x=i*step,z=j*step,s=(x-318.1)*.9309-(z+479.6)*.3654,v=(318.1-x)*.3654-(z+479.6)*.9309;return s>14&&s<52&&v>0&&v<3&&free(x,z)},seen=new Set([key(875,-1175)]),queue=[[875,-1175]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!seen.has(key(i+a,j+b))&&(ok(i+a,j+b)||kerb(i+a,j+b))){seen.add(key(i+a,j+b));queue.push([i+a,j+b])}}
  let open=0;for(let i=817;i<920;i++)for(let j=-1248;j< -1142;j++)if(ok(i,j)){open++;if(!seen.has(key(i,j)))throw Error('Court pocket '+[i*step,j*step])}
  if(free(350,-452+0-6)&&!inCourt(350,-458)||free(372,-470)||free(320,-470))throw Error('Court wall');
  log.push(['AI courtyard',open])
 }
 return log
 }).catch(err=>{console.log(err.message);errors.push(err.message);return 'walk failed'}));
 if(!process.argv.includes('--no-shots')){
 const shots=await t.evaluate(()=>[
 ...[['central',3644,20,0,.14],['centralhall',3644,-11.5,0,.2],['library',3606,1.5,0,.24],['atrium',3606,-3,-.26,.33],['lounge',3606,-10.8,-1.35,.16],['ring',3606,-10.8,1.45,.08],['ai',3743,24,0,.47]].map(([name,id,d,yaw,pitch])=>{const e=entries.find(q=>q.id===id);return [name,e.x+e.s*d,e.z+e.c*d,-e.r+yaw,pitch]}),
 ['stardom',...starXY(0,14.8),.334,.13],['stands',...starXY(-1,-9),1.57+.334+.29,.18],['vision',-216,121,-1.5,.33],['towerlobby',-246,104.5,-2.1,.2],['makerspace',-254.5,92,-.35,.04],['bionano',-202,152,.85,.32],['biolobby',-179.2,122,1.9,.02],['korean',-84,60,-2.35,.13],['korhall',-147.5,113.3,-1.23,0],...[['engineering2',9,14,.3,.3],['techlounge',-1,-9.5,2.2,0]].map(([name,u,d,yaw,pitch])=>{const e=entries.find(q=>q.id===3902);return [name,e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d,-e.r+yaw,pitch]}),...[['engineering',2,14,.12,.3],['enginhall',2,-1.5,-.35,0]].map(([name,u,d,yaw,pitch])=>{const e=entries.find(q=>q.id===3614);return [name,e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d,-e.r+yaw,pitch]}),...[['semiconductor',-10,19,.45,.35],['chiplounge',.3,-3.4,1.2,0]].map(([name,u,d,yaw,pitch])=>{const e=entries.find(q=>q.id===3613);return [name,e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d,-e.r+yaw,pitch]}),['freedom',-225,144,-.02,.17],['shops',-224,128,1.571,.05],['southwing',-224,122,2.9,.08],['walkway',-216.3,117,.2,.02],['mainstair',...starXY(3,-14),1.92,.17],['northway',...starXY(0,-9),.33,.08],['deck',...starXY(68,-10),-1.7,.02],['edusteps',138.2,-136.3,2.5,.2],['aicourt',362,-471,-1.5,.35],
 ['gallery',-223,114,1.88,.24],['flight',-226,102,0,.25],
 ...[3606,3743,3614,3613,3644,3620,3659].map(id=>{const e=entries.find(q=>q.id===id);return [String(id),e.x-e.s*2,e.z-e.c*2,-e.r+(id===3606?.24:.35),id===3606?.24:.1]}),
 ['station',0,7,-.24,.28],['gate',0,24,0,.08],['hall',2.2,9.5,-.02,.08],['arcade',2,9.6,-1.45,.12],['east',-2,8.5,1.5,.18],['concourse',1,1,2.6,.12],['fountain',1,7,-1.37,.24],['return',1,6,3.12,.13]]);
 for(const item of shots){
  if(process.argv.length>2&&!process.argv.slice(2).includes(item[0]))continue;
  await t.evaluate(([name,x,z,yaw,pitch])=>{
   if(['station','gate','fountain','return','hall','arcade','east','concourse'].includes(name))startStation();
   else {p.station=false;outdoor.visible=true;station.visible=false}
   Object.assign(p,{x,z,yaw,pitch});lastX=-999;tick(0);blendScene();reflectScene();renderer.render(scene,cam)
  },item);
  await t.waitForTimeout(580);await t.screenshot({path:'models/vision/'+item[0]+'.jpg',quality:90})
 }
 }
 if(errors.length)throw Error(errors[0]);
 }finally{await browser.close()}
})()

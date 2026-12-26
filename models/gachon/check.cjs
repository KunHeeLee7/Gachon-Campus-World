const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try {
 const t=await browser.newPage({viewport:{width:1152,height:704}});
 await t.context().setOffline(true);
 const errors=[];
 t.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
 t.on('console',m=>{if(m.type()==='error'){console.log(m.text());errors.push(m.text())}});
 await t.goto(require('url').pathToFileURL(process.cwd()+'/Gachon.html').href,{timeout:90000});
 await t.waitForFunction(()=>window.photoReady,null,{timeout:40000});
 console.log(await t.evaluate(()=>{
 const s=spots.find(a=>a[0]==='가천관'), results=[];
 const at=(x,d)=>[-40.1+hallC*x+hallS*d,60.1-hallS*x+hallC*d];
 for(let x of [-8,0,8]){
  travel(s);[p.x,p.z]=at(x,7);keys.add('KeyW');
  for(let i=0;i<40;i++)tick(.05);
  if(!p.inHall||p.room||!outdoor.visible||current)throw Error('enter '+hallLocal(p.x,p.z));
  results.push(hallLocal(p.x,p.z));keys.clear();keys.add('KeyS');
  for(let i=0;i<40;i++)tick(.05);keys.clear();
  if(p.inHall||hallLocal(p.x,p.z)[1]<6.8)throw Error('exit')
 }
 for(let q of [[4,.2],[6,-9.1],[4.34,-1.53],[0,-20.54],[16.6,-8.9],[26,-11],[11.5,6.4]])if(free(...at(...q)))throw Error('collision '+q);
 for(let side of [-1,1]){
  for(let i=0;i<=32;i+=.2)if(!free(...at(side*i,-6.5)))throw Error('corridor '+side*i);
  for(let j=6;j<14.45;j+=.12)if(!free(...at(side*25,-j)))throw Error('stairs '+j)
 }
 for(let side of [-1,1]){
  [p.x,p.z]=at(25*side,-6.5);p.yaw=1.905;keys.add('KeyW');
  let y=0;
  for(let j=0;j<31;j++){tick(.05);if(j&&Math.abs(cam.position.y-y)>.14)throw Error('Step height');y=cam.position.y}
  if(y<3.62)throw Error('No landing');keys.clear();
  keys.add('KeyS');for(let j=0;j<31;j++)tick(.05);keys.clear();
  if(Math.abs(cam.position.y-1.83)>.01)throw Error('Return from landing');
 }
 const registered=new Set();
 for(const {id,name} of entries){
  if(!Object.hasOwn(wingThemes,id))throw Error('Missing theme '+id+' '+name);
  if(registered.has(id))throw Error('Duplicate building '+id+' '+name);
  registered.add(id);
  if(!spots.some(s=>s[0]===name))throw Error('Missing map destination '+id+' '+name);
 }
 for(const id of Object.keys(wingThemes)){
  if(!registered.has(Number(id)))throw Error('Missing building '+id+' '+wingThemes[id][0]);
 }
 // Baseline destinations must survive even if both the entry and its theme disappear.
 for(const id of [3575,3606,3613,3614,3615,3616,3619,3620,3643,3644,3659,3740,3743,3744,3900,3901,3902,3903]){
  if(!registered.has(id))throw Error('Missing baseline building '+id);
 }
 // Exteriors from halls.js: every building has its entrance, and no hillside shows through a roof.
 if(shells.size!==10)throw Error('Shell count '+shells.size);
 for(const [id,{p:outline,top,e}] of shells){
  if(!e||e.id!==id)throw Error('Shell entrance '+id);
  const xs=outline.map(q=>q[0]),zs=outline.map(q=>q[1]);
  for(let x=Math.min(...xs);x<Math.max(...xs);x+=4)for(let z=Math.min(...zs);z<Math.max(...zs);z+=4)if(within(x,z,outline)&&height(x,z)>top-1)throw Error('Ground above roof '+id+' '+[x,z,height(x,z),top].map(Math.round));
  for(let d=.5;d<(e.reach||7);d+=.25)if(!free(e.x+e.s*d,e.z+e.c*d))throw Error('Blocked approach '+id+' '+d)
 }
 if(windows3D.length<7||!scene.getObjectByName('TowerGlass'))throw Error('Missing reflection');
 for(let door of doors){travel(door.spot);tick(0);interact();if(!p.room)throw Error(door.name);interact()}
 const walks=[];
 for(let e of entries){
  const destination=spots.find(a=>a[0]===e.name);
  travel(destination);
  const [, , ,startX,startZ]=destination;
  if(hypot(p.x-startX,p.z-startZ)>.01)throw Error('Travel '+e.name);
  keys.add('KeyW');
  for(let i=0;i<41;i++)tick(.05);keys.clear();
  if(p.wing!==e)throw Error('Entrance '+e.name);walks.push([e.name,e.w,e.depth,p.wing===e,entryLocal(e,p.x,p.z)[1].toFixed(1)]);
  keys.add('KeyS');for(let i=0;i<41;i++)tick(.05);keys.clear();
  // Reversing the same steps must return to this building's own approach point.
  const drift=hypot(p.x-startX,p.z-startZ);
  if(p.wing||drift>.2)throw Error('Exit '+e.name+' drift '+drift)
 }
 const gl=renderer.getContext().getError();if(gl)throw Error('WebGL error '+gl);
 return {walks,results,others:doors.map(d=>d.name),panes:windows3D.length,gl}
 }));
 if(!process.argv.includes('--no-shots')){
 for(let [name,x,d,yaw,pitch] of [['front',17,64,1.646,.344],['entry',0,15,1.905,.1],['lobby',0,-7.1,1.905,.23],['out',0,-8,1.905-Math.PI,.14],
 ['wing',1,-7.2,.23,.1],['atrium',-3,-4,2.12,.21],['lift',18.36,-3.4,1.905,.03],['stair',23.5,-5.1,2.27,.16],['lagom',-12.67,-4.9,.47,.06]]){
  await t.evaluate(([x,d,yaw,pitch])=>{Object.assign(p,{x:-40.1+hallC*x+hallS*d,z:60.1-hallS*x+hallC*d,yaw,pitch});tick(.05);reflectScene();renderer.render(scene,cam)},[x,d,yaw,pitch]);
  await t.waitForTimeout(500);await t.screenshot({path:'models/gachon/'+name+'.jpg',quality:91})
 }
 for(let id of [3900,3743,3613,3644]){
  await t.evaluate(id=>{const e=entries.find(e=>e.id===id);if(!e)return; travel(spots.find(a=>a[0]===e.name));p.x=e.x-e.s;p.z=e.z-e.c;p.pitch=.05;p.yaw+=.57;tick(0);renderer.render(scene,cam)},id);
  await t.waitForTimeout(550);await t.screenshot({path:'models/wing-'+id+'.jpg',quality:90});
 }
 }
 if(errors.length)throw Error(errors[0]);
}finally{await browser.close()}
})()

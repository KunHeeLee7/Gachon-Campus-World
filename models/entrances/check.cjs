// The ten doorways listed in portals (world.js). node models/entrances/check.cjs [walk|keys]   walk: simulated steps, keys: real key presses.
const {chromium}=require('playwright'),mode=process.argv[2];
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=d3d11','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
try{
 const t=await browser.newPage({viewport:{width:960,height:600}}),errors=[];
 t.on('pageerror',e=>errors.push(e.message));t.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await t.context().setOffline(true);
 await t.goto(require('url').pathToFileURL(process.cwd()+'/Gachon.html').href,{timeout:90000});
 await t.waitForFunction(()=>window.photoReady,null,{timeout:60000});
 if(mode!=='keys')console.log(JSON.stringify(await t.evaluate(()=>{
  const bad=[],log={},say=(...q)=>bad.push(q.map(v=>typeof v==='number'?+v.toFixed(2):v).join(' '));
  const put=(x,z)=>{p.station=p.air=false;p.room=null;p.deck=false;p.h=p.v=0;[p.x,p.z]=[x,z];tick(0);return cam.position.y-1.75};
  const E=id=>entries.find(e=>e.id===id),at=(e,u,d)=>[e.x+e.c*u+e.s*d,e.z-e.s*u+e.c*d];
  // Walk a route with the forward key; the floor may not jump and nothing may stop the walk.
  const walk=(name,route)=>{
   put(...route[0]);let top=0;
   for(const [x,z] of route.slice(1)){
    const L=hypot(x-p.x,z-p.z),n=Math.ceil(L/.12);p.yaw=Math.atan2(x-p.x,p.z-z);keys.add('KeyW');
    for(let j=0;j<n;j++){const y=cam.position.y;tick(L/(5*n));const k=abs(cam.position.y-y);top=max(top,k);if(k>.26){say(name,'jump',k,'at',p.x,p.z);break}}
    keys.clear();if(hypot(p.x-x,p.z-z)>.05){say(name,'stopped at',p.x,p.z,'on the way to',x,z);return top}
   }
   return top
  };
  const both=(name,route,room)=>{
   const e=room&&E(room),a=walk(name+' in',route);if(room&&p.wing!==e)say(name,'not inside');if(room&&!$('place').textContent.startsWith(e.name))say(name,'label',$('place').textContent);
   const b=walk(name+' out',[...route].reverse());if(p.wing)say(name,'still inside',p.wing.name);if($('place').textContent.includes(' · '+(e?.floor||'1F')))say(name,'label left',$('place').textContent);
   log[name]=[+a.toFixed(3),+b.toFixed(3)]
  };
  const A=aiFront,S=unionAt,line=(id,...q)=>q.map(([u,d])=>at(E(id),u,d));
  both('AI street-lobby',[A(3,9),A(29.4,9),A(29.4,-8),[350.5,-477.3],[341,-464.5],[334,-462.25],[321,-462.25]],3743);
  both('AI street-court',[A(39.5,16),A(39.5,-7),[359.5,-482.1],[360,-474],[345,-465]]);
  both('Union road-lobby',[S(21.2,20),S(21.2,-4.6),S(17,-5),S(6,-5)],3659);
  both('Union road-garden',[S(26.2,16),S(26.2,.5),S(24.8,-3),S(24.8,-20)]);
  both('Arts 1',line(3616,[0,20],[0,-8.5]),3616);both('Arts 2',line(3615,[0,18],[0,-7.5]),3615);
  both('Law road-lobby',[[-198,174.6],[-211,174.6],[-216.8,174.4],[-216.8,188]],3575);
  both('Graduate rest space',line(3619,[0,18],[0,-12],[6.1,-13],[6.1,-18.6]),3619);
  both('Global lounge',line(3620,[0,12],[0,-15],[-1.6,-21]),3620);
  both('Education',line(3643,[0,22],[0,-11.5]),3643);both('Residence 1',line(3740,[0,16],[0,-11.5]),3740);both('Residence 3',line(3744,[0,20],[0,-11.5]),3744);
  const radar=draw;draw=()=>{}; // The small map is most of the cost of a step.
  // Around each door: flood from the arrival point. No way through a wall, no pocket in a room, no cliff in a reachable step.
  for(const [id] of portals){
   const e=E(id),spot=spots.find(s=>s[0]===e.name),step=.35,R=20,outline=shells.get(id).p,key=(i,j)=>i*1000+j,X=i=>spot[3]+i*step,Z=j=>spot[4]+j*step,seen=new Map([[0,put(X(0),Z(0))]]),queue=[[0,0]];
   let cliff=[0],n=0,cliffs=0;
   while(queue.length){
    const [i,j]=queue.pop(),y=seen.get(key(i,j));n++;
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const x=X(i+a),z=Z(j+b);if(hypot(x-spot[3],z-spot[4])>R)continue;const k=key(i+a,j+b);
     if(!seen.has(k)){if(abs(x+226)<4.5&&z>158&&z<166||!free(x,z))continue;seen.set(k,put(x,z));queue.push([i+a,j+b])}
     const h=abs(seen.get(k)-y);if(x< -204&&z<171.2)continue; // The old bank down to Freedom Plaza.
     if(h>.75)cliffs++;if(h>cliff[0])cliff=[h,x,z]
    }
   }
   for(const k of seen.keys()){const i=Math.round(k/1000),j=k-i*1000,x=X(i),z=Z(j);if(within(x,z,outline)&&entryAt(x,z)!==e&&!openGround(id,x,z)){const q=entryLocal(e,x,z);if(abs(q[0])>1.9||q[1]>.3)say(id,'inside the wall',x,z)}}
   let room=0,lost=0;
   for(let i=-60;i<=60;i++)for(let j=-60;j<=60;j++){const x=X(i),z=Z(j),[u,d]=entryLocal(e,x,z);if(abs(u)<e.w-.3&&d<-.5&&d> -e.depth+.4&&free(x,z)&&hypot(x-spot[3],z-spot[4])<R-1){room++;if(!seen.has(key(i,j)))lost++}}
   if(!room||lost>3)say(id,'pocket',lost,'of',room); // A few cells behind a plant do not count.
   for(let u=-e.w;u<=e.w;u+=e.w/6)for(let d=-.3;d>=-e.depth;d-=e.depth/8)if(!within(...at(e,u*.98,d*.99),outline))say(id,'room outside outline',u,d);
   log[id]={cells:n,room,lost,cliff:cliff.map(v=>+v.toFixed(2)),cliffs};if(cliffs)say(id,'cliff',...cliff,'count',cliffs)
  }
  draw=radar;
  // Every one of the nineteen named halls: in by the door, out again, nothing left behind.
  let halls=0;
  for(const e of [...entries,null]){
   const s=spots.find(q=>q[0]===(e?e.name:'가천관'));travel(s);const [x,z]=[p.x,p.z];keys.add('KeyW');for(let i=0;i<(e?41:60);i++)tick(.05);keys.clear();
   if(e?p.wing!==e:!p.inHall)say(s[0],'not entered');keys.add('KeyS');for(let i=0;i<(e?41:60);i++)tick(.05);keys.clear();
   if(p.wing||p.inHall||hypot(p.x-x,p.z-z)>.2)say(s[0],'not left',hypot(p.x-x,p.z-z));halls++
  }
  const gl=renderer.getContext().getError();if(gl)say('WebGL',gl);
  return {bad,halls,log}
 }),null,1).replace(/\n\s+(?=[-\d\]])/g,' '));
 if(mode!=='walk'){
  const names=await t.evaluate(()=>[...portals.keys()].map(id=>[id,entries.find(e=>e.id===id).name])),out=[];
  for(const [id,name] of names){
   await t.evaluate(n=>travel(spots.find(s=>s[0]===n)),name);
   const at=()=>t.evaluate(()=>[p.wing?.id||0,$('place').textContent]);
   await t.keyboard.down('KeyW');await t.waitForFunction(id=>p.wing?.id===id&&entryLocal(p.wing,p.x,p.z)[1]< -2,id,{timeout:9000}).catch(()=>errors.push(name+' not entered by key'));await t.keyboard.up('KeyW');const a=await at();
   await t.keyboard.down('KeyS');await t.waitForFunction(id=>!p.wing&&entryLocal(entries.find(e=>e.id===id),p.x,p.z)[1]>3,id,{timeout:9000}).catch(()=>errors.push(name+' not left by key'));await t.keyboard.up('KeyS');const b=await at();
   if(a[0]!==id||b[0])errors.push('keys '+name);out.push(a[1]+' -> '+b[1])
  }
  console.log(out.join('\n'))
 }
 if(errors.length){console.log('ERRORS',[...new Set(errors)].join('\n'));process.exitCode=1}
}finally{await browser.close()}
})().catch(e=>{console.log(e.message);process.exit(1)});

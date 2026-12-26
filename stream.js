// Terrain and entry bounds are permanent. Build furnishings on approach or a collision query.
// An opaque plane keeps the opening closed until its full geometry is ready.
function initStreaming(){
 configureQuality();
 indexDetails();splitTerrain();splitGroves();indexOcclusion();
 for(const e of entries){
  const proxy=new T.Mesh(new T.PlaneGeometry((e.front||e.w)*2,4.35),new T.MeshBasicMaterial({color:0x526575,side:T.DoubleSide}));
  proxy.rotation.y=e.r;proxy.position.set(e.x,e.y+2.08,e.z);outdoor.add(proxy);e.proxy=proxy;
  if(!customHalls.has(e.id)&&e.canopy!==false){
   // The entrance canopy stays in view when the room behind it is not drawn.
   const F=e.front||e.w,slab=(y,z,w,h,l,c)=>{const o=new T.Mesh(cube,new T.MeshLambertMaterial({color:c}));o.position.set(0,y-2.08,z);o.scale.set(w,h,l);proxy.add(o)};
   slab(3.86,.13,2*F,.71,.47,(wingThemes[e.id]||[0,0x344961])[1]);slab(4.24,1.58,min(2*F,13),.24,3.8,0xeee7da)
  }
  e.ensureRoom=()=>{
   if(e.group||!requestRoom(e))return;
   e.blocks.length=0;
   e.ownedMaps=new Set();
   roomUploads=e.ownedMaps;
   try{buildFirstFloor(e)}finally{roomUploads=null}
   e.hasCollisionPlan=true;
   if(e.lamp)registerLamp(e);
   if(shadeRoom)e.group.traverse(shadeRoom); // Missing if a photo failed to load.
   joinStatic(e.group);
   e.group.visible=false;
  }
 }
 updateRooms()
}
// The porches, stairs and upper lounges of these rooms are part of the outdoor view.
const landmarkRooms=new Set([3644,3606,3900]);
function updateRooms(){
 if(p.station){
  // The station exit shows the plaza, so prepare the view from there.
  const {x,z}=p;p.x=-226;p.z=155;
  try{streamAround()}finally{p.x=x;p.z=z}
 }else if(outdoor.visible)streamAround()
}
function streamAround(){
 requestNearbyAssets();selectTerrain();streamGroves();
 for(const e of entries){
  if(!e.proxy)continue;
  const d=hypot(p.x-e.x,p.z-e.z);
  const reach=landmarkRooms.has(e.id)?330:Math.max(e.w,e.depth)+65;
  const near=d<reach+(e.group?.visible?15:0);
  if(d<reach+13)requestRoom(e);
  if(near)e.ensureRoom();
  if(e.group&&d>max(205,reach+40))releaseRoom(e);
  if(e.group&&e.group.visible!==near){
   e.group.visible=near;e.proxy.visible=!near;
   renderer.shadowMap.needsUpdate=true;lastPortal='';
   if(near)arrived=true
  }
 }
}

// Share vertex buffers across 11 x 11 tiles. Every level retains every edge vertex,
// so a coarse tile meets its detailed neighbour without cracks.
const terrainTiles=[],terrainBatches=new Map();
function splitTerrain(){
 const groundMesh=outdoor.children.find(o=>o.geometry===g);
 const {widthSegments:n,heightSegments:m}=g.parameters,size=50;
 if(!groundMesh||n%size||m%size)return;
 const index=(x,z)=>z*(n+1)+x;
 for(let j=0;j<m;j+=size)for(let i=0;i<n;i+=size){
  const box=new T.Box3(),v=new V();
  for(let z=j;z<=j+size;z++)for(let x=i;x<=i+size;x++)box.expandByPoint(v.fromBufferAttribute(pos,index(x,z)));
  const levels=[1,2,5].map(step=>{
   const q=new T.BufferGeometry(),idx=[];
   for(const [name,a] of Object.entries(g.attributes))q.setAttribute(name,a);
   for(let z=j;z<j+size;z+=step)for(let x=i;x<i+size;x+=step){
    const a=index(x,z),b=index(x,z+step),c=index(x+step,z+step),d=index(x+step,z);
    if(step===1||x>i&&z>j&&x+step<i+size&&z+step<j+size){idx.push(a,b,d,b,c,d);continue}
    const mid=index(x+(step>>1),z+(step>>1));
    function edge(u,v,border){
     if(!border){idx.push(mid,u,v);return}
     const delta=(v-u)/step;
     for(let t=u;t!==v;t+=delta)idx.push(mid,t,t+delta)
    }
    edge(a,b,x===i);edge(b,c,z+step===j+size);edge(c,d,x+step===i+size);edge(d,a,z===j)
   }
   q.setIndex(idx);q.boundingBox=box;q.boundingSphere=box.getBoundingSphere(new T.Sphere());return q
  });
  // At most sixteen draw calls, even when all 121 tiles are in view.
  const key=Math.floor(i/(size*3))+':'+Math.floor(j/(size*3));
  if(!terrainBatches.has(key))terrainBatches.set(key,{box:new T.Box3(),tiles:[],dirty:true});
  const batch=terrainBatches.get(key),tile={box,levels,batch,level:0};
  batch.box.union(box);batch.tiles.push(tile);terrainTiles.push(tile)
 }
 for(const batch of terrainBatches.values()){
  const q=new T.BufferGeometry();
  for(const [name,attribute] of Object.entries(g.attributes))q.setAttribute(name,attribute);
  const capacity=batch.tiles.reduce((n,t)=>n+t.levels[0].index.count,0);
  q.setIndex(new T.BufferAttribute(new Uint32Array(capacity),1).setUsage(T.DynamicDrawUsage));
  q.boundingBox=batch.box;q.boundingSphere=batch.box.getBoundingSphere(new T.Sphere());
  const o=batch.o=new T.Mesh(q,groundMaterial);o.receiveShadow=true;outdoor.add(o)
 }
 groundMesh.removeFromParent()
}
let terrainX=Infinity,terrainZ=Infinity;
function selectTerrain(){
 if((p.x-terrainX)**2+(p.z-terrainZ)**2<16)return;
 terrainX=p.x;terrainZ=p.z;
 for(const tile of terrainTiles){
  const {box,level}=tile;
  const d2=max(0,box.min.x-p.x,p.x-box.max.x)**2+max(0,box.min.z-p.z,p.z-box.max.z)**2;
  const next=d2<(level===0?100:85)**2?0:d2<(level===1?245:225)**2?1:2;
  if(next!==level){tile.level=next;tile.batch.dirty=true}
 }
 for(const batch of terrainBatches.values()){
  if(!batch.dirty)continue;
  const q=batch.o.geometry;
  let offset=0;
  for(const t of batch.tiles){
   const indices=t.levels[t.level].index.array;
   q.index.array.set(indices,offset);offset+=indices.length
  }
  q.setDrawRange(0,offset);q.index.needsUpdate=true;batch.dirty=false
 }
}

// Keep collision data when unloading. Only dispose textures created by this build;
// labels, environment maps and the geometry used by multiple buildings stay shared.
function releaseRoom(e){
 const i=lampPlaces.findIndex(q=>q.e===e);if(i>=0)lampPlaces.splice(i,1);
 e.group.removeFromParent();
 e.group.traverse(o=>{
  if(!o.isMesh)return;
  if(o.isInstancedMesh)o.dispose();
  if(o.geometry!==cube&&o.geometry!==cylinder)o.geometry.dispose();
  for(const m of [].concat(o.material))m.dispose()
 });
 for(const t of e.ownedMaps)t.dispose();
 e.ownedMaps=null;e.group=null;e.lamp=null;e.proxy.visible=true
}

// Spatially stream instance buffers. The horizon mountains use the same geometry
// as leaves but are always present. Compact source transforms stay CPU-side.
const groves=[],leafProxy=new T.IcosahedronGeometry(1,0);
function splitGroves(){
 for(const original of [...outdoor.children]){
  if(!original.isInstancedMesh||![crown,trunk].includes(original.geometry))continue;
  const cells=new Map(),m=new T.Matrix4();
  for(let i=0;i<original.count;i++){
   original.getMatrixAt(i,m);
   const x=Math.floor(m.elements[12]/80),z=Math.floor(m.elements[14]/80);
   const key=m.getMaxScaleOnAxis()>80?'sky':x+','+z;
   if(!cells.has(key))cells.set(key,{x:(x+.5)*80,z:(z+.5)*80,ids:[]});
   cells.get(key).ids.push(i)
  }
  for(const [key,cell] of cells){
   const {x,z,ids}=cell;
   const make=(geometry,shadow)=>{
    const o=new T.InstancedMesh(geometry,original.material,ids.length),color=new T.Color();
    ids.forEach((id,i)=>{original.getMatrixAt(id,m);o.setMatrixAt(i,m);original.getColorAt(id,color);o.setColorAt(i,color)});
    o.castShadow=shadow;o.receiveShadow=shadow;outdoor.add(o);return o
   };
   if(key==='sky'){make(crown,false);continue}
   const far=original.geometry===crown?make(leafProxy,false):null;
   groves.push({x,z,far,make:()=>make(original.geometry,true),near:null})
  }
  original.removeFromParent()
 }
 batches.clear()
}
let lastGroveX=Infinity,lastGroveZ=Infinity;
function streamGroves(){
 if(hypot(p.x-lastGroveX,p.z-lastGroveZ)<8)return;
 lastGroveX=p.x;lastGroveZ=p.z;updateDetails();
 for(const cell of groves){
  const d=hypot(cell.x-p.x,cell.z-p.z);
  const reach=[145,184,225][qualityLevel];
  if(d<reach&&!cell.near)cell.near=cell.make();
  if(d>reach+44&&cell.near){cell.near.removeFromParent();cell.near.dispose();cell.near=null}
  if(cell.far)cell.far.visible=!cell.near
 }
}

// Only cull a bounding sphere if it lies completely within the shadow volume
// of one solid wall. Never apply the main camera's decision to a mirror/portal.
const mainFrustum=new T.Frustum(),viewMatrix=new T.Matrix4(),hiddenMeshes=[];
const panels=opaqueWalls.map(([x,z,u,v,lo,hi])=>{
 const point=(x,y,z)=>new V(x,y,z);
 const corners=[point(x,lo,z),point(x,hi,z),point(u,hi,v),point(u,lo,v)];
 return {corners,center:point((x+u)/2,(lo+hi)/2,(z+v)/2),planes:corners.map(()=>new T.Plane()),wall:new T.Plane().setFromCoplanarPoints(...corners)}
});
const activePanels=[],occlusionCells=new Map(),occludable=[];
function indexOcclusion(){
 // The set of candidate walls is local. Cache bounds once for fixed exterior geometry.
 for(const panel of panels){
  const {x,z}=panel.center;
  const key=Math.floor(x/110)+':'+Math.floor(z/110);
  if(!occlusionCells.has(key))occlusionCells.set(key,[]);
  occlusionCells.get(key).push(panel)
 }
 outdoor.updateMatrixWorld(true);
 outdoor.traverseVisible(o=>{
  if(!o.isMesh||!o.frustumCulled||o===sky||o.isSkinnedMesh||o.isInstancedMesh&&o.count<10)return;
  for(let a=o;a;a=a.parent)if(a===rotor||hallLeaves.some(l=>a===l.pivot.group))return;
  const shape=o.isInstancedMesh?o:o.geometry;
  if(!shape.boundingSphere)shape.computeBoundingSphere();
  const s=shape.boundingSphere.clone().applyMatrix4(o.matrixWorld);
  if(s.radius<=90)occludable.push({o,s})
 })
}
function hideBehindWalls(){
 activePanels.length=0;
 const eye=cam.position,cx=Math.floor(eye.x/110),cz=Math.floor(eye.z/110);
 for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++){
  const cell=occlusionCells.get(x+':'+z);
  if(!cell)continue;
  for(const panel of cell){
   const dist=panel.center.distanceToSquared(eye);
   if(dist>12100||abs(panel.wall.distanceToPoint(eye))<1)continue;
   panel.distance=dist;activePanels.push(panel)
  }
 }
 if(!activePanels.length)return;
 activePanels.sort((a,b)=>a.distance-b.distance);
 activePanels.length=Math.min(8,activePanels.length);
 for(const {center,corners,planes,wall} of activePanels){
  if(wall.distanceToPoint(eye)>0)wall.negate();
  for(let i=0;i<4;i++){
   const side=planes[i].setFromCoplanarPoints(eye,corners[i],corners[(i+1)%4]);
   if(side.distanceToPoint(center)<0)side.negate()
  }
 }
 for(const {o,s} of occludable){
  if(!o.visible||s.center.distanceToSquared(eye)<(s.radius+10)**2)continue;
  for(const {wall,planes} of activePanels){
   if(wall.distanceToPoint(s.center)<=s.radius+.1)continue;
   let i=0;while(i<4&&planes[i].distanceToPoint(s.center)>s.radius+.1)i++;
   if(i===4){hiddenMeshes.push(o);break}
  }
 }
}
function renderCampus(){
 // Keep shadow casters for shadow-map refreshes. Reuse the list on stationary frames.
 if(outdoor.visible&&!p.air&&!renderer.shadowMap.needsUpdate){
  const key=cam.position.x+','+cam.position.y+','+cam.position.z;
  if(key!==renderCampus.last){
   hiddenMeshes.length=0;hideBehindWalls();renderCampus.last=key
  }
  for(const o of hiddenMeshes)o.visible=false;
  try{renderer.render(scene,cam)}finally{for(const o of hiddenMeshes)o.visible=true}
 }else{
  renderCampus.last=null;hiddenMeshes.length=0;renderer.render(scene,cam)
 }
}

// Measure sustained frame intervals, excluding tab switches, menu time and jumps.
// Asymmetric thresholds and a cooldown prevent oscillation near the target.
let frameStamp=0,frameCount=0,elapsed=0,fastWindows=0,slowWindows=0,holdUntil=0,upgradeAfter=7;
const qualitySelect=$('quality');
function setQuality(level){
 if(level!==qualityLevel){
  qualityLevel=level;resize();
  const size=[512,1024,2048][level],shadow=sun.shadow;
  shadow.mapSize.set(size,size);
  if(shadow.map){shadow.map.dispose();shadow.map=null}
  renderer.shadowMap.needsUpdate=true;
  lastGroveX=Infinity;prevWall=null;arrived=true;still=false
 }
 $('qualityState').textContent=qualitySelect.value==='auto'?['성능 우선','균형','고화질'][level]:'';
 elapsed=frameCount=fastWindows=slowWindows=0;holdUntil=performance.now()+2500
}
function configureQuality(){
 try{
  const mode=localStorage.getItem('gachon-quality');
  if(['0','1','2','auto'].includes(mode))qualitySelect.value=mode
 }catch{}
 const apply=()=>setQuality(qualitySelect.value==='auto'?1:Number(qualitySelect.value));
 qualitySelect.onchange=()=>{
  try{localStorage.setItem('gachon-quality',qualitySelect.value)}catch{}
  apply()
 };
 apply()
}
function adaptQuality(now,ms){
 if(qualitySelect.value!=='auto'||document.hidden||ms<=0||ms>220||now<holdUntil||arrived)return;
 elapsed+=ms;frameCount++;
 if(elapsed<1200)return;
 const fps=1000*frameCount/elapsed;
 elapsed=frameCount=0;
 slowWindows=fps<46?slowWindows+1:0;
 fastWindows=fps>56?fastWindows+1:0;
 // A level that was too slow is tried again only after an ever longer wait.
 if(slowWindows>=2&&qualityLevel>0){upgradeAfter=min(upgradeAfter*4,400);setQuality(qualityLevel-1)}
 else if(fastWindows>=upgradeAfter&&qualityLevel<2)setQuality(qualityLevel+1)
}

// Keep the real silhouettes, roofs, doors and supporting walls. Cull small
// trim, signs and props in the already batched static exterior with hysteresis.
const detailCells=new Map();
function indexDetails(){
 const labels=new Set(signTextures.values());
 outdoor.updateMatrixWorld(true);
 outdoor.traverseVisible(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.userData.facade||o.name||!o.frustumCulled||o.geometry===g||Array.isArray(o.material))return;
  for(let a=o;a;a=a.parent)if(a===rotor||hallLeaves.some(l=>a===l.pivot.group))return;
  const geom=o.geometry;
  if(!geom.boundingSphere)geom.computeBoundingSphere();
  const bound=geom.boundingSphere.clone().applyMatrix4(o.matrixWorld);
  const label=labels.has(o.material.map);
  if(!label&&(bound.radius>1.8||o.material.map||o.material.transparent))return;
  const {x,z}=bound.center;
  const key=Math.floor(x/80)+','+Math.floor(z/80);
  if(!detailCells.has(key))detailCells.set(key,[]);
  detailCells.get(key).push({o,x,z,range:label?Math.min(290,120+bound.radius*30):Math.max(95,bound.radius*140)})
 })
}
function updateDetails(){
 const scale=[.82,1,1.4][qualityLevel];
 for(const items of detailCells.values())for(const {o,x,z,range} of items){
  const r=scale*range+(o.visible?16:0);
  o.visible=(x-p.x)**2+(z-p.z)**2<r*r
 }
}

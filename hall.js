// Static, uncompressed Blender GLB. All meshes share the local facade origin.
const hallLeaves=[],rotor=new T.Group();
function updateHallDoors(x,d,dt,active){
 const open=active?clamp((4.8-hypot(x,d))/2.8,0,1):0;
 // Pair the revolving leaves at the jambs so the centre is accessible.
 rotor.children.forEach((leaf,i)=>{
  const side=(i===0||i===3)?1:-1,dir=i<2?1:-1;
  const angle=(i+.5)*PI/2;
  leaf.rotation.y=angle+((dir>0?.5:1.5)*PI-angle)*open;
  leaf.position.x=side*1.68*open;
 });
 for(const {pivot,center,side} of hallLeaves){
  const distance=hypot(x-center,d-.25);
  const goal=active&&distance<4.6?1:0;
  pivot.position.x+=clamp(goal-pivot.position.x,-dt*2,dt*4);
  if(goal&&abs(d)<1.05)pivot.position.x=1;
  pivot.group.position.x=center+side*(1+pivot.position.x*1.96)
 }
}
function installHall(buffer){
 const {doc,attribute}=staticGLB(buffer);
 const building=new T.Group();building.name='가천관';building.position.set(-40.1,0,60.1);
 building.rotation.y=hallAngle;outdoor.add(building);
 const clear=new T.MeshStandardMaterial({color:0x8dbbc9,transparent:true,depthWrite:false,opacity:.24,roughness:.13,envMap:reflections});
 const bronze=new T.MeshStandardMaterial({color:0x574b43,metalness:.5,roughness:.32,envMap:reflections});
 for(const node of doc.nodes){
  if(node.matrix||node.translation||node.rotation||node.scale)throw Error('Apply Blender transforms before export');
  const part=doc.meshes[node.mesh].primitives[0],k=node.name;
  const g=new T.BufferGeometry();
  g.setAttribute('position',attribute(part.attributes.POSITION));
  g.setAttribute('normal',attribute(part.attributes.NORMAL));g.setIndex(attribute(part.indices));
  if(k==='Curtain'){
   g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new V()),s=b.getSize(new V());
   panes(-40.1+hallS*b.max.z,c.y,60.1+hallC*b.max.z,s.x,s.y,hallAngle);continue
  }
  const prop=doc.materials[part.material].pbrMetallicRoughness;
  const color=new T.Color().fromArray(prop.baseColorFactor);
  let m=new T.MeshLambertMaterial({color});
  if(k==='Steel')m=new T.MeshStandardMaterial({color,roughness:.34,metalness:.55,envMap:reflections});
  if(k==='Skyglass')m=new T.MeshBasicMaterial({color:0xc2d7e3});
  if(k==='Light')m=new T.MeshBasicMaterial({color:0xfff5de});
  if(k==='Clear')m=clear;
  if(k==='Bronze')m=bronze;
  if(['Aluminum','Cushion','Window','Porcelain','Travertine','Oak'].includes(k))
   m=new T.MeshStandardMaterial({color,metalness:prop.metallicFactor??0,roughness:prop.roughnessFactor,envMap:reflections,envMapIntensity:k==='Window'?.56:.21});
  if(['Travertine','Porcelain','Oak'].includes(k))m.userData.hallSurface=k;
  const o=new T.Mesh(g,m);o.name=k;o.receiveShadow=true;o.castShadow=k!=='Clear'&&k!=='Light';
  o.userData.hallCladding=k==='Limestone';building.add(o)
 }
 for(const center of [-8,8])for(const side of [-1,1]){
  const group=new T.Group();building.add(group);group.position.set(center+side,0,.47);
  function panel(x,y,w,h,d,m,z=0){
   const a=new T.Mesh(cube,m);a.position.set(x,y,z);a.scale.set(w,h,d);group.add(a)
  }
  panel(0,1.55,1.98,2.94,.036,clear);
  for(const s of [-1,1])panel(s*.965,1.55,.065,2.98,.095,bronze);
  for(const h of [.16,1.18,2.96])panel(0,h,1.96,.09,.09,bronze);
  panel(-side*.85,1.28,.05,.76,.07,bronze,.085);
  hallLeaves.push({center,side,pivot:{position:{x:0},group}})
 }
 populateHall(building,bronze,clear);
 for(const x of [-6,6]){
  const l=new T.PointLight(0xffe4bd,10,10,2);l.position.set(x,5.7,-7);building.add(l)
 }
 renderer.shadowMap.needsUpdate=true;
}
const hallBinary=/*HALL_BINARY*/null;
const hallReady=hallBinary?Promise.resolve(installHall(Uint8Array.from(atob(hallBinary),s=>s.charCodeAt(0)).buffer)):
 fetch('models/gachon/hall.glb').then(r=>r.arrayBuffer()).then(installHall);
function populateHall(b,bronze,clear){
 function put(group,g,m,x,y,z,w,h,d){
  const o=new T.Mesh(g,m);o.scale.set(w,h,d);o.position.set(x,y,z);group.add(o);return o
 }
 function label(title,x,y,z,w,r=0,fg='#ffffff',bg='#123252'){
  const o=sign(title,0,0,0,w,0,fg,bg);b.add(o);o.position.set(x,y,z);o.rotation.y=r;return o
 }
 const brass=new T.MeshStandardMaterial({color:0xa66d39,metalness:.77,roughness:.32,envMap:reflections});
 const sphere=new T.SphereGeometry(1,12,9);
 b.add(rotor);rotor.position.z=.17;
 put(b,cylinder,bronze,0,3.01,.17,1.76,.52,1.76);
 for(let i=0;i<4;i++){
  const wing=new T.Group();wing.rotation.y=i*PI/2;rotor.add(wing);
  put(wing,cube,clear,.83,1.47,0,1.66,2.77,.04);
  put(wing,cube,bronze,1.63,1.47,0,.055,2.77,.08);
  for(const h of [.15,2.79])put(wing,cube,bronze,.83,h,0,1.66,.09,.08)
 }
 const parts=new Map();
 function bead(m,x,y,z,w,h,d,rx=0,rz=0){
  if(!parts.has(m))parts.set(m,[]);
  const a=new T.Object3D();a.position.set(x,y,z);a.rotation.set(rx,0,rz);a.scale.set(w,h,d);a.updateMatrix();parts.get(m).push(a.matrix)
 }
 for(let i=-1;i<=1;i++){
  const x=i*.74,z=-20.62;
  bead(brass,x,1.165,z,.244,.373,.164,.08,i*.09);
  bead(brass,x,1.516,z+.02,.083,.109,.087);
  bead(brass,x,1.712+.035*i,z+.04,.154,.203,.163,-.12,i*.1);
  bead(brass,x,1.81+.035*i,z,.174,.14,.177);
  bead(brass,x,1.701+.035*i,z+.183,.032,.043,.05);
  for(const s of [-1,1]){
   const u=x+s*.127;
   bead(brass,u,.864,z+.19,.122,.11,.31,-.04);
   bead(brass,u+i*.034,.607,z+.456,.087,.264,.084,.11,i*.12);
   bead(brass,u+i*.06,.394,z+.52,.087,.064,.155);
   bead(brass,x+.24*s,1.228,z+.077,.074,.199,.083,-.37,.15*s);
   bead(brass,x+.176*s,1.036,z+.249,.065,.068,.193,.33,.14*s);
   bead(brass,x+.145*s,.994,z+.426,.062,.042,.093)
  }
 }
 const ivory=new T.MeshBasicMaterial({color:0xfff5d8});
 for(const s of [-1,1]){
  for(let i=0;i<11;i++)for(let j=0;j<6;j++)bead(ivory,s*11.69,1.61+j*.41,-15.5+i*.4,.024,.138,.138);
  label('EXIT',8*s,3.32,-.59,1.08,PI,'white','#197b56');
  label('승강기   ↑     계단   ↑',13.01*s,3.54,-5.7,3.25,-s*PI/2);
  label('1F   |   STAIRS',25.77*s,3.55,-14.97,2.2);
  for(const x of [16.6,20.2])label('▲  1',s*x,3.15,-8.797,.88,0,'#ffe0a3','#101516');
  for(const x of [16.6,20.2])label('1',s*(x+1.35),1.72,-8.94,1.25,0,'#414042','');
 }
 label('AED',-13.8,.59,-8.15,.57,0,'#a91522','#faf9f6');
 label('LAGOM   SPACE',-14,3.33,-2.77,3.2,PI/2,'#142934','#fff9ea');
 for(const x of [-14,-19,-24,-29,-32])for(const dx of [-.55,.55]){
  for(let j=0;j<72;j++){
   const v=(j+.5)/36-1,a=j*2.39996,k=.45*Math.sqrt(1-v*v);
   bead(ivory,x+dx+k*cos(a),2.88+.45*v,-3.43+k*sin(a),.049,.048,.049)
  }
 }
 for(const [m,list] of parts){
  const inst=new T.InstancedMesh(m===ivory?new T.IcosahedronGeometry(1,0):sphere,m,list.length);list.forEach((a,i)=>inst.setMatrixAt(i,a));b.add(inst)
 }
 // Wood boards and brushed steel use local coordinates, independent of wall orientation.
 for(const o of b.children)if(['Deck','Ash','Steel','Skyglass'].includes(o.name)){
  const c=canvas(512,512),sky=o.name==='Skyglass',metal=o.name==='Steel';
  let seed=3563;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
  c.fillStyle='#fff';c.fillRect(0,0,512,512);
  if(sky){
   let g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#a7c6df');g.addColorStop(.64,'#fff');g.addColorStop(1,'#7c939e');c.fillStyle=g;c.fillRect(0,0,512,512);
   for(let i=0;i<10;i++){c.fillStyle='#44608044';c.fillRect(i*58,65,6,380)}
  }else{
   for(let i=0;i<512;i++){
    const f=(metal?.73+.19*cos(i*.024):.95)+noise()*.085;
    c.fillStyle='hsl(32 6% '+f*100+'%)';c.fillRect(0,i,512,1)
   }
   if(!metal)for(let j=0;j<16;j++){
    c.fillStyle='rgba(62,30,14,'+noise()*.22+')';c.fillRect(0,j*32,512,32);
    c.fillStyle='#2c140f55';c.fillRect(0,j*32,512,1);c.fillRect(noise()*512,j*32,1,32)
   }
  }
  const uv=[],p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   uv.push(sky?(x+z)/7:x/4,sky?y/4.14:metal?x/2:(z+y)/3)
  }
  o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;o.material.map=t
 }
}

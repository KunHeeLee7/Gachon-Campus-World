// Instanced parts for a room, grouped by finish and shape.
function interiorKit(group){
 const make={
  wall:()=>new T.MeshLambertMaterial(),lit:()=>new T.MeshBasicMaterial(),
  kit:()=>new T.MeshStandardMaterial({roughness:.62,metalness:.05}),
  glass:()=>new T.MeshStandardMaterial({transparent:true,opacity:.42,roughness:.12,metalness:.1,envMap:reflections,depthWrite:false})
 };
 const lots=new Map(),base=new T.Object3D(),child=new T.Object3D();base.add(child);
 function put(kind,g,x,h,z,W,H,Z,c,ry=0,rx=0,rz=0){
  child.position.set(x,h,z);child.rotation.set(rx,ry,rz);child.scale.set(W,H,Z);child.updateMatrix();
  const key=kind+g.uuid;if(!lots.has(key))lots.set(key,{kind,g,items:[]});
  lots.get(key).items.push([base.matrix.clone().multiply(child.matrix),new T.Color(c)])
 }
 function within(x,z,r,draw){base.position.set(x,0,z);base.rotation.set(0,r,0);base.updateMatrix();draw();base.position.set(0,0,0);base.rotation.set(0,0,0);base.updateMatrix()}
 const wall=(x,h,z,W,H,Z,c)=>put('wall',cube,x,h,z,W,H,Z,c),kit=(x,h,z,W,H,Z,c,rx=0,rz=0)=>put('kit',cube,x,h,z,W,H,Z,c,0,rx,rz);
 const lit=(x,h,z,W,H,Z,c=0xfffbea)=>put('lit',cube,x,h,z,W,H,Z,c);
 const up=new V(0,1,0);
 function tube(a,b,r,c,kind='kit'){
  const p0=new V(...a),d=new V(...b).sub(p0),n=d.length();
  child.position.copy(p0).addScaledVector(d,.5);child.quaternion.setFromUnitVectors(up,d.normalize());child.scale.set(r,n,r);child.updateMatrix();
  const key=kind+cylinder.uuid;if(!lots.has(key))lots.set(key,{kind,g:cylinder,items:[]});
  lots.get(key).items.push([child.matrix.clone(),new T.Color(c)])
 }
 const plane=(g,m)=>{const o=new T.Mesh(g,m);group.add(o);return o};
 function finish(){
 for(const {kind,g,items} of lots.values()){
  const o=new T.InstancedMesh(g,make[kind](),items.length);
  items.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});group.add(o)
 }
 }
 return {put,within,wall,kit,lit,tube,plane,finish}
}
// Digital library, B1 birch lounge. Zone order follows the library's B1 guide map and the campus VR (scene 06):
// information by the plaza side, bookshelves at one end, yellow walls at the other, study rooms at the back.
// Dimensions, column spacing and furniture counts are estimates. Upper levels are scenery.

// Join static, untextured meshes that look the same into one mesh per area. Shapes, colours and collisions stay as built;
// only the number of draw calls falls, which matters for the shadow and reflection passes.
function joinStatic(root,cell=90,skip=[]){
 root.updateMatrixWorld(true);
 const inverse=root.matrixWorld.clone().invert(),lots=new Map(),relative=new T.Matrix4(),normal=new T.Matrix3(),v=new V();
 const look=m=>[m.type,m.color.getHexString(),m.side,m.roughness,m.metalness,m.envMap?.uuid,m.envMapIntensity,m.emissive?.getHexString(),m.emissiveIntensity,m.customProgramCacheKey===T.Material.prototype.customProgramCacheKey?'':m.customProgramCacheKey()].join();
 const plain=o=>{
  const m=o.material;
  return o.isMesh&&!o.isInstancedMesh&&!o.children.length&&!o.name&&!o.userData.facade&&!Array.isArray(m)&&!m.isShaderMaterial&&!m.transparent&&!m.map&&!m.emissiveMap&&
   !m.vertexColors&&o.frustumCulled&&o.geometry.attributes.normal&&!o.geometry.morphAttributes.position&&o.geometry.attributes.position.count<20000&&o.geometry!==g
 };
 (function visit(o){
  if(skip.includes(o)||!o.visible)return;
  if(plain(o)){
   v.setFromMatrixPosition(relative.multiplyMatrices(inverse,o.matrixWorld));
   const key=[look(o.material),o.castShadow,o.receiveShadow,Math.floor(v.x/cell),Math.floor(v.z/cell)].join('|');
   if(!lots.has(key))lots.set(key,[]);lots.get(key).push(o)
  }
  for(const child of o.children)visit(child)
 })(root);
 for(const list of lots.values()){
  if(list.length<2)continue;
  let points=0,corners=0;
  for(const {geometry:q} of list){points+=q.attributes.position.count;corners+=q.index?q.index.count:q.attributes.position.count}
  const P=new Float32Array(points*3),N=new Float32Array(points*3),I=new (points>65535?Uint32Array:Uint16Array)(corners);
  let a=0,b=0;
  for(const o of list){
   const q=o.geometry,p=q.attributes.position,n=q.attributes.normal,index=q.index,count=index?index.count:p.count;
   relative.multiplyMatrices(inverse,o.matrixWorld);normal.getNormalMatrix(relative);
   const flip=relative.determinant()<0;
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(relative).toArray(P,(a+i)*3);
    v.fromBufferAttribute(n,i).applyMatrix3(normal).normalize().toArray(N,(a+i)*3)
   }
   for(let i=0;i<count;i++){const k=flip&&i%3?i+(i%3===1?1:-1):i;I[b+i]=a+(index?index.getX(k):k)}
   a+=p.count;b+=count
  }
  const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(P,3));q.setAttribute('normal',new T.BufferAttribute(N,3));q.setIndex(new T.BufferAttribute(I,1));
  const o=new T.Mesh(q,list[0].material);o.castShadow=list[0].castShadow;o.receiveShadow=list[0].receiveShadow;root.add(o);
  for(const old of list)old.removeFromParent()
 }
}

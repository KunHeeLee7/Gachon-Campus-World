function staticGLB(buffer){
 const header=new DataView(buffer),size=header.getUint32(12,true);
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)));
 function attribute(id){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3}[a.type];
  const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];
  if(!n||!Type||v.byteStride)throw Error('Unsupported Gachon mesh format');
  return new T.BufferAttribute(new Type(buffer,28+size+(v.byteOffset||0)+(a.byteOffset||0),a.count*n),n)
 }
 return {doc,attribute}
}

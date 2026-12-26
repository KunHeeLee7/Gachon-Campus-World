// Rebuild the HTTP delivery assets from the original project assets.
// Run with Node and sharp available. Offline builds use the original assets.
const fs=require('fs'),sharp=require('sharp'),gzip=b=>require('zlib').gzipSync(b,{level:9});
process.chdir(__dirname);
fs.mkdirSync('web',{recursive:true});
const read=f=>fs.readFileSync(f);
const hall=read('models/gachon/hall.glb');
fs.writeFileSync('web/hall.bin',gzip(hall));
// Keep the platform, steps and canopy on screen even before the detail request.
const b=read('models/vision/stardom.glb'),size=b.readUInt32LE(12);
const doc=JSON.parse(b.subarray(20,20+size)),detail=new Set(['Chair','Board','Iron','Steel','Seat','Rail']);
function subset(near){
 const nodes=[],meshes=[],accessors=[],bufferViews=[],chunks=[];
 let offset=0;
 for(const node of doc.nodes){
  if(detail.has(node.name)!==near)continue;
  const mesh=structuredClone(doc.meshes[node.mesh]);
  nodes.push({...node,mesh:meshes.length});meshes.push(mesh);
  function copy(id){
   const acc=doc.accessors[id],view=doc.bufferViews[acc.bufferView],at=28+size+(view.byteOffset||0);
   chunks.push(b.subarray(at,at+view.byteLength));
   const pad=(4-view.byteLength%4)%4;chunks.push(Buffer.alloc(pad));
   bufferViews.push({...view,byteOffset:offset});offset+=view.byteLength+pad;
   return accessors.push({...acc,bufferView:bufferViews.length-1})-1
  }
  for(const p of mesh.primitives){
   p.indices=copy(p.indices);
   for(const key of Object.keys(p.attributes))p.attributes[key]=copy(p.attributes[key])
  }
 }
 const json=Buffer.from(JSON.stringify({...doc,nodes,meshes,accessors,bufferViews,scenes:[{nodes:nodes.map((_,i)=>i)}],scene:0,buffers:[{byteLength:offset}]}));
 const len=(json.length+3)&~3,header=Buffer.alloc(len+28,32);b.copy(header,0,0,20);
 header.writeUInt32LE(header.length+offset,8);header.writeUInt32LE(len,12);json.copy(header,20);
 header.writeUInt32LE(offset,20+len);header.write('BIN\0',24+len);
 fs.writeFileSync('web/star-'+(near?'detail':'base')+'.bin',gzip(Buffer.concat([header,...chunks])))
}
subset(true);subset(false);
Promise.all(['surfaces','sky'].map(n=>sharp(n+'.png').webp({quality:93,effort:5}).toFile('web/'+n+'.webp'))).catch(e=>{console.error(e);process.exitCode=1});

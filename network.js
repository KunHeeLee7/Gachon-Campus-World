// build.cjs replaces this flag and embeds all eight room builders for file://.
const webDelivery=/*WEB_DELIVERY*/true;
const roomFiles=new Map([[3900,'vision'],[3606,'library'],[3644,'central'],[3613,'chip'],
 [3614,'engin'],[3902,'tech'],[3901,'bio'],[3903,'kor']]);
const downloads=new Map(),retryAfter=new Map();
function streamOnce(key,start){
 if(downloads.has(key))return downloads.get(key);
 if(performance.now()<retryAfter.get(key))return;
 const job=start().catch(err=>{
  downloads.delete(key);retryAfter.set(key,performance.now()+3000);
  console.warn('Retrying campus resource',key,err)
 });
 downloads.set(key,job);return job
}
function requestRoom(e){
 if(!webDelivery||!roomFiles.has(e.id)||e.builderReady)return true;
 const name=roomFiles.get(e.id);
 streamOnce(name,()=>new Promise((ok,fail)=>{
  const script=document.createElement('script');
  script.src='rooms/'+name+'.js';
  script.onload=()=>{
   if(typeof window[name+'Hall']!=='function')return fail(Error(name));
   e.builderReady=true;ok()
  };
  script.onerror=()=>{script.remove();fail(Error(name))};
  document.head.append(script)
 }));
 return false
}
async function loadMesh(part,original){
 const read=async url=>{
  const r=await fetch(url);
  if(!r.ok)throw Error(url+' '+r.status);
  return r
 };
 if(typeof DecompressionStream==='function'){
  try{
   const r=await read('web/'+part+'.bin');
   return await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }catch(e){if(!original)throw e}
 }
 if(!original)throw Error(part);
 return (await read(original)).arrayBuffer()
}
function requestNearbyAssets(){
 if(!webDelivery)return;
 if(!fullStar&&(p.air||hypot(p.x+185,p.z-26)<68)){
  streamOnce('star-detail',async()=>{
   const bytes=await loadMesh('star-detail');
   installStar(bytes);fullStar=true
  })
 }
}
function loadSatellite(){}

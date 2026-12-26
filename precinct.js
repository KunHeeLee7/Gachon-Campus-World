// Local axes follow the library facade. Heights are relative to Gachon Hall.
const starBase=-6.2;
const campusWalk=[[-226,104],[-226,76],[-226,47],[-204,46],starXY(-12.5,16),starXY(0,15),starXY(0,0)];
const standWalk=[starXY(0,-3),starXY(5,-3),starXY(5,-6),starXY(15,-6)];
const libraryEntry=entries.find(e=>e.id===3606);
const libraryWalk=[starXY(0,15),starXY(17.5,15),...[4,-2].map(d=>[libraryEntry.x+libraryEntry.s*d,libraryEntry.z+libraryEntry.c*d])];
function installStar(buffer){
 const {doc,attribute}=staticGLB(buffer);
 const group=new T.Group();group.name='스타덤광장';group.position.set(-185,starBase,26);group.rotation.y=sr;outdoor.add(group);
 for(const n of doc.nodes){
  const p=doc.meshes[n.mesh].primitives[0],g=new T.BufferGeometry();
  g.setAttribute('position',attribute(p.attributes.POSITION));g.setAttribute('normal',attribute(p.attributes.NORMAL));g.setIndex(attribute(p.indices));
  const rgb=doc.materials[p.material].pbrMetallicRoughness.baseColorFactor;
  const color=new T.Color().fromArray(rgb);
  const m=new T.MeshStandardMaterial({color,metalness:['Steel','Rail','Iron'].includes(n.name)?.54:0,roughness:.61,envMap:reflections,envMapIntensity:.18,side:T.DoubleSide});
  if(n.name==='Canopy'){m.emissive.setHex(0x5e481c);m.roughness=.87}
  const o=new T.Mesh(g,m);o.name=n.name;o.castShadow=o.receiveShadow=true;group.add(o)
 }
 renderer.shadowMap.needsUpdate=true
}
const starBinary=/*STARDOM*/null;
let fullStar=!!starBinary||typeof DecompressionStream!=='function';
const starReady=starBinary?Promise.resolve(installStar(Uint8Array.from(atob(starBinary),s=>s.charCodeAt(0)).buffer)):loadMesh('star-base').catch(async()=>{
 fullStar=true;
 const r=await fetch('models/vision/stardom.glb');
 if(!r.ok)throw Error('Stardom model unavailable');
 return r.arrayBuffer()
}).then(installStar);
function precinctLabel(x,z){
 if(!p.air&&p.deck)return gateSurface(x,z)==='road'?'정문 지상도로 · 가천관 방향':'프리덤광장 전망 통로 · 지상';
 if(!p.air&&x> -245&&x< -199&&z>40&&z<=75)return '비전타워 · B1 보행로';
 if(x< -260||x> -156||z< -2||z>178)return '';
 const [u,v]=uvStar(x,z);
 if(u>-19&&u<22&&abs(v)<19)return '스타덤광장 · B1';
 if(x> -241&&x< -211&&z>75&&z<100)return '비전타워 · 연결 계단';
 if(shopDeck&&x> -218&&x< -208)return '프리덤광장 · 상가 위층 통로';
 if(x> -244&&x< -206&&z>=100&&z<163)return '프리덤광장 · B3';
 return ''
}
function precinctFloor(x,z,y){
 if(x< -260||x> -156||z< -2||z>178)return y;
 if(x> -218.5&&x< -208&&z>91&&z<159)y=shopFloor(x,z,y);else shopDeck=false;
 if(x>=-240&&x<=-211&&z>=76&&z<=100)return -12.37+6.2*rise((100-z)/24);
 const [u,v]=uvStar(x,z);
 if(u> -17&&u<20&&abs(v)<18.1){
  if(u>5.65&&u<16&&v> -8.5&&v<12.6)return starBase+.03+3.84*rise((u-5.66)/8.64);
  return starBase+.02
 }
 return y
}
function precinctFree(x,z){
 if(x< -260||x> -156||z< -2||z>178)return true;
 if(x> -218.5&&x< -205&&z>91&&z<159&&!shopFree(x,z))return false;
 if(x> -211.75&&x< -205&&z>69.6&&z<92.4)return false;
 if(abs(z-72.2)<.75&&[-240,-231.5,-220.3,-213.5].some(a=>abs(x-a)<.75))return false;
 if(abs(z-160.6)<.8&&[-241.5,-233.6,-218.6,-211.4].some(a=>abs(x-a)<.8))return false;
 if(z>166.3&&z<171&&x> -244&&x< -209)return false;
 if(z>=76&&z<=100&&(abs(x+238.6)<.38||abs(x+232.8)<.5))return false;
 if(!visionFree(x,z))return false;
 const [u,v]=uvStar(x,z);
 if(abs(u)>21||abs(v)>20)return true;
 if(abs(v-18.64)<.64&&[-14,-8,-2,5,12,17].some(a=>abs(u-a)<.64))return false;
 if(u>5.34&&u<16.18&&v> -8.8&&v<12.8){
  if(abs(v+8.39)<.34||abs(v+3.9)<.34||u>15.45||v>12.18&&u>6.35)return false
 }
 if(u< -16.34&&v<9&&v> -18)return false;
 if(abs(u+15.91)<.69&&abs(v-(-15+6*Math.round((v+15)/6)))<.69&&v<=9.6)return false;
 if(v< -16.85&&u<18.4&&abs(u)>5.7||v>17.62&&u> -9&&abs(u)>1.7)return false;
 if(abs(u+14.59)<1.42&&[-10,-4,2,8].some(q=>abs(v-q)<1.65))return false;
 if([-11,-5,2.95].some(q=>abs(q-u)<1.26)&&[-12,-6,0,6,12].some(q=>abs(q-v)<1.31))return false;
 return true
}
// Pressed stone paving with inlaid stripes, joints, and small contrasting squares.
function plazaPavers(width,depth,x,y,z,angle,bright=false){
 const c=canvas(1024,1024);
 let n=619;const f=()=>((n=n*16807%2147483647)/2147483647);
 c.fillStyle='#8c8981';c.fillRect(0,0,1024,1024);
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
  const v=Math.round((bright?224:198)+f()*25);
  c.fillStyle=i%8===0||bright&&i%8===1?'#868684':j%6===2&&i%8===4?'#d8afa0':'rgb('+v+','+(v-(bright?1:5))+','+(v-(bright?5:15))+')';
  c.fillRect(i*64+.6,j*64+.6,63,63)
 }
 for(let i=0;i<96000;i++){
  c.fillStyle=i%2?'#51403025':'#fff9ea3b';c.fillRect(f()*1024,f()*1024,f()*2,1.4)
 }
 const map=tex(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(width/12.8,depth/12.8);
 const tile=mesh(new T.PlaneGeometry(width,depth).rotateX(-PI/2),new T.MeshStandardMaterial({map,roughness:.66,emissive:bright?0xffffff:0,emissiveMap:bright?map:null,emissiveIntensity:.13}),x,y,z,false);tile.rotation.y=angle
}
{
 const f=frameAt(-185,starBase,26,sr);
 const at=(u,v)=>starXY(u,v);
 const wall=(u,v,w,h,angle,h0=0)=>{
  const [x,z]=at(u,v);panes(x,starBase+h0+h/2,z,w,h,sr+angle,true)
 };
 const plate=(str,u,h,v,w,r=0,bg='#234962')=>{const [x,z]=at(u,v);sign(str,x,starBase+h,z,w,sr+r,'#ffffff',bg)};
 plazaPavers(37.6,36,...[-185,starBase+.018,26],sr);
 // Glazed gallery and the flyover at the end of the court.
 f(-17.7,4,-4.45,1.5,8,26.9,0x193c49);
 wall(-16.88,-4.45,26.9,7.85,PI/2);
 for(let i=0;i<=22;i++)f(-16.8,3.9,-17.7+i*1.2,.12,7.8,.078,0x22323b);
 for(const h of [2.5,3.08,5.15,7.56])f(-16.76,h,-4.4,.12,.07,27,0x263c46);
 f(-17.4,8.13,0,5.45,.87,36,stone);
 for(let i=-15;i<=15;i+=6)f(-15.91,3.95,i,.32,7.9,.32,white,cylinder);
 for(let i=0;i<176;i++)f(-14.74,9,-17.6+i*.2,.033,1.16,.033,steel);
 f(-14.74,9.58,0,.09,.085,36,steel);
 f(-16.4,9.02,0,1.95,.93,36,0x4e713d);
 f(0,11.45,-18.75,37,8.35,3.08,0x24637a);
 wall(0,-17.16,37,8.3,0,7.32);
 f(0,7.17,-18.56,37,.32,3.35,white);
 for(let i=-14;i<=14;i++)f(i*1.28,11.36,-17.07,.062,8.16,.08,0x294c59);
 for(const h of [8.4,11.5,14.6])f(0,h,-17.07,37,.074,.08,0x365468);
 for(const x of [-13,-7,6,13])f(x,3.61,-17.22,.36,7.2,.36,white,cylinder);
 for(const q of [-12,12]){
  f(q,3.54,-18.71,11.9,7,3.2,stone);wall(q,-17.04,11.88,6.7,0)
 }
 plate('학생극장     STUDENT THEATER',-11.5,3.45,-16.93,6.8);
 f(0,5.56,18.9,37,1.2,2.4,stone);
 for(const i of [-14,-8,-2,5,12,17])f(i,2.6,18.64,.33,5.2,.33,white,cylinder);
 for(let i=0;i<89;i++)f(i*.41-18,6.71,17.83,.04,1.2,.04,steel);
 f(0,7.35,17.83,36.6,.067,.095,steel);
 plate('스타덤광장    STARDOM PLAZA',-3,5.54,17.64,7.95,PI);
 for(let i=0;i<8;i++)f(5.55+1.35*i,4.14,12.47,1.35,.59,.36,0x507544);
 finishParts()
}

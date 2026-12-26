// Vision Tower: plaza front and B3 rooms.
// Front: campus VR scene 03 (portal, colonnade, louvres, two-level galleries behind teal glass, glass prism).
// Makerspace furniture: scene 02. Its position behind the prism follows the sign beside the entrance.
// Sizes, bay counts, the room outlines and everything in the lobby not visible through the glass are estimates.
// Facade frame: u runs north from z=125, v runs from the wall (x=-244) into the plaza.
const towerDoor=20.5,towerBays=[15.5,6.5,-2.5,-11.5,-20.5,-29.5],towerSeats=[[2,5.2],[-7,5.2],[-16,5.2],[11,5.2]],towerPicnic=[[12.6,2.6],[8.9,2.6],[4.4,2.6]];
const prismFace=u=>u<25.3?.2+(u-15.8)*.421:max(.4,4.2-(u-25.3)*.137);
function visionFree(x,z){
 const u=125-z,v=x+244;
 if(v< -.3||v>9||u< -30||u>52)return true;
 if(abs(u-towerDoor)<3.15&&v<5.35)return abs(u-towerDoor)<1.75;
 if(u>15.6&&v<prismFace(u)+.4)return false;
 if(towerSeats.some(([a,b])=>abs(u-a)<1.75&&abs(v-b)<.6))return false;
 return !towerPicnic.some(([a,b])=>abs(u-a)<1.35&&abs(v-b)<1.15)
}
// Teal curtain-wall panes, one tile = 8 x 8 panes.
function towerPanes(clear){
 const c=canvas(1024);let n=clear?91:37;const f=()=>((n=n*16807%2147483647)/2147483647);
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const k=f(),a=clear?.5+.14*f():1;
  c.fillStyle=clear?'rgba('+Math.round(20+f()*22)+','+Math.round(92+f()*26)+','+Math.round(104+f()*24)+','+a+')':k<.14?'rgb(98,164,180)':'rgb('+Math.round(48+f()*18)+','+Math.round(122+f()*22)+','+Math.round(140+f()*20)+')';
  c.fillRect(i*128,j*128,128,128);
  const g=c.createLinearGradient(i*128,j*128,i*128+128,j*128+128);g.addColorStop(0,'rgba(220,246,250,.16)');g.addColorStop(.5,'rgba(220,246,250,0)');c.fillStyle=g;c.fillRect(i*128,j*128,128,128)
 }
 c.fillStyle='#24383f';for(let i=0;i<=8;i++){c.fillRect(i*128-(clear?3:2),0,clear?6:4,1024);c.fillRect(0,i*128-3,1024,6)}
 const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
// Vertical surface along plan points [u,v,bottom,top]; uv is measured in metres.
function towerSkin(points,mat,su,sv,flat=false){
 const P=[],Q=[],I=[];let s=0;
 points.forEach(([u,v,a,b,v2=v],i)=>{
  if(i)s+=hypot(u-points[i-1][0],v-points[i-1][1]);
  for(const [h,w] of [[a,v],[b,v2]]){P.push(-244+w,-12.4+h,125-u);Q.push(s/su,flat?w/sv:h/sv)}
  if(i){const k=2*i;I.push(k-2,k,k-1,k-1,k,k+1)}
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.setIndex(I);g.computeVertexNormals();
 return mesh(g,mat)
}
{
 const f=frameAt(-244,-12.4,125,PI/2),beige=0xd9cab9,alu=0xa9adb1,sofit=19.2,roof=32;
 // Solid parts of the tower, leaving the lobby and the makerspace open.
 f(-31.7,sofit/2,-13,42.4,sofit,26,beige);f(20.6,sofit/2,-23.7,62.2,sofit,4.6,beige);
 f(-18.6,25.6,-13,68.6,12.8,26,beige);f(20.6,sofit+.1,-12,62.4,.3,24,beige);
 for(let i=1;i<14;i++)f(-19,i*1.36,.02,16.6,.02,.03,0xb9aa9a);
 for(const [u,h] of [[-14.4,4.9],[-14.4,8.8],[-14.4,13.2],[-16.4,4.9],[-16.4,8.8]]){f(u,h,.03,.8,.95,.06,0x2c3f48)}
 f(-15.4,1.9,.04,1.6,1.7,.08,0x2f4753);
 panes(-243.87,-3,164,24,18,PI/2,true);panes(-270.2,1.3,141,72,26,-PI/2,true);
 sign('GACHON UNIVERSITY',-270.5,15.34,141,28,-PI/2,'#154776');

 // Upper block: gently bowed stone front with two rows of windows and two glass bands.
 const bow=u=>7.7+3*(1-((u+6.85)/22.65)**2),from=-29.5,to=15.8,N=24;
 {
  const c=canvas(2048,1024),px=2048/46.2,py=1024/(roof-sofit),y=h=>1024-(h-sofit)*py;
  c.fillStyle='#d9cbbb';c.fillRect(0,0,2048,1024);
  let n=733;const v=()=>((n=n*16807%2147483647)/2147483647);
  for(let j=0;j<24;j++)for(let i=0;i<34;i++){c.fillStyle=v()<.5?'rgba(255,246,232,.17)':'rgba(120,96,78,.1)';c.fillRect(i*61,j*43,60,42)}
  c.fillStyle='rgba(116,98,84,.5)';for(let j=0;j<24;j++)c.fillRect(0,j*43,2048,1.6);
  const pane=(x,top,w,h)=>{const g=c.createLinearGradient(0,top,0,top+h);g.addColorStop(0,'#2c4651');g.addColorStop(.35,'#6fa5b3');g.addColorStop(1,'#8fc3cc');c.fillStyle='#8f8174';c.fillRect(x-4,top-7,w+8,h+11);c.fillStyle=g;c.fillRect(x,top,w,h)};
  for(const h of [22.9,25.7])for(let i=0;i<14;i++)pane((1.5+i*3.2)*px,y(h),1.85*px,1.05*py);
  for(const [h,H,a] of [[29.1,1.9,6],[31.2,1.1,3]]){pane(a*px,y(h),(43.8-a)*px,H*py);c.fillStyle='#4d6c76';for(let i=0;i<34;i++)c.fillRect((a+i*1.24)*px,y(h),2.4,H*py);c.fillRect(a*px,y(h)+H*py*.55,(43.8-a)*px,2.4)}
  const front=[];for(let i=0;i<=N;i++){const u=from+(to-from)*i/N;front.push([u,bow(u),0,roof-sofit])}
  const t=tex(c);t.wrapS=T.ClampToEdgeWrapping;
  const o=towerSkin(front,new T.MeshLambertMaterial({map:t}),46.2,roof-sofit);o.position.y=sofit;
  const wood=canvas(512);for(let i=0;i<32;i++){const k=v()*16;wood.fillStyle='rgb('+Math.round(176+k)+','+Math.round(122+k)+','+Math.round(66+k)+')';wood.fillRect(0,i*16,512,15);wood.fillStyle='rgba(84,48,20,.35)';wood.fillRect(0,i*16+15,512,1)}
  const w=tex(wood);w.wrapS=w.wrapT=T.RepeatWrapping;
  towerSkin(front.map(([u,b])=>[u,0,sofit,sofit,b]),new T.MeshBasicMaterial({map:w,color:0xb9a894,side:T.DoubleSide}),6,3,true);
  towerSkin(front.map(([u,b])=>[u,0,roof,roof,b]),new T.MeshLambertMaterial({color:beige,side:T.DoubleSide}),6,3,true);
  for(const u of [from,to])f(u,(sofit+roof)/2,3.8,.12,roof-sofit,7.7,beige);
  const s=sign('비전타워',-244+bow(9.5)+.1,-12.4+30.6,125-9.5,3.4,PI/2+.17,'#1c3a6b')
 }
 // Colonnade, tie beam, struts and louvred canopies.
 towerBays.forEach((u,i)=>{
  f(u,sofit/2,8,.56,sofit,.56,white,cylinder);f(u,4.6,8.62,.16,.62,.14,0x8f979c);
  f(u,13.5,4,.26,.5,7.6,white);
  if(i>4)return;
  const c=u-4.5;f(c,14.3,7.2,9,.42,.3,white);
  for(let j=0;j<=4;j++)f(c-3.7+j*1.85,14.72,8.6,.13,.34,3.5,0xc9ccca);
  for(const v of [6.9,10.3])f(c,14.75+(v-6.9)*.07,v,7.7,.28,.14,0xd5d7d4);
  for(let k=0;k<11;k++)f(c,14.68+k*.022,7.2+k*.28,7.4,.035,.17,0x8a7c76)
 });
 // Curtain wall of the lobby, seen through to the galleries.
 {
  const glass=new T.MeshStandardMaterial({map:towerPanes(true),transparent:true,side:T.DoubleSide,depthWrite:false,roughness:.14,metalness:.15,envMap:reflections,envMapIntensity:.5});
  const curtain=(points)=>{const o=towerSkin(points,glass,17.6,11.2);o.castShadow=false;o.name='TowerGlass';return o};
  curtain([[-10.6,.06,0,sofit],[15.8,.06,0,sofit]]);
  curtain([[15.8,.2,4.1,sofit],[25.3,4.2,4.1,sofit]]);
  curtain([[15.8,.2,0,4.1],[17.6,.96,0,4.1]]);curtain([[23.4,3.4,0,4.1],[25.3,4.2,0,4.1]]);
  for(let i=0;i<4;i++)f(-10.6+i*8.8,sofit/2,.1,.12,sofit,.18,0x33474e);
  // Glass prism: tallest at the plaza corner, falling in a curve toward the stairs.
  const skin=new T.MeshStandardMaterial({map:towerPanes(false),side:T.DoubleSide,roughness:.16,metalness:.35,envMap:reflections,envMapIntensity:.75});
  const top=t=>37.5-13.5*t**2.1,side=[],back=[],cap=[];
  for(let i=0;i<=20;i++){const t=i/20,u=25.3+26.7*t;side.push([u,prismFace(u),0,top(t)]);back.push([52-t*26.7,-26.1,0,top(1-t)]);cap.push([u,prismFace(u),top(t),top(t),-26.1])}
  towerSkin([[15.8,.2,sofit,34.5],[25.3,4.2,sofit,37.5]],skin,17.6,11.2);towerSkin(side,skin,17.6,11.2);
  towerSkin([[52,-26.1,0,24],[52,.5,0,24]],skin,17.6,11.2);
  towerSkin([...back,[15.8,-26.1,0,34.5]],skin,17.6,11.2);towerSkin([[15.8,-26.1,31,34.5],[15.8,.2,31,34.5]],skin,17.6,11.2);
  towerSkin([[15.8,.2,34.5,34.5,-26.1],...cap],skin,17.6,11.2,true);
  f(25.3,18.75,4.2,.14,37.5,.14,0x39525b);
  // The last letters of the real sign are not legible in the VR.
  const a=-Math.atan2(-.137,1),lu=31.5,o=sign('GACHON MAKERSPACE',-244+prismFace(lu)+.12,-12.4+4.1,125-lu,9.5,PI/2+a,'#f4f8f8')
 }
 // Aluminium entrance portal.
 const metal={},m=(u,h,v,W,H,L,c)=>{metal[c]??=new T.MeshStandardMaterial({color:c,metalness:.45,roughness:.4,envMap:reflections,envMapIntensity:.5});mesh(cube,metal[c],-244+v,-12.4+h,125-u).scale.set(L,H,W)};
 for(const s of [-1,1]){
  m(towerDoor+s*2.5,2,2.55,.72,4,5.1,alu);m(towerDoor+s*2.14,1.7,3.7,.05,3.3,.09,0xe1e4e4);
  // Glass doors held open against the side walls.
  m(towerDoor+s*2.02,1.35,2.75,.05,2.5,.95,0x7fb0b3);for(const v of [2.25,3.25])m(towerDoor+s*2.02,1.35,v,.08,2.6,.06,0xdfe2e2);m(towerDoor+s*1.94,1.1,2.75,.05,.05,.8,0xe3e6e6)
 }
 m(towerDoor,3.75,2.55,5.72,.62,5.1,alu);m(towerDoor,3.34,2.55,4.3,.03,4.9,0xe8e9e6);m(towerDoor,2.72,3.7,4.3,.07,.09,0xe1e4e4);m(towerDoor,.02,2.6,4.3,.05,5,0x77797a);
 // Benches with concrete ends, and picnic tables under the colonnade.
 for(const [u,v] of towerSeats){f(u,.42,v,2.3,.09,.5,0xa24e2c);for(const s of [-1,1])f(u+s*1.4,.24,v,.6,.48,.66,0xa9a69f)}
 for(const [u,v] of towerPicnic){
  f(u,.76,v,1.9,.06,.74,0x9a4f2d);for(const s of [-1,1])f(u,.45,v+s*.72,1.9,.05,.28,0x9a4f2d);
  for(const s of [-.65,.65]){f(u+s,.38,v,.06,.74,.06,0xd5d8d8);f(u+s,.4,v,.05,.05,1.55,0xd5d8d8);f(u+s,.03,v,.06,.05,1.3,0xd5d8d8)}
 }
 finishParts()
}

// Interior. Local u is measured from the door and points north; b is negative toward the back.

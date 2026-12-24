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
function visionHall(e,label){
 const {w,depth:D,group}=e,{put,within,wall,kit,lit,tube,plane,finish}=interiorKit(group);
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const S=6,H=19,white=0xe9e9e4,steelC=0xb9bdbe,ink=0x1d2327,navy=0x243352,oakC=0xc98f4e,teal=0x7dc0b8,yellow=0xf2c81f,black=0x17191b;
 let seed=3900;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 const floor=(x0,x1,c,sx,sz,rough,env)=>{const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set((x1-x0)/sx,D/sz);plane(new T.PlaneGeometry(x1-x0,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:rough,metalness:.08,envMap:reflections,envMapIntensity:env})).position.set((x0+x1)/2,.117,-D/2)};
 {
  const c=canvas(512);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=Math.round(186+noise()*18);c.fillStyle='rgb('+v+','+(v-3)+','+(v-9)+')';c.fillRect(i*64,j*64,63,63)}
  for(let i=0;i<16000;i++){c.fillStyle=i%2?'#40403c1c':'#ffffff2a';c.fillRect(noise()*512,noise()*512,1.4,1.4)}
  floor(-w,S,c,6.4,6.4,.3,.35);
  // Polished concrete with warm blotches.
  const k=canvas(1024);k.fillStyle='#4a453d';k.fillRect(0,0,1024,1024);
  for(let i=0;i<900;i++){const v=noise();k.fillStyle=v<.5?'rgba(34,32,28,.09)':v<.93?'rgba(120,108,90,.07)':'rgba(176,130,72,.12)';k.beginPath();k.ellipse(noise()*1024,noise()*1024,8+noise()*74,4+noise()*34,noise()*3,0,TAU);k.fill()}
  floor(S,w,k,13,13,.16,.6)
 }
 // ---- Lobby: a tall glazed hall with two galleries carried by white columns.
 const G=-8.2;
 wall((S-w)/2,H-.1,-D/2,w+S,.2,D,0xd9d8d2);lit((S-w)/2,H-.22,-D/2,w+S,.01,D,0xb9bbb7);
 wall(-w+.06,H/2,-D/2,.2,H,D,white);wall((S-w)/2,H/2,-D+.06,w+S,H,.2,0xdad9d3);
 for(const [h,k] of [[4.5,0],[9,1],[13.6,2]]){
  wall((S-w)/2,h,(G-D)/2,w+S,.3,D+G,0xcfcfc9);lit((S-w)/2,h-.16,(G-D)/2,w+S,.01,D+G,0xb4b6b1);
  wall((S-w)/2,h+.35,G+.05,w+S,1.15,.16,white);
  put('glass',cube,(S-w)/2,h+1.42,G+.05,w+S,.95,.03,0x9fd0c8);kit((S-w)/2,h+1.92,G+.05,w+S,.06,.08,steelC);
  for(let i=0;i<24;i++)kit(-w+.7+i*1.58,h+1.4,G+.05,.045,1,.045,steelC);
  // Rooms beyond the galleries: dark glazing with red uprights.
  for(let i=0;i<8;i++){const x=-w+2.4+i*4.6;kit(x,h+1.65,-D+.24,3.6,2.7,.1,0x35474e);kit(x+2.15,h+1.75,-D+.28,.34,3,.14,0x8c2f35);lit(x,h+3.7,-D+3.4,1.3,.03,.18)}
 }
 for(let i=0;i<4;i++){const x=-28.5+i*8.6;put('wall',cylinder,x,H/2,G+1,.46,H,.46,white);solid(x,G+1,1.1,1.1)}
 for(let i=0;i<8;i++)for(const b of [-10.4,-15])lit(-28.6+i*4.6,4.32,b,1.4,.03,.18);
 // Rear wall: navy panels, lifts and a closed stair. Their positions are estimates.
 for(let i=0;i<5;i++)kit(-28.6+i*3.1,2.2,-D+.22,2.85,4.1,.12,i%2?navy:0x2b2f38);
 for(const x of [-10.6,-7.8]){kit(x,1.35,-D+.24,1.95,2.6,.14,0x7d868a);for(const s of [-.46,.46])kit(x+s,1.25,-D+.34,.88,2.3,.05,0xc0c4c4);lit(x,2.82,-D+.34,.5,.16,.03,0xf0a13a);kit(x+1.25,1.25,-D+.3,.16,.34,.05,ink)}
 label('승강기',-9.2,3.35,-D+.32,1.5,'#ffffff','#46545c');
 kit(-3.4,1.35,-D+.24,2,2.5,.12,0x9aa3a6);for(const s of [-.46,.46])put('glass',cube,-3.4+s,1.5,-D+.33,.62,1.7,.03,0x9cc3c0);label('계단',-3.4,3.0,-D+.32,1.5,'#ffffff','#46545c');
 // Lounge seats and tables near the glass, as in the dark silhouettes seen from the plaza.
 const cafe=(x,z)=>{put('kit',cylinder,x,.8,z,.52,.05,.52,0xe9e6df);put('kit',cylinder,x,.45,z,.05,.66,.05,steelC);put('kit',cylinder,x,.14,z,.3,.04,.3,steelC);for(const s of [-1,1])within(x+s*.92,z,s>0?PI/2:-PI/2,()=>{kit(0,.52,0,.5,.08,.48,ink);kit(0,.84,.23,.5,.5,.06,ink,.12);for(const a of [-.2,.2])for(const b of [-.18,.18])kit(a,.3,b,.035,.4,.035,steelC)});solid(x,z,2.5,1.15)};
 for(const [x,z] of [[-27.6,-2.6],[-23.6,-2.6],[-19.6,-2.6],[-15.6,-2.6],[-25.6,-5],[-17.6,-5]])cafe(x,z);
 for(const [x,z] of [[-24,-13.2],[-16.5,-13.2]]){kit(x,.36,z,3.6,.42,.95,0x2f5d63);kit(x,.78,z-.42,3.6,.6,.2,0x2f5d63);solid(x,z-.1,3.8,1.2);kit(x,.4,z+1.35,1.5,.06,.7,oakC);for(const s of [-.6,.6])kit(x+s,.24,z+1.35,.06,.3,.6,ink);solid(x,z+1.35,1.6,.8)}
 // Building directory by the door.
 kit(-4.2,1.15,-4,.9,2,.16,0x2e3b44);lit(-4.2,1.35,-3.91,.76,1.3,.02,0xdfe9ec);solid(-4.2,-4,1.1,.4);label('비전타워  B3',-4.2,2.0,-3.88,.74,'#ffffff','#1c3a6b');

 // ---- Partition and makerspace.
 const gate=-10.5;
 for(const [z0,z1] of [[0,gate+1.6],[gate-1.6,-D]]){const c=(z0+z1)/2,L=abs(z1-z0);wall(S,2.2,c,.2,4.4,L,0x8d9294);solid(S,c,.3,L)}
 wall(S,H/2+2.1,-D/2,.2,H-4.2,D,white);wall(S,3.75,gate,.22,1.3,3.2,black);
 label('GACHON MAKERSPACE',S-.14,3.7,gate,3,'#f2c81f','#17191b').rotation.y=-PI/2;label('메이커스페이스',S-.14,3.2,gate,1.9,'#ffffff').rotation.y=-PI/2;
 const M=(S+w)/2,W=w-S,top=4.55;
 lit(M,top,-D/2,W,.02,D,0x141517);
 wall(w-.06,top/2,-D/2,.2,top,D,0x8b8f8e);wall(M,top/2,-D+.06,W,top,.2,0x85898a);
 // Frosted, back-lit wall along the facade.
 {lit((w+S)/2,2.2,-.2,W,4.3,.08,0xe8eef0);for(let i=0;i<=13;i++)kit(S+i*W/13,2.2,-.27,.07,4.4,.06,0x55595b);solid((w+S)/2,-.2,W,.3)}
 // Services on the dark ceiling.
 for(const [z,r] of [[-3.4,.26],[-12.8,.34],[-17.6,.2]])tube([S+.3,4.15,z],[w-.3,4.15,z],r,0x24272a);
 for(let i=0;i<7;i++){tube([S+2+i*3.4,4.36,-.5],[S+2+i*3.4,4.36,-D+.3],.045,0x3b3f42);kit(S+3.6+i*3.4,4.4,-D/2,.1,.16,D-1,0x202326)}
 for(let k=0;k<3;k++)lit(S+13.4+k*1.7,3.85,-4.2,.09,.05,6.4,0xf8fbff);
 for(let i=0;i<14;i++){const a=PI*(i+.5)/14,x=17.5-8.6*cos(a),z=-9.6-3.6*sin(a),b=PI*i/14,c=PI*(i+1)/14;tube([17.5-8.6*cos(b),3.95,-9.6-3.6*sin(b)],[17.5-8.6*cos(c),3.95,-9.6-3.6*sin(c)],.05,0x8d9294);if(i%2===0){put('kit',cylinder,x,3.72,z,.11,.3,.11,0xe7e7e3);lit(x,3.56,z,.16,.02,.16,0xfffbe8)}}
 for(const [x,z] of [[15.4,-9.2],[21,-14.6]]){kit(x,3.6,z,.62,.42,.42,0xe3e5e4);tube([x+.2,3.8,z],[x+.9,4.4,z+.2],.03,0xd94a26)}
 for(const [x,z] of [[11.5,-6.4],[24.5,-7],[24.5,-15.5]]){kit(x,4.1,z,1.7,.16,.95,0xdcdedb);lit(x,4.01,z,.8,.02,.4,0x9fa4a5)}
 // Work tables and metal stools.
 const stool=(x,z)=>{kit(x,.72,z,.36,.05,.36,oakC);for(const a of [-1,1])for(const b of [-1,1])tube([x+a*.13,.7,z+b*.13],[x+a*.22,.12,z+b*.22],.018,ink)};
 const bench=(x,z,L,B,top,legC,under)=>{
  kit(x,.98,z,B,.1,L,top);kit(x,.91,z,B+.02,.06,L+.02,0x6f7678);
  for(const a of [-1,1])for(const b of [-1,1])kit(x+a*(B/2-.1),.5,z+b*(L/2-.12),.08,.78,.08,legC);
  if(under)kit(x,.34,z,B-.2,.12,L-.5,yellow);
  for(let i=0;i<4;i++)for(const s of [-1,1])stool(x+s*(B/2+.34),z-L/2+L*(i+.5)/4);
  solid(x,z,B+1.15,L+.2)
 };
 bench(18.6,-13.2,3.9,1.35,0xd9a765,0x5d6467,true);
 for(let i=0;i<9;i++)kit(18.6,1.035,-11.45-i*.44,1.33,.012,.4,[0xd9a765,0xe6bd80,0xc98f4e,0xdfb173][i%4]);
 bench(14.4,-13.2,2.6,1.25,0x55616a,0x5d6467,true);
 bench(17.6,-4.6,3,1.3,0x2f343a,ink);kit(17.6,1.045,-4.3,.9,.015,1.5,0x3f9a92);kit(17.3,1.13,-5.5,.42,.16,.34,0xf0eee6);
 bench(22.4,-4.6,3,1.35,0x2ea383,ink);
 // Tool wall, trolley, bucket press, robot stand.
 kit(12.4,1.2,-13.2,.08,2,1.7,0xb4babc);for(let i=0;i<22;i++)kit(12.47,.6+noise()*1.3,-13.95+noise()*1.5,.05,.08+noise()*.3,.05+noise()*.09,[0xd23a2a,0xf0c22a,0x2d62a8,0x4b5054][i%4]);solid(12.4,-13.2,.3,1.8);
 for(const h of [.25,.62,.99]){kit(13,h,-16.2,.72,.12,.42,0xf4f4f1);for(let i=0;i<4;i++)kit(12.76+i*.16,h+.17,-16.2,.09,.2,.09,[0x3aa3a0,0xd84a3a,0xf1d03a,0x5a5f63][i])}for(const s of [-.33,.33])kit(13+s,.6,-16.2,.03,.95,.4,white);solid(13,-16.2,.8,.5);
 kit(27.6,.62,-9.2,.9,.8,.62,yellow);kit(27.6,1.25,-9.32,.6,.55,.34,yellow);kit(27.6,1.62,-9.32,.4,.2,.26,0xd5ae12);for(const a of [-.36,.36])for(const b of [-.22,.22])kit(27.6+a,.17,-9.2+b,.08,.12,.08,ink);solid(27.6,-9.2,1,.75);
 wall(27.7,2.27,-10.7,1.7,4.3,1.1,white);solid(27.7,-10.7,1.8,1.2);lit(27.7,3,-10.12,.34,.34,.03,0xf6f6f0);
 kit(20,.2,-1.1,.62,.12,.62,0xd0d3d3);kit(20,.95,-1.1,.16,1.5,.16,0xc8ccce);kit(20,1.1,-.98,.34,.12,.2,0xb3372c);kit(20,1.55,-.98,.28,.1,.2,ink);solid(20,-1,.75,.75);
 kit(24.7,.45,-1,.55,.62,.4,0x1f59b5);solid(24.7,-1,.65,.5);
 // Counters with wood chairs, laser cutter and computers at the textured wall.
 kit(M+4,.82,-D+.62,12,.07,.72,0xdab27a);for(let i=0;i<5;i++)kit(M-1.8+i*2.9,.45,-D+.62,.08,.7,.62,ink);solid(M+4,-D+.6,12.1,1);
 for(let i=0;i<6;i++){const x=M-.6+i*1.75;within(x,-D+1.45,0,()=>{kit(0,.5,0,.46,.05,.44,0xd9953f);kit(0,.82,.21,.46,.36,.045,0xd9953f,.12);for(const a of [-.19,.19])for(const b of [-.17,.17])kit(a,.3,b,.03,.4,.03,steelC)})}
 kit(28.2,1.05,-D+.62,1.15,.44,.62,0x3a6fc2);for(const x of [16.6,18.6])kit(x,1.1,-D+.5,.6,.4,.05,ink);
 kit(29.9,.8,-4.6,.9,.08,4.2,0x26292c);for(const z of [-2.7,-4.6,-6.5])kit(29.9,.44,z,.8,.66,.06,ink);kit(29.9,1.12,-5.9,.72,.56,1.1,0xc22a24);kit(29.52,1.16,-5.9,.03,.34,.8,0x4b1614);for(const z of [-2.9,-3.9])kit(30.1,1.1,z,.06,.42,.6,ink);solid(29.95,-4.6,1.1,4.4);
 kit(30.2,1.95,-3.6,.03,.02,.02,ink);
 // Navy sliding door to the equipment room.
 kit(w-.2,1.85,-13.6,.1,3.5,2.4,navy);kit(w-.27,1.7,-12.6,.05,.8,.06,steelC);
 {const o=label('장비실',w-.28,3.85,-13.6,1.4,'#ffffff','#46545c');o.rotation.y=-PI/2}
 // Corner with a wood floor, railing, bookcase and drinks fridge.
 wall(8.7,.125,-18.6,4.9,.05,4.6,0xb07f55);
 for(let i=0;i<26;i++)kit(8.0+i*.13,.66,-16.35,.022,.95,.022,0xe4e6e4);kit(9.62,1.14,-16.35,3.3,.05,.05,0xe4e6e4);kit(9.62,.2,-16.35,3.3,.04,.04,0xe4e6e4);kit(9.62,.5,-15.95,3.1,.07,.36,oakC);solid(9.62,-16.15,3.4,.8);
 kit(9.6,1.35,-D+.4,1.7,2.4,.42,0x7a4e30);for(let r=0;r<4;r++)for(let i=0;i<13;i++)kit(8.88+i*.12,.52+r*.56,-D+.64,.09,.3+noise()*.12,.1,[0xb94c3c,0x3f6f8f,0xe0d9c8,0x4f7a55,0xd9a43c][(i*3+r)%5]);solid(9.6,-D+.45,1.9,.7);
 kit(7.3,1.1,-D+.5,.75,2,.65,0xe9ebea);put('glass',cube,7.3,1.2,-D+.85,.6,1.5,.03,0xa5cdd2);solid(7.3,-D+.5,.9,.9);
 lit(9.6,3.05,-D+.3,.8,.7,.05,yellow);kit(9.6,3.05,-D+.34,.4,.34,.02,ink);
 // Floor markings and hanging banners.
 const mark=canvas(128);mark.fillStyle='#f2cf27';mark.beginPath();mark.arc(64,64,62,0,TAU);mark.fill();mark.fillStyle='#24241f';mark.textAlign='center';mark.font='900 30px Arial';mark.fillText('STAY',64,60);mark.fillText('SAFE',64,92);
 const mt=new T.MeshBasicMaterial({map:tex(mark),transparent:true,depthWrite:false});
 for(const [x,z] of [[16,-8.4],[20.8,-9],[25,-11.8],[10.6,-9]]){const o=plane(new T.CircleGeometry(.24,24).rotateX(-PI/2),mt);o.position.set(x,.135,z)}
 kit(11,.13,-14.9,1.8,.012,.95,yellow);for(const s of [-.5,.1])kit(11+s,.139,-14.9,.4,.008,.16,ink);
 for(const [x,z] of [[21.6,-11.2],[25.8,-14]]){const b=label('GACHON MAKERSPACE',x,3.05,z,1.5,'#7c2f4a','#f1efec');b.scale.y=3.2}
 // Inner face of the entrance wall.
 for(const s of [-1,1])kit(s*2,1.75,-.04,.16,3.5,.2,steelC);kit(0,3.5,-.04,4.1,.14,.2,steelC);
 finish();
 const light=new T.PointLight(0xfff3df,150,44,1.65);light.position.set(4,8.6,-6.5);group.add(light);e.lamp=light;light.visible=false
}

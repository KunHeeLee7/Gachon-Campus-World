const station=new T.Group();station.visible=false;scene.add(station);
const portal={name:'가천대역 연결 통로'},stationSpot=['가천대역',-258,165,-226,156];
spots.unshift(stationSpot);
const stationColumns=[[-4.05,.4],[-4.05,6.2],[-12.7,-.3],[-8.4,-1.05]];
const stationHeight=z=>6.4*rise((-z-2)/13.6);
function stationFree(x,z){
 if(x>5.84&&x<6.52&&[1.7,8.85].some(t=>abs(t-z)<.42))return false;
 if(z>12)return x> -3.84&&x<4.84&&z<36.25&&!(abs(x-2.35)<.66&&z<13.3)&&!(abs(z-18.5)<1.32&&[-3.5,-2.11,-.85,.85,2.2,3.65].some(a=>abs(x-a)<.39));
 if(z< -1.86)return x>-3.14&&x<6.55&&z>-20&&abs(x-1.05)>.12&&abs(x+1.04)>.1;
 if(z>11.5&&(x< -3.84||x>4.84)||z>11.8&&abs(x-2.35)<.66)return false;
 if(x< -5.3&&z<1.9)return false; // Unreachable strip behind the fountain.
 return x>-13.05&&x<7.2&&!(abs(x+9.1)<1.3&&z>10.85)&&hypot(x+9,z-4.6)>4.95&&!stationColumns.some(([a,b])=>hypot(x-a,z-b)<1.12)
}
function startStation(reverse=false){
 p.deck=false;shopDeck=false;
 Object.assign(p,{station:true,x:0,z:reverse?-17.8:32,yaw:reverse?PI:0,pitch:reverse?-.24:.025,h:0,v:0,room:null});
 inside.visible=outdoor.visible=false;station.visible=true;setView(false);p.pitch=reverse?-.24:.025;lastX=-999;
}
function leaveStation(){
 const {x,yaw,pitch}=p;
 travel(['비전타워 광장',-226,108,-226,155]);
 p.x+=x;
 p.yaw=yaw;p.pitch=pitch;
}
root=outdoor;
for(let j of [-1,1])part(-226+j*5,-10.1,166,.5,4.9,9,stone);
part(-226,-7.54,166,10.7,.48,9.5,stone);
part(-226,-10.24,169,10,4.4,.35,0x233238);
part(-226,-8.26,161.4,10,1.05,.26,blue);
sign('수인분당선    가천대역   ↓',-226,-8.26,161.23,7,PI);
finishParts();
root=station;
const sand=0xeed9b2,gold=0xc79c58,iron=0x39464b;
station.add(new T.HemisphereLight(0xffe2b2,0xffd79d,1.6));
function lamp(x,y,z,w,h,d,c=0xfff7d7){box(x,y,z,w,h,d,new T.MeshBasicMaterial({color:c}))}
function post(x,y,z,r,h,c){part(x,y,z,r,h,r,c,0,cylinder)}
function tiles(x,z,n,m,t,c=0xb9ab93){
 for(let j=0;j<m;j++)for(let k=0;k<n;k++)part(x+k*t,-.061,z+j*t,t-.012,.12,t-.012,new T.Color(c).multiplyScalar(.88+.16*rand()));
 part(x+(n-1)*t/2,-.14,z+(m-1)*t/2,n*t,.22,m*t,0x776958)
}
tiles(-14, -2,23,15,1);tiles(-4,13,10,25,1,0x9ea3a4);
for(let side of [-1,1]){
 let x=.5+side*4.7;
 part(x,2.2,24.7,.25,4.5,24.6,0xcbd0d0);
 for(let i=0;i<24;i++){
 part(x-side*.14,2.3,13+i,.055,4.4,.024,0x8b8984);
 part(x-side*.15,1.39,13+i,.08,.26,1,0xf8af15);
 part(x-side*.16,.24,13+i,.09,.48,1,0x777571)
 }
 for(let i=0;i<4;i++){
 let z=15+i*5.5;
 part(x-side*.21,2.2,z,.14,1.95,3.75,blue);
 sign(i%2?'GACHON UNIVERSITY':'가 천 대 학 교',x-side*.3,2.25,z,3.7,-side*PI/2);
 }
}
part(.5,4.58,24.7,9.6,.2,24.6,0x203855);part(.5,2.28,37,10,4.6,.3,stone);
for(let i=0;i<12;i++){
 for(let j of [-1,1])lamp(.5+2.45*j,4.43,13+i*2,.21,.12,1.7);
 part(.5,4.45,13+i*2,9.5,.1,.08,steel);
 part(.5,.022,13+i*2,.54,.036,2,0xe9ac22)
}
for(let i of [14,28,35]){
 part(.5,3.41,i,6,.95,.22,0x163858);
 sign('↑   가천대학교     Gachon Univ.',.5,3.43,i+.13,5.86);
 sign('수인분당선    가천대역   ↑',.5,3.43,i-.13,5.86,PI)
}
for(const j of [-3.5,-2.11,-.85,.85,2.2,3.65]){
 part(j,.5,18.5,.36,1,2.06,0xb9c0c5);
 part(j,1.03,18.5,.39,.08,2.07,0x5a64ac);
 for(const d of [-1,1]){
  part(j,.73,18.5+d*1.04,.28,.3,.06,0x10202a);
  lamp(j,.74,18.5+d*1.08,.16,.05,.035,d===1?0x4bff91:0xfc6852)
 }
 part(j,1.18,18.68,.24,.23,.18,0x222633);
 lamp(j,1.21,18.78,.17,.1,.02,0x94f3fb);
}
for(const j of [-1.86,2.4]){
 part(j,2.94,19.52,3.84,.85,.24,0x161d22);
 sign(j<0?'수인분당선   |   왕십리 방면':'수인분당선   |   수원 방면',j,2.94,19.39,3.65,PI,'#ff5238','#10171b');
 sign('↑    가천대학교     출구',j,2.94,19.65,3.62,0,'#7dff5a','#10171b')
}
// Painted ceiling and arcade
let skyPaint=canvas(1024);skyPaint.fillStyle='#56a9cf';skyPaint.fillRect(0,0,1024,1024);
for(let i=0;i<100;i++){
 let x=rand()*1050,y=rand()*1050;
 for(let j=0;j<14;j++){
 let a=x+rand()*102,b=y+rand()*42,r=15+rand()*58,g=skyPaint.createRadialGradient(a,b,2,a,b,r);
 g.addColorStop(0,'rgba(255,247,232,.35)');g.addColorStop(1,'rgba(255,255,255,0)');skyPaint.fillStyle=g;skyPaint.fillRect(a-r,b-r,r*2,r*2)
 }}
let ceiling=mesh(new T.PlaneGeometry(24,35),new T.MeshBasicMaterial({map:tex(skyPaint),side:T.DoubleSide}),-3,11.2,-4);ceiling.rotation.x=PI/2;

part(6.8,5.5,12.45,3.4,11,.35,stone);
part(0,7.85,12.55,11,6.5,.5,sand);
post(-9,.78,4.6,3.83,.08,0x51a5b9);
post(-9,1.45,4.6,.51,1.5,sand);post(-9,2.16,4.6,1.96,.28,stone);
const water=new T.MeshStandardMaterial({color:0x68afbb,roughness:.16,metalness:.34,envMap:reflections,transparent:true,opacity:.83});
mesh(new T.CylinderGeometry(3.78,3.78,.046,80),water,-9,.85,4.6,false);
for(const [y,r] of [[.72,4.02],[.79,3.91],[2.31,1.92]]){
 const rim=mesh(new T.TorusGeometry(r,.096,9,72),mat(0xdac394),-9,y,4.6);rim.rotation.x=PI/2
}
const jets=new T.InstancedMesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:15},(_,k)=>{
 const t=k/14;return new V(1.73+t*1.68,2.32+.86*t-2.34*t*t,0)
})),18,.012,6,false),water,36);
for(let i=0;i<36;i++)jets.setMatrixAt(i,new T.Matrix4().makeRotationY(i*TAU/36).setPosition(-9,0,4.6));
station.add(jets);
const mist=new T.InstancedMesh(new T.IcosahedronGeometry(.029,0),new T.MeshBasicMaterial({color:0xd0f3fa}),288);
station.add(mist);mist.frustumCulled=false;
let jetTime=0;
function playJets(dt){
 jetTime+=dt;
 for(let i=0;i<mist.count;i++){
  const k=i%36,a=k*TAU/36,t=(i*.389+jetTime*1.28)%1,r=1.73+1.68*t+sin(i*3.6)*.09*t;
  dummy.position.set(-9+r*cos(a),2.32+.86*t-2.34*t*t+.079*sin(6.9*i)*t,4.6+r*sin(a));
  dummy.scale.setScalar(.55+.51*t);dummy.rotation.set(0,a,0);dummy.updateMatrix();mist.setMatrixAt(i,dummy.matrix)
 }
 mist.instanceMatrix.needsUpdate=true
}
const marks=[];
function animateStation(dt){
 playJets(dt);
 for(let [mesh,dir] of marks){
 mesh.position.z+=dir*dt*1.45;
 if(mesh.position.z>-2)mesh.position.z-=13.6;
 if(mesh.position.z< -15.6)mesh.position.z+=13.6;
 mesh.position.y=stationHeight(mesh.position.z)+.19
 }}
for(let x of [-2.07,0])for(let j=0;j<10;j++)marks.push([box(x,0,-2.2-j*1.36,1.83,.035,.05,0x9ba0a3),x===0?-1:1]);
for(let i=0;i<40;i++){
 let z=-2-(i+.5)*.34,h=(i+1)*.16;
 part(3.98,h/2,z,5.67,h,.342,sand);part(3.98,h,z+.135,5.67,.015,.052,0xb59471);
 part(-1.04,h/2,z,4.2,h,.342,0x4c4f52);
 part(-1.04,h,z+.145,4.12,.018,.03,0x8f9497);
}
part(-3.5,5.5,-11,.6,11,18,0xe3b49c);part(7.18,5.5,-11,.6,11,18,0xf0dba4);
part(1.8,6.2,-18,10.6,.4,4.8,stone);
lamp(1.8,8.7,-20.2,10.9,5,1,0xe1f6ff);
part(1.8,10,-16.7,10.6,.95,.34,blue);
sign('↑   비전타워 광장    VISION TOWER',1.8,10,-16.5,6.2);
for(let x of [1.26,6.6]){post(x,1.66,-1.95,.06,3.32,iron);lamp(x,3.4,-1.95,.34,.6,.34);post(x,3.77,-1.95,.28,.13,iron)}
// Stone balusters follow both sides of the climb.
for(const side of [-1,1]){
 for(let j=0;j<=40;j++){
  const z=-2-.34*j,h=stationHeight(z);
  const u=side<0?-3.23:6.89;
  if(j%2===0){
   for(const [r,a,b] of [[.103,.22,.25],[.059,.52,.42],[.088,.83,.23]])post(u,h+a,z,r,b,sand)
  }
  part(u,h+1.02,z,.25,.135,.369,sand)
 }
}
for(const z of [1.7,8.85]){
 post(6.12,1.67,z,.053,3.34,0x50352b);post(6.12,.28,z,.119,.56,iron);
 for(const k of [-1,1]){
  const arm=mesh(new T.TorusGeometry(.31,.027,7,19,PI),mat(0x54382c),6.12,3.24,z+k*.31);arm.rotation.y=PI/2;
  post(6.12,3.21,z+k*.62,.18,.08,iron);
  mesh(new T.SphereGeometry(.145,12,8),new T.MeshBasicMaterial({color:0xfff5db}),6.12,3.04,z+k*.62,false)
 }
}
for(let i=0;i<34;i++){
 const h=stationHeight(-2.2-i*.394);
 for(let a of [-1,1])part(3.94+a*2.7,h+.21,-2.2-i*.394,.095,.19,.22,sand)
}
for(let j=0;j<6;j++)for(const k of [-1,1]){
 part(k*2.15+.5,4.39,14+j*4,.39,.03,.39,white)
}
finishParts();root=outdoor;

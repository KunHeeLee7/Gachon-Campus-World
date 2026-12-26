// The east and north sides of Stardom Plaza, and the steps of the Graduate School of Education.
// Layout follows the aerial photo, the campus VR (scenes 01 and 08) and Kakao roadview (August 2026). The court itself is shorter
// than the real one, so positions are fitted to precinct.js. Heights, step counts and the back of each part are estimates.
// Plaza axes: u runs along the court towards the lawn, v towards the gate road; heights in f() are above the plaza floor.
const backStep=v=>starBase+3.63*rise((-17.5-v)/8.7);
const onDeck=(u,v)=>u>44.6&&u<74&&v> -17.2&&v<22.2||u>=59.3&&u<74&&v<=-17.2&&v> -33||u>=74&&u<88&&v> -33&&v< -14;
function terraceFloor(x,z,y){
 if(x>128&&x<180&&z> -150&&z< -102){
  const [u,d]=eduLocal(x,z);
  return abs(u)<6.5&&d>7.9&&d<16.7?eduStep(d)+.04:y
 }
 if(x< -215||x> -84||z< -32||z>84)return y;
 const [u,v]=uvStar(x,z);
 if(abs(u)<6&&v< -17.4&&v> -31)return v> -26.4?backStep(v)+.03:max(y,backStep(v)+.03);
 if(u>17.2&&u<44.6&&v> -17.3&&v< -7)return v< -14.4?starBase+.03:stairRise(u)+.03;
 return onDeck(u,v)?.07:y
}
function terraceFree(x,z){
 if(x>128&&x<180&&z> -150&&z< -102){
  const [u,d]=eduLocal(x,z);
  return !(abs(u)>6.35&&(abs(u)<7.45&&d>7.9&&d<17||abs(u)<13&&d>7.6&&d<17.6))
 }
 if(x< -215||x> -84||z< -32||z>84)return true;
 const [u,v]=uvStar(x,z);
 if(abs(abs(u)-6.05)<.35&&v> -26.8&&v< -17.2)return false;
 if(u>17.7&&u<44.9&&(abs(v+14.4)<.5||v> -9.45&&v< -7))return false;
 if(u>44.1&&u<45&&v> -17.4&&v< -14)return false;
 if(u>45.7&&u<74.3&&abs(v-22.2)<.4||abs(u-74)<.6&&v> -7.8&&v<15.3&&(v+16.75)%9<5)return false;
 if(u>18.3&&u<44&&abs(v+11.8)<.3||u>23&&u<24.1&&v>20.4&&v<22.6||[[53,-9],[66,-9],[53,17.5],[66,17.5]].some(([a,b])=>abs(u-a)<1.6&&abs(v-b)<.6))return false;
 if(u>71.7&&u<86.3&&v> -32.3&&v< -26.7)return false;
 return !(u>56&&u<63&&[-4,10].some(q=>hypot(u-60,v-q)<1.4))
}
{
 const f=frameAt(-185,starBase,26,sr),W=(u,h,v)=>{const [x,z]=starXY(u,v);return [x,starBase+h,z]};
 // One small tile of curtain wall serves every new glass face that does not mirror the scene.
 const c=canvas(256);c.fillStyle='#2f5a62';c.fillRect(0,0,256,256);
 let n=907;const rnd=()=>((n=n*16807%2147483647)/2147483647);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const a=c.createLinearGradient(0,j*64,40,j*64+64);a.addColorStop(0,'#3f8d95');a.addColorStop(1,'#8fc6c8');c.fillStyle=a;c.fillRect(i*64+1.5,j*64+1.5,61,61);
  c.fillStyle='rgba(6,40,50,'+rnd()*.3+')';c.fillRect(i*64+1.5,j*64+1.5,61,61);c.fillStyle='rgba(235,250,250,.35)';c.fillRect(i*64+2,j*64+2,1,60)
 }
 const map=tex(c);map.wrapS=map.wrapT=T.RepeatWrapping;
 const curtain=new T.MeshLambertMaterial({map,side:T.DoubleSide}),lots=new Map();
 // Four corners in order round the face; the tile repeats every 6 m.
 function face(m,a,b,c,d,tile=6){
  if(!lots.has(m))lots.set(m,{v:[],uv:[]});
  // Coordinates are measured in the plane of the face, so the mullions stay straight on sloping sides.
  const L=lots.get(m),P=[a,b,c,d].map(q=>new T.Vector3(...W(...q))),X=P[1].clone().sub(P[0]).normalize(),Y=P[3].clone().sub(P[0]);Y.addScaledVector(X,-Y.dot(X)).normalize();
  const uv=P.map(q=>{const r=q.clone().sub(P[0]);return [r.dot(X)/tile,r.dot(Y)/tile]});for(const i of [0,1,2,0,2,3]){L.v.push(P[i].x,P[i].y,P[i].z);L.uv.push(...uv[i])}
 }
 const pale=mat(0xd9d0c4),roofGlass=mat(0x6d9aa6);

 // Long glass building. Its west half stands on columns above the theatre and the way through to the lawn behind.
 const back=-24.4,front=-17.2,low=u=>15.62-2.4*rise((u-18.5)/40.8);
 f(0,11.45,-22.3,37,8.35,4.1,0x24637a);f(0,7.17,-22.3,37,.32,4.2,white);
 for(const q of [-12.3,12.3])f(q,3.4,-22.3,12.4,7.4,4.2,stone);
 for(const u of [-18.5,59.3])face(curtain,[u,u<0?7.3:-2,front],[u,u<0?7.3:-2,back],[u,low(u)+.5,back],[u,low(u),front]);
 face(curtain,[-18.5,7.3,back-.02],[18.5,7.3,back-.02],[18.5,low(0)+.5,back-.02],[-18.5,low(0)+.5,back-.02]);
 face(curtain,[18.5,-1,back],[59.3,-1,back],[59.3,low(60)+.5,back],[18.5,low(0)+.5,back]);
 face(roofGlass,[-18.7,low(0)+.05,front+.25],[18.5,low(0)+.05,front+.25],[18.5,low(0)+.55,back-.2],[-18.7,low(0)+.55,back-.2]);
 face(roofGlass,[18.5,low(0)+.05,front+.25],[59.5,low(60)+.05,front+.25],[59.5,low(60)+.55,back-.2],[18.5,low(0)+.55,back-.2]);
 {const rib=mat(0x47616a);for(let u=-18;u<59;u+=3.1)face(rib,[u-.06,low(u)+.12,front+.25],[u+.06,low(u)+.12,front+.25],[u+.06,low(u)+.62,back-.2],[u-.06,low(u)+.62,back-.2])}
 {
  const [x,,z]=W(38.9,0,front);panes(x,starBase+7.81,z,40.8,15.62,sr,true);
  const glass=root.children.at(-1).geometry.attributes.position;glass.setY(1,glass.getY(1)-2.4);
  for(let u=18.5;u<59.4;u+=1.36)f(u,low(u)/2,front+.06,.06,low(u),.08,0x294c59);
  for(const h of [3.1,6.2,9.3,12.4])f(38.9,h,front+.06,40.8,.075,.08,0x365468)
 }
 // Way through: steps from the plaza to the lawn north of the building.
 for(let i=0;i<24;i++)f(0,(i+.5)*.1513-.13,-17.5-(i+.5)*.3625,11.7,.42,.37,stone);
 f(0,3.55,-28.6,11.9,.14,5,0xd8cfc0);
 for(const s of [-1,1]){f(s*6.05,2.4,-25.4,.4,4.2,2.6,stone)}

 // Lane beside the glass building, closed by the doors of the start-up office at its far end.
 f(31.6,-.05,-15.9,26.2,.14,3.1,0xd8cfc0);
 f(44.75,3.1,-15.8,.4,6.4,3.2,stone);f(44.5,1.35,-15.9,.12,2.7,2.3,0x2a4a55);for(const v of [-17,-15.9,-14.8])f(44.42,1.35,v,.1,2.7,.09,0xd8dcdc);f(44.3,2.85,-15.9,.6,.18,2.7,0xe6e6e2);
 {const [x,y,z]=W(36,low(36)-1.1,front+.14);sign('창업지원단',x,y,z,9,sr,'#1b4f9c','#f3f6f8')}
 // Main stair with sloping stone parapets.
 const slope=Math.atan2(6.26,26),N=40;
 for(let i=0;i<N;i++)f(18+(i+.5)*.65,(i+1)*.1565-.21,-11.8,.67,.42,4.8,stone);
 for(let i=0;i<13;i++){const u=19+2*i,h=stairRise(u)-starBase;f(u,h/2-.47,-14.4,2,h+1.46,.6,stone);f(u,h/2-.47,-8.2,2,h+1.46,1.7,stone)}
 for(const [v,w] of [[-14.4,.72],[-8.2,1.8]])f(31,3.53,v,26.9,.75,w,0xd2c7b8,cube,slope);
 f(31,4.25,-11.8,26.9,.05,.06,steel,cube,slope);for(let i=0;i<14;i++)f(18.6+1.95*i,.53+(i*1.95+.6)*.2408,-11.8,.05,1.15,.05,steel);
 f(18,.35,-14.4,.7,1.5,.75,stone);f(18,.35,-8.2,.7,1.5,1.8,stone);

 // Deck over the library, level with the lawn, with vents, a railing and the second glass box.
 const deck=6.26,paving=0xdcd5c9;
 f(44.3,deck-.3,-11.8,.62,.6,4.8,paving);f(59.3,deck-1.3,-12.4,29.4,2.6,9.6,paving);f(60,deck-1.3,7.3,28,2.6,29.8,paving);f(66.65,deck-.2,-25.1,14.7,.4,15.8,paving);f(81,deck-.2,-23.5,14,.4,19,paving);
 for(let i=0;i<6;i++)f(50+4.6*i,deck+.012,3,.5,.03,36,0x9a968e);for(const v of [-12,2.6,17])f(60,deck+.012,v,28,.03,.5,0x9a968e);
 for(const [u,v] of [[53,-9],[66,-9],[53,17.5],[66,17.5]]){f(u,deck+.44,v,2.6,.09,.6,0x9c6a42);for(const s of [-1,1])f(u+s,deck+.2,v,.12,.42,.5,0x59656b)}
 for(const v of [-4,10]){f(60,deck+.45,v,1.15,.9,1.15,0xc9c3b8,cylinder);f(60,deck+.93,v,1,.08,1,0x59656b,cylinder)}
 for(let i=0;i<=14;i++)f(46+2*i,deck+.55,22.2,.06,1.1,.06,steel);f(60,deck+1.08,22.2,28,.07,.09,steel);f(60,deck+.55,22.2,28,.8,.03,0x9cc3c4);
 for(let v=-12;v<20;v+=9)f(74,deck+.4,v+6.75,.7,.8,4.4,0x5f8a45);
 for(let i=0;i<3;i++)f(44.75,deck+.6,-17+1.2*i,.05,1.1,.05,steel);f(44.75,deck+1.1,-15.8,.08,.07,3.2,steel);
 {
  const [a,b,s,t]=[72,86,-32,-27],h=deck,H=deck+3.6;
  face(curtain,[a,h,t],[b,h,t],[b,H-.7,t],[a,H-.7,t]);face(curtain,[b,h,s],[a,h,s],[a,H,s],[b,H,s]);
  face(curtain,[a,h,s],[a,h,t],[a,H-.7,t],[a,H,s]);face(curtain,[b,h,t],[b,h,s],[b,H,s],[b,H-.7,t]);face(roofGlass,[a,H-.7,t],[b,H-.7,t],[b,H,s],[a,H,s]);
  f(79,(h+1.25),t+.05,2.6,2.5,.1,0x2a4a55)
 }

 // Glass pavilion above the library lounge: stone base, sloping glass sides and a tilted glass roof.
 const [a,b,s,t]=[23.4,46,-7.5,22.2],base=6.3;
 f(23.55,5.25,7.35,.5,2.1,29.7,stone);for(const [v,w] of [[-6.55,1.9],[21.4,1.6]])f(23.55,2,v,.5,6.6,w,stone);
 f((a+b)/2,2.4,t,b-a,7.8,.4,stone);f((a+b)/2,2.4,s,b-a,7.8,.4,stone);f(b-.1,2.4,7.35,.4,7.8,29.7,stone);
 {
  // The glass stands back from the road wall. T1 leaves room for the glass roof of the lounge inside.
  const T1=15.6,k=1.9,H=base+5.8,K=base+6.5,A=[[a,base,T1],[b,base,T1],[b,base,s],[a,base,s]],B=[[a+k,H,T1-k],[b-k,K,T1-k],[b-k,K,s+k],[a+k,H,s+k]];
  for(let i=0;i<4;i++){const j=(i+1)%4;face(curtain,A[i],A[j],B[j],B[i])}
  face(roofGlass,...B);
  for(let i=1;i<8;i++)f((a+b)/2,(H+K)/2+.05,T1-k-i*(T1-s-2*k)/8,b-a-2*k,.1,.1,0x47616a,cube,Math.atan2(K-H,b-a-2*k));
  f((a+b)/2,6.16,(T1+t)/2+.1,b-a,.2,t-T1+.2,0xdcd5c9);
  for(let i=0;i<=12;i++)f(a+.1+i*1.87,6.81,t,.06,1.1,.06,steel);f((a+b)/2,7.34,t,b-a,.07,.09,steel);f((a+b)/2,6.81,t,b-a,.8,.03,0x9cc3c4);
  for(let i=0;i<4;i++)f(a+.1,6.81,T1+.2+i*2.1,.06,1.1,.06,steel);f(a+.1,7.34,(T1+t)/2,.09,.07,t-T1,steel);f(a+.1,6.81,(T1+t)/2,.03,.8,t-T1,0x9cc3c4)
 }
 // Paved strip at the foot of the pavilion wall; it follows the gate road and covers the coarse edge of the ground mesh.
 f(39.6,4.13,23.35,29.6,.4,2.1,0xc9c2b6,cube,Math.atan(.0171));
 for(let u=21.75;u<25;u+=.5)f(u,height(...starXY(u,23.35))-starBase-.45,23,.52,1,2.8,0xc9c2b6);
 // Planted slope from the gallery roof down to the road, coloured from a clear patch of the main lawn.
 {
  const edge=[[-50.6,-44.5],[-46,-42.9],[-36.5,-39.4],[14.1,-20.8],[17.6,-20.1]],u1=-19.7,v0=-50.4,v1=17.5,rows=34,cols=9,pts=[],index=[],side=[];
  const outer=v=>{for(let i=1;i<edge.length;i++)if(v<=edge[i][0]){const [p,q]=edge[i-1],[r,s]=edge[i];return min(q+(s-q)*(v-p)/(r-p),u1-.35)}return u1-.35};
  const ground=(u,v)=>height(...starXY(u,v)),peak=v=>2.25-4.7*rise((back-v)/26),
   // The bank rises at up to 37 degrees; where the strip is too narrow, a retaining wall takes up the rest.
   roofY=(u,v)=>{const o=outer(v),g0=ground(o,v)+.4,top=max(peak(v),g0+.1),foot=max(g0,top-.75*(u1-o));return max(ground(u,v)+.3,foot+(top-foot)*(u-o)/(u1-o))};
  const q=new T.BufferGeometry(),P=[],UV=[];
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const v=v0+(v1-v0)*j/rows,o=outer(v),u=o+(u1-o)*i/cols,[x,z]=starXY(u,v);P.push(x,roofY(u,v),z);UV.push((265+.05*u)/1000,(250-.05*v)/1000);
   if(i&&j){const k=j*(cols+1)+i;index.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)}
  }
  q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('uv',new T.Float32BufferAttribute(UV,2));q.setIndex(index);q.computeVertexNormals();mesh(q,groundMaterial);
  const rel=(u,v,d=0)=>[u,roofY(u,v)-starBase+d,v],foot=(u,v)=>[u,ground(u,v)-starBase-2.5,v];
  for(let j=0;j<rows;j++){
   const p=v0+(v1-v0)*j/rows,r=v0+(v1-v0)*(j+1)/rows;
   face(pale,foot(outer(p),p),foot(outer(r),r),rel(outer(r),r,.3),rel(outer(p),p,.3));
   if(p< -16)face(pale,foot(u1+.05,p),foot(u1+.05,r),rel(u1,r,.05),rel(u1,p,.05))
  }
  face(pale,foot(outer(v0),v0),foot(u1,v0),rel(u1,v0,.1),rel(outer(v0),v0,.1))
 }
 for(const [m,{v,uv}] of lots){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.computeVertexNormals();mesh(q,m)}
 finishParts()
}
// Broad steps between stone cheeks and planting in front of the Graduate School of Education (roadview).
{
 const e=entries.find(q=>q.id===3643),f=frameAt(e.x,eduY,e.z,e.r);
 for(let i=0;i<15;i++)f(0,-(i+.5)*.1553-.17,9+(i+.5)*.4667,13.2,.4,.48,0xd9d4ca);
 f(0,-.06,4.6,13.2,.16,8.9,0xd3cdc2);f(0,-2.42,20.1,15,.14,8,0xb8694c);
 for(const s of [-1,1]){
  for(let i=0;i<8;i++){const h=.45-2.33*rise((i+.5)/8);f(s*6.9,h/2-1.6,8.5+(i+.5),.6,h+3.2,1.02,stone)}
  part(...[[s*6.9,12.5]].flatMap(([u,d])=>[e.x+e.c*u+e.s*d,eduY-.62,e.z-e.s*u+e.c*d]),8.7,.24,.86,0xe9e4da,e.r-PI/2,cube,-Math.atan2(2.33,8));
  for(let i=0;i<4;i++)f(s*(9+(i%2)*2.2),-.35-i*.42,9+i*2.3,1.9,1.15,1.7,i%2?0x4f7d38:0x5d8f42,crown);
 }
 finishParts()
}

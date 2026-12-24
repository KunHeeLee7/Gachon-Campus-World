// Freedom Plaza, compared with the campus VR (scene 03).
// Element order follows the photos. Bay counts, levels, widths and shop types are estimates.
// Shop frontage: u runs south from z=125, v runs from the shop wall into the plaza.
var shopDeck=false;
// The gate road and the B1 walk share plan coordinates. The main span and
// south branch meet the terrain at their ends. The roadside terrace overlooks the lower plaza.
const gateHalf=7,lookoutY=gateY,sideRoadX=-189.6,sideEnd=82;
function gateSurface(x,z){
 if(x<gateWest||x>gateEast)return '';
 if(abs(z-gateAxis(x))<gateHalf-.32)return 'road';
 if(abs(x-sideRoadX)<5.05&&z>66&&z<=sideEnd)return 'road';
 if(x> -243.55&&x< -211.6&&z>gateAxis(x)+6&&z<74.08)return 'lookout';
 return ''
}
function gateFloor(x,z){return gateY+(abs(z-gateAxis(x))>4.55?.085:0)}
// Fixed access-control islands and the booth are confined to road level.
const islands=[[-212,0,3.25,.78],[-212,3.65,3.25,.24],[-212,-3.65,3.25,.24]];
function gateFixture(x,z){
 return islands.some(([a,v,w,d])=>abs(x-a)<w+.23&&abs(z-gateAxis(x)-v)<d+.23)
}
function gateFoundation(x,z){
 return x> -211.2&&x< -195.65&&z>71.6&&z<92.2||abs(x-sideRoadX)<5.65&&z>=71&&z<=sideEnd||
  x>=gateWest&&x<=gateEast&&abs(z-gateAxis(x))<gateHalf+.3&&(x<gateWest+3.6||x>gateEast-3.6)
}
function gateAccess(x,z){
 if(p.deck&&gateFixture(x,z))return false;
 if(p.deck)return !!gateSurface(x,z)||(z>sideEnd&&abs(x-sideRoadX)<5.05)||
  ((x<gateWest||x>gateEast)&&abs(z-gateAxis(x))<gateHalf-.32);
 if((p.x<gateWest||p.x>gateEast||p.z>sideEnd)&&gateSurface(x,z)==='road')return true;
 if(gateFoundation(x,z))return false;
 return null
}
spots.push(['정문 지상도로',-202,gateAxis(-202),-226,gateAxis(-226)-2],
 ['프리덤광장 전망 통로',-231,74,-231,72.2]);
const deckRise=4.62;
function shopLocal(x,z){return [z-125,-209.18-x]}
function onShopStair(u,v){return u>4&&u<20.4&&v>5.95&&v<8.45}
function shopStair(u){return u>14.5?2*clamp((20.4-u)/5.9,0,1):u>10?2:2+2.62*clamp((10-u)/6,0,1)}
// The upper walkway lies above the arcade, so the current level is remembered.
function shopFloor(x,z,y){
 const [u,v]=shopLocal(x,z);
 if(onShopStair(u,v)){shopDeck=u<4.6;return -12.4+shopStair(u)}
 if(abs(u)>33.2||v< -.2||v>8.45)shopDeck=false;
 return shopDeck?-12.4+deckRise:y
}
function shopFree(x,z){
 const [u,v]=shopLocal(x,z),[a,b]=shopLocal(p.x,p.z),lane=v>6.42&&v<8.02;
 if(shopDeck){
  if(v<.5||abs(u)>32.7||abs(v-5.02)<.6&&abs(u+31-8*Math.round((u+31)/8))<.6)return false;
  return u<4?v<8.02:v<5.8||lane&&b>5.95
 }
 if(onShopStair(u,v))return lane&&(onShopStair(a,b)||a>=20.4);
 if(onShopStair(a,b))return lane&&u>=20.4;
 if(abs(u)>34||v>8.45)return true;
 if(v<.42)return false;
 const k=Math.round((u+31)/8),q=k<5?7.22:5.02;
 if(k>=0&&k<8&&abs(u+31-8*k)<.69&&abs(v-q)<.69)return false;
 return ![-20,-12,-3].some(t=>abs(u-t)<1.35&&abs(v-3.5)<1.2)
}
{
 const granite=0xcfc4b7,granite2=0xbdb2a5,rail=0xe8eeec,mint=0xb7d3ca,redwood=0x96705f,dark=0x2a3236;
 // Railings may slope; a frame's local x axis is the direction of travel.
 const railing=(f,u0,h0,u1,h1,v,glass=false)=>{
  const du=u1-u0,dh=h1-h0,L=hypot(du,dh),a=Math.atan2(dh,du),n=max(1,Math.round(abs(du)/(glass?1.5:.17)));
  const c=(u0+u1)/2,h=(h0+h1)/2;
  f(c,h+1.12,v,L+.04,.075,.095,mint,cube,a);
  if(glass==='clear'){
   f(c,h+.15,v,L,.045,.055,rail,cube,a);
  }
  else if(glass)f(c,h+.6,v,L,.86,.03,0xa9d2cd,cube,a);
  else{f(c,h+.14,v,L,.045,.05,rail,cube,a);f(c,h+.98,v,L,.04,.045,rail,cube,a)}
  for(let i=0;i<=n;i++){
   const t=i/n,post=glass||i%11===0||i===n;
   f(u0+du*t,h0+dh*t+(post?.56:.55),v,post?.065:.026,post?1.12:.84,post?.065:.026,rail)
  }
 };
 const band=(f,u0,h0,u1,h1,v,H=1.42,d=.24,c=granite)=>{
  const du=u1-u0,dh=h1-h0,a=Math.atan2(dh,du);
  f((u0+u1)/2,(h0+h1)/2+.13-H/2,v,hypot(du,dh)+(dh?.1:0),H*cos(a),d,c,cube,a);
  if(!dh)for(let q=Math.ceil(u0/1.5)*1.5;q<u1;q+=1.5)f(q,h0+.13-H/2,v+d/2,.018,H,.012,0x91857a)
 };
 // Shopfront image: lit interior behind mullions.
 const shopfront=(seed,w,h)=>{
  const c=canvas(512,256);let n=seed*911+7;const v=()=>((n=n*16807%2147483647)/2147483647);
  const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#59615f');g.addColorStop(.35,'#a59c88');g.addColorStop(1,'#4d4a45');c.fillStyle=g;c.fillRect(0,0,512,256);
  for(let j=0;j<4;j++)for(let i=0;i<34;i++){c.fillStyle='hsl('+Math.round(v()*360)+' 20% '+Math.round(36+30*v())+'%)';const b=12+22*v();c.fillRect(i*15+4,96+j*38-b,11,b)}
  c.fillStyle='#fff6da';for(let i=0;i<7;i++)c.fillRect(28+i*70,22+6*(i%2),38,5);
  c.fillStyle='rgba(40,70,78,.36)';c.fillRect(0,0,512,256);
  c.fillStyle='#d9dddb';for(let i=0;i<=5;i++)c.fillRect(min(506,i*102),0,6,256);c.fillRect(0,58,512,6);c.fillRect(0,248,512,8);
  return new T.MeshBasicMaterial({map:tex(c)})
 };
 const shops=[1,2,3].map(k=>shopfront(k));
 const store=(x,z,r,w,k,name)=>{
  const o=mesh(new T.PlaneGeometry(w,2.75),shops[k%3],x,-12.4+1.42,z,false);o.rotation.y=r;
  sign(name,x+.07*sin(r),-12.4+3.2,z+.07*cos(r),min(4.6,w),r,'#fff3da','#28343a')
 };

 plazaPavers(35,66,-226.5,-12.37,133,0,true);
 // Bronze-blue floor plaque set in a dark band, and the slot drains.
 {
  const c=canvas(512,768);c.fillStyle='#4d78a8';c.fillRect(0,0,512,768);
  let n=53;const v=()=>((n=n*16807%2147483647)/2147483647);
  for(let i=0;i<420;i++){c.fillStyle=i%3?'rgba(120,136,146,.28)':'rgba(38,98,190,.3)';c.beginPath();c.ellipse(v()*512,v()*768,8+v()*46,5+v()*22,v()*3,0,TAU);c.fill()}
  c.strokeStyle='#59666c';c.lineWidth=14;c.strokeRect(7,7,498,754);
  c.fillStyle='#27323b';c.textAlign='center';c.font='800 78px Arial, sans-serif';c.fillText('Freedom',256,125);c.fillText('Plaza',256,210);
  c.fillRect(70,262,372,5);c.font='600 42px Arial, sans-serif';
  ['Think Freely','And Dream Big','To Change The World'].forEach((s,i)=>c.fillText(s,256,350+i*62));
  mesh(new T.PlaneGeometry(1.6,2.4).rotateX(-PI/2),new T.MeshLambertMaterial({map:tex(c)}),-230.4,-12.352,127.5,false);
  for(const [x,z] of [[-224,118],[-224,140],[-236.8,121],[-217.6,133],[-230.4,146]]){
   part(x,-12.362,z,.2,.02,5.6,0x4a4f52);part(x,-12.356,z,.1,.02,5.4,0x6d4038)
  }
 }

 // Shops: an arcade, a public stair up to the second level and sloping parapets above.
 const f=frameAt(-209.18,-12.4,125,-PI/2);
 f(0,6.4,-1.9,66,13.1,3.4,granite2);
 const names=['서점','편의점','중화요리','음식점','음식점','화장품','카페','카페'];
 for(let i=0;i<8;i++){
  const u=-28.9+i*8.25;
  store(-209.36,125+u,-PI/2,5.9,i,names[i]);
  const o=mesh(new T.PlaneGeometry(6.3,2.3),shops[(i+1)%3],-209.36,-12.4+6.1,125+u,false);o.rotation.y=-PI/2
 }
 sign('문구 · 팬시',-209.45,-4.75,137,3.6,-PI/2,'#ffffff','#2b2f55');
 sign('복사 · 제본 · 출력',-209.45,-.6,123,4.4,-PI/2,'#ffffff','#5a4a86');
 for(let k=0;k<8;k++){
  const u=-31+8*k;
  f(u,1.8,k<5?7.22:5.02,.37,3.6,.37,white,cylinder);f(u,6.2,5.02,.31,3.2,.31,white,cylinder);
  if(k<5)f(u,10.2,2.4,.29,2.8,.29,white,cylinder);else f(u,10.4,6.9,.33,3.2,.33,white,cylinder)
 }
 // Level two.
 f(-14.5,4.32,4.05,37,.6,8.5,granite2);f(18.5,4.32,2.9,29,.6,6.2,granite2);
 band(f,-33,4.62,4,4.62,8.3);band(f,4,4.62,33,4.62,6.02);
 railing(f,-33,4.75,4,4.75,8.24);railing(f,4,4.75,33,4.75,6.02);
 // Stair flights: solid below the landing, open below the upper flight.
 for(let i=0;i<12;i++){const h=(i+1)*2/12;f(20.4-(i+.5)*5.9/12,h/2,7.2,.5,h,2.2,i%2?0xaaa197:0xb3aaa0)}
 f(12.25,1,7.2,4.5,2,2.2,0xaea59b);
 for(let i=0;i<16;i++){const h=2+(i+1)*2.62/16;f(10-(i+.5)*6/16,h-.2,7.2,.385,.4,2.2,i%2?0xaaa197:0xb3aaa0)}
 for(const v of [6.1,8.3]){
  band(f,14.5,2,20.4,0,v,.62);band(f,10,2,14.5,2,v,2.1);band(f,4,4.62,10,2,v,1.42);
  railing(f,14.5,2.12,20.4,.12,v);railing(f,10,2.12,14.5,2.12,v);railing(f,4,4.75,10,2.12,v)
 }
 // Level three, then a sloping parapet rising south to the roof terrace.
 f(-15.5,8.53,3.6,35,.6,7.6,granite2);f(17.5,8.53,2.9,31,.6,6.2,granite2);
 band(f,-33,8.83,2,8.83,7.4);band(f,2,8.83,33,8.83,6.02);
 railing(f,-33,8.96,2,8.96,7.36);railing(f,2,8.96,33,8.96,6.02);
 band(f,2,8.83,14,13.05,7.4,1.5);band(f,2,8.83,14,13.05,6.9,.5,1.2,granite2);railing(f,2,8.96,14,13.18,7.4);
 f(-9.5,12.75,1.1,47,.6,4,granite2);f(23.5,12.75,3.5,19,.6,8.2,granite2);
 band(f,-33,13.05,14,13.05,3.1,2.35);band(f,14,13.05,33,13.05,7.6);
 railing(f,-33,13.18,14,13.18,3.1,true);railing(f,14,13.18,33,13.18,7.6,true);
 for(let i=0;i<5;i++){const u=-28+i*8.6;f(u,12.1,3.24,4.6,.75,.05,0x4d5355);for(let j=0;j<5;j++)f(u,11.8+j*.15,3.28,4.6,.045,.05,0x8b9190)}
 for(const u of [-32.95,32.95]){
  const g=frameAt(-209.18,-12.4,125+u,PI);
  railing(g,0,4.75,u<0?8.2:6,4.75,0);railing(g,0,8.96,u<0?7.3:6,8.96,0)
 }
 // Picnic tables below the arcade.
 for(const u of [-20,-12,-3]){
  f(u,.74,3.5,1.9,.06,.72,0x8a5236);
  for(const s of [-1,1])f(u,.44,3.5+s*.68,1.9,.05,.28,0x8a5236);
  for(const s of [-.7,.7]){f(u+s,.36,3.5,.06,.72,.06,rail);f(u+s,.39,3.5,.05,.05,1.5,rail);f(u+s,.03,3.5,.06,.05,1.3,rail)}
 }

 // North stairs: a grey side flight, a stone divider and wide red-brown steps.
 const g=frameAt(-226,-12.4,100,PI/2);
 for(let j=0;j<40;j++){
  const z=99.7-j*.6,h=(j+1)*.155;
  part(-222.1,-12.4+h-.25,z,21.4,.53,.606,redwood);part(-222.1,-12.4+h+.01,z+.285,21.4,.05,.045,0xc0a99b);
  part(-222.1,-12.4+h+.012,z,2.5,.03,.6,0xc7b8ab);
  part(-235.7,-12.4+h-.25,z,5.8,.53,.606,0xaaa59c);part(-235.7,-12.4+h+.01,z+.285,5.8,.04,.05,0x7f7b75)
 }
 band(g,.1,.25,24,6.4,-6.8,.95,.42);
 railing(g,.1,.38,24,6.53,-6.8);railing(g,.1,.12,24,6.3,-12.6);
 part(-232.8,-11.95,100.05,.5,.9,.4,granite);
 // Wall between the stairs and the shop block.
 part(-208.3,-5.87,81,5.9,13.05,22,granite);
 for(let z=71;z<92;z+=1.5)part(-211.26,-5.9,z,.012,13,.018,0x91857a);
 railing(frameAt(-211.1,-12.4,92,PI/2),0,13.18,22,13.18,0,true);
 // The VR view from B3 shows a stone fascia on columns and a recessed screen.
 part(-227.7,gateY-.58,74.25,33.2,1.4,.38,granite2);
 for(const x of [-240,-231.5,-220.3,-213.5])part(x,(starBase+gateY)/2,72.2,.38,gateY-starBase,.38,white,cylinder);
 part(-227.7,gateY-.62,74.48,6.9,1.55,.15,dark);
 part(-227.7,gateY-.62,74.57,6.55,1.34,.04,0x15202a);
 for(let x=-244;x<-211;x+=1.5)part(x,gateY-.58,74.45,.022,1.4,.03,0x908b83);

 // South wing: colonnade and two galleries around the station passage.
 const s=frameAt(-226.5,-12.4,160,PI);
 for(const x of [-241.5,-233.6,-218.6,-211.4])part(x,-6,160.6,.42,12.9,.42,white,cylinder);
 for(const [h,H] of [[4.62,1.05],[8.83,1.3],[13.05,1.5]]){
  s(0,h-.3,-3.6,35,.6,7.2,granite2);band(s,-17.5,h,17.5,h,0,H);
  if(h<13)railing(s,-17.5,h+.13,17.5,h+.13,0)
 }
 for(const [x,w] of [[-237.9,12.4],[-214.8,11.8]]){
  part(x,-10.4,167.1,w,4,.4,granite2);
  for(const d of [-1,1])store(x+d*2.9,166.86,PI,4.7,d+2,'카페')
 }
 part(-226.5,-3.6,167.1,35,9.6,.4,granite);
 for(let i=0;i<19;i++){part(-242.6+i*1.8,-5.1,166.86,.62,1.9,.08,0x42545d);if(i%2)part(-242.6+i*1.8,-1.1,166.86,2.5,2.2,.08,0x3a4c52)}
 part(-226.5,8.6,164,35,15.9,7.6,granite);
 for(let j=0;j<4;j++)for(let i=0;i<9;i++){
  const x=-242+i*3.9;if(i===6)continue;
  part(x,3.4+j*3.5,160.17,2.1,1.5,.1,0x50707f);part(x,3.4+j*3.5,160.1,2.1,.06,.06,rail)
 }
 part(-218.6,8.8,160.16,3.3,13.4,.12,0x2f6785);
 for(let j=0;j<8;j++)part(-218.6,2.6+j*1.7,160.08,3.3,.05,.05,0x8fb0bd);
 sign('수인분당선    가천대역   ↓',-226,-8.2,159.84,5.6,PI,'#ffffff','#165979');
 finishParts()

// Road alignment follows the gate and service-road nodes. Separate soffit,
// kerbs, paving and rails leave the north-south pedestrian route open below.
{
 const tile=0xb57253,edge=0xe5e1d8,asphalt=0x505964,metal=0x516572;
 const strip=(a,b,v0,v1,y,c)=>{
  const z=gateAxis(a),q=gateAxis(b);
  const verts=[a,y,z+v0,a,y,z+v1,b,y,q+v1,a,y,z+v0,b,y,q+v1,b,y,q+v0];
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.computeVertexNormals();mesh(geo,mat(c))
 };
 const beam=(a,b,v,h,H,D,c)=>{
  const dz=gateAxis(b)-gateAxis(a);
  part((a+b)/2,gateY+h,(gateAxis(a)+gateAxis(b))/2+v,hypot(b-a,dz)+.015,H,D,c,-Math.atan2(dz,b-a))
 };
 const nodes=[gateWest,-244,-221.6,-218,-214,-211.2,sideRoadX-5.4,-192.9,sideRoadX+5.4,gateEast];
 for(let i=1;i<nodes.length;i++){
  const a=nodes[i-1],b=nodes[i];
  const terrace=a>=-244&&b<=-211.2;
  strip(a,b,-7,7,-.48+gateY,0xb0aaa2);
  if(terrace){
   const za=gateAxis(a)+7,zb=gateAxis(b)+7;
   for(const [h,c] of [[.085,0xdbcdbd],[-.48,0xbbb5a8]]){
    const y=gateY+h,g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([a,y,za,a,y,74.4,b,y,74.4,a,y,za,b,y,74.4,b,y,zb],3));g.computeVertexNormals();mesh(g,mat(c))
   }
  }
  strip(a,b,-4.55,4.55,gateY,asphalt);
  for(const side of [-1,1]){
   strip(a,b,side*4.55,side*7,gateY+.085,tile);
   if(b<=sideRoadX-5.4||a>=sideRoadX+5.4)beam(a,b,side*.12,.012,.012,.09,0xffcc52);
   if(side<0)beam(a,b,-5.7,.1,.02,.27,0xe6b440);
   if(side===1&&a>=sideRoadX-5.4&&b<=sideRoadX+5.4)continue;
   beam(a,b,side*7,-.2,.59,.14,edge);
   beam(a,b,side*4.55,.03,.12,.19,edge);
   beam(a,b,side*4.24,.012,.012,.1,white);
   if(side===1&&terrace)continue;
   beam(a,b,side*6.92,1.18,.09,.11,metal);
   beam(a,b,side*6.92,.62,1.01,.06,0xb3d6ce);
   const count=Math.ceil((b-a)/1.55);
   for(let j=0;j<=count;j++){
    const x=a+(b-a)*j/count;
    part(x,gateY+.62,gateAxis(x)+side*6.92,.07,1.12,.07,metal)
   }
  }
 }
 // The glazed corner visible across the south turn in Roadview. Its outside
 // face follows the side road. Keep the open B1 route west of the stair wall.
 const skin=new T.MeshStandardMaterial({map:towerPanes(false),envMap:reflections,metalness:.55,roughness:.21,side:T.DoubleSide});
 const shell=(x,z,w,h,r)=>{
  const pane=mesh(new T.PlaneGeometry(w,h),skin,x,gateY+h/2,z);
  pane.rotation.y=r;
 };
 const top=16.8;
 part(-203.5,gateY+top/2-2,81.9,14.7,top+4,19.8,0x284c58);
 shell(-203.5,71.94,14.8,top,PI);
 shell(-196.08,81.9,19.9,top,PI/2);
 shell(-210.92,81.9,19.9,top,-PI/2);
 shell(-203.5,91.86,14.8,top,0);
 for(let i=0;i<=8;i++){
  part(-210.9+i*1.85,gateY+top/2,71.86,.055,top,.12,0x274451);
  part(-196,gateY+top/2,72+i*2.475,.12,top,.055,0x274451)
 }
 for(let i=1;i<=4;i++){
  part(-203.5,gateY+i*top/4,71.84,14.9,.12,.14,0x334d53);
  part(-195.96,gateY+i*top/4,81.9,.12,.12,19.9,0x334d53)
 }
 // Service-road junction above the east edge of the passage (map way 3581).
 part(sideRoadX,gateY-2.1,76,10.8,4.16,12,edge);
 part(sideRoadX,gateY+.015,74.6,7.4,.18,14.8,asphalt);
 for(const s of [-1,1]){
  const x=sideRoadX+s*5.4,z=gateAxis(x)+7;
  part(sideRoadX+s*4.55,gateY+.04,75.5,1.7,.17,13,tile);
  part(sideRoadX+s*3.4,gateY+.115,76,.11,.01,12,white);
  railing(frameAt(x,gateY,z,-PI/2),0,0,sideEnd-z,0,0)
 }
 for(const x of [gateWest+1.6,gateEast-1.6])part(x,gateY-2.3,gateAxis(x),3.3,4.45,14.1,tile);
 for(const x of [-239,-232,-225,-218,-211,-204,-197,-190,-184]){
  part(x,gateY-.61,gateAxis(x),.36,.28,13.95,edge);
  for(const s of [-1,1])part(x,gateY-.763,gateAxis(x)+s*3,.2,.04,2.4,0xfff4d9)
 }
 for(const x of [-241,-240,-239,-238,-237,-236,-235,-234])part(x,gateY+.02,53.3,.55,.02,8.2,white);
 // Two pedestrian crossings at the T-junction, and a glass parapet around the overlook.
 for(let i=0;i<10;i++){
  part(-181.6,gateY+.035,60.9+i*.91,3.2,.025,.51,white);
  part(sideRoadX-3.35+i*.75,gateY+.14,72.5,.42,.025,3,white)
 }
 const glazing=new T.MeshStandardMaterial({color:0x9fd6cf,transparent:true,opacity:.38,depthWrite:false});
 const guard=(x,z,L,r)=>{
  const f=frameAt(x,gateY,z,r);
  f(L/2,1.23,0,L,.08,.1,metal);f(L/2,.16,0,L,.15,.15,edge);
  box(x+cos(r)*L/2,gateY+.7,z-sin(r)*L/2,L,1,.045,glazing,r);
  const n=Math.ceil(L/1.65);
  for(let i=0;i<=n;i++)f(L*i/n,.69,0,.055,1.11,.055,metal)
 };
 guard(-244,74.4,32.8,0);
 for(const x of [-244,-211.2])guard(x,74.4,74.4-gateAxis(x)-7,PI/2);
 // Access booth, raised barrier arms and curb islands visible in the gate approach.
 const angle=-Math.atan(10.7/28.7),kiosk=frameAt(-212,gateY,gateAxis(-212),angle);
 for(const [,v] of islands){
  const d=v*cos(angle);
  kiosk(0,.1,d,6.82,.2,v?.46:1.46,0x42835b);
  kiosk(-2.3,.76,d,.4,1.27,.36,0xcb322d);
  kiosk(-2.3,1.13,d,.42,.21,.39,0x272f34);
  kiosk(-2.3,2.39,d,.08,2,.07,0xf5e5d7)
 }
 kiosk(0,1.23,0,2.65,2.2,1.38,0xb82d32);
 kiosk(0,1.55,0,2.69,.89,1.42,0x233f4b);
 for(const u of [-1.26,0,1.26])kiosk(u,1.56,0,.09,1,1.46,0xbf292c);
 kiosk(0,2.39,0,2.85,.19,1.58,0xe04235);
 plazaPavers(41,33,-221.5,-6.17,57.5,0);
 for(const x of [-232,-220]){
  part(x,-6.158,57.5,.33,.012,33,0x928c81);
  for(let z=42;z<73;z+=2)part(x,-6.15,z,.28,.012,.8,0xdbc17b)
 }
 finishParts()
}
}

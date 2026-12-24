// Central library, first floor. Room order follows the library's 1F guide map and the campus VR (scene 12);
// the porch follows the VR exterior photos. Sizes, furniture counts and the hall proportions are estimates.
let centralDoor=null;
const centralLocal=(x,z)=>centralDoor&&abs(x-centralDoor.x)<45&&abs(z-centralDoor.z)<45?entryLocal(centralDoor,x,z):null;
// Porch and steps stand above the sloping forecourt.
const centralRamp=[3.3,12];
let centralRampFoot=0;
function centralFloor(x,z,y){
 const q=centralLocal(x,z);if(!q)return y;
 const [u,d]=q,top=centralDoor.y+.09,[a,b]=centralRamp;
 if(u>8.1&&u<10.5&&d>a&&d<b)return top+(centralRampFoot-top)*(d-a)/(b-a);
 if(u< -11||u>11||d<0||d>5.6)return y;
 return d<3.4?top:top+(y-top)*clamp((d-3.4)/2.2,0,1)
}
function centralFree(x,z){
 const q=centralLocal(x,z);if(!q)return true;
 const [u,d]=q;
 if(d>.24&&hypot((u-10)/5.15,(d+3)/5.6)<1||hypot(u+8.9,d-.2)<3.5)return false;
 if(u<-11.5&&u>-20.3&&d>-5.5&&d<4.3)return false;
 if(abs(u-10.35)<.3&&d>1.5&&d<12||abs(u-8.05)<.3&&d>3.7&&d<12)return false;
 return ![[-9.5,10.5],[-9.5,14]].some(([a,b])=>abs(u-a)<1.35&&abs(d-b)<1.25)
}
function centralHall(e,label){
 centralDoor=e;
 const {w,depth:D,group,y,x:X0,z:Z0,c:C,s:S}=e,{put,within,wall,kit,lit,tube,plane,finish}=interiorKit(group);
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const granite=0xb39d87,granite2=0xa48c78,pale=0xd8d1c5,steelC=0xb9bdbe,bronze=0x9c7f63,ink=0x1f2427,maple=0xe6cfa2,legs=0x9a9fa3,white=0xe9e9e5,orange=0xb9772f;
 const F=-7,L=-9.8,R=9.4,N=-9.9,B=-26,low=3.2,top=8.7;
 let seed=3644;const noise=()=>((seed=seed*16807%2147483647)/2147483647);

 // ---- Porch: rusticated round walls, lintel, steps, ramp and brick forecourt.
 {
  const c=canvas(1024,256);c.fillStyle='#a79f93';c.fillRect(0,0,1024,256);
  for(let j=0;j<8;j++)for(let i=-1;i<16;i++){
   const x=i*64+(j%2)*32,v=Math.round(196+noise()*34),g=c.createRadialGradient(x+26,j*32+11,2,x+32,j*32+16,38);
   g.addColorStop(0,'rgb('+(v+14)+','+(v+8)+','+(v-3)+')');g.addColorStop(1,'rgb('+(v-38)+','+(v-46)+','+(v-58)+')');c.fillStyle=g;c.fillRect(x+1.5,j*32+1.5,61,29)
  }
  const face=(rx,rz,x,z,n)=>{
   const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,1);
   const o=plane(new T.CylinderGeometry(1,1,1,56,1,true,-PI/2,PI),new T.MeshLambertMaterial({map:t}));o.scale.set(rx,4.7,rz);o.position.set(x,2,z);o.castShadow=true;
   put('wall',new T.CylinderGeometry(1,1,1,56,1,false,-PI/2,PI),x,4.44,z,rx+.1,.26,rz+.1,pale)
  };
  face(4.8,5.3,10,-3,1.1);face(3.1,3.2,-8.9,.2,.75);
  const flat=(x,z,W,H,h,r)=>{const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(W/8,H/4.7);const o=plane(new T.PlaneGeometry(W,H),new T.MeshLambertMaterial({map:t}));o.position.set(x,h,z);o.rotation.y=r};
  flat(-12,-2.1,4.7,4.7,2,-PI/2);flat(14.8,-3.7,1.5,4.7,2,PI/2);
  // Lintel and flat roof over the doors.
  wall(0,4.05,.05,11.8,1.1,.6,0xcfc6b8);wall(1.4,4.5,-2.3,26.4,.18,4.6,0xc2bcb1);
  for(let i=0;i<12;i++)wall(-5.4+i*.98,4.05,.36,.02,1.08,.02,0x9f968a);
  label('중 앙 도 서 관',0,4.02,.38,4.2,'#4a4640');
  for(const s of [-1,1])wall(s*5.5,1.8,-.1,.7,3.6,.9,0xcfc6b8);
  // Porch slab and five steps.
  wall(0,-.33,1.75,22,.84,3.5,0xc9c4ba);
  for(let i=0;i<5;i++)wall(-1.6,-.12-(i+1)*.2-.2,3.62+i*.44,18.6,.6,.46,i%2?0xbdb8ae:0xc6c1b7);
  // Ramp along the right side with steel rails.
  {
   const [a,b]=centralRamp,foot=height(X0+C*9.2+S*b,Z0-S*9.2+C*b)-y+.1,run=b-a,fall=.09-foot,slope=Math.atan2(fall,run),len=hypot(run,fall),at=d=>.09-fall*(d-a)/run;
   centralRampFoot=y+foot-.07;
   put('wall',cube,9.2,at((a+b)/2)-.15,(a+b)/2,1.9,.3,len,0xc6c1b7,0,slope);wall(9.2,at((a+b)/2)-1.1,(a+b)/2-1.4,1.7,1.6,run-3,0xb3aea4);
   for(const x of [8.2,10.2]){
    for(let i=0;i<=6;i++){const d=a+.1+i*(run-.2)/6;kit(x,at(d)+.5,d,.05,1,.05,steelC)}
    for(const k of [.55,.98])kit(x,at((a+b)/2)+k,(a+b)/2,.045,.045,len,steelC,slope)
   }
  }
  // Broad stair between the porch and the west wing.
  for(let i=0;i<18;i++)wall(-16.1,-.6+i*.09,3.5-i*.42,7.6,1.2+i*.18,.44,i%2?0xbab5ab:0xc6c1b7);
  // Brick court draped over the slope.
  const nu=18,nd=16,g=new T.PlaneGeometry(1,1,nu,nd),q=g.attributes.position,uv=g.attributes.uv;
  for(let i=0;i<q.count;i++){
   const u=-14+(q.getX(i)+.5)*30,d=5.2+(.5-q.getY(i))*19;
   q.setXYZ(i,u,height(X0+C*u+S*d,Z0-S*u+C*d)-y+.13,d);uv.setXY(i,u/3.2,d/3.2)
  }
  g.computeVertexNormals();
  const k=canvas(256);k.fillStyle='#a99a8c';k.fillRect(0,0,256,256);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){const v=noise();k.fillStyle='rgb('+Math.round(176+v*34)+','+Math.round(146+v*30)+','+Math.round(126+v*28)+')';k.fillRect(i*32+(j%2)*16+1,j*16+1,30,14)}
  const t=tex(k);t.wrapS=t.wrapT=T.RepeatWrapping;const court=plane(g,new T.MeshLambertMaterial({map:t,side:T.DoubleSide}));court.receiveShadow=true;
  for(const d of [10.5,14]){
   const h=height(X0+C*-9.5+S*d,Z0-S*-9.5+C*d)-y+.13;
   kit(-9.5,h+.74,d,2.1,.07,.75,0x7d4a30);for(const s of [-1,1]){kit(-9.5,h+.43,d+s*.72,2.1,.06,.3,0x7d4a30);kit(-9.5+s*.75,h+.36,d,.08,.7,1.4,0x5e3824)}
  }
 }
 // Granite frames on the main front, and the nearly blank west wing.
 {
  const run=(u0,d0,u1,d1,draw)=>within((u0+u1)/2,(d0+d1)/2,-Math.atan2(d1-d0,u1-u0),()=>draw(hypot(u1-u0,d1-d0)));
  run(6.8,-4.4,36.4,-2.8,W=>{
   for(let i=0;i<=8;i++)wall(-W/2+i*W/8,8,.3,.7,18,.75,pale);
   for(let i=0;i<=4;i++)wall(0,.3+i*4.1,.26,W,1.15,.62,0xd2cabd);wall(0,16.4,.3,W+.6,1.1,.8,pale)
  });
  run(-11.6,-4.5,6.8,-4.45,W=>{for(const h of [5,8.6,12.7])wall(0,h,.24,W,1,.55,0xd2cabd);wall(0,16.4,.3,W,1.1,.8,pale);for(let i=0;i<=5;i++)wall(-W/2+i*W/5,10.6,.3,.7,12.5,.7,pale)});
  for(const q of [[-25.5,2,-20,-5],[-34.3,1.5,-25.5,2]])run(...q,W=>{
   wall(0,7.7,.1,W+.1,18.5,.3,pale);for(let i=1;i<18;i++)wall(0,-1.4+i,.26,W,.02,.02,0xaaa294);
   for(let i=0;i<4;i++){wall(W*.12,3+i*3.8,.28,.75,1.25,.04,0x39535a)}
  })
 }

 // ---- Interior shell.
 {
  const c=canvas(1024);
  for(let j=0;j<12;j++)for(let i=0;i<12;i++){
   const v=noise()*16,band=i%6===0||j%6===0,red=(i%6===3||i%6===4)&&(j%6===3||j%6===4)&&(i+j<16)&&i>5;
   c.fillStyle=red?'#6b3f38':band?'rgb('+(178+v)+','+(158+v)+','+(143+v)+')':'rgb('+(166+v)+','+(166+v)+','+(163+v)+')';c.fillRect(i*85.33,j*85.33,84.3,84.3)
  }
  for(let i=0;i<60000;i++){c.fillStyle=i%2?'#3a383426':'#ffffff30';c.fillRect(noise()*1024,noise()*1024,1.6,1.6)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/10.8,D/10.8);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:.3,metalness:.06,envMap:reflections,envMapIntensity:.35})).position.set(0,.117,-D/2)
 }
 // Lobby between the doors and the hall.
 for(const s of [-1,1]){
  wall(s*5.3,1.7,F/2,.2,3.4,-F,pale);solid(s*9.2,F/2,7.9,-F);
  for(let i=0;i<=3;i++)kit(s*(1.98+i*1.08),1.75,0,.08,3.5,.12,steelC);
  put('glass',cube,s*3.6,1.75,0,3.2,3.4,.04,0x8fb9b4);for(const h of [.18,2.5,3.45])kit(s*3.6,h,0,3.3,.08,.1,steelC);
  kit(s*4.6,.85,-2.6,.6,1.45,1.6,s<0?0x7c868b:0xd8d8d2);solid(s*4.6,-2.6,.7,1.7)
 }
 wall(0,3.32,F/2,10.6,.2,-F,0xdcdad3);lit(0,3.215,F/2,10.6,.01,-F,0xbfbcb3);for(const x of [-2.6,2.6])for(const z of [-1.8,-4.8])lit(x,3.2,z,1.3,.03,.16);
 for(let i=0;i<6;i++){
  const x=-3.4+i*1.36;kit(x,.6,-5.5,.24,.98,1.3,0xd5d8d8);kit(x,1.1,-5.5,.27,.05,1.36,ink);kit(x,.98,-4.83,.2,.18,.05,ink);
  lit(x,.86,-6.17,.12,.12,.02,i<3?0x57d46a:0xe23b35);solid(x,-5.5,.27,1.36)
 }
 for(const s of [-1,1]){put('glass',cube,s*4.36,.65,-5.5,1.6,1,.04,0x9fd0c6);kit(s*4.36,1.18,-5.5,1.7,.05,.07,steelC);solid(s*4.4,-5.5,1.75,.2)}
 label('가천대학교',0,2.95,F-.06,2.6,'#ffffff','#20304f').rotation.y=PI;

 // Perimeter, gallery floor and granite parapet with teal etched glass.
 for(const s of [-1,1]){wall(s*(w-.08),top/2,(F-D)/2,.2,top,D+F,granite);wall(s*9.2,top/2,F,7.8,top,.2,granite)}
 wall(0,top/2,-D+.08,2*w,top,.2,granite);wall(0,6,F,10.7,5.4,.2,pale);
 const strip=(x,z,W,Z)=>{wall(x,low+.1,z,W,.2,Z,0xd9d6cd);lit(x,low-.005,z,W,.01,Z,0xbfbcb3);wall(x,4.5,z,W,.12,Z,0x9b958b)};
 strip(0,(F+N)/2,2*w,F-N);strip(0,(B-D)/2,2*w,D+B);strip((L-w)/2,(N+B)/2,w+L,N-B);strip((R+w)/2,(N+B)/2,w-R,N-B);
 const wheat=canvas(384,256);
 wheat.fillStyle='rgba(112,160,148,.74)';wheat.fillRect(0,0,384,256);
 for(const [x,h] of [[70,210],[150,140],[215,225],[290,150],[345,185]]){
  wheat.strokeStyle=wheat.fillStyle='rgba(36,84,78,.62)';wheat.lineWidth=3;wheat.beginPath();wheat.moveTo(x,256);wheat.lineTo(x,256-h);wheat.stroke();
  for(let i=0;i<7;i++)for(const s of [-1,1]){wheat.beginPath();wheat.ellipse(x+s*10,256-h+i*13,5,12,s*.5,0,TAU);wheat.fill()}
 }
 // r turns the front of the panel toward the hall centre.
 function balcony(x,z,W,r){
  within(x,z,r,()=>{
   wall(0,3.95,0,W,1.35,.26,granite2);wall(0,4.65,0,W,.07,.34,bronze);wall(0,3.28,.02,W,.06,.3,0x5d5148);
   for(let i=0;i<Math.floor(W/.75);i++)wall(-W/2+.4+i*.75,3.98,.15,.09,.85,.06,0xb99a80);
   const n=Math.round(W/1.6);
   for(let i=0;i<=n;i++)kit(-W/2+i*W/n,5.2,0,.06,1.15,.06,bronze);
   kit(0,5.76,0,W,.08,.1,bronze)
  });
  const t=tex(wheat);t.wrapS=T.RepeatWrapping;t.repeat.set(Math.round(W/1.6),1);
  const o=plane(new T.PlaneGeometry(W,1.02),new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false}));o.position.set(x,5.21,z);o.rotation.y=r
 }
 balcony((L+R)/2,N,R-L,PI);balcony((L+R)/2,B,R-L,0);balcony(R,(N+B)/2,N-B,-PI/2);balcony(L,(-15.6+B)/2,-15.6-B,PI/2);balcony(L,-11.8,3.8,PI/2);
 for(const [x,z] of [[-10.6,-11.4],[-10.6,-18.5],[-10.6,-25.4],[10.3,-11.6],[10.3,-18.6],[10.3,-25.4],[-3,-26.9],[4,-26.9],[4,-9],[-3,-9]])put('wall',cylinder,x,6.6,z,.36,4.2,.36,white);
 for(const s of [-1,1])for(let i=0;i<6;i++){kit(s*(w-.22),6.6,-9.6-i*3.4,.05,2.2,2.8,0x2f5552)}
 for(let i=0;i<7;i++)kit(-10.5+i*3.5,6.6,-D+.22,2.9,2.2,.05,0x2f5552);

 // Upper ceiling with a stepped coffer roof.
 {
  const cell=1.62,cx=(L+R)/2,cz=(N+B)/2,A=4*cell,E=2.5*cell,G=2.5*cell,H=3.5*cell,tan=0xc7a67d;
  const roof=(x0,x1,z0,z1)=>{wall((x0+x1)/2,top+.06,(z0+z1)/2,x1-x0,.16,z1-z0,0xdedcd6);lit((x0+x1)/2,top-.025,(z0+z1)/2,x1-x0,.01,z1-z0,0xc4c3bd)};
  roof(-w,cx-A,-D,F);roof(cx+A,w,-D,F);roof(cx-A,cx+A,cz+H,F);roof(cx-A,cx+A,-D,cz-H);
  for(const s of [-1,1])for(const t of [-1,1]){const a=[cx+s*G,cx+s*A].sort((p,q)=>p-q),b=[cz+t*E,cz+t*H].sort((p,q)=>p-q);roof(a[0],a[1],b[0],b[1])}
  const open=(i,j)=>i>=0&&i<8&&j>=0&&j<7&&(j>0&&j<6||i>1&&i<6);
  for(let j=0;j<7;j++)for(let i=0;i<8;i++){
   // The narrow bays cover five cells; the outer half cells close against the ceiling.
   if(!open(i,j))continue;
   const x=cx+(i-3.5)*cell,z=cz+(j-3)*cell,bright=i<4;
   for(const s of [-1,1]){wall(x+s*cell/2,top+.75,z,.24,1.4,cell+.2,tan);wall(x,top+.75,z+s*cell/2,cell+.2,1.4,.24,tan)}
   wall(x,top+1.5,z,cell,.12,cell,0xa98660);
   if(bright)lit(x,top+1.38,z,1.16,.04,1.16,0xfffdf4);else{lit(x+.3,top+1.38,z,.42,.04,1,0xe6eef0)}
   for(const s of [-1,1]){wall(x+s*.66,top+1.1,z,.12,.5,1.4,0xd9bb93);wall(x,top+1.1,z+s*.66,1.4,.5,.12,0xd9bb93)}
  }
  const trim=(x0,z0,x1,z1)=>wall((x0+x1)/2,top-.03,(z0+z1)/2,abs(x1-x0)+.22,.14,abs(z1-z0)+.22,0x3c4240);
  for(const t of [-1,1]){
   trim(cx-2*cell,cz+t*H,cx+2*cell,cz+t*H);trim(cx+t*A,cz-E,cx+t*A,cz+E);
   for(const s of [-1,1]){trim(cx+s*2*cell,cz+t*E,cx+s*A,cz+t*E);trim(cx+s*2*cell,cz+t*E,cx+s*2*cell,cz+t*H);
    roof(min(cx+s*2*cell,cx+s*G),max(cx+s*2*cell,cx+s*G),min(cz+t*E,cz+t*H),max(cz+t*E,cz+t*H))}
  }
  for(let i=0;i<6;i++){for(const s of [-1,1]){lit(cx+s*8,top-.05,-10.8-i*2.9,.16,.03,1.2);lit(-8+i*3.2,top-.05,cz+s*7.2,1.2,.03,.16)}}
 }
 for(let i=0;i<6;i++){lit(-11.4,low-.02,-10-i*3.4,.16,.03,1.3);lit(-10+i*3.8,low-.02,-27.5,1.3,.03,.16);if(i<3)lit(11.3,low-.02,-9.2-i*3.6,.16,.03,1.3)}

 // ---- Curved granite stair. The foot is roped off because the second floor is not modelled.
 {
  const cx=-9.7,cz=-9.6,r=5.2,n=26,rise0=4.6;
  for(let i=0;i<n;i++){
   const a=(i+.5)/n*PI/2,h=rise0*(i+1)/n,len=r*PI/2/n,x=cx+r*cos(a),z=cz-r*sin(a),t=a+PI/2;
   put('wall',cube,x,h/2+.1,z,len*1.22,h,1.7,granite2,t);put('kit',cube,x,h+.11,z,len*1.22,.04,1.62,0xc9b7a4,t);
   if(i%3===0)solid(x,z,1.6,1.6)
  }
  const tilt=Math.atan2(rise0,r*PI/2);
  for(const q of [4.38,6.02])for(let i=0;i<8;i++){
   const a=(i+.5)/8*PI/2,h=rise0*(i+.5)/8+.2,x=cx+q*cos(a),z=cz-q*sin(a),t=a+PI/2,len=q*PI/16/cos(tilt);
   put('glass',cube,x,h+.55,z,len,.8,.03,0x5f9a8c,t,0,tilt);put('kit',cube,x,h+1.05,z,len+.04,.07,.08,steelC,t,0,tilt);
   put('kit',cube,cx+q*cos(i/8*PI/2),rise0*i/8+.72,cz-q*sin(i/8*PI/2),.06,1.1,.06,steelC)
  }
  for(const x of [-5.3,-3.7])put('kit',cylinder,x,.6,-9.1,.035,1,.035,steelC);kit(-4.5,.95,-9.1,1.6,.05,.05,0x8c2f2f);solid(-4.5,-9.2,1.8,.3);
  // Mobile whiteboards beside the stair wall.
  for(const a of [.62,1.12]){const x=cx+6.5*cos(a),z=cz-6.5*sin(a);within(x,z,a+PI/2,()=>{kit(0,1.35,0,1.35,1.25,.05,0xe9ebea);for(const s of [-.7,.7]){kit(s,1.05,0,.04,1.95,.04,steelC);kit(s,.15,0,.05,.05,.6,steelC)}})}
 }

 // ---- Information desk with a rounded corner.
 {
  const q=new T.CylinderGeometry(1,1,1,28);
  kit(5.7,.66,-10.3,.5,1,4.4,orange);kit(5.62,1.2,-10.3,.8,.07,4.5,white);kit(9.6,.66,-13.6,5.8,1,.5,orange);kit(9.6,1.2,-13.68,5.9,.07,.8,white);
  put('kit',q,6.6,.66,-12.6,1.15,1,1.25,orange);put('kit',q,6.6,1.2,-12.6,1.32,.07,1.42,white);kit(6.9,.14,-11.6,2,.06,3.6,steelC);
  label('INFORMATION',5.43,.75,-10.4,2.3,'#fff7e6','#b9772f').rotation.y=-PI/2;label('인포메이션데스크',9.8,.75,-13.88,2.6,'#fff7e6','#b9772f').rotation.y=PI;
  kit(11.8,.95,-8.1,2,1.5,.5,0xb58c55);kit(9.4,.95,-7.5,2,1.5,.45,0xb58c55);
  for(const [x,z] of [[6.3,-9.2],[6.3,-11],[8.6,-13],[10.8,-13]]){kit(x,1.5,z,.46,.36,.06,ink);kit(x,1.28,z,.06,.18,.06,ink)}
  solid(9.2,-10.5,8,7.2)
 }
 // Book gates, catalogue computers and the glazed new-book room.
 {
  for(let i=0;i<3;i++){const z=-14.6-i*1.35;kit(R+.2,.98,z,.75,1.7,.1,steelC);kit(R+.2,1.05,z,.5,1.3,.12,0x6b7579);solid(R+.2,z,.75,.12)}
  put('glass',cube,R+.2,.62,-18.15,.04,.95,1.5,0x9fd0c6);kit(R+.2,1.12,-18.15,.06,.05,1.5,steelC);solid(R+.2,-18.1,.12,1.7);
  kit(12.4,.8,-16.6,.7,.06,3.9,maple);solid(12.4,-16.6,.95,4);
  for(let i=0;i<4;i++){kit(12.5,1.12,-15.2-i*.95,.06,.4,.55,ink);kit(12.4,.45,-15.2-i*.95,.6,.65,.05,legs)}
  label('자료검색대',w-.2,2.25,-16.6,1.9,'#ffffff','#51606a').rotation.y=-PI/2;
  const c=canvas(1024,384);c.fillStyle='#6d6257';c.fillRect(0,0,1024,384);
  for(let r=0;r<6;r++)for(let x=6;x<1020;){const W=5+noise()*8,H=34+noise()*22;if(noise()<.1){x+=26;continue}c.fillStyle='hsl('+Math.round(noise()*360)+' '+Math.round(12+noise()*40)+'% '+Math.round(32+noise()*50)+'%)';c.fillRect(x,r*64+60-H,W,H);x+=W+1}
  c.fillStyle='#cfd2d0';for(let r=0;r<=6;r++)c.fillRect(0,r*64+59,1024,5);
  const books=new T.MeshBasicMaterial({map:tex(c),color:0xd8d8d8});
  const o=plane(new T.PlaneGeometry(7,2.5),books);o.position.set(11.9,1.4,-22.7);o.rotation.y=-PI/2;
  for(const z of [-20.4,-23]){const a=plane(new T.PlaneGeometry(1.7,1.5),books);a.position.set(11,.9,z);a.rotation.y=0}
  put('glass',cube,R+.25,1.65,-22.7,.04,3,7.3,0xa7c9c4);put('glass',cube,11.2,1.65,-19.05,3.4,3,.04,0xa7c9c4);
  for(let i=0;i<=4;i++)kit(R+.25,1.65,-19.05-i*1.83,.08,3.1,.08,steelC);for(const h of [.16,2.35,3.15])kit(R+.25,h,-22.7,.08,.07,7.4,steelC);
  label('신간도서코너',R+.18,2.66,-22.7,2.4,'#ffffff','#51606a').rotation.y=-PI/2;solid(11.4,-22.75,3.9,7.6)
 }
 // Doors named on the guide map; the rooms beyond are not modelled.
 const door=(text,x,z,r)=>{within(x,z,r,()=>{kit(0,1.2,0,1.9,2.2,.08,0x6a5747);for(const s of [-.46,.46])kit(s,1.35,.05,.6,1.4,.03,0x93a9a8);kit(0,1.2,.07,.05,.8,.05,steelC)});label(text,x+.1*sin(r),2.62,z+.1*cos(r),1.7,'#ffffff','#51606a').rotation.y=r};
 door('형설열람실',-w+.24,-9.6,PI/2);door('보존자료실',7.6,-D+.24,0);

 // Framed pictures on the granite walls.
 for(let i=0;i<9;i++){
  const c=[0x9b5b4c,0x4f7f8e,0xc2a04e,0x5c7b50][i%4];
  if(i<8){kit(-11+i*2.1,1.95,-D+.21,.62,.5,.04,0xefeeea);kit(-11+i*2.1,1.95,-D+.235,.38,.28,.02,c)}
  kit(-w+.21,1.95,-12-i*1.8,.04,.5,.62,0xefeeea);kit(-w+.235,1.95,-12-i*1.8,.02,.28,.38,c)
 }

 // ---- Furniture.
 function swivel(x,z,r){within(x,z,r,()=>{
  kit(0,.46,0,.5,.07,.48,0x55595c);kit(0,.41,0,.52,.05,.5,white);kit(0,.72,.25,.5,.42,.06,0x55595c,.18);kit(0,.72,.29,.52,.44,.03,white,.18);
  for(const s of [-1,1])for(const t of [-1,1])kit(s*.17,.25,t*.17,.025,.38,.025,steelC,-t*.5,s*.5)
 })}
 function round(x,z){
  put('kit',cylinder,x,.78,z,.72,.045,.72,0xf4f4f1);for(let i=0;i<4;i++){const a=i*PI/2;tube([x+.1*cos(a),.76,z+.1*sin(a)],[x+.36*cos(a),.13,z+.36*sin(a)],.014,steelC)}
  for(let i=0;i<4;i++){const a=PI/4+i*PI/2;swivel(x+1.02*sin(a),z+1.02*cos(a),a)}
  solid(x,z,2.4,2.4)
 }
 for(const [x,z] of [[2.7,-16.1],[-1.9,-14.6],[-3.2,-18.4],[4.6,-19.8]])round(x,z);
 const haloMap=(()=>{const c=canvas(64),g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,236,190,.55)');g.addColorStop(1,'rgba(255,220,160,0)');c.fillStyle=g;c.fillRect(0,0,64,64);return tex(c)})();
 const shade=new T.CylinderGeometry(.62,1,1,4,1,true).rotateY(PI/4);
 function meshChair(x,z,r){within(x,z,r,()=>{
  kit(0,.47,0,.5,.07,.48,ink);kit(0,.8,.25,.48,.5,.04,0x2b3033,.14);for(const s of [-1,1]){kit(s*.27,.42,-.16,.035,.62,.035,legs,.2);kit(s*.27,.42,.16,.035,.62,.035,legs,-.2);kit(s*.28,.68,.02,.05,.04,.4,ink)}
 })}
 function desk(x,z,turn){
  within(x,z,turn?PI/2:0,()=>{
   kit(0,.79,0,1.9,.05,1.05,maple);for(const s of [-1,1])for(const t of [-1,1])kit(s*.84,.44,t*.44,.09,.68,.07,legs,0,s*.12);
   for(const s of [-.4,.4])kit(s,.82,0,.34,.012,.09,0x8b9194);
   kit(0,.84,.05,.16,.03,.12,bronze);kit(0,.98,.05,.03,.28,.03,bronze);put('lit',shade,0,1.22,.05,.2,.26,.2,0xfff0cf)
  });
  const o=plane(new T.PlaneGeometry(1.5,1.5).rotateX(-PI/2),new T.MeshBasicMaterial({map:haloMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(x,.83,z);
  for(const s of [-1,1])for(const t of [-.45,.45])meshChair(x+(turn?s*.82:t),z+(turn?-t:s*.82),turn?(s>0?PI/2:-PI/2):(s>0?0:PI));
  solid(x,z,turn?2.5:2,turn?2:2.5)
 }
 for(const x of [-10.6,-6.8,-3,.8,4.6])desk(x,-26.7,true);
 for(const x of [-7,-2.6,2])desk(x,-22.6,true);
 desk(-11,-22.6,true);
 // Computer booths by the left wall.
 for(let i=0;i<4;i++){const z=-12.4-i*1.35;kit(-12.2,.8,z,1.1,.05,1.15,maple);kit(-12.2,.62,z-.62,1.15,1,.08,0xe8e2cd);kit(-12.45,1.12,z,.06,.42,.62,ink);meshChair(-11.35,z,PI/2)}
 kit(-12.2,.62,-17.07,1.15,1,.08,0xe8e2cd);solid(-12,-14.45,1.9,5.5);
 kit(-w+.3,.32,-23,.3,.42,11,0xd9d6cd);kit(-2,.32,-D+.3,17,.42,.3,0xd9d6cd);

 finish();
 const light=new T.PointLight(0xfff1da,62,36,1.7);light.position.set(0,5.6,-18);group.add(light);e.lamp=light;light.visible=false
}

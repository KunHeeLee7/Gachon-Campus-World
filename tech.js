// College of Engineering 2. The outline follows OpenStreetMap relation 13941207, the north front follows the
// campus-map photo, and the west end, roofs and canopy follow the aerial campus VR (scene 01).
// Heights, the south and east sides, and the first-floor layout are estimates.
// Frame: u runs west along the north front, v points north out of the door, h is measured from 1F.
const techO=[-138,178.6],techY=-3.9,techAt=(u,v)=>[techO[0]-u,techO[1]-v];
// Ground-level obstacles use the same local dimensions as their meshes.
const techObstacles=[];
function techFree(x,z){
 const u=techO[0]-x,v=techO[1]-z;
 for(const o of techObstacles){
  const a=Math.max(0,abs(u-o.u)-o.halfWidth),b=Math.max(0,abs(v-o.v)-o.halfDepth);
  if(a*a+b*b<o.clearance*o.clearance)return false;
 }
 return true;
}
{
 const f=frameAt(techO[0],techY,techO[1],PI),whiteC=0xeceef0,greyC=0xa9b2c4,limeC=0xa4bf3c,orangeC=0xe69a45,creamC=0xe6dfcb,frameC=0x2c3438;
 const F=3.5,low=17.6,high=21.4;
 let n=3902;const rnd=()=>((n=n*16807%2147483647)/2147483647);
 const flat=(P,Q,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.computeVertexNormals();return mesh(g,mat)};
 const paint=c=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),white=paint(whiteC),green=paint(0x3fae7c);
 const post=(u,v,r,h,y,segments)=>{
  const [x,z]=techAt(u,v);
  mesh(new T.CylinderGeometry(r,r,h,segments),white,x,techY+y,z);
  techObstacles.push({u,v,halfWidth:0,halfDepth:0,clearance:r+.23});
 };
 const glassM=new T.MeshStandardMaterial({color:0x4d99a0,roughness:.16,metalness:.2,envMap:reflections,envMapIntensity:.65,side:T.DoubleSide});
 const face=(a,b,h0,h1,mat=white,su=10,sv=F*2)=>{
  const [x0,z0]=techAt(...a),[x1,z1]=techAt(...b),A=techY+h0,B=techY+h1,m=Math.max(1,Math.round(hypot(b[0]-a[0],b[1]-a[1])/su)),k=(h1-h0)/sv;
  return flat([x0,A,z0,x1,A,z1,x1,B,z1,x0,A,z0,x1,B,z1,x0,B,z0],[0,1-k,m,1-k,m,1,0,1-k,m,1,0,1],mat)
 };
 const deck=(u0,u1,v0,v1,h,mat=green)=>{const [a,b]=techAt(u0,v0),[c,d]=techAt(u1,v1),y=techY+h;return flat([a,y,b,c,y,b,c,y,d,a,y,b,c,y,d,a,y,d],[0,0,1,0,1,1,0,0,1,1,0,1],mat)};
 // Plain wall with paired windows for the sides that no photo shows closely.
 const plain=(()=>{
  const c=canvas(1024,717);c.fillStyle='#eaecee';c.fillRect(0,0,1024,717);
  for(let k=0;k<2;k++)for(let i=0;i<3;i++){const x=45+i*341,y=70+k*358,g=c.createLinearGradient(0,y,0,y+180);g.addColorStop(0,'#5f969d');g.addColorStop(1,'#2d4c55');c.fillStyle='#cfd4d8';c.fillRect(x-6,y-6,262,192);c.fillStyle=g;c.fillRect(x,y,250,180);c.fillStyle='#2c3438';for(const q of [0,82,165,246])c.fillRect(x+q,y,5,180);if(rnd()<.5){c.fillStyle='rgba(228,230,222,.5)';c.fillRect(x+5,y,77,60+rnd()*90)}c.fillStyle='rgba(100,105,115,.09)';c.fillRect(x+20+rnd()*180,y+186,8,150)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})
 })();
 const patch=(u,h,v,W,H,d,c)=>{const [x,z]=techAt(u,v);mesh(new T.BoxGeometry(W,H,d),paint(c),x,techY+h,z)};
 const ac=(u,h,v)=>{f(u,h,v+.24,.82,.62,.42,0xe2e3e0);const [x,z]=techAt(u-.12,v+.47),o=mesh(new T.CircleGeometry(.23,18),paint(0x565d61),x,techY+h,z);o.rotation.y=PI};

 // Solid volumes; the first-floor rooms (|u|<11.2, v 0..-17.2) stay open.
 const box3=(u0,u1,v0,v1,h0,h1,c=whiteC)=>f((u0+u1)/2,(h0+h1)/2,(v0+v1)/2,abs(u1-u0),h1-h0,abs(v1-v0),c);
 box3(11.3,33.6,3.4,-12.2,-4,low);box3(-11.3,-33.1,3.4,-12.2,-4,low);
 box3(6,11.3,3.4,.1,-4,low);box3(-6,-11.3,3.4,.1,-4,low);box3(6,11.3,.1,-12.2,4,low);box3(-6,-11.3,.1,-12.2,4,low);
 box3(-6,6,0,-14,4.2,low+.9);
 box3(11.3,33.6,-12.2,-22.2,-4,high);box3(-11.3,-33.1,-12.2,-22.2,-4,high);box3(-11.3,11.3,-12.2,-22.2,4,high);box3(-11.3,11.3,-17.4,-22.2,-4,4);
 box3(-33.1,-47.5,-5.9,-19.4,-4,low);
 // Angled south-west corner beside the stair tower; its height is an estimate.
 {const c=[[31.5,-21.2],[28,-24.3],[25.8,-21.8]];for(let i=0;i<2;i++)face(c[i],c[i+1],-4,low);const P=[];for(const q of c){const [x,z]=techAt(...q);P.push(x,techY+low,z)}flat(P,[0,0,1,0,1,1],white)}

 // North front: ribbon windows between spandrels, colour patches, round columns and a cream cornice.
 const front=(u0,u1,v,bays,tint)=>{
  const s=Math.sign(u1-u0),B=(u1-u0)/bays;
  for(let k=0;k<5;k++)for(let i=0;i<bays;i++){
   const wide=i>=bays-2,a=u0+B*i+s*(wide?.42:.75),b=u0+B*(i+1)-s*(wide?.42:.75),h=k*F+2.05,m=(a+b)/2,L=abs(b-a);
   const p=face([a,v+.05],[b,v+.05],h-.85,h+.95,glassM);p.castShadow=false;
   for(let j=0;j<=3;j++)f(a+(b-a)*j/3,h+.05,v+.1,.07,1.8,.1,frameC);for(const q of [-.85,.95])f(m,h+q,v+.1,L,.07,.1,frameC);
   if(rnd()<.45){const j=Math.floor(rnd()*3);f(a+(b-a)*(j+.5)/3,h+.05,v+.07,L/3-.08,1.7,.03,0x4f6a74)}
   const c=tint(k,i);
   if(c!==null){
    const depth=wide?.84:.24,width=abs(B)+(wide?.02:-.02),u=u0+B*(i+.5);
    (c===limeC||c===orangeC?patch:f)(u,k*F+.42,v+depth/2,width,1.42,depth,c);
    if(k===0)techObstacles.push({u,v:v+depth/2,halfWidth:width/2,halfDepth:depth/2,clearance:.23});
   }
   if(rnd()<(wide?.3:.5))ac(m+(rnd()-.5)*L*.6,k*F+.72+(wide?.1:0),v+(wide?.84:.24))
  }
  for(let i=bays-2;i<=bays;i++)post(u0+B*i-(i===bays?s*.42:0),v+.38,.42,low-.3,low/2,20);
  const w=abs(u1-u0);f((u0+u1)/2,low+.12,v+.55,w+.3,.5,1.7,creamC);
  for(let i=0;i<bays*2;i++){const [x,z]=techAt(u0+(u1-u0)*(i+.5)/bays/2,v-.45);mesh(new T.CylinderGeometry(1.18,1.18,1.15,24),white,x,techY+low+.75,z)}
  // Rain pipe.
  f(u0+B*(bays-2)-s*.55,low/2,v+.5,.13,low,.13,0xd6dadd)
 };
 front(6.3,33.6,3.4,5,(k,i)=>i===3&&k===3||i===4&&k===3||i===2&&k===2||i===1&&k===1?limeC:i>2?greyC:i===2&&k<2?greyC:null);
 front(-6.3,-33.1,3.4,5,(k,i)=>(i+k)%4===3&&i<4?orangeC:i>2?greyC:null);

 // Entrance bay: sweeping white wall, tall slit windows, lettering and an upturned canopy.
 {
  const P=[],Q=[],m=22;for(let i=0;i<m;i++){const g=t=>{const a=t/m*PI/2;return techAt(-6+4.6*(1-cos(a)),3.45-3.3*sin(a))},[x,z]=g(i),[q,w]=g(i+1),A=techY+4.3,B=techY+low-.7;P.push(x,A,z,q,A,w,q,B,w,x,A,z,q,B,w,x,B,z);Q.push(0,0,1,0,1,1,0,0,1,1,0,1)}flat(P,Q,white)
 }
 for(const u of [.6,2.6,4.6]){face([u-.45,.06],[u+.45,.06],5.6,15.9,glassM);f(u,10.75,.12,.07,10.3,.1,frameC);for(let h=5.6;h<16;h+=1.29)f(u,h,.12,.9,.07,.1,frameC)}
 for(const u of [-.35,1.6,3.6,5.6])f(u,10.6,.45,.3,12,.9,whiteC);
 f(0,low+.05,1.72,12.4,1.8,3.54,whiteC);f(1.2,low-1.05,1.8,9.4,.34,3.3,creamC);
 {const [x,z]=techAt(0,3.55);sign('공과대학2',x,techY+low+.35,z,5.2,PI,'#23418f');sign('College of Engineering 2',x,techY+low-.42,z,4.4,PI,'#23418f')}
 {
  const c=[[7.4,4.95],[6.6,4.25],[5.2,3.86],[3.4,3.74],[0,3.72]],P=[],Q=[];
  for(const t of [0,.28])for(let i=0;i<4;i++){const [a,h]=c[i],[b,k]=c[i+1],[x,z]=techAt(-4.9,a),[q,w]=techAt(5.2,b);P.push(x,techY+h+t,z,q,techY+h+t,z,q,techY+k+t,w,x,techY+h+t,z,q,techY+k+t,w,x,techY+k+t,w);Q.push(0,0,1,0,1,1,0,0,1,1,0,1)}
  flat(P,Q,white);f(.15,5.08,7.42,10.1,.34,.1,whiteC);
  for(const u of [-4.9,5.2])for(let i=0;i<4;i++){const [a,h]=c[i],[b,k]=c[i+1];f(u,(h+k)/2+.2,(a+b)/2,.16,.62+abs(h-k)*.6,a-b,whiteC)}
  for(const u of [-4.6,4.9])post(u,5.6,.22,3.9,1.95,18);
 }

 // West end: narrow fins over two storeys, ribbons below, link windows and the round stair tower.
 {
  const w=u=>u+.65,put3=(v,h,W,H,c,d=.1)=>f(33.62+d/2,h,v,d,H,W,c);
  for(let i=0;i<=8;i++)put3(1.9-i*1.62,(low+7.3)/2,.34,low-7.3,whiteC,.55);put3(-4.6,7.15,14.4,.4,whiteC,.6);
  for(let i=0;i<8;i++)for(const k of [3,4]){const v=1.09-i*1.62,p=face([w(33),v-.42],[w(33),v+.42],k*F+1,k*F+3,glassM);p.castShadow=false}
  for(const k of [0,1])for(const [a,b] of [[2.2,-4.2],[-4.9,-11.6]]){face([w(33),a],[w(33),b],k*F+1.1,k*F+2.95,glassM);for(let i=0;i<=5;i++)put3(a+(b-a)*i/5,k*F+2,.07,1.85,frameC,.12)}
  for(const [v,k] of [[-3,1],[-6.4,1],[-9,0]]){f(33.9,k*F+.75,v,.45,.62,.85,0xe2e3e0)}
  for(let k=0;k<5;k++){face([w(33),-12.1],[w(33),-13.5],k*F+1.4,k*F+3.1,glassM);put3(-12.8,k*F+2.25,.07,1.7,frameC,.12)}
  const [x,z]=techAt(34.3,-18.1);mesh(new T.CylinderGeometry(4.2,4.2,high+5.2,48),white,x,techY+(high+5.2)/2-4,z);mesh(new T.CylinderGeometry(4.32,4.32,.3,48),paint(0xdfe2e4),x,techY+high+1.25,z);
  mesh(new T.CircleGeometry(3.8,40).rotateX(-PI/2),green,x,techY+high+1.42,z);
  const bend=(a0,a1,h0,h1)=>{const o=mesh(new T.CylinderGeometry(4.24,4.24,h1-h0,16,1,true,a0,a1-a0),glassM,x,techY+(h0+h1)/2,z);o.castShadow=false;for(let i=0;i<=5;i++){const a=a0+(a1-a0)*i/5;box(x+4.27*sin(a),techY+(h0+h1)/2,z+4.27*cos(a),.08,h1-h0,.08,frameC,a)}};
  for(const [a,b] of [[15.6,19.6],[11.8,13.6],[8.2,10]])bend(PI*1.42,PI*1.62,a,b);
 }

 // Upper south wing seen above the front roofs, with narrow vertical windows.
 for(const [a,b] of [[7.5,31],[-7.5,-31.6]]){const m=Math.round(abs(b-a)/1.55);for(let i=0;i<=m;i++){const u=a+(b-a)*i/m;f(u,(low+high)/2+.2,-12,.36,high-low-.5,.5,whiteC);if(i<m&&i%4!==3){const q=(b-a)/m;face([u+q*.2,-12.12],[u+q*.8,-12.12],low+.7,high-.55,glassM).castShadow=false}}}
 // South and east sides.
 face([31,-22.24],[-33.1,-22.24],3.9,high,plain);face([-33.14,-22.2],[-33.14,-19.4],3.9,high,plain,5);
 face([-33.1,-5.86],[-47.5,-5.86],.1,low,plain);face([-47.54,-5.9],[-47.54,-19.4],.1,low,plain);face([-33.1,-19.44],[-47.5,-19.44],3.6,low,plain);face([-33.14,3.4],[-33.14,-5.9],.1,low,plain);
 for(let i=0;i<8;i++)f(-26+i*6.6,6+(i%4)*F,-22.5,.85,.6,.45,0xe2e3e0);

 // Roofs: green decks, white parapets, plant boxes and the core over the entrance.
 deck(6,33.6,2.4,-12,low+.06);deck(-6,-33.1,2.4,-12,low+.06);deck(33.6,-33.1,-12.3,-22.2,high+.06);deck(-33.1,-47.5,-5.9,-19.4,low+.06);deck(-5.7,5.7,-1.5,-13.6,low+.96);
 const rail=(u0,u1,v0,v1,h)=>f((u0+u1)/2,h+.4,(v0+v1)/2,abs(u1-u0)+.3,.85,abs(v1-v0)+.3,whiteC);
 rail(33.6,33.6,3.4,-12,low);rail(-33.1,-33.1,3.4,-5.9,low);rail(33.6,-33.1,-12.3,-12.3,high);rail(31,-33.1,-22.2,-22.2,high);rail(-33.1,-33.1,-12.3,-22.2,high);rail(-47.5,-47.5,-5.9,-19.4,low);rail(-33.1,-47.5,-5.9,-5.9,low);rail(-33.1,-47.5,-19.4,-19.4,low);rail(-5.9,5.9,-13.8,-13.8,low+.9);for(const u of [-5.9,5.9])rail(u,u,-2,-13.8,low+.9);
 for(const [u,v] of [[24.5,-5],[16,-5],[-16,-4.6],[-24,-4.6]])f(u,low+.5,v,.9,.9,.9,0x2f7f5c);
 f(-3.2,high+1.5,-19,6.6,3,5,whiteC);f(-3.2,high+3.1,-19,7,.2,5.4,creamC);f(24,high+1.2,-15.6,5,2.4,3.6,whiteC);deck(21.6,26.4,-13.9,-17.3,high+2.45);
 for(let i=0;i<4;i++)f(-21-i*2,high+.8,-15.5,1.3,1.4,1.2,0xcfd3d3);

 // Forecourt paving in red-brown brick.
 {
  const c=canvas(512);c.fillStyle='#8f6a5c';c.fillRect(0,0,512,512);for(let j=0;j<32;j++)for(let i=-1;i<16;i++){const q=rnd();c.fillStyle='rgb('+Math.round(142+q*28)+','+Math.round(102+q*20)+','+Math.round(88+q*18)+')';c.fillRect(i*32+(j%2)*16+1,j*16+1,30,14)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;const m=new T.MeshLambertMaterial({map:t,side:T.DoubleSide});
  for(const [a,b,p,q] of [[-6,6,0,3.8],[-33.1,33.6,3.8,12.4]]){const o=deck(a,b,p,q,.045,m),U=o.geometry.attributes.uv;for(let i=0;i<6;i++)U.setXY(i,U.getX(i)*abs(b-a)/3.2,U.getY(i)*abs(q-p)/3.2);o.castShadow=false}
 }
 // Entrance glazing.
 const clear=new T.MeshStandardMaterial({color:0x9cc8c4,transparent:true,opacity:.34,roughness:.1,metalness:.15,envMap:reflections,envMapIntensity:.5,depthWrite:false,side:T.DoubleSide});
 for(const s of [-1,1]){face([s*2,.02],[s*5.8,.02],.1,3.7,clear).castShadow=false;for(let i=0;i<=3;i++)f(s*(2+i*1.27),1.85,.02,.08,3.7,.14,0xc4cbca);for(const h of [.12,2.6,3.68])f(s*3.9,h,.02,3.8,.09,.14,0xc4cbca)}
 f(0,3.95,-.1,12,.6,.3,whiteC);
 finishParts();
 const [x,z]=techAt(0,0),[sx,sz]=techAt(0,7);
 const at=['공과대학2',x,z,sx,sz];spots.push(at);
 entries.push({id:3902,name:at[0],x,z,c:-1,s:0,r:PI,y:techY,w:11,depth:17,blocks:[]})
}

// First floor. The lounge by the door is named in the learning-lounge guide; its finish follows the guide's
// ARTECHNE photo, which is shared by several buildings. Everything else is an estimate.
function techHall(e,label){
 const {w,depth:D,group}=e,tools=interiorKit(group),{put,within,wall,kit,lit,plane,finish}=tools;
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const H=3.6,white=0xecebe6,steelC=0xb9bdbe,ink=0x2a3034,blue=0x1596d4;
 let seed=59;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 {
  const c=canvas(1024);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=Math.round(178+noise()*12);c.fillStyle='rgb('+v+','+v+','+(v-5)+')';c.fillRect(i*128,j*128,127,127)}
  for(let i=0;i<60000;i++){c.fillStyle=['#474b4d2c','#ffffff30','#6f6a622c'][i%3];c.fillRect(noise()*1024,noise()*1024,2,2)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/4.8,D/4.8);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:.32,metalness:.03,envMap:reflections,envMapIntensity:.3})).position.set(0,.117,-D/2);
  const k=canvas(512,1024);for(let i=0;i<8;i++)for(let j=-1;j<4;j++){const v=noise()*20;k.fillStyle='rgb('+Math.round(104+v)+','+Math.round(84+v)+','+Math.round(70+v)+')';k.fillRect(i*64,j*300+(i*137)%300,63,299)}
  const o=tex(k);o.wrapS=o.wrapT=T.RepeatWrapping;o.repeat.set(4.4,2.6);const m=plane(new T.PlaneGeometry(7.3,8.3).rotateX(-PI/2),new T.MeshLambertMaterial({map:o}));m.position.set(7.2,.13,-4.4);
  kit(7.2,.13,-8.57,7.4,.03,.08,steelC);kit(3.54,.13,-4.4,.08,.03,8.3,steelC)
 }
 wall(0,H+.1,-D/2,2*w,.2,D,white);lit(0,H-.005,-D/2,2*w,.01,D,0xd4d4cf);
 for(const s of [-1,1]){wall(s*(w-.06),H/2,-D/2,.2,H,D,white);wall(s*(w+5.8)/2,H/2,-.12,w-5.8,H,.2,white);kit(s*(w-.18),.2,-D/2,.04,.2,D,ink)}
 wall(0,H/2,-D+.06,2*w,H,.2,white);
 for(const b of [-3,-8,-13])for(let i=0;i<4;i++){kit(-8.2+i*5.5,H-.03,b,1.3,.05,.34,0xf4f4f0);lit(-8.2+i*5.5,H-.06,b,1.15,.02,.22)}
 for(const s of [-1,1]){kit(s*1.97,1.8,-.02,.12,3.6,.18,steelC);put('glass',cube,s*1.9,1.35,-.62,.04,2.4,1,0x9fc7c4);kit(s*1.86,1.2,-.62,.04,.06,.8,steelC)}
 kit(0,2.65,-.02,3.9,.1,.16,steelC);put('glass',cube,0,3.15,-.02,3.8,.9,.03,0x9fc7c4);kit(0,.125,-1.5,3.4,.02,2.2,0x3f4346);

 // Lounge to the right of the door.
 const {tulip,bar}=loungeKit(tools,solid);
 kit(w-.2,H/2+.05,-4.4,.1,H-.15,8,blue);kit(w-.3,2.1,-5.2,.07,.98,1.72,0x0c0f12);kit(w-.27,2.1,-5.2,.05,1.04,1.78,0x2b2f33);
 {
  const c=canvas(512,384);c.fillStyle='#ffffff';c.font='900 84px Arial';c.fillText('\u0245RTECHNE',10,110,490);c.font='800 70px Arial';c.fillText('SPACE',10,196);
  const o=plane(new T.PlaneGeometry(1.7,1.27),new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));o.position.set(w-.26,2.45,-2.6);o.rotation.y=-PI/2
 }
 kit(w-.5,H-.12,-4.4,.05,.05,7.6,white);for(let i=0;i<6;i++)put('kit',cylinder,w-.55,H-.32,-1.2-i*1.28,.06,.24,.06,0xf3f3f0,0,0,.35);
 bar(6.95,-2.6,2);tulip(9.4,-6.4,1);tulip(5.6,-6.6,2);

 // Lifts, stairs and doors at the back; rooms behind them are not modelled.
 for(const [x,z] of [[-4.6,-9.6],[4.6,-9.8]]){wall(x,H/2,z,.7,H,.7,0xe2e2de);kit(x,.25,z,.73,.26,.73,ink);solid(x,z,.75,.75)}
 for(const x of [-1.25,1.25]){kit(x,1.35,-D+.22,1.9,2.55,.12,0x858d90);for(const s of [-.43,.43])kit(x+s,1.28,-D+.31,.84,2.3,.05,0xc5c9c9);lit(x,2.78,-D+.3,.45,.15,.03,0xf0a13a)}kit(0,1.3,-D+.2,.16,.34,.05,ink);
 label('승강기',0,3.1,-D+.24,1.2,'#ffffff','#23418f');
 const door=(text,x,z,r)=>{within(x,z,r,()=>{kit(0,1.25,0,1.9,2.3,.1,0x7b8387);for(const s of [-.46,.46])kit(s,1.45,.06,.6,1.4,.03,0x9db3b6);kit(0,1.2,.08,.05,.7,.05,steelC)});label(text,x+.1*sin(r),2.68,z+.1*cos(r),1.3,'#ffffff','#23418f').rotation.y=r};
 door('계단',-7,-D+.24,0);door('화장실',7,-D+.24,0);door('복도',-w+.24,-12.8,PI/2);door('복도',w-.24,-12.8,-PI/2);
 {
  const c=canvas(512,640);c.fillStyle='#f3f5f6';c.fillRect(0,0,512,640);c.fillStyle='#23418f';c.fillRect(0,0,512,110);c.fillStyle='#fff';c.textAlign='center';c.font='900 58px Malgun Gothic, sans-serif';c.fillText('공과대학2',256,76);
  c.fillStyle='#2c3639';c.font='700 38px Malgun Gothic, sans-serif';['1층  아르테크네 스페이스','강의실','실습실','교수연구실','공학교육혁신센터'].forEach((s,i)=>c.fillText(s,256,196+i*92));
  const o=plane(new T.PlaneGeometry(1.24,1.55),new T.MeshBasicMaterial({map:tex(c),color:0xe2e2e2}));o.position.set(-4.6,1.8,-9.2);kit(-4.6,1.8,-9.23,1.32,1.63,.03,steelC)
 }
 // Notice board, benches and vending machines on the left.
 kit(-w+.2,1.85,-4,.06,1.35,3.4,0xb9875b);for(let i=0;i<12;i++)kit(-w+.25,1.6+noise()*.5,-2.6-i*.26,.02,.34,.23,[0xf3f1ea,0xcfe3ea,0xf0dba8,0xe8c4b8][i%4]);
 for(const z of [-2.6,-5.2]){kit(-w+.95,.47,z,.6,.12,2.1,0xc49a68);for(const s of [-.85,.85])kit(-w+.95,.27,z+s,.5,.28,.08,steelC);solid(-w+.7,z,1.4,2.2)}
 for(let i=0;i<2;i++){const z=-8.6-i*1.15;kit(-w+.62,1.05,z,.8,1.9,1.05,i?0xb3262c:0x2456a4);lit(-w+1.03,1.3,z,.02,1.05,.82,0xe9f1f2);for(let r=0;r<4;r++)for(let q=0;q<6;q++)kit(-w+1.05,.93+r*.25,z-.32+q*.13,.02,.16,.07,[0xc23b32,0x3a7f4b,0x2d62a8,0xe0b03a][(r+q)%4]);solid(-w+.62,z,.9,1.15)}
 finish();
 const light=new T.PointLight(0xfff6e8,42,28,1.6);light.position.set(0,3,-7.5);group.add(light);e.lamp=light;light.visible=false
}

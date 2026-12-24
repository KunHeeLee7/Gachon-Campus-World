// Bionano Research Institute. The west front follows the campus-map photo; the roof, rooftop plant and
// stair cylinder follow the aerial campus VR (scene 01); the outline follows OpenStreetMap relation 13941208.
// Dimensions, the other three sides and the whole first-floor layout are estimates.
// Frame: u runs south along the west front, v points west out of the door, h is measured from 1F.
const bioO=[-180.7,124.5],bioAt=(u,v)=>[bioO[0]-v,bioO[1]+u];
const bioColumns=[-28,-20,-12,-4,4,12,20,28,35.4];
const bioPines=[[-21,8.1],[-14.5,8.3],[15.5,8.2],[21,8.4]].map(([u,v])=>[u,v-3.2]);
function bioFree(x,z){
 const v=bioO[0]-x,u=z-bioO[1];
 if(v<-1||v>7||u<-31||u>38)return true;
 return !bioColumns.some(a=>hypot(u-a,v-2.05)<.72)&&!bioPines.some(([a,b])=>hypot(u-a,v-b)<.5)
}
{
 const f=frameAt(bioO[0],bioY,bioO[1],-PI/2),bandC=0xe9efee,deepC=0x174844,stoneC=0xd3c8bb,soffitC=0xd5d7d2,frameC=0x9fb9b5;
 const G=4.3,F=3.75,top=G+4*F,U0=-29.2,U1=36,V1=2.75,V0=-16;
 let n=3901;const rnd=()=>((n=n*16807%2147483647)/2147483647);
 const flat=(P,Q,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.computeVertexNormals();return mesh(g,mat)};
 const paint=c=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide});
 // One texture holds 32 panes by four storeys: spandrel, tall pane, low vent, spandrel.
 const skin=(()=>{
  const c=canvas(2048,1024),A=64,B=256;
  for(let k=0;k<4;k++)for(let i=0;i<32;i++){
   const x=i*A,y=k*B;c.fillStyle=['#0f5450','#125b56','#0d4c49'][Math.floor(rnd()*3)];c.fillRect(x,y,A,B);
   const g=c.createLinearGradient(x,y+34,x+20,y+160);g.addColorStop(0,'#7cc0bd');g.addColorStop(.55,'#4b9a9a');g.addColorStop(1,'#357d80');c.fillStyle=g;c.fillRect(x+3,y+34,A-6,122);
   if(rnd()<.42){c.fillStyle='rgba(188,222,214,'+(.25+rnd()*.35)+')';c.fillRect(x+4,y+35,A-8,40+rnd()*80)}
   c.fillStyle='#1b3f45';c.fillRect(x+3,y+160,A-6,28);if(rnd()<.7){c.fillStyle='#5c4a42';c.fillRect(x+6,y+164,A/2-8,20)}c.fillStyle='#86b7b2';c.fillRect(x+A/2-1,y+160,2,28);
   c.fillStyle='#7fb0ab';for(const q of [32,157,188])c.fillRect(x,y+q,A,3);c.fillRect(x,y,3,B)
  }
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;
  return new T.MeshStandardMaterial({map:t,roughness:.2,metalness:.12,envMap:reflections,envMapIntensity:.4,side:T.DoubleSide})
 })();
 const dark=new T.MeshStandardMaterial({color:0x1c5450,roughness:.18,metalness:.2,envMap:reflections,envMapIntensity:.55,side:T.DoubleSide});
 const face=(a,b,h0,h1,mat=skin)=>{
  const [x0,z0]=bioAt(...a),[x1,z1]=bioAt(...b),A=bioY+h0,B=bioY+h1,s=q=>(q[0]-U0+q[1]-V1)/64,t=h=>(h-G)/(4*F);
  return flat([x0,A,z0,x1,A,z1,x1,B,z1,x0,A,z0,x1,B,z1,x0,B,z0],[s(a),t(h0),s(b),t(h0),s(b),t(h1),s(a),t(h0),s(b),t(h1),s(a),t(h1)],mat)
 };
 const box3=(u0,u1,v0,v1,h0,h1,c=deepC)=>f((u0+u1)/2,(h0+h1)/2,(v0+v1)/2,abs(u1-u0),h1-h0,abs(v1-v0),c);

 // Upper storeys stand on the columns; the two-storey porch is cut out of the front.
 const pa=-5.6,pb=8.6,ph=G+F;
 box3(U0,U1,0,V0,G,top);box3(U0,pa,V1,0,G,top);box3(pb,U1,V1,0,G,top);box3(pa,pb,V1,0,ph,top);
 // First floor; the lobby (|u|<12, v 0..-13) stays open.
 box3(12.1,28.2,0,V0,-3,G);box3(28.2,U1,-7,V0,-3,G);box3(-12.1,U0,0,V0,-3,G);box3(-12.1,12.1,-13.3,V0,-3,G);

 // Glass skin, white bands at each floor and fine mullions.
 const w=V1+.04;
 face([U0,w],[pa,w],G,top);face([pb,w],[U1,w],G,top);face([pa,w],[pb,w],ph,top);
 face([U1+.04,V1],[U1+.04,V0],G,top);face([U0-.04,V1],[U0-.04,V0],G,top);face([U0,V0-.04],[U1,V0-.04],G,top);
 for(let k=0;k<=4;k++){
  const h=G+k*F+(k?-.12:.5);
  const front=(a,b)=>f((a+b)/2,h,V1+.14,b-a,.3,.3,bandC);
  if(k<1){front(U0,pa);front(pb,U1)}else front(U0-.1,U1+.1);
  for(const u of [U0-.12,U1+.12])f(u,h,(V1+V0)/2,.24,.3,V1-V0,bandC);f((U0+U1)/2,h,V0-.12,U1-U0,.3,.24,bandC)
 }
 for(let i=0;i<=32;i++){const u=U0+i*2;if(u>U1)break;const low=u>pa&&u<pb?ph:G;f(u,(low+top)/2,V1+.08,.06,top-low,.1,frameC)}
 // Porch: white fin on the south side, grey return on the north, lettering between the columns.
 f(pb,(G+ph)/2+.1,V1/2+.15,.16,F+.5,V1+.3,0xf0f3f2);f(pa,(G+ph)/2,V1/2,.16,F,V1,0x9aa3a5);
 face([pa,.05],[pb,.05],G+.4,ph,dark);for(let i=0;i<=7;i++)f(pa+(pb-pa)*i/7,(G+ph)/2+.2,.1,.07,F-.4,.1,frameC);
 f((pa+pb)/2,ph-.06,V1/2,pb-pa,.1,V1,soffitC);f((pa+pb)/2,G+.2,.1,pb-pa,.45,.3,stoneC);
 f(0,ph-1,1.75,7.2,1.1,.1,0xf6f8f8);{const [x,z]=bioAt(0,1.83);sign('바이오나노연구원',x,bioY+ph-1,z,6.6,-PI/2,'#1f4d9a','#f6f8f8')}
 // Thin canopy, longer toward the north.
 f(-2.6,G+.06,3.1,11,.16,5.4,0xb9bfbf);f(-2.6,G-.05,3.1,10.8,.05,5.2,soffitC);for(const u of [-7.4,-.4])f(u,G+1.05,3.4,.05,2.1,.05,frameC);

 // Columns and arcade.
 for(const u of bioColumns){
  const porch=abs(u)<5,[x,z]=bioAt(u,2.05),h=porch?ph:G;
  const o=mesh(new T.CylinderGeometry(.46,.46,h,28),paint(0xd9cfc3),x,bioY+h/2,z);o.receiveShadow=true;
  f(u,.12,2.05,1.15,.24,1.15,0x9c958d)
 }
 f((U0+pa)/2,G-.04,V1/2,pa-U0,.08,V1,soffitC);f((pb+U1)/2,G-.04,V1/2,U1-pb,.08,V1,soffitC);
 for(let u=-26;u<34;u+=4)if(u<pa||u>pb)f(u,G-.1,1.2,1.1,.05,.16,0xf6f3e6);
 const store=(a,b)=>{face([a,.05],[b,.05],.1,G-.1,dark);const m=Math.round((b-a)/2);for(let i=0;i<=m;i++)f(a+(b-a)*i/m,G/2,.1,.08,G,.12,frameC);for(const h of [.12,1.05,2.75])f((a+b)/2,h,.1,b-a,.08,.12,frameC)};
 store(U0,-12.1);store(12.1,28);
 // Vehicle entrance in the southernmost bay; the inside is a backdrop.
 {
  f(28.15,G/2,-3.4,.3,G,7,stoneC);f(U1-.15,G/2,-3.4,.3,G,6.9,stoneC);f(32,.03,-3.4,7.6,.06,7,0x55595b);f(32,G/2,-6.9,7.6,G,.2,0x202526);
  f(32,3.55,.1,7.4,1.4,.16,0x24413f);for(let i=0;i<30;i++)f(28.5+i*.245,3.55,.22,.05,1.35,.1,0x8fa3a0);
  f(32,3.45,.32,4,.86,.05,0xf6f7f8);const [x,z]=bioAt(32,.36);sign('주차금지',x,bioY+3.45,z,2.4,-PI/2,'#c5313c','#f6f7f8');
  for(let i=0;i<8;i++)f(28.9+i*.9,.5,-6.7,.45,1,.1,i%2?0x24282a:0xe6b62f)
 }

 // South link and the glazed stair cylinder.
 box3(U1,42.5,-.2,-8.6,-4,top-.6);face([U1,-.16],[42.5,-.16],-3,top-.6,dark);face([42.54,-.2],[42.54,-8.6],-3,top-.6,dark);
 for(let k=0;k<=4;k++)f(39.2,G+k*F-(k===4?.7:.1),-.1,6.6,.26,.2,bandC);
 {
  const [x,z]=bioAt(40.1,.2),R=2.36,H=top+1.5;
  const glass=new T.MeshStandardMaterial({color:0x2f8580,roughness:.12,metalness:.25,envMap:reflections,envMapIntensity:.8,side:T.DoubleSide});
  mesh(new T.CylinderGeometry(R,R,H+3,48,1,true),glass,x,bioY+(H-3)/2,z);
  for(let i=0;i<20;i++){const a=i/20*PI*2;box(x+(R+.03)*sin(a),bioY+(H-3)/2,z+(R+.03)*cos(a),.06,H+3,.06,0x86aca7,a)}
  for(let h=.4;h<H;h+=1.87){const o=mesh(new T.TorusGeometry(R+.03,.035,6,48).rotateX(PI/2),paint(0x86aca7),x,bioY+h,z);o.castShadow=false}
  mesh(new T.CylinderGeometry(R+.75,R+.75,.22,48),paint(0xe4e7e1),x,bioY+H+.45,z);mesh(new T.CylinderGeometry(R+.45,R+.45,.08,48),paint(0x7fb5ad),x,bioY+H+.6,z);
  for(let i=0;i<10;i++){const a=i/10*PI*2;box(x+(R-.1)*sin(a),bioY+H+.17,z+(R-.1)*cos(a),.08,.4,.08,0xd0d5d2,a)}
 }

 // Roof: pale membrane, parapets and the tilted eave that stops short of the south end.
 f((U0+U1)/2,top+.06,(V1+V0)/2,U1-U0,.12,V1-V0,0xe3e3df);f(39.2,top-.54,-4.4,6.5,.12,8.4,0xdadad5);
 for(const v of [V1-.1,V0+.1])f((U0+U1)/2,top+.3,v,U1-U0+.2,.6,.24,bandC);for(const u of [U0+.1,U1-.1])f(u,top+.3,(V1+V0)/2,.24,.6,V1-V0,bandC);
 {
  const a=U0+.2,b=29.4,P=[],Q=[],p=[[1.1,top+.62],[4.35,top+1.75]],under=paint(0xa98e79),over=paint(0xdccfc1);
  for(const [t,mat] of [[0,under],[.16,over]]){const q=[];for(const [u,k] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]]){const [x,z]=bioAt(u,p[k][0]);q.push(x,bioY+p[k][1]+t,z)}flat(q,[0,0,1,0,1,1,0,0,1,1,0,1],mat)}
  f((a+b)/2,top+1.83,4.36,b-a,.2,.07,0xcdbba9);
  for(let u=a+.6;u<b;u+=1.2)f(u,top+1.66,4.12,.08,.16,.5,0x8d7462);
  for(let u=a+1;u<b;u+=4)f(u,top+.62,1.6,.12,1.1,.12,0xb9b4ac);
  for(let u=a;u<=b+.1;u+=3.1)f(u,top+1.35,.6,.05,1.1,.05,0xb9beba);for(const h of [1.35,1.88])f((a+b)/2,top+h,.6,b-a,.05,.05,0xb9beba)
 }
 // Rooftop plant: two green-glass volumes under a white slab, cooling units and ducts.
 const plant=(a,b,v0,v1,H)=>{box3(a,b,v0,v1,top,top+H,0x1f4f4a);face([a,v0+.04],[b,v0+.04],top+.3,top+H-.2,dark);const m=Math.round((b-a)/1.6);for(let i=0;i<=m;i++)f(a+(b-a)*i/m,top+H/2,v0+.08,.06,H,.08,0x4f7d77)};
 plant(-22.5,-17,-5.2,-12,3.5);plant(-13,11,-5.8,-12,3);f(-15,top+1.4,-8.8,4,2.8,6,0xe0e1dc);
 f(-10.7,top+3.68,-8.6,23.8,.45,7.2,0xeceeea);f(-10.7,top+4.02,-8.6,23.4,.24,6.8,0xd8dad5);
 for(const u of [3.4,6.4,9.2]){f(u,top+3.9,-8.8,2.4,1.7,2.6,0xc3c8c6);f(u,top+4.8,-8.8,1.7,.12,1.7,0x6f7776)}
 f(12.9,top+.9,-8,.5,1.7,7,0xe6e7e2);for(let i=0;i<6;i++)f(15+i*1.7,top+.65,-12.6,1.2,1.1,.8,0xc9cdca);
 {const [x,z]=bioAt(30.5,-7),o=mesh(new T.SphereGeometry(1.5,24,10,0,PI*2,0,PI/2),paint(0xe7e8e4),x,bioY+top+.12,z);o.receiveShadow=true}
 {const [x,z]=bioAt(-26,-6),o=mesh(new T.ConeGeometry(1.7,1,4),new T.MeshStandardMaterial({color:0x8fc0b6,roughness:.2,envMap:reflections}),x,bioY+top+.6,z);o.rotation.y=PI/4}

 // Forecourt paving and the clipped pines in the photo.
 {
  const c=canvas(512);c.fillStyle='#a8a39b';c.fillRect(0,0,512,512);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=Math.round(184+rnd()*22);c.fillStyle='rgb('+v+','+(v-4)+','+(v-11)+')';c.fillRect(i*64+1,j*64+1,62,62)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;const m=new T.MeshLambertMaterial({map:t,side:T.DoubleSide});
  for(const [a,b,p,q] of [[U0,U1,0,3.6],[-6.5,9,3.6,6]]){const [x0,z0]=bioAt(a,p),[x1,z1]=bioAt(b,q),y=bioY+.05,L=(b-a)/4.8,W=(q-p)/4.8;flat([x0,y,z0,x1,y,z0,x1,y,z1,x0,y,z0,x1,y,z1,x0,y,z1],[0,0,W,0,W,L,0,0,W,L,0,L],m).castShadow=false}
 }
 for(const [u,v] of bioPines){
  f(u,.7,v,.2,1.5,.2,0x6b4e38,cylinder);
  for(let i=0;i<9;i++){const a=i*2.4,r=i?.75+.45*rnd():0;f(u+r*cos(a),1.55+rnd()*.45,v+r*sin(a)*.8,.75,.42,.7,0x4f7a34,crown)}
 }
 // Lobby glazing.
 const clear=new T.MeshStandardMaterial({color:0x8fc4bd,transparent:true,opacity:.34,roughness:.1,metalness:.15,envMap:reflections,envMapIntensity:.5,depthWrite:false,side:T.DoubleSide});
 for(const s of [-1,1]){face([s*2,.02],[s*12.1,.02],.1,G-.1,clear).castShadow=false;for(let i=0;i<=5;i++)f(s*(2+i*2),G/2,.02,.08,G-.1,.14,frameC);for(const h of [.12,2.75,G-.12])f(s*7.05,h,.02,10.1,.09,.14,frameC)}
 finishParts();
 const [x,z]=bioAt(0,0),[sx,sz]=bioAt(0,6.6),at=['바이오나노연구원',x,z,sx,sz];spots.push(at);
 entries.push({id:3901,name:at[0],x,z,c:0,s:-1,r:-PI/2,y:bioY,w:12,depth:13,blocks:[]})
}

// First floor. No photo or plan was found: the layout, finishes and furniture are all estimates.
// The directory lists only the facilities named on the campus map, without floors or room numbers.
function bioHall(e,label){
 const {w,depth:D,group}=e,tools=interiorKit(group),{put,within,wall,kit,lit,plane,finish}=tools;
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const H=4,white=0xeceae4,steelC=0xb9bdbe,ink=0x2a3034,teal=0x2b7f7a,oak=0xb98d5e;
 let seed=97;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 {
  const c=canvas(1024);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=Math.round(196+noise()*14);c.fillStyle='rgb('+v+','+(v-3)+','+(v-9)+')';c.fillRect(i*128,j*128,127,127)}
  for(let i=0;i<60000;i++){c.fillStyle=['#5a55502a','#ffffff34','#8a7c6c2c'][i%3];c.fillRect(noise()*1024,noise()*1024,2,2)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/4.8,D/4.8);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:.26,metalness:.03,envMap:reflections,envMapIntensity:.32})).position.set(0,.117,-D/2)
 }
 wall(0,H+.1,-D/2,2*w,.2,D,white);lit(0,H-.005,-D/2,2*w,.01,D,0xd6d6d0);wall(0,H/2,-D+.06,2*w,H,.2,white);
 for(const s of [-1,1]){wall(s*(w-.06),H/2,-D/2,.2,H,D,white);kit(s*(w-.18),.2,-D/2,.04,.2,D,ink)}
 for(const b of [-2.6,-6.4,-10.2])for(let i=0;i<5;i++){kit(-9.2+i*4.6,H-.03,b,1.3,.05,.34,0xf4f4f0);lit(-9.2+i*4.6,H-.06,b,1.15,.02,.22)}
 // Sliding door leaves parked open, mat and a teal feature wall behind the directory.
 for(const s of [-1,1]){kit(s*1.97,1.9,-.02,.12,3.8,.18,steelC);put('glass',cube,s*1.9,1.35,-.62,.04,2.4,1,0x9fc7c4)}
 kit(0,2.75,-.02,3.9,.1,.16,steelC);kit(0,.125,-1.5,3.4,.02,2.2,0x3f4346);
 kit(-6.8,H/2,-D+.2,7.6,H-.1,.06,teal);for(let i=0;i<13;i++)kit(-10.4+i*.6,H/2,-D+.25,.05,H-.1,.06,0x246b67);
 {
  const c=canvas(512,640);c.fillStyle='#f3f5f4';c.fillRect(0,0,512,640);c.fillStyle='#1f5f5b';c.fillRect(0,0,512,116);c.fillStyle='#fff';c.textAlign='center';c.font='900 50px Malgun Gothic, sans-serif';c.fillText('바이오나노연구원',256,78,470);
  c.fillStyle='#2c3639';c.font='700 38px Malgun Gothic, sans-serif';['예술·체육대학','연기예술학과 강의실','교수연구실','학생회실'].forEach((s,i)=>c.fillText(s,256,214+i*104));
  const o=plane(new T.PlaneGeometry(1.4,1.75),new T.MeshBasicMaterial({map:tex(c),color:0xe2e2e2}));o.position.set(-6.8,1.85,-D+.36);kit(-6.8,1.85,-D+.3,1.5,1.85,.05,steelC)
 }
 // Lifts, stairs and doors at the back; rooms behind them are not modelled.
 for(const x of [1.35,3.85]){kit(x,1.35,-D+.22,1.9,2.55,.12,0x858d90);for(const s of [-.43,.43])kit(x+s,1.28,-D+.31,.84,2.3,.05,0xc5c9c9);lit(x,2.78,-D+.3,.45,.15,.03,0xf0a13a)}kit(2.6,1.3,-D+.2,.16,.34,.05,ink);
 label('승강기',2.6,3.2,-D+.24,1.2,'#ffffff','#1f5f5b');
 const door=(text,x,z,r)=>{within(x,z,r,()=>{kit(0,1.25,0,1.9,2.3,.1,0x7b8387);for(const s of [-.46,.46])kit(s,1.45,.06,.6,1.4,.03,0x9db3b6);kit(0,1.2,.08,.05,.7,.05,steelC)});label(text,x+.1*sin(r),2.68,z+.1*cos(r),1.3,'#ffffff','#1f5f5b').rotation.y=r};
 door('화장실',7,-D+.24,0);door('계단',9.8,-D+.24,0);door('복도',-w+.24,-10.4,PI/2);door('복도',w-.24,-10.4,-PI/2);
 for(const x of [-5.6,5.6]){const z=-6.6;put('kit',cylinder,x,H/2,z,.36,H,.36,0xe3ded5);put('kit',cylinder,x,.24,z,.39,.24,.39,ink);solid(x,z,.8,.8)}
 // Seating by the glass and a notice board with poster-sized sheets.
 for(const x of [-9,-6.4,6.4,9]){kit(x,.5,-1.5,2.1,.12,.62,oak);for(const s of [-.8,.8])kit(x+s,.28,-1.5,.08,.34,.52,steelC);solid(x,-1.5,2.2,.8)}
 kit(w-.2,1.85,-5.2,.06,1.7,5,0xb48a5e);for(let i=0;i<7;i++){const z=-3.1-i*.7,k=[0x20303c,0xb23a3f,0xe8e2d2,0x2f6f73,0xd9a441,0x5a3f63,0xf1efe8][i];kit(w-.25,1.9,z,.02,.84,.58,k);kit(w-.265,2.05,z,.01,.12,.4,i%3===2?0x333333:0xf3efe2);kit(w-.265,1.66,z,.01,.05,.34,i%3===2?0x777777:0xd9d4c8)}
 for(let i=0;i<2;i++){const z=-4.4-i*1.15;kit(-w+.62,1.05,z,.8,1.9,1.05,i?0xb3262c:0x2456a4);lit(-w+1.03,1.3,z,.02,1.05,.82,0xe9f1f2);for(let r=0;r<4;r++)for(let q=0;q<6;q++)kit(-w+1.05,.93+r*.25,z-.32+q*.13,.02,.16,.07,[0xc23b32,0x3a7f4b,0x2d62a8,0xe0b03a][(r+q)%4]);solid(-w+.62,z,.9,1.15)}
 for(const x of [-10.9,10.9]){put('kit',cylinder,x,.4,-12,.3,.56,.3,0xd9d5cc);for(let i=0;i<9;i++)put('kit',crown,x+.22*cos(i*2.4),1+i*.09,-12+.22*sin(i*2.4),.26,.2,.26,0x3f6b3a);solid(x*1.04,-12.3,1.7,1.5)}
 finish();
 const light=new T.PointLight(0xfff6e8,27,28,1.6);light.position.set(0,3.2,-6);group.add(light);e.lamp=light;light.visible=false
}

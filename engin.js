// College of Engineering 1. The curved south porch, lettering and upper glass follow the campus-map photo;
// the white slab, east block and roofs follow the aerial campus VR (scene 01).
// Dimensions, floor levels, hidden sides and the whole first-floor layout are estimates.
// Frame: u runs along the north edge toward the east, v points south, h is measured from 1F.
const enginO=[-204.3,-75.2],enginR=.2337,enginY=-2.9,enginDoor=[13.15,20];
const enginAt=(u,v)=>[enginO[0]+cos(enginR)*u+sin(enginR)*v,enginO[1]-sin(enginR)*u+cos(enginR)*v];
const enginLocal=(x,z)=>{const a=x-enginO[0],b=z-enginO[1];return [a*cos(enginR)-b*sin(enginR),a*sin(enginR)+b*cos(enginR)]};
const enginSteps=[10.9,22,28.3];
// Porch and steps stand above the sloping ground.
function enginFloor(x,z,y){
 if(abs(x-enginO[0])>60||abs(z-enginO[1])>60)return y;
 const [u,v]=enginLocal(x,z),top=enginY+.09,[a,b,s]=enginSteps;
 if(u<4||u>22.3||v<19.7||v>36)return y;
 if(v<=s)return top;
 return u>a&&u<b?max(y,top-(v-s)*.517):y
}
function enginFree(x,z){
 if(abs(x-enginO[0])>60||abs(z-enginO[1])>60)return true;
 const [u,v]=enginLocal(x,z);
 if(hypot(u-10.3,v-27.5)<.85)return false;
 if(v>27.8&&v<28.6&&u>4&&u<10.95)return false;
 return !(v>28&&v<33&&(abs(u-10.75)<.42||abs(u-22.15)<.42))
}
{
 const f=frameAt(enginO[0],enginY,enginO[1],enginR),whiteC=0xe9eaec,pinkC=0xe3a9a6,paleC=0xeed3cd,tileC=0xcfc0b9,roofC=0x4fb88c,glassC=0x35505a,frameC=0x2b3436;
 let n=3614;const rnd=()=>((n=n*16807%2147483647)/2147483647);
 const flat=(P,Q,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.computeVertexNormals();return mesh(g,mat)};
 const paint=c=>new T.MeshLambertMaterial({color:c,side:T.DoubleSide});
 // White wall with one ribbon window and two slits per 9 m bay; four storeys per tile.
 const rows=(()=>{
  const c=canvas(1024,1638);c.fillStyle='#e8e9eb';c.fillRect(0,0,1024,1638);
  for(let k=0;k<4;k++){
   const y=k*409.5;c.fillStyle='rgba(120,120,130,.16)';c.fillRect(0,y,1024,3);
   const pane=(x,w,h)=>{const g=c.createLinearGradient(0,y+110,0,y+110+h);g.addColorStop(0,'#5d7b84');g.addColorStop(1,'#2f474f');c.fillStyle='#d6d9da';c.fillRect(x-7,y+103,w+14,h+16);c.fillStyle=g;c.fillRect(x,y+110,w,h)};
   pane(60,500,190);c.fillStyle='#26343a';for(let i=1;i<5;i++)c.fillRect(60+i*100-3,y+110,6,190);c.fillRect(60,y+232,500,5);
   for(let i=0;i<5;i++)if(rnd()<.35){c.fillStyle='rgba(225,228,220,.55)';c.fillRect(63+i*100,y+112,94,50+rnd()*110)}
   pane(660,62,190);pane(800,62,190);
   for(let i=0;i<5;i++){c.fillStyle='rgba(110,112,118,'+rnd()*.09+')';c.fillRect(rnd()*1000,y+305,3+rnd()*6,100)}
  }
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})
 })();
 const glassM=new T.MeshStandardMaterial({color:0x2f525a,roughness:.16,metalness:.25,envMap:reflections,envMapIntensity:.7,side:T.DoubleSide});
 // Facade plane from plan point a to b; storeys count down from the top edge.
 const face=(a,b,h0,h1,mat=rows,lean=0)=>{
  const [x0,z0]=enginAt(...a),[x1,z1]=enginAt(...b),[x2,z2]=enginAt(b[0],b[1]+lean),[x3,z3]=enginAt(a[0],a[1]+lean),L=hypot(b[0]-a[0],b[1]-a[1])/9,H=(h1-h0)/14.4,A=enginY+h0,B=enginY+h1,m=Math.max(1,Math.round(L));
  return flat([x0,A,z0,x1,A,z1,x2,B,z2,x0,A,z0,x2,B,z2,x3,B,z3],[0,1-H,m,1-H,m,1,0,1-H,m,1,0,1],mat)
 };
 const deck=(pts,h,mat)=>{const P=[],Q=[];for(const t of T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[]))for(const j of t){const [x,z]=enginAt(...pts[j]);P.push(x,enginY+h,z);Q.push(pts[j][0]/3,pts[j][1]/3)}return flat(P,Q,mat)};

 const green=paint(roofC),lawn=(u,h,v,w,d)=>deck([[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]],h,green);
 // The curved wall, sampled along the outline of the low wing.
 const ring=[[-.2,-.1],[-3.7,.5],[-8.2,2.5],[-11.2,5.4],[-12.7,8.8],[-13.3,13],[-12.2,16.4],[-9.6,19.8],[-4.4,23.8],[4.3,27.9],[13.9,29.3],[26.7,27.5],[33.2,23.8]];
 const curve=new T.CatmullRomCurve3(ring.map(([u,v])=>new T.Vector3(u,0,v)),false,'centripetal').getSpacedPoints(240).map(q=>[q.x,q.z]);
 const south=u=>{let k=120;for(let i=90;i<241;i++)if(abs(curve[i][0]-u)<abs(curve[k][0]-u))k=i;return k};
 const strip=(i0,i1,h0,h1,mat,out=0)=>{
  const P=[],Q=[];
  const at=i=>{const a=curve[max(0,i-1)],b=curve[min(240,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return enginAt(curve[i][0]-(b[1]-a[1])/l*out,curve[i][1]+(b[0]-a[0])/l*out)};
  for(let i=i0;i<i1;i++){const [x,z]=at(i),[q,w]=at(i+1),A=enginY+h0,B=enginY+h1;P.push(x,A,z,q,A,w,q,B,w,x,A,z,q,B,w,x,B,z);Q.push(0,0,1,0,1,1,0,0,1,1,0,1)}
  return flat(P,Q,mat)
 };
 const white=paint(whiteC),pale=paint(paleC),pink=paint(pinkC),L=south(4.3),R=south(22),W=south(-5),E=south(23.2);
 strip(0,W,-9,6.6,pale);strip(W,L,-9,6.6,white);strip(R,240,-6,11.8,pale);
 strip(0,R,6.6,7.55,pink);strip(0,W,7.55,11.8,pale);strip(W,R,7.55,11.8,white);
 strip(0,240,11.75,11.95,paint(0xc9cccd),.1);
 // Set-back windows in the curved wall.
 strip(W-26,W-5,7.75,10.5,glassM,.05);for(let i=0;i<8;i++){const [u,v]=curve[W-26+i*3];f(u,9.1,v,.16,2.75,.3,whiteC)}
 strip(south(15.2),south(21.3),8.05,10.4,glassM,.05);
 for(let i=0;i<=6;i++){const [u,v]=curve[south(15.2+i*1.02)];f(u,9.22,v+.06,.09,2.35,.14,frameC)}{const a=south(15.2),b=south(21.3);strip(a,b,7.95,8.08,white,.16);strip(a,b,10.38,10.5,white,.16)}
 for(let i=0;i<4;i++){const [u,v]=curve[south(15.9+i*1.5)];f(u,7.98,v+.3,.85,.6,.36,0xdedfdd)}
 // Tall windows between pilasters on the south-east curve.
 {const span=(240-E)/6;for(let i=0;i<6;i++){const a=Math.round(E+i*span+1),b=Math.round(E+(i+1)*span-2);strip(a,b,1.1,10.1,glassM,.05);for(const h of [3.2,5.4,7.6])strip(a,b,h,h+.12,paint(frameC),.09);const [u,v]=curve[Math.round((a+b)/2)];f(u,5.6,v,.09,9,.16,frameC)}}
 deck([...curve,[33.2,13],[0,13]],11.45,paint(roofC));

 // Porch: floor, coffered walls, soffit, round column, mural and steps.
 const between=(a,b)=>curve.slice(a,b+1),porch=[...between(L,R),[22,20],[4.3,20]];
 deck(porch,.07,(()=>{const c=canvas(256);c.fillStyle='#c7bbb2';c.fillRect(0,0,256,256);for(let i=0;i<9000;i++){c.fillStyle=i%2?'#7f736b2c':'#ffffff26';c.fillRect(rnd()*256,rnd()*256,2,2)}c.strokeStyle='#8f847c';c.lineWidth=2;for(let i=0;i<4;i++)c.strokeRect(i%2*128,(i>>1)*128,128,128);const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})})());
 deck(porch,6.6,paint(0xd9d2cd));strip(L,R,-5,.07,paint(tileC));
 f(4.2,3.3,23.9,.3,6.7,7.9,tileC);f(22.1,3.3,24.25,.3,6.7,8.6,tileC);
 f(5.9,3.3,19.9,3.2,6.7,.3,tileC);f(20.4,3.3,19.9,3.3,6.7,.3,tileC);f(13.15,5,19.9,11.3,3.3,.3,tileC);
 for(let h=1.3;h<6.5;h+=1.3)for(const [u,w] of [[5.9,3.2],[20.4,3.3]])f(u,h,20.06,w,.03,.02,0xa89a93);
 f(6.6,5,20.08,2.6,1.9,.08,glassC);for(let i=0;i<=3;i++)f(5.3+i*.87,5,20.14,.07,1.9,.05,frameC);
 f(12.4,5.2,20.08,5.6,1.5,.08,glassC);for(let i=0;i<=6;i++)f(9.6+i*.93,5.2,20.14,.07,1.5,.05,frameC);
 {
  const c=canvas(512,384),g=c.createLinearGradient(0,0,0,384);g.addColorStop(0,'#5aa7b5');g.addColorStop(.3,'#3b8b78');g.addColorStop(.7,'#2f7a58');g.addColorStop(.72,'#214f93');g.addColorStop(1,'#1d4482');c.fillStyle=g;c.fillRect(0,0,512,384);
  for(let i=0;i<46;i++){const y=60+rnd()*190;c.fillStyle=['#dfe5df','#c6d4cf','#4f9a63','#2c6e4b'][i%4];c.save();c.translate(rnd()*500,y);c.transform(1,-.25,.3,.6,0,0);c.fillRect(0,0,20+rnd()*50,14+rnd()*24);c.restore()}
  const o=mesh(new T.PlaneGeometry(4.3,2.9),new T.MeshLambertMaterial({map:tex(c)})),[x,z]=enginAt(21.92,24);o.position.set(x,enginY+2.45,z);o.rotation.y=enginR-PI/2;f(21.95,2.45,24,.05,3.1,4.5,0xe3e1dc)
 }
 {const [x,z]=enginAt(10.3,27.5);cylinder&&mesh(new T.CylinderGeometry(.5,.5,11,28),paint(0xe0d8d4),x,enginY+1.1,z)}
 // Balcony edge over the lower court.
 f(7.5,.55,28.2,6.7,1.1,.3,whiteC);f(7.5,1.16,28.2,6.9,.12,.42,0xd3d6d8);f(7.4,-1.3,28.36,4.6,1.7,.1,glassC);
 const [a,b,s]=enginSteps;
 for(let k=0;k<13;k++)f((a+b)/2,.07-(k+1)*.155-.6,s+.15+k*.3,b-a,1.2,.31,k%2?0xc3b8b0:0xcabfb7);
 for(const u of [a-.15,b+.15])for(let k=0;k<6;k++)f(u,.35-k*.33-1.2,s+.35+k*.7,.34,2.4,.72,0xd8d0ca);

 // Main slab behind the curve.
 face([0,14],[49.7,14],4.4,18.8);face([49.7,0],[0,0],-7,18.8);face([0,0],[0,14],-7,18.8,white);
 f(24.8,18.95,7,49.9,.5,14.2,0xdfe1e2);lawn(8,19.23+.05,7,15.8,13.4);
 for(let i=0;i<7;i++)f(6+i*6.3,14.1,14.25,.8,.6,.4,0xdadcda);for(const u of [8.8,26.6,44.8])f(u,15,14.12,.13,8,.13,0xcfd2d3);
 // Slanted rooftop glazing under a single grey roof.
 face([15.5,12.2],[49.4,12.2],19.1,23.4,glassM,1.7);
 for(let i=0;i<=24;i++){const u=15.5+i*1.41;for(let k=0;k<6;k++)f(u,19.45+k*.72,12.42+k*.29,.07,.74,.1,frameC)}
 for(const k of [0,1,2,3])f(32.45,19.3+k*1.3,12.32+k*.52,33.9,.09,.1,frameC);
 {const [x0,z0]=enginAt(15.2,14.4),[x1,z1]=enginAt(49.7,14.4),[x2,z2]=enginAt(49.7,.3),[x3,z3]=enginAt(15.2,.3),A=enginY+23.5,B=enginY+21.6;for(const t of [0,.22])flat([x0,A+t,z0,x1,A+t,z1,x2,B+t,z2,x0,A+t,z0,x2,B+t,z2,x3,B+t,z3],[0,0,1,0,1,1,0,0,1,1,0,1],paint(0x9da1a2));
  const wall=paint(0x5a6163);for(const u of [15.5,49.4]){const [p,q]=enginAt(u,12.2),[k,l]=enginAt(u,.4),[g,h]=enginAt(u,13.9),y=enginY+19;flat([k,y,l,p,y,q,g,A,h,k,y,l,g,A,h,k,B,l],[0,0,1,0,1,1,0,0,1,1,0,1],wall)}
  face([49.4,.4],[15.5,.4],19,21.7,wall);f(32.45,23.6,14.4,34.7,.3,.2,0x858a8b)}
 // Rounded glass room at the west end of the roof.
 {const [x,z]=enginAt(8.6,8.4);const o=mesh(new T.CylinderGeometry(4.6,4.6,3.7,36),glassM,x,enginY+21,z);o.scale.z=.95;mesh(new T.CylinderGeometry(4.85,4.85,.45,36),paint(0x565d5f),x,enginY+23,z);mesh(new T.CylinderGeometry(4.5,4.5,.06,36),paint(roofC),x,enginY+23.26,z);for(let i=0;i<22;i++){const t=i*TAU/22;f(8.6+4.63*cos(t),21,8.4+4.4*sin(t),.08,3.7,.08,frameC)}for(const h of [20,21.3])mesh(new T.CylinderGeometry(4.66,4.66,.09,36),paint(frameC),x,enginY+h,z)}

 // Link between the curve and the east block, open at ground level.
 f(41.45,8.4,18.85,16.6,8.4,9.5,whiteC);f(41.45,.9,17.3,16.6,6.8,6.4,0x6d6f72);f(41.45,12.7,18.9,16.8,.3,9.7,0xdfe1e2);lawn(41.45,12.88+.05,18.9,16,9);
 for(const h of [6.4,9.9]){f(41.5,h,23.63,14.6,2.4,.1,glassC);for(let i=0;i<=12;i++)f(34.2+i*1.217,h,23.7,.1,2.4,.08,i%3?frameC:whiteC);f(41.5,h-.35,23.7,14.6,.07,.06,frameC)}
 for(let i=0;i<4;i++)f(34.2+i*4.85,.4,23.1,.6,7.6,.6,whiteC);
 // East block: four storeys, with two more set back from the south end.
 const base=14.7,up=21.9;
 face([49.65,14],[49.65,52.05],.3,base);face([73.25,52.05],[73.25,2.4],-1.5+1.8,base);face([73.25,2.45],[49.6,2.45],.3,base);face([49.65,52.05],[73.25,52.05],.3,base,white);
 for(const [u,v,w,d] of [[49.72,33,.1,38],[73.2,27.2,.1,49.6]])f(u,-3.8,v,w,8.3,d,whiteC);f(61.45,-3.8,52,23.6,8.3,.1,whiteC);f(61.45,-3.8,2.5,23.6,8.3,.1,whiteC);
 f(61.45,base+.1,27.25,23.8,.35,49.8,0xdfe1e2);lawn(67.6,base+.33+.05,27.25,11,49);
 face([49.8,2.6],[49.8,44.6],base,up);face([49.8,44.6],[61.6,44.6],base,up,white);face([61.6,44.6],[61.6,2.6],base,up);face([61.6,2.6],[49.8,2.6],base,up,white);
 f(55.7,up+.1,23.6,12.1,.35,42.3,0xe3e0d6);
 for(let i=0;i<8;i++)f(49.5,3+(i%4)*3.6-1,18+i*4.2,.4,.6,.85,0xdadcda);

 {const [x,z]=enginAt(8.4,29.05),q=enginR-.15;sign('공과대학1',x,enginY+10,z,5.4,q,'#1f4385');const [k,l]=enginAt(8.4,29.05);sign('College of Engineering 1',k,enginY+9,l,5.2,q,'#1f4385')}
 // Entrance glazing.
 const clear=new T.MeshStandardMaterial({color:0x9cc8c4,transparent:true,opacity:.34,roughness:.1,metalness:.15,envMap:reflections,envMapIntensity:.5,depthWrite:false,side:T.DoubleSide});
 for(const [p,q] of [[7.5,11.2],[15.1,18.8]]){face([p,20],[q,20],0,3.4,clear).castShadow=false;for(let i=0;i<=3;i++)f(p+(q-p)*i/3,1.7,20,.08,3.4,.14,0x5b6467);for(const h of [.1,2.6,3.36])f((p+q)/2,h,20,q-p,.09,.14,0x5b6467)}
 finishParts();
 const [x,z]=enginAt(...enginDoor),[sx,sz]=enginAt(enginDoor[0],27);
 const at=['공과대학1',x,z,sx,sz];spots.push(at);
 entries.push({id:3614,name:at[0],x,z,c:cos(enginR),s:sin(enginR),r:enginR,y:enginY,w:12,depth:15.5,blocks:[]})
}

// First floor, seen from the door. No plan or photo was found: only the facility names are sourced.

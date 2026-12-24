// Fountain hall facades, columns and escalators, compared with the campus VR (scene 04).
// The real hall is longer. Its green, pink and yellow street fronts are compressed to fit
// this footprint, so bay counts, widths and heights are estimates.
root=station;
{
const cream=0xf6ead0,ivory=0xf1e8d6,terracotta=0xc0764c,green=0xa9b896,pink=0xdfa48c,yellow=0xecc877,russet=0xa4583c,ash=0xd6cfc0;
const arc=new T.TorusGeometry(1,.075,8,30,PI),ring=new T.TorusGeometry(1,.13,10,36),dome=new T.SphereGeometry(1,18,12);
const disc=new T.CylinderGeometry(1,1,1,72),fan=new T.CircleGeometry(1,22,0,PI),quad=new T.PlaneGeometry();

// Unlit panes, lamps and halos are batched apart from the stone parts.
const lit=new Map();
function glow(kind,g,x,y,z,w,h,d,c,r=0){
 const key=kind+g.uuid;if(!lit.has(key))lit.set(key,{kind,g,items:[]});
 dummy.position.set(x,y,z);dummy.rotation.set(0,r,0);dummy.scale.set(w,h,d);dummy.updateMatrix();
 lit.get(key).items.push([dummy.matrix.clone(),new T.Color(c)])
}
function finishGlow(){
 const c=canvas(128),fade=c.createRadialGradient(64,64,2,64,64,64);
 fade.addColorStop(0,'rgba(255,236,190,.85)');fade.addColorStop(.3,'rgba(255,214,140,.32)');fade.addColorStop(1,'rgba(255,200,120,0)');
 c.fillStyle=fade;c.fillRect(0,0,128,128);
 const halo=tex(c);
 for(const {kind,g,items} of lit.values()){
  const m=kind==='halo'?new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending}):new T.MeshBasicMaterial({side:T.DoubleSide});
  const o=new T.InstancedMesh(g,m,items.length);
  items.forEach(([q,k],i)=>{o.setMatrixAt(i,q);o.setColorAt(i,k)});station.add(o)
 }
}
// u runs along the wall, h is height and v points into the hall.
function front(x,z,r){
 const at=(u,v)=>[x+u*cos(r)+v*sin(r),z-u*sin(r)+v*cos(r)];
 return {r,at,f:frameAt(x,0,z,r),
  g(u,h,v,w,H,d,c,geo=cube,kind='pane'){const [a,b]=at(u,v);glow(kind,geo,a,h,b,w,H,d,c,r)}}
}
const recesses=new Map();
function recessMaterial(tint,stoneJoints){
 const key=tint+'/'+stoneJoints;
 if(!recesses.has(key))recesses.set(key,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tint:{value:new T.Color(tint)}},
  vertexShader:`varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform vec3 tint;void main(){
  float side=abs(q.x)/1.1;
  float wash=clamp(.34+.62*smoothstep(.1,2.9,q.y)-.42*side*side,0.,1.);
  vec3 c=mix(tint*.74,vec3(1.,.965,.85),wash);
  ${stoneJoints?`float row=q.y/.62;vec2 e=vec2(q.x/1.1+.5*mod(floor(row),2.),row);
  vec2 d=abs(fract(e+.5)-.5)/max(fwidth(e),vec2(.0001));
  c*=1.-.13*(1.-smoothstep(.4,1.3,min(d.x,d.y)));`:''}
  c*=.8+.2*smoothstep(0.,.35,q.y);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }`}));
 return recesses.get(key)
}
const archShapes=new Map();
function recess(w,u,h0,R,spring,tint,joints){
 const key=R+'/'+spring;
 if(!archShapes.has(key)){
  const s=new T.Shape();s.moveTo(-R,0);s.lineTo(R,0);s.lineTo(R,spring);
  if(R<1.3)s.absarc(0,spring,R,0,PI,false);else s.lineTo(-R,spring);
  s.closePath();archShapes.set(key,new T.ShapeGeometry(s,28))
 }
 const [x,z]=w.at(u,.03);mesh(archShapes.get(key),recessMaterial(tint,joints),x,h0,z,false).rotation.y=w.r
}
function medallion(w,u,h,r,c=ivory){
 w.f(u,h,.09,r,r,.5,c,ring);w.f(u,h,.06,r*.74,r*.74,.09,ivory,dome)
}
function pillar(w,u,H,inset=true){
 w.f(u,H/2,.2,.58,H,.4,ivory);w.f(u,.16,.22,.72,.32,.52,cream);
 w.f(u,H+.02,.22,.72,.13,.52,cream);w.f(u,H-.1,.21,.65,.09,.46,cream);
 if(inset)w.f(u,H*.52,.405,.32,H*.66,.03,terracotta)
}
// Repeated arch bays with a bench where the VR shows one.
function arches(w,centers,pitch,R=1.04,spring=2.48){
 for(const u of centers){
  recess(w,u,0,R,spring,0xfff1d2,true);
  w.f(u,spring,.2,R+.07,R+.07,1.9,cream,arc);w.f(u,spring,.13,R+.2,R+.2,1.3,ivory,arc);
  medallion(w,u+pitch/2,spring+R*.93,.21,0xd9b76f)
 }
 for(let i=0;i<=centers.length;i++)pillar(w,centers[0]-pitch/2+i*pitch,spring)
}
function casement(w,u,h,W,H,{round=false,frame=ivory,bars=0x5b2c25,light=0xffe0bd,sill=true}={}){
 w.f(u,h,.05,W+.24,H+.2,.1,frame);w.g(u,h,.112,W,H,.02,light);
 w.f(u,h,.13,.045,H,.03,bars);
 for(const k of [-.18,.22])w.f(u,h+k*H,.13,W,.04,.03,bars);
 if(round){
  const top=h+H/2;
  w.g(u,top,.112,W/2,W/2,1,light,fan);
  w.f(u,top,.09,W/2+.06,W/2+.06,1.1,frame,arc);
  w.f(u,top+W/4,.13,.045,W/2,.03,bars)
 }
 if(sill){w.f(u,h-H/2-.16,.15,W+.44,.13,.3,cream);w.f(u,h-H/2-.28,.1,W+.26,.12,.2,cream)}
}
function sconce(w,u,h){
 w.f(u,h-.17,.12,.05,.26,.22,0x33291f);w.f(u,h+.17,.22,.15,.05,.15,0x33291f);
 w.g(u,h,.22,.085,.13,.085,0xfff1c4,dome);
 w.g(u,h+.02,.135,2.1,2.1,1,0xffffff,quad,'halo')
}
function cornice(w,u,h,L,c=cream){
 w.f(u,h,.17,L,.13,.36,c);w.f(u,h-.12,.11,L,.12,.24,c);w.f(u,h+.11,.23,L,.09,.47,c)
}
function bench(x,z,r){
 const f=frameAt(x,0,z,r);
 for(let j=0;j<4;j++)f(0,.46,-.2+j*.125,1.8,.05,.1,0xb0642f);
 for(let j=0;j<3;j++)f(0,.65+j*.14,-.28,1.8,.105,.045,0xb0642f);
 for(const k of [-.86,.86]){
  f(k,.23,.17,.05,.46,.05,iron);f(k,.5,-.29,.05,1,.05,iron);f(k,.68,-.03,.05,.045,.5,iron);f(k,.57,.2,.05,.24,.05,iron)
 }
}

// South: green front beside the ticket gates.
{
 const w=front(-9.13,12.23,PI);
 w.f(0,2.3,-.2,9.8,4.6,.4,cream);w.f(0,7.95,-.2,9.8,6.8,.4,green);
 arches(w,[-2.95,0,2.95],2.95);
 cornice(w,0,4.62,9.8);cornice(w,0,10.95,9.8);
 for(const u of [-2.95,0,2.95])casement(w,u,7.1,1.05,1.75);
 for(const u of [-1.48,1.48,4.3])sconce(w,u,7.25);
 bench(-9.13,11.75,PI)
}
// West: pink front next to the green one, then yellow toward the fountain.
{
 const w=front(-13.76,5.05,PI/2);
 w.f(0,2.3,-.2,14.9,4.6,.4,cream);
 w.f(-3.72,7.95,-.2,7.46,6.8,.4,pink);w.f(3.72,7.95,-.2,7.46,6.8,.4,yellow);
 arches(w,[-5.6,-2.8,0,2.8,5.6],2.8);
 cornice(w,0,4.62,14.9);cornice(w,-3.72,7.95,7.46);cornice(w,0,10.95,14.9);
 for(let i=0;i<4;i++){
  const u=-6.45+i*1.82;
  for(const h of [6.25,9.35])casement(w,u,h,.62,.85,{round:true});
  w.f(u+.91,6.3,.05,.2,3.1,.12,ivory);w.f(u+.91,9.45,.05,.2,2.8,.12,ivory)
 }
 for(let i=0;i<3;i++){
  casement(w,1.75+i*2.1,6.6,.8,1.15);casement(w,1.75+i*2.1,9.3,.6,.6,{round:true});
  sconce(w,.72+i*2.1,6.9)
 }
}
// North: brick retaining wall and pink balconies behind the fountain.
{
 const w=front(-8.75,-2.08,0);
 w.f(0,5.6,-.23,10.7,11.2,.4,pink);
 const c=canvas(512);let n=271;const v=()=>((n=n*16807%2147483647)/2147483647);
 c.fillStyle='#8d7c6a';c.fillRect(0,0,512,512);
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
  const k=v();c.fillStyle='rgb('+Math.round(120+52*k)+','+Math.round(91+45*k)+','+Math.round(70+38*k)+')';
  c.fillRect(i*64+(j%2)*32+1.5,j*32+1.5,61,29)
 }
 const brick=tex(c);brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(5.6,2.2);
 mesh(new T.PlaneGeometry(10.7,4.1),new T.MeshLambertMaterial({map:brick}),-8.75,2.05,-2.07,false);
 cornice(w,0,4.2,10.7);cornice(w,0,10.95,10.7);
 for(let i=0;i<4;i++){
  const u=-3.75+i*2.5;
  casement(w,u,5.95,.85,1.7,{round:true,light:0x5a4438,bars:0xe9dcc6,sill:false});
  w.f(u,5.0,.3,1.5,.1,.56,cream);w.f(u,5.78,.54,1.5,.08,.1,cream);
  for(let j=0;j<7;j++)w.f(u-.63+j*.21,5.4,.54,.07,.7,.07,cream,cylinder);
  casement(w,u,8.95,.75,.95);
  for(const s of [-1,1])w.f(u+s*.68,8.95,.09,.4,1.1,.07,0x47392f)
 }
}
// East: lit openings under latticed panels, russet window bays and a large medallion.
{
 const w=front(7.76,5.1,-PI/2);
 w.f(0,5.6,-.2,14.9,11.2,.4,ash);
 for(let i=0;i<5;i++){
  const u=(i-2)*2.93;
  if(i===2){
   recess(w,u,0,1.12,2.9,0xffe08a,false);
   w.f(u,2.9,.2,1.2,1.2,1.9,cream,arc);w.f(u,2.9,.15,1.34,1.34,1.2,ivory,arc);
   medallion(w,u,7.4,.98);medallion(w,u,7.4,.6);
   for(const a of [-1,1])for(const h of [5.9,8.9])w.f(u+a*1.05,h,.1,.15,.15,.09,ivory,dome)
  }else{
   recess(w,u,0,1.31,2.95,0xffe08a,false);
   w.f(u,3.86,.05,2.65,1.2,.2,yellow);w.f(u,3.12,.14,2.75,.16,.32,cream);
   for(const s of [-.56,.56]){
    w.f(u+s,3.9,.16,.96,.6,.05,ivory);w.g(u+s,3.9,.19,.82,.46,.02,0xffe2c4);
    for(let j=-3;j<=3;j++)w.f(u+s+j*.115,3.9,.206,.02,.46,.02,0x95553d);
    for(let j=-1;j<=1;j++)w.f(u+s,3.9+j*.13,.206,.82,.02,.02,0x95553d)
   }
   w.f(u,7.75,-.05,2.62,6,.18,russet);
   for(const s of [-.5,.5]){
    casement(w,u+s,6.35,.6,1.35,{round:true,sill:false});
    casement(w,u+s,9.5,.68,.95,{sill:false})
   }
   for(const h of [5.4,8.6])w.f(u,h,.25,2.4,.14,.3,cream)
  }
 }
 for(let i=0;i<=5;i++){
  const u=(i-2.5)*2.93;
  w.f(u,2.3,.22,.3,4.6,.36,ivory);w.f(u,.17,.24,.44,.34,.44,cream);w.f(u,4.42,.24,.44,.18,.44,cream);
  w.f(u,7.8,.16,.28,6.1,.26,ivory)
 }
 cornice(w,0,4.72,14.9);cornice(w,0,10.95,14.9)
}
// Stair wall above the right-hand balustrade.
{
 const w=front(6.88,-10.6,-PI/2);
 for(let i=0;i<6;i++){
  const u=7.1-i*2.55,ground=stationHeight(-10.6+u);
  if(ground<4.6){
   casement(w,u,max(6.2,ground+2.4),.85,.95);
   for(const s of [-1,1])w.f(u+s*.7,max(6.2,ground+2.4),.09,.34,1.05,.06,0x4a3528)
  }
  casement(w,u,9,.62,1.05,{round:true});
 }
 cornice(w,0,10.75,17);
 for(const u of [4.4,7.2])recess(w,u,0,1.1,3.6,0xffe08a,false)
}
// Upper landing wall on the escalator side.
{
 const w=front(-3.2,-10.6,PI/2);
 for(let i=0;i<4;i++)casement(w,-6.6+i*3.1,9.05,.7,1.05,{round:true});
 cornice(w,0,10.75,17)
}
// Triple opening to the ticket gates.
{
 const s=new T.Shape(),y=2.72,top=3.86;
 s.moveTo(-4.3,4.86);s.lineTo(5.12,4.86);s.lineTo(5.12,y);s.lineTo(4.95,y);
 const span=(a,b,r)=>{s.lineTo(b,y);s.quadraticCurveTo(b,top,b-r,top);s.lineTo(a+r,top);s.quadraticCurveTo(a,top,a,y)};
 span(2.78,4.95,.85);span(-3.92,1.92,1.25);
 s.lineTo(-4.3,y);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false,curveSegments:16});
 mesh(g,mat(0xcdbfa1),0,0,12.12,false);
 for(const [x,W] of [[2.35,.78],[-4.1,.44],[5.03,.24]]){
  part(x,1.36,12.62,W,2.72,.94,ivory);
  for(let j=1;j<6;j++)part(x,j*.46,12.62,W+.012,.018,.952,0xb7a88f);
  part(x,2.74,12.62,W+.2,.16,1.12,cream);part(x,2.6,12.62,W+.1,.1,1.03,cream)
 }
 const w=front(.5,12.3,PI);
 cornice(w,0,4.96,9.6);w.f(0,5.1,.1,3.5,3.5,2,cream,arc);w.f(0,5.1,.08,3.85,3.85,1.2,ivory,arc);
 medallion(w,0,7.15,1.05,0xe0bd6c);medallion(w,0,7.15,.62);
 cornice(w,0,10.95,11);
 for(const x of [-3.9,2.35,4.9]){
  glow('halo',quad,x,3.15,12.09,2.2,2.2,1,0xffffff,PI)
 }
}
// Painted night-blue ceiling with recessed downlights in the gate hall.
{
 const c=canvas(512,1024);let n=97;const v=()=>((n=n*16807%2147483647)/2147483647);
 c.fillStyle='#16285c';c.fillRect(0,0,512,1024);
 for(let i=0;i<13;i++){
  const x=v()*512,y=v()*1024;
  for(let j=0;j<12;j++){
   const a=x+v()*150-75,b=y+v()*80-40,r=22+v()*62,g=c.createRadialGradient(a,b,1,a,b,r);
   g.addColorStop(0,'rgba(190,196,205,.26)');g.addColorStop(1,'rgba(190,196,205,0)');c.fillStyle=g;c.fillRect(a-r,b-r,2*r,2*r)
  }
 }
 const o=mesh(new T.PlaneGeometry(9.3,23.4),new T.MeshBasicMaterial({map:tex(c),side:T.DoubleSide}),.5,4.462,24.9,false);o.rotation.x=PI/2
}

// Fluted columns with leafed capitals and corner scrolls.
{
 const shaft=new T.CylinderGeometry(1,1.06,1,120,1,true),q=shaft.attributes.position;
 for(let i=0;i<q.count;i++){
  const a=Math.atan2(q.getZ(i),q.getX(i)),k=1-.05*Math.pow(.5+.5*cos(20*a),1.6);
  q.setX(i,q.getX(i)*k);q.setZ(i,q.getZ(i)*k)
 }
 shaft.computeVertexNormals();
 const bell=new T.CylinderGeometry(1.3,.93,1,32),torus=new T.TorusGeometry(1,.13,10,48).rotateX(PI/2);
 const leaf=new T.SphereGeometry(1,8,8),scroll=new T.TorusGeometry(1,.34,8,20);
 for(const [x,z] of stationColumns){
  part(x,.16,z,.98,.32,.98,cream,0,disc);part(x,.4,z,.9,1.15,.9,cream,0,torus);
  part(x,.52,z,.8,.14,.8,cream,0,disc);part(x,.63,z,.74,.8,.74,cream,0,torus);
  part(x,5.2,z,.64,9.1,.64,cream,0,shaft);
  for(const h of [3.55,6.7])part(x,h,z,.672,.022,.672,0xcdbb97,0,disc);
  part(x,9.72,z,.64,.55,.64,cream,0,torus);part(x,10.2,z,.66,.95,.66,ivory,0,bell);
  for(let j=0;j<20;j++){
   const a=j*TAU/20,upper=j%2,R=upper?.75:.7;
   part(x+R*cos(a),upper?10.22:9.98,z+R*sin(a),.07,upper?.27:.23,.115,cream,-a,leaf)
  }
  for(let j=0;j<4;j++){
   const a=PI/4+j*PI/2;
   part(x+.88*cos(a),10.5,z+.88*sin(a),.15,.15,.24,ivory,-a,scroll)
  }
  part(x,10.75,z,1.72,.14,1.72,cream);part(x,10.87,z,1.86,.12,1.86,ivory);
  part(x,11.05,z,1.05,.3,1.05,ivory,0,disc);
 }
}
// Two low steps around the fountain basin.
part(-9,.07,4.6,4.75,.14,4.75,0xd9c9a8,0,disc);part(-9,.2,4.6,4.42,.14,4.42,0xe0d1b2,0,disc);
part(-9,.42,4.6,4.08,.7,4.08,cream,0,disc);
for(let i=0;i<36;i++){const a=i*TAU/36;part(-9+4.085*cos(a),.5,4.6+4.085*sin(a),.02,.5,.02,0xbba985,-a)}

// Escalators: steel skirts, clear balustrades and black handrails.
{
 const slope=Math.atan2(6.4,13.6),len=hypot(6.4,13.6);
 const metal=new T.MeshStandardMaterial({color:0xc2c8cb,metalness:.6,roughness:.3,envMap:reflections});
 const clear=new T.MeshStandardMaterial({color:0xa9c9d0,transparent:true,opacity:.3,roughness:.08,metalness:.1,envMap:reflections,depthWrite:false,side:T.DoubleSide});
 const rubber=mat(0x17191b),plate=mat(0x1b479c);
 const curl=new T.TorusGeometry(.42,.05,8,20,PI).rotateZ(-PI/2).rotateY(-PI/2),pane=new T.CircleGeometry(.42,20,-PI/2,PI).rotateY(-PI/2);
 for(const x of [-3.02,-1.04,.98]){
  const slab=(y,W,H,m)=>{const o=box(x,3.2+y,-8.8,W,H,len,m);o.rotation.x=slope;o.castShadow=false};
  slab(.24,.2,.3,metal);slab(.66,.03,.68,clear);slab(1.07,.12,.075,rubber);slab(.41,.23,.035,metal);
  mesh(curl,rubber,x,.65,-2,false);mesh(pane,clear,x,.65,-2,false);
  box(x,.16,-1.82,.2,.32,.5,metal);
  for(const s of [-1,1]){
   box(x+s*.028,.62,-1.8,.012,.52,.34,plate);
   sign(x<-2||x<0&&s<0?'↓':'↑',x+s*.037,.62,-1.8,1.9,s*PI/2)
  }
 }
 part(-1.02,.012,-1.72,4.1,.024,.62,0xb5babd);
 const curb=box(1.18,3.2+.42,-8.8,.2,.95,len,mat(0xb3a487));curb.rotation.x=slope;
 for(const x of [1.18,6.89,-3.25]){part(x,.62,-1.92,.34,1.24,.34,cream);part(x,1.27,-1.92,.44,.1,.44,ivory)}
}
finishParts();finishGlow()
}
// The outdoor shadow map is not redrawn underground, so it must not darken this hall.
station.traverse(o=>{o.receiveShadow=false});
root=outdoor;

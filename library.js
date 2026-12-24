// Instanced parts for a room, grouped by finish and shape.
function interiorKit(group){
 const make={
  wall:()=>new T.MeshLambertMaterial(),lit:()=>new T.MeshBasicMaterial(),
  kit:()=>new T.MeshStandardMaterial({roughness:.62,metalness:.05}),
  glass:()=>new T.MeshStandardMaterial({transparent:true,opacity:.42,roughness:.12,metalness:.1,envMap:reflections,depthWrite:false})
 };
 const lots=new Map(),base=new T.Object3D(),child=new T.Object3D();base.add(child);
 function put(kind,g,x,h,z,W,H,Z,c,ry=0,rx=0,rz=0){
  child.position.set(x,h,z);child.rotation.set(rx,ry,rz);child.scale.set(W,H,Z);child.updateMatrix();
  const key=kind+g.uuid;if(!lots.has(key))lots.set(key,{kind,g,items:[]});
  lots.get(key).items.push([base.matrix.clone().multiply(child.matrix),new T.Color(c)])
 }
 function within(x,z,r,draw){base.position.set(x,0,z);base.rotation.set(0,r,0);base.updateMatrix();draw();base.position.set(0,0,0);base.rotation.set(0,0,0);base.updateMatrix()}
 const wall=(x,h,z,W,H,Z,c)=>put('wall',cube,x,h,z,W,H,Z,c),kit=(x,h,z,W,H,Z,c,rx=0,rz=0)=>put('kit',cube,x,h,z,W,H,Z,c,0,rx,rz);
 const lit=(x,h,z,W,H,Z,c=0xfffbea)=>put('lit',cube,x,h,z,W,H,Z,c);
 const up=new V(0,1,0);
 function tube(a,b,r,c,kind='kit'){
  const p0=new V(...a),d=new V(...b).sub(p0),n=d.length();
  child.position.copy(p0).addScaledVector(d,.5);child.quaternion.setFromUnitVectors(up,d.normalize());child.scale.set(r,n,r);child.updateMatrix();
  const key=kind+cylinder.uuid;if(!lots.has(key))lots.set(key,{kind,g:cylinder,items:[]});
  lots.get(key).items.push([child.matrix.clone(),new T.Color(c)])
 }
 const plane=(g,m)=>{const o=new T.Mesh(g,m);group.add(o);return o};
 function finish(){
 for(const {kind,g,items} of lots.values()){
  const o=new T.InstancedMesh(g,make[kind](),items.length);
  items.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});group.add(o)
 }
 }
 return {put,within,wall,kit,lit,tube,plane,finish}
}
// Digital library, B1 birch lounge. Zone order follows the library's B1 guide map and the campus VR (scene 06):
// information by the plaza side, bookshelves at one end, yellow walls at the other, study rooms at the back.
// Dimensions, column spacing and furniture counts are estimates. Upper levels are scenery.
function libraryHall(e,label){
 const {w,depth:D,group}=e;
 const white=0xe2e4e3,yellow=0xd9a320,steelGrey=0x777f87,frame=0xb9bec0,wood=0xe0bd84,ink=0x20262b,brown=0x8a4c2c,tealCloth=0x1b7f73,beige=0x8d7866;
 const L=-7.5,R=5.5,F=-5,B=-16,low=4.05,one=4.6,two=9;
 const {put,within,wall,kit,lit,tube,plane,finish}=interiorKit(group);
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 let seed=1903;const noise=()=>((seed=seed*16807%2147483647)/2147483647);

 // Carpet tiles woven in alternating directions.
 {
  const c=canvas(1024),tone=['#22364a','#2c4a61','#355b6e','#587180','#6d7d84','#1e2c3b','#2a4260','#3f5f74'];
  for(let j=0;j<16;j++)for(let k=0;k<16;k++)for(let i=0;i<64;i++){
   c.fillStyle=tone[Math.floor(noise()*8)];
   if((j+k)%2)c.fillRect(j*64,k*64+i,64,1);else c.fillRect(j*64+i,k*64,1,64)
  }
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/9.6,D/9.6);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshLambertMaterial({map:t})).position.set(0,.117,-D/2);
  const ring=(g,c,h)=>plane(g.rotateX(-PI/2),new T.MeshLambertMaterial({color:c})).position.set(7.2,h,-12.5);
  ring(new T.CircleGeometry(3.75,72),0x3d7fae,.124);ring(new T.RingGeometry(3.72,4.4,72),0xe9bb35,.128);
  // Daylight falling through the roof grid.
  const s=canvas(512);s.fillStyle='#000';s.fillRect(0,0,512,512);s.setTransform(1,.22,-.5,1,120,-60);
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){s.fillStyle='rgba(255,238,205,'+(.55+.3*noise())+')';s.fillRect(20+i*88,30+j*88,76,76)}
  s.setTransform(1,0,0,1,0,0);
  plane(new T.PlaneGeometry(R-L,F-B).rotateX(-PI/2),new T.MeshBasicMaterial({map:tex(s),transparent:true,opacity:.34,blending:T.AdditiveBlending,depthWrite:false})).position.set((L+R)/2,.135,(F+B)/2)
 }

 // Perimeter walls and the low ceilings around the void.
 wall(w-.06,2.1,-D/2,.2,4.2,D,yellow);wall(-w+.06,2.1,-D/2,.2,4.2,D,0xb08a62);wall(0,2.1,-D+.05,2*w,4.2,.2,0x4a5257);
 wall(0,.22,-D+.18,2*w,.2,.06,ink);wall(w-.2,.22,-D/2,.06,.2,D,ink);
 const slab=(x,z,W,Z)=>wall(x,(low+one)/2,z,W,one-low,Z,0xd9d7d0);
 slab(0,F/2,2*w,-F);slab(0,(B-D)/2,2*w,D+B);slab((L-w)/2,(F+B)/2,w+L,F-B);slab((R+w)/2,(F+B)/2,w-R,F-B);
 for(const [x,z] of [[-10.5,-3.4],[-4,-3.4],[3.6,-3.4],[9.6,-3.4],[9.2,-7],[9.2,-10.4],[9.2,-14],[9.2,-18.4],[2.8,-18.4],[-4,-18.4],[-10.4,-18.4],[-10.4,-7],[-10.4,-10.8],[-10.4,-14.6]]){
  wall(x,low-.02,z,1.5,.06,.36,0xf4f4f0);for(const d of [-.09,.09])lit(x,low-.055,z+d,1.38,.03,.07)
 }
 for(const [x,z] of [[-7,-2.6],[7,-2.6],[11.4,-9],[6.6,-18.6],[-7.4,-18.6]]){
  wall(x,low-.03,z,.95,.08,.95,0xd0cec6);for(let i=0;i<5;i++)wall(x,low-.08,z-.28+i*.14,.7,.02,.05,0x8b8c88)
 }
 for(const [x,z] of [[8.8,-7.2],[8.8,-15],[-9.7,-6.6],[-9.7,-15.6]]){put('wall',cylinder,x,2.1,z,.34,4.1,.34,white);put('kit',cylinder,x,.2,z,.36,.2,.36,ink);solid(x,z,.72,.72)}

 // White parapets with air outlets, and the glazed gallery at the shelf end.
 const cx=(L+R)/2,cz=(F+B)/2;
 wall(cx,5.1,F,R-L,2.2,.24,white);wall(cx,5.1,B,R-L,2.2,.24,white);wall(R,5.1,cz,.24,2.2,F-B,white);
 for(let i=0;i<4;i++){kit(L+2+i*3.1,4.85,B+.14,.5,.17,.04,0x596066);kit(R-.14,4.85,F-1.6-i*2.6,.04,.17,.5,0x596066)}
 wall(L,4.65,cz,.22,1.2,F-B,white);wall(L,8.3,cz,.22,1.4,F-B,white);
 wall((L-w)/2,one-.02,cz,w+L,.06,F-B,0x9c9d99);wall((L-w)/2,7.55,cz,w+L,.12,F-B,0xdedcd5);wall((L-w)/2,two-.05,cz,w+L,.1,F-B,0xa5a5a0);
 wall(-w+.1,8.2,cz,.2,7.4,F-B,0xd9dad6);
 for(const z of [F,B])wall((L-w)/2,8.2,z,w+L,7.4,.2,0xe2e3df);
 for(let i=0;i<4;i++){lit(-10.3,7.47,F-1.6-i*2.6,2,.03,.1);kit(-12.8,5.9,F-1.6-i*2.6,.06,1.9,1.7,0x3f4b52)}
 function rails(h,z0,z1){
  const n=max(1,Math.round(abs(z1-z0)/1.2));
  put('glass',cube,L,h+.5,(z0+z1)/2,.03,.86,abs(z1-z0),0x9fd8ca);kit(L,h+1.02,(z0+z1)/2,.08,.07,abs(z1-z0),brown);
  for(let i=0;i<=n;i++)kit(L,h+.5,z0+(z1-z0)*i/n,.05,1,.04,frame)
 }
 for(const h of [5.2,two]){rails(h,F-.1,-11.9);rails(h,-15.7,B+.1)}

 // Faceted glass roof carried by white tubes.
 {
  const c=canvas(256),g=c.createLinearGradient(0,0,0,256);
  g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#eaf4fb');g.addColorStop(1,'#bcd8ea');c.fillStyle=g;c.fillRect(0,0,256,256);
  const sky=new T.MeshBasicMaterial({map:tex(c),side:T.DoubleSide});
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  // Corners run low-left, low-right, high-right, high-left.
  function facet(a,b,c,d,nu,nv,ribs){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));
   g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));plane(g,sky);
   for(let i=0;i<=nu;i++){const rib=i%ribs===0;tube(mix(a,b,i/nu),mix(d,c,i/nu),rib?.1:.02,rib?white:0x5c666c,'wall')}
   for(let i=0;i<=nv;i++){const rib=i===0||i===nv;tube(mix(a,d,i/nv),mix(b,c,i/nv),rib?.13:.02,rib?white:0x5c666c,'wall')}
  }
  const lo=6.2,hi=11.7,f=-8.1,b=-12.9,r=2.6;
  facet([L,lo,F],[R,lo,F],[r,hi,f],[L,hi,f],9,4,3);
  facet([L,lo,B],[R,lo,B],[r,hi,b],[L,hi,b],9,4,3);
  facet([R,lo,B],[R,lo,F],[r,hi,f],[r,hi,b],6,4,3);
  facet([-w,hi,b],[r,hi,b],[r,hi,f],[-w,hi,f],12,4,3);
  for(let i=0;i<4;i++){const u=-7.5+i*3.35;tube([u,hi,b],[u+3.35,hi,f],.05,white,'wall');tube([u,hi,f],[u+3.35,hi,b],.05,white,'wall')}
 }
 // Leaning columns at the edge of the void.
 for(const [x,z,X,Z] of [[-6.3,F-.35,-4.4,-7.7],[-3.3,F-.35,-1.6,-7.7],[4.4,F-.5,2.7,-7.9],[-1.1,B+.35,-.2,-13.1],[5.1,B+.4,2.8,-12.8],[R-.25,-9.4,2.8,-10.4]]){
  tube([x,.12,z],[X,11.5,Z],.23,white,'wall');put('kit',cylinder,x,.16,z,.32,.06,.32,0xd4d7d6);solid(x+.05,z,.85,.85)
 }

 // Folded steel stair. It is closed at the foot because the upper floors are not modelled.
 {
  function flight(u0,h0,u1,h1,z){
   const n=14,du=(u1-u0)/n,dh=(h1-h0)/n,a=Math.atan2(h1-h0,u1-u0),len=hypot(u1-u0,h1-h0),mx=(u0+u1)/2,mh=(h0+h1)/2;
   const tilt=abs(a)>PI/2?a-Math.sign(a)*PI:a;
   for(let i=0;i<n;i++){kit(u0+du*(i+.5),h0+dh*(i+1)-.03,z,abs(du)+.03,.06,1.6,0xa6a8a6);kit(u0+du*i,h0+dh*(i+.5),z,.03,dh,1.6,steelGrey)}
   kit(mx,mh-.2,z,len,.05,1.6,0x646c74,0,tilt);
   for(const s of [-1,1]){
    kit(mx,mh-.02,z+s*.84,len+.1,.36,.07,steelGrey,0,tilt);
    put('glass',cube,mx,mh+.68,z+s*.84,len,.86,.03,0x9fd8ca,0,0,tilt);kit(mx,mh+1.16,z+s*.84,len+.06,.07,.08,brown,0,tilt);
    for(let i=0;i<=4;i++)kit(u0+(u1-u0)*i/4,h0+(h1-h0)*i/4+.6,z+s*.84,.05,1.05,.045,frame)
   }
  }
  function landing(h){
   kit(-.75,h-.16,-13.8,2.15,.32,3.7,steelGrey);kit(-.75,h+.01,-13.8,2.05,.03,3.6,0xa6a8a6);
   put('glass',cube,.3,h+.55,-13.8,.03,.9,3.6,0x9fd8ca);kit(.3,h+1.08,-13.8,.08,.07,3.66,brown);
   for(const z of [-15.62,-11.98]){put('glass',cube,-.75,h+.55,z,2.1,.9,.03,0x9fd8ca);kit(-.75,h+1.08,z,2.15,.07,.08,brown)}
   for(let i=0;i<4;i++)kit(.3,h+.55,-15.6+i*1.2,.05,1.05,.05,frame)
  }
  const a=-14.72,b=-12.88;
  flight(-7.1,.12,-1.8,2.35,a);landing(2.35);flight(-1.8,2.35,L,one,b);
  flight(L,one,-1.8,6.8,a);landing(6.8);flight(-1.8,6.8,L,two,b);
  put('kit',cylinder,-.55,3.4,-13.8,.17,6.6,.17,steelGrey);solid(-3.45,-13.8,8,3.9)
 }

 // Birch shelves: a full-height wall of books, a reading bar and stools.
 {
  const c=canvas(2048,512);c.fillStyle='#5e4029';c.fillRect(0,0,2048,512);
  for(let r=0;r<8;r++){
   for(let x=4;x<2044;){
    const W=5+noise()*8,H=36+noise()*18;if(noise()<.07){x+=14+noise()*46;continue}
    c.fillStyle='hsl('+Math.round(noise()*360)+' '+Math.round(10+noise()*34)+'% '+Math.round(28+noise()*54)+'%)';c.fillRect(x,r*64+60-H,W-1,H);x+=W
   }
   c.fillStyle='#9a6d45';c.fillRect(0,r*64+59,2048,5)
  }
  c.fillStyle='#9a6d45';for(let i=0;i<=16;i++)c.fillRect(i*127.6,0,6,512);
  const o=plane(new T.PlaneGeometry(17.6,3.7),new T.MeshLambertMaterial({map:tex(c)}));o.position.set(-w+.42,2,-11.6);o.rotation.y=PI/2;
  wall(-w+.24,2,-11.6,.32,3.8,17.7,0x7b5637);solid(-w+.3,-11.6,.7,17.8);
  label('북라운지',-w+.5,3.1,-10.4,2.6,'#e9e0d0','#4a3524').rotation.y=PI/2;
  kit(-11.35,1,-17.6,.55,.07,4.4,wood);for(const z of [-19.6,-15.6])kit(-11.35,.55,z,.5,.86,.07,wood);
  for(let i=0;i<5;i++){put('kit',cylinder,-10.6,.72,-19.4+i*.9,.17,.05,.17,brown);for(const s of [-.1,.1])kit(-10.6+s,.42,-19.4+i*.9,.03,.6,.2,brown)}
  solid(-11.1,-17.6,1.4,4.6)
 }

 // Information counter with alternating white and orange fronts.
 {
  for(let i=0;i<6;i++){const X=-10.9+i*1.12,tall=i%2===0;kit(X,tall?.68:.55,-2.25,1.1,tall?1.12:.84,.5,tall?0xf1f1ee:0xc9722f)}
  wall(-8.1,3.5,-2.25,7,.62,.22,0xe8e6df);label('자작나무라운지',-8.1,3.52,-2.38,3.6,'','#5b4632').rotation.y=PI;
  label('인포메이션',-8.1,.72,-2.52,1.1,'','#234d73').rotation.y=PI;
  kit(-9.4,1.3,-.55,2.4,2.2,.35,0x9a744f);for(let i=0;i<4;i++)kit(-9.4,.5+i*.55,-.75,2.3,.3,.1,[0x6b7f86,0x8c5b45,0x49606b,0xb8a47e][i]);
  for(const x of [-9.8,-7.6]){kit(x,1.32,-2.1,.55,.36,.05,ink);kit(x,1.1,-2.1,.06,.2,.06,ink)}
  solid(-8.1,-1.35,7.2,2.4);
  wall(-11.8,1.9,-1.35,.12,3.6,2,0xe0ddd4);wall(-4.45,1.9,-1.35,.12,3.6,2,0xe0ddd4)
 }

 // Dark glazed study rooms along the back, divided by yellow piers.
 {
  const c=canvas(1024,256),g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#3b4549');g.addColorStop(.5,'#262e33');g.addColorStop(1,'#181e23');c.fillStyle=g;c.fillRect(0,0,1024,256);
  for(let i=0;i<14;i++){c.fillStyle='rgba(220,232,236,.35)';c.fillRect(30+i*73,28+(i%3)*12,34,4)}
  for(let i=0;i<8;i++){c.fillStyle='rgba(190,205,212,.14)';c.fillRect(0,112+i*6,1024,3)}c.fillStyle='#3d5a86';c.fillRect(0,164,1024,3);
  const m=new T.MeshBasicMaterial({map:tex(c)});
  const face=(x,z,W,r)=>{const o=plane(new T.PlaneGeometry(W,3.75),m);o.position.set(x,2.02,z);o.rotation.y=r};
  face(0,-D+.2,2*w-.6,0);
  for(let i=0;i<=16;i++){const x=-11.7+i*1.52;kit(x,2.02,-D+.26,.07,3.8,.1,frame)}
  for(const h of [.2,2.85,3.85])kit(.5,h,-D+.26,24.6,.07,.1,frame);
  for(const x of [-7.2,.45,8.1]){wall(x,2.05,-D+.32,.75,3.9,.36,yellow);solid(x,-D+.3,.9,.7)}
  ['A','B','C','D'].forEach((s,i)=>{const x=-9.6+i*6.4;label('그룹스터디룸 '+s,x,2.62,-D+.35,1.7,'#e8ecec','#26414f');for(const d of [-.06,.06])kit(x+d,1.4,-D+.34,.03,.8,.04,frame)});
  // Multimedia room door on the yellow wall.
  kit(w-.2,1.35,-3.4,.08,2.5,1.7,0xc99a2f);for(const d of [-.42,.42])for(let j=0;j<4;j++)kit(w-.25,.55+j*.56,-3.4+d,.04,.46,.6,0x7d8a90);
  label('멀티미디어실',w-.3,2.86,-3.4,1.5,'#e9eeee','#234d73').rotation.y=-PI/2;
 }

 // Furniture.
 const chair=(x,z,r,c)=>within(x,z,r,()=>{
  kit(0,.45,0,.56,.1,.54,c);kit(0,.72,.27,.54,.52,.08,c,.2);
  for(const s of [-1,1]){kit(s*.3,.65,.02,.05,.05,.52,brown);for(const t of [-1,1])kit(s*.27,.27,t*.22,.045,.42,.045,brown,t*.12,-s*.1)}
 });
 function table(x,z,c,{W=2,Z=1.05,legs=white,seats=2,turn=false}={}){
  within(x,z,turn?PI/2:0,()=>{
   kit(0,.77,0,W,.06,Z,wood);kit(0,.72,0,W-.04,.05,Z-.04,legs);
   for(const s of [-1,1]){for(const t of [-1,1])kit(s*(W/2-.05),.42,t*(Z/2-.05),.06,.62,.06,legs);kit(s*(W/2-.05),.15,0,.06,.05,Z,legs)}
   if(noise()<.6)kit(.2,.86,.08,.24,.13,.02,0xf7f7f3)
  });
  for(let i=0;i<seats;i++)for(const s of [-1,1]){
   const along=(i-(seats-1)/2)*.86,off=s*(Z/2+.34);
   chair(x+(turn?off:along),z+(turn?-along:off),turn?(s>0?PI/2:-PI/2):(s>0?0:PI),c)
  }
  solid(x,z,turn?Z+1.7:W+.1,turn?W+.1:Z+1.7)
 }
 const black=0x23272a,olive=0x6d7250;
 table(-3.7,-8.5,black);table(3.5,-7.3,olive,{seats:2});
 table(5.6,-11.5,olive,{legs:ink});table(9.6,-11.2,black,{legs:ink});table(6.3,-15,black,{legs:ink});
 table(6.4,-2.5,black,{legs:white});table(10,-5.4,black,{legs:ink});table(5.2,-18.6,black);
 table(-10.4,-5,olive,{W:.95,Z:.85,seats:1});table(-10.3,-9.2,olive,{W:.95,Z:.85,seats:1});table(-10.3,-12.4,olive,{W:.95,Z:.85,seats:1});
 // Long reading counter on the yellow wall.
 kit(w-.55,.77,-13,.65,.06,11.6,wood);for(let i=0;i<5;i++)kit(w-.55,.42,-7.4-i*2.8,.55,.65,.06,ink);
 for(let i=0;i<8;i++)chair(w-1.15,-8-i*1.4,PI*1.5+PI,i%3?0x8a5a3c:black);solid(w-.85,-13,1.5,11.8);
 // White computer booths, a green bench and the red sofa.
 for(let i=0;i<3;i++){const x=-5.2+i*1.5;kit(x,.77,-18.5,1.4,.05,.8,0xf2f2ee);kit(x,1,-18.9,1.4,.95,.05,0xf2f2ee);kit(x-.72,.85,-18.5,.05,1.2,.85,0xf2f2ee);kit(x,1.1,-18.72,.55,.36,.05,ink);chair(x,-17.75,0,black)}
 solid(-3.7,-18.3,4.8,1.9);
 kit(1.3,.38,-18.9,2.2,.42,.75,0x7fa33a);kit(1.3,.75,-19.25,2.2,.5,.16,0x3a3f42);solid(1.3,-19,2.3,1);
 kit(10.6,.38,-19.9,2.6,.45,.8,0xc02a2a);kit(10.6,.75,-20.25,2.6,.4,.18,0xc02a2a);solid(10.6,-19.9,2.7,1);solid(12.4,-19.9,1.3,2);
 // Closed parasols and a display stand.
 const cloth=new T.CylinderGeometry(.13,.3,1,9,1);
 for(const [x,z,c] of [[-6.1,-7.4,tealCloth],[1.75,-9.6,beige],[3,-16.9,tealCloth]]){
  kit(x,.17,z,.9,.08,.9,0xb4b3ae);put('kit',cylinder,x+.3,1.65,z,.045,3,.045,ink);kit(x+.15,3.05,z,.4,.06,.06,ink);
  put('kit',cloth,x,1.9,z,1,2.2,1,c);put('kit',cloth,x,1.35,z,1.08,.3,1.08,c);put('kit',cylinder,x,3.02,z,.09,.12,.09,c);solid(x+.05,z,1,1)
 }
 kit(-8.4,.18,-6.3,.8,.1,.6,ink);kit(-8.4,1.1,-6.3,.08,1.8,.08,ink);kit(-8.4,1.65,-6.24,1.35,.8,.07,0x11171b);solid(-8.4,-6.3,1.4,.7);

 finish();
 const light=new T.PointLight(0xfff6e4,92,34,1.8);light.position.set(-1,8.4,-10.5);group.add(light);e.lamp=light;light.visible=false
}

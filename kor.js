// College of Korean Medicine. The north front follows the campus VR (scene 09) and the campus-map photo; the roof, the
// west end and the rhythm of the south windows follow the aerial VR (scene 01). The outline and the position of the
// door follow OpenStreetMap relation 13941209. Heights, the ground storey and the whole first floor are estimates.
// Frame: u runs west along the north front from its east corner, v runs south into the building, h is measured from 1F.
const korO=[-95.9,108.7],korC=.9417,korS=.3363;
const korAt=(u,v)=>[korO[0]-korC*u-korS*v,korO[1]-korS*u+korC*v];
const korUV=(x,z)=>[-(x-korO[0])*korC-(z-korO[1])*korS,-(x-korO[0])*korS+(z-korO[1])*korC];
const korTrees=[2.5,9,15.5,22,28.5,35,48,55].map((u,i)=>[u,-2.7-(i%2)*.4]);
const korDrum=[65,-1.2,2.6];
function korFree(x,z){
 const [u,v]=korUV(x,z);
 if(u<-3||u>72||v<-6||v>30)return true;
 if(u>39.6&&u<45&&v>-1.25&&v<.5)return false;
 if(hypot(u-korDrum[0],v-korDrum[1])<korDrum[2]+.3)return false;
 // The link to the Bionano institute closes the gap between the two buildings.
 if(u>60.8&&x>-165&&z>102.7&&z<111.7)return false;
 if([18.75,24.25].some(b=>abs(u-42.3)<.32&&abs(v-b)<.32))return false;
 return !korTrees.some(([a,b])=>hypot(u-a,v-b)<.45)
}
{
 const f0=frameAt(korO[0],korY,korO[1],PI-.343),f=(u,h,v,w,H,d,c,g,roll)=>f0(u,h,-v,w,H,d,c,g,roll);
 const paleC=0xe4dfd9,shadeC=0x6fb0be,frameC=0x55777c,deepC=0x17353c,plantC=0x1d4a43;
 const floors=[0,5.3,10.03,14.76,19.5],roof=24.2,top=25.7,westTop=26.2,W=61,T0=40,T1=44.6,towerTop=31.6,out=.95;
 let n=3903;const rnd=()=>((n=n*16807%2147483647)/2147483647);
 const flat=(P,Q,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.computeVertexNormals();return mesh(g,mat)};
 // Stone cladding: sixteen panels per repeat, 1.2 m wide and .95 m high.
 const stoneM=(()=>{
  const c=canvas(512);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=Math.round(188+rnd()*13);c.fillStyle='rgb('+v+','+(v-10)+','+(v-15)+')';c.fillRect(i*128,j*128,128,128);c.fillStyle='rgba(74,62,60,.42)';c.fillRect(i*128,j*128,128,3);c.fillRect(i*128,j*128,2,128)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})
 })();
 // One storey of ribbon glazing, eight panes: dark head, tall pane, opening vent, dark spandrel.
 const ribbon=(()=>{
  const c=canvas(1024,256);
  for(let i=0;i<8;i++){
   const x=i*128;c.fillStyle='#16343f';c.fillRect(x,0,128,256);
   const g=c.createLinearGradient(x,30,x+30,150);g.addColorStop(0,'#8fcfd0');g.addColorStop(.6,'#5aa6ad');g.addColorStop(1,'#3f858f');c.fillStyle=g;c.fillRect(x+4,30,120,112);
   if(rnd()<.5){c.fillStyle='rgba(196,226,222,'+(.2+rnd()*.3)+')';c.fillRect(x+5,31,118,30+rnd()*70)}
   c.fillStyle='#204650';c.fillRect(x+4,146,120,40);c.fillStyle='#74adb2';c.fillRect(x+66,150,54,32);
   c.fillStyle='#4e7f87';c.fillRect(x,142,128,4);c.fillRect(x,186,128,3);c.fillRect(x,0,4,256)
  }
  const t=tex(c);t.wrapS=T.RepeatWrapping;t.anisotropy=8;
  return new T.MeshStandardMaterial({map:t,roughness:.22,metalness:.1,envMap:reflections,envMapIntensity:.36,side:T.DoubleSide})
 })();
 const glassM=new T.MeshStandardMaterial({color:0x347480,roughness:.16,metalness:.2,envMap:reflections,envMapIntensity:.6,side:T.DoubleSide});
 const face=(a,b,h0,h1,mat,U=1/4.8,H=1/3.8,s0=0)=>{
  const [x0,z0]=korAt(...a),[x1,z1]=korAt(...b),A=korY+h0,B=korY+h1,l=hypot(b[0]-a[0],b[1]-a[1])*U;
  const t0=mat===ribbon?0:h0*H,t1=mat===ribbon?1:h1*H;
  return flat([x0,A,z0,x1,A,z1,x1,B,z1,x0,A,z0,x1,B,z1,x0,B,z0],[s0,t0,s0+l,t0,s0+l,t1,s0,t0,s0+l,t1,s0,t1],mat)
 };
 const slab=(P,h,color)=>{
  const g=new T.BufferGeometry(),a=P.map(q=>new T.Vector2(...q)),v=[];
  for(const tri of T.ShapeUtils.triangulateShape(a,[]))for(const i of tri){const [x,z]=korAt(...P[i]);v.push(x,korY+h,z)}
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return mesh(g,new T.MeshLambertMaterial({color,side:T.DoubleSide}))
 };

 // Stone walls, with an opening for the entrance on the east side of the west wing.
 const low=-3.5,D=18,S=25,K=45.7,door=[19.6,23.4],doorH=3.4;
 face([0,0],[T0,0],low,top,stoneM);face([T1,0],[W,0],low,westTop,stoneM);
 face([W,0],[W,S],low,westTop,stoneM);face([W,S],[K,S],low,westTop,stoneM);
 face([K,S],[K,door[1]],low,westTop,stoneM);face([K,door[0]],[K,D],low,westTop,stoneM);face([K,door[1]],[K,door[0]],doorH,westTop,stoneM);
 face([K,D],[3.6,D],low,top,stoneM);face([3.6,D],[3.6,10.5],low,top,stoneM);face([3.6,10.5],[0,10.5],low,top,stoneM);face([0,10.5],[0,0],low,top,stoneM);
 // The west wing is a little taller, so its side shows above the main roof.
 face([T1,0],[T1,D],roof,westTop,stoneM);face([T1,D],[K,D],roof,westTop,stoneM);

 // North front: four ribbons between stone, a stone band under the top one and blue-glass shades under the others.
 const G0=5.4,ribs=[[20.3,23.9],[15.15,18.75],[10.4,14.35],[5.7,9.65]];
 for(const [a,b] of ribs)face([G0,-.06],[T0,-.06],a,b,ribbon,1/17.3);
 for(let i=0;i<=16;i++)for(const [a,b] of ribs)f(G0+(T0-G0)*i/16,(a+b)/2,-.1,.06,b-a,.1,frameC);
 for(const [a,b] of ribs)for(const h of [a,b])f((G0+T0)/2,h,-.11,T0-G0,.09,.14,frameC);
 for(const h of [floors[1],floors[2],floors[3]]){
  for(const [a,b] of [[-.1,T0],[T1,W+.1]]){
   f((a+b)/2,h,-.2,b-a,.62,.1,shadeC);f((a+b)/2,h+.34,-.2,b-a,.06,.34,frameC);f((a+b)/2,h-.34,-.2,b-a,.06,.34,frameC);
   const m=Math.round((b-a)/2.16);for(let i=0;i<=m;i++)f(a+(b-a)*i/m,h,-.24,.05,.62,.08,frameC)
  }
 }
 const slot=(a,b,h0,h1)=>{const m=(a+b)/2;f(m,(h0+h1)/2,-.05,b-a,h1-h0,.12,0x2c626c);f(m,h0+(h1-h0)*.36,-.1,b-a-.1,(h1-h0)*.16,.06,deepC);for(const u of [a,b])f(u,(h0+h1)/2,-.08,.07,h1-h0,.18,frameC);for(const h of [h0,h0+(h1-h0)*.47,h1])f(m,h,-.08,b-a,.07,.16,frameC)};
 for(const [h0,h1] of [[20.45,24.15],[15.6,19.45],[10.4,14.35],[5.7,9.65]]){slot(2.1,3.5,h0,min(h1,23.9));slot(51.6,52.6,h0,h1);slot(57.9,58.9,h0,h1)}
 f(T0/2,top+.06,.12,T0,.14,.5,paleC);f((T1+W)/2,westTop+.06,.12,W-T1,.14,.5,paleC);
 // Ground storey behind the trees; not visible in any source.
 for(let i=0;i<8;i++){const a=G0+i*4.32;f(a+2.16,2.2,-.05,3.4,3,.12,0x2a5a64);for(const s of [0,1.7,3.4])f(a+.46+s,2.2,-.1,.07,3,.14,frameC);for(const h of [.7,2.75,3.7])f(a+2.16,h,-.1,3.4,.07,.14,frameC)}

 // Glazed stair tower with white fins.
 {
  const w=T1-T0;
  face([T0,-out],[T1,-out],low,towerTop-.25,glassM);face([T0,0],[T0,-out],low,towerTop,glassM);face([T1,-out],[T1,0],low,towerTop,glassM);
  for(const u of [T0,T1]){f(u,(low+towerTop)/2,-out/2+.1,.3,towerTop-low,out+.6,paleC);f(u,(top+towerTop)/2,1.8,.3,towerTop-top,3.6,paleC)}
  face([T0,3.6],[T1,3.6],roof,towerTop,stoneM);f((T0+T1)/2,towerTop-.1,1.3,w,.2,4.6,paleC);
  for(const k of [1,2])f(T0+w*k/3,(low+towerTop)/2,-out-.04,.08,towerTop-low-.4,.1,0x274b55);
  for(let h=.55;h<towerTop-.5;h+=4.73)for(const d of [0,.62,2.05,3.45])if(h+d<towerTop-.4)f((T0+T1)/2,h+d,-out-.04,w-.3,.08,.1,0x274b55);
  for(let k=0;k<6;k++)for(let i=0;i<3;i++)f(T0+w*(i+.3)/3,.86+k*4.73,-out-.03,w/6.6,.5,.05,0x1b3a43);
  for(let i=0;i<3;i++)f(T0+w*(i+.5)/3,towerTop-.95,-out-.02,w/3-.12,1.15,.05,0x3fae9f)
 }
 // Lettering on the west wing: it spans the two window columns, from centre to centre (campus VR, scene 09).
 {const r=PI-.343,[x,z]=korAt(55.25,-.14);sign('한의과대학',x,korY+25.49,z,11.25,r,'#25409a');const [a,b]=korAt(55.25,-.13);sign('College of Korean Medicine',a,korY+24.47,b,6.1,r,'#25409a')}

 // South side: pale piers and dark windows on five floors.
 const south=(v,a,b,parts,H)=>{
  let u=b;for(const [w,kind] of parts){
   u-=w;
   if(kind)for(let k=0;k<5;k++){
    const h=floors[k]+(k?1.05:1.2),q=2.45,m=u+w/2;
    f(m,h+q/2,v+.03,w,q,.1,[0x223a42,0x294a50,0x1e3339][Math.floor(rnd()*3)]);
    for(let i=0;i<=kind;i++)f(u+w*i/kind,h+q/2,v+.09,i%2&&kind>1?.07:.12,q,.12,paleC);f(m,h+q*.3,v+.08,w,.06,.1,0x7d9296);f(m,h-.06,v+.12,w+.2,.12,.22,paleC)
   }
  }
  for(let k=1;k<5;k++)f((a+b)/2,floors[k]-.06,v+.03,b-a,.07,.08,0xa1948d);f((a+b)/2,H+.06,v-.12,b-a,.14,.5,paleC)
 };
 south(S,K,W,[[1.3,0],[2.4,1],[1.6,0],[7.4,4],[2.6,0]],westTop);
 south(D,3.6,K,[[1.6,0],[7,4],[1.4,0],[7,4],[1.4,0],[7,4],[1.4,0],[7,4],[1.6,0],[2.4,1],[4.3,0]],top);
 // West end: one column of slots over a dark recess. East end: estimated to match.
 const side=(u,dir,v,h0,h1,w=1.1)=>{f(u+dir*.04,(h0+h1)/2,v,.1,h1-h0,w,0x274e57);for(const s of [-1,1])f(u+dir*.08,(h0+h1)/2,v+s*w/2,.16,h1-h0,.08,frameC);f(u+dir*.08,h0+(h1-h0)*.45,v,.14,.07,w,frameC)};
 for(let k=2;k<5;k++)side(W,1,12.5,floors[k]+.9,floors[k]+3.5,1.5);side(W,1,12.5,.1,3.2,3);f(W+.9,3.45,12.5,1.8,.16,4.2,0x4a5558);
 for(let k=1;k<5;k++)side(0,-1,5.2,floors[k]+.7,floors[k]+3.7);
 f(W-.12,westTop+.06,S/2,.5,.14,S,paleC);f(K+.12,westTop+.06,(D+S)/2,.5,.14,S-D,paleC);f(.12,top+.06,5.25,.5,.14,10.5,paleC);

 // Roof, dark green plant room beside the tower and its pale-blue skylight.
 slab([[0,0],[T1,0],[T1,D],[3.6,D],[3.6,10.5],[0,10.5]],roof,0xcab6a2);slab([[T1,0],[W,0],[W,S],[K,S],[K,D],[T1,D]],roof+.5,0xcab6a2);
 f(46.2,28.1,7.2,7.6,6.4,9.4,plantC);for(let i=0;i<=6;i++)f(42.4+i*1.267,28.1,2.46,.07,6.4,.08,0x12342f);for(let i=0;i<=7;i++)for(const u of [42.36,50.04])f(u,28.1,2.6+i*1.31,.08,6.4,.07,0x12342f);
 f(46.2,31.36,7.2,7.9,.14,9.7,0x9aa39c);f(47.4,31.55,9.4,4.4,.3,4,0x74b4cc);
 for(const [u,v] of [[9,7],[13,7],[31,11]]){f(u,roof+.75,v,2.2,1.5,1.7,0xc4c8c4);f(u,roof+1.55,v,1.5,.1,1.3,0x6f7776)}
 for(const [u,h] of [[.5,top],[20.5,top],[60.3,westTop]]){f(u,h+.3,.3,.09,.6,.09,0x555c60);f(u,h+.68,.3,.4,.24,.3,0x444b4f)}

 // Link to the Bionano institute: only its outline is known.
 {
  const edge=z=>korO[0]-korC*W-korS*((z-korO[1]+korS*W)/korC),P=[[-164.7,103],[edge(103),103],[edge(111.3),111.3],[-164.7,111.3]];
  const block=(h0,h1,color)=>mesh(new T.ExtrudeGeometry(new T.Shape(P.map(([x,z])=>new T.Vector2(x,-z))),{depth:h1-h0,bevelEnabled:false}).rotateX(-PI/2),new T.MeshLambertMaterial({color,side:T.DoubleSide}),0,korY+h0,0);
  block(-3,6,0x2a565a);block(6,6.24,0xd9dcd8);for(let x=-164.2;x<edge(111.3);x+=.9)box(x,korY+2,111.33,.06,8,.06,0x86aca7)
 }
 // Low round glass structure beside the north-west corner (aerial VR); its use is unknown.
 {
  const [u,v,R]=korDrum,[x,z]=korAt(u,v),cap=c=>new T.MeshLambertMaterial({color:c});
  mesh(new T.CylinderGeometry(R,R,5,36,1,true),glassM,x,korY+.9,z);
  for(let i=0;i<16;i++){const a=i/16*TAU;box(x+(R+.03)*sin(a),korY+.9,z+(R+.03)*cos(a),.07,5,.07,0x9db8b6,a)}
  mesh(new T.CylinderGeometry(R+.35,R+.35,.2,36),cap(0xdfe4e1),x,korY+3.5,z);mesh(new T.CylinderGeometry(R-.2,R+.1,.22,36),cap(0x6fb2ae),x,korY+3.7,z)
 }

 // Entrance on the east side of the wing, where the map marks a door. Its design is an estimate.
 {
  const m=21.5;
  f(43.9,3.62,m,3.6,.18,7,0xd7dbd9);f(43.9,3.5,m,3.4,.06,6.8,0xb8bdbb);f(42.12,3.62,m,.08,.34,7,0x7d898c);
  for(const v of [18.75,24.25])f(42.3,1.75,v,.09,3.5,.09,0xc9cfce,cylinder);
  for(const v of door)f(K-.04,doorH/2,v,.2,doorH,.12,frameC);f(K-.04,doorH-.05,m,.2,.12,3.8,frameC);
  const [x,z]=korAt(K-.1,m);sign('한의과대학',x,korY+4.4,z,4.2,PI/2-.343,'#25409a');
  const c=canvas(256);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=Math.round(176+rnd()*20);c.fillStyle='rgb('+v+','+(v-5)+','+(v-13)+')';c.fillRect(i*64+1,j*64+1,62,62)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;const P=[[36.5,18.1],[K,18.1],[K,27.5],[36.5,27.5]],p=P.map(q=>korAt(...q)),y=korY+.04;
  flat([0,1,2,0,2,3].flatMap(i=>[p[i][0],y,p[i][1]]),[0,1,2,0,2,3].flatMap(i=>[P[i][0]/2.4,P[i][1]/2.4]),new T.MeshLambertMaterial({map:t,side:T.DoubleSide})).castShadow=false
 }
 // Row of trees along the north front.
 korTrees.forEach(([u,v],i)=>{
  const [x,z]=korAt(u,v),g=height(x,z)-korY,H=5.1+(i%3)*.5;
  f(u,g+H*.32,v,.13,H*.7,.13,0x6a5140,cylinder);
  for(let k=0;k<9;k++){const a=k*2.4,r=k<2?.2:.85+.4*rnd();f(u+1.25*r*cos(a),g+H*(.6+.075*(k%5)),v+r*sin(a)*.9,1.15,.85,1,[0x6f9a3a,0x5f8c33,0x7fa845][k%3],crown)}
 });
 finishParts();
 const [x,z]=korAt(K,21.5),[sx,sz]=korAt(K-6,21.5),at=['한의과대학',x,z,sx,sz],r=PI/2-.343;spots.push(at);
 entries.push({id:3903,name:at[0],x,z,c:cos(r),s:sin(r),r,y:korY,w:3.3,depth:14.6,blocks:[]})
}

// First floor. No photo or plan was found: the layout, finishes and furniture are all estimates.
// The directory lists only the facilities named on the campus map, without floors or room numbers.

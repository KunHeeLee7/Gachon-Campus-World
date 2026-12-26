// Provisional first-floor footprints, in local metres. No inter-floor travel.
const wingThemes={
 3900:['VISION TOWER',0x1c3a6b,'lobby'],3743:['AI ENGINEERING',0x3b4a55,'plain'],
 3613:['ARTECHNE',0x1596d4,'lobby'],3614:['ENGINEERING 1',0x394b58,'lobby'],3902:['ENGINEERING 2',0x1596d4,'lobby'],3901:['BIONANO',0x2b7f7a,'lobby'],3903:['KOREAN MEDICINE',0x25409a,'lobby'],
 3644:['CENTRAL LIBRARY',0x895f40,'books'],3606:['AI LIBRARY',0x2f3b42,'books'],
 3620:['GLOBAL CENTER',0x43695a,'plain'],3659:['STUDENT UNION',0x4d6d78,'plain'],
 3615:['ARTS 2',0x6b6f74,'plain'],3616:['ARTS 1',0x5f5b55,'plain'],
 3643:['EDUCATION',0x46545a,'plain'],3619:['GRADUATE SCHOOL',0x434565,'plain'],
 3575:['LAW',0x353944,'plain'],3740:['RESIDENCE 1',0x5c6b68,'plain'],3744:['RESIDENCE 3',0x3d4448,'plain']
};
// Halls whose interior is known only in part stay empty: walls, floor and light, plus what a source shows (see fitout.js).
const hallWalls={3743:0xc4c6c4,3620:0xb9bab8,3619:0xe2d9ca,3744:0xd9dad8};
function buildFirstFloor(e){
 const {w,depth:D,id,x,y,z,r,c,s,name}=e, [title,accent]=wingThemes[id]||[name,0x344961];
 const group=e.group=new T.Group();group.name=name;group.position.set(x,y,z);group.rotation.y=r;outdoor.add(group);
 const items=[],dark=0x34424b,ivory=0xeee7da;
 function block(a,h,b,W,H,L,color,solid=false){
  items.push([a,h,b,W,H,L,color]);if(solid)e.blocks.push([a,b,W,L])
 }
 function textAt(label,a,h,b,width,bg,fg='#fff'){
  const obj=sign(label,0,0,0,width,0,fg,bg);group.add(obj);obj.position.set(a,h,b);return obj
 }
 block(0,-.07,-D/2,w*2,.32,D+.54,0xd4cfc3);
 const custom=customHalls.get(id);
 if(custom)custom.build(e,textAt);
 else if(id===3606){
  for(const side of [-1,1]){
   block(side*(w+2)*.5,1.8,0,w-2,3.6,.12,0x2b373d);
   for(let i=0;i<=6;i++)for(const v of [-.1,.1])block(side*(2.1+i*(w-2.15)/6),1.8,v,.07,3.6,.08,0xb9bec0);
   for(const h of [.12,2.55])for(const v of [-.1,.1])block(side*(w+2)*.5,h,v,w-2,.07,.08,0xb9bec0);
   block(side*2,1.79,0,.17,3.58,.38,0xb9bec0)
  }
 }
 else {
 const wall=hallWalls[id]||ivory,F=e.front||w,glass=e.glass||0x497184;
 block(0,4.17,-D/2,w*2,.22,D+.38,ivory);
 block(0,2.1,-D,2*w,4.2,.26,wall);
 for(let i=0;i<D;i++)block(0,.095,-i,2*w,.009,.016,0x99948c);
 for(let i=-w+1;i<w;i++)block(i,.095,-D/2,.014,.009,D,0x99948c);
 for(const side of [-1,1]){
  block(side*w,2.1,-D/2,.25,4.22,D,wall);
  block(side*(w-.15),.22,-D/2,.1,.27,D,dark);
  block(side*(F+2)*.5,1.8,0,F-2,3.6,.15,glass);
  for(let i=2;i<=F;i++)block(side*i,1.8,.12,.08,3.6,.14,dark);
  block(side*(F+2)*.5,1.24,.103,F-2,.095,.09,accent);
  block(side*2,1.79,0,.17,3.58,.38,dark);

  for(let i=1;i<D;i+=2)block(side*1.84,4.03,-i,.22,.05,1.5,0xfff9df);
 }
 }
 if(!custom){
  const F=e.front||w;block(0,3.86,.13,2*F,.71,.47,accent);
  if(e.canopy!==false)block(0,4.24,1.58,min(2*F,13),.24,3.8,ivory);
  if(e.canopy!==false)textAt(name,0,3.87,.39,4.57)
 }
 // Differentiated fixtures at the approach to each lounge.
 const fixtures=[];
 const place=(a,h,b,W,H,L,k)=>{const m=new T.Matrix4().makeScale(W,H,L).setPosition(a,h,b);fixtures.push([m,k])};
 for(const t of [-1,1]){
  for(let i=1;i<D;i+=2)place(t*1.84,3.99,-i,.2,.04,1.49,0xfff8e7);
 }
 if(!custom&&id!==3606&&!shells.has(id))wingDetails(e,block,place,textAt,accent);
 else fixtures.length=0;
 if(id===3606)libraryHall(e,textAt);
 else if(!custom)fitOut(e,block,textAt,place);
 const strips=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),fixtures.length);
 fixtures.forEach(([m,k],i)=>{strips.setMatrixAt(i,m);strips.setColorAt(i,new T.Color(k))});if(fixtures.length)group.add(strips);
 const batch=new T.InstancedMesh(cube,new T.MeshLambertMaterial(),items.length);
 items.forEach(([a,h,b,W,H,L,color],i)=>{
  batch.setMatrixAt(i,new T.Matrix4().makeScale(W,H,L).setPosition(a,h,b));
  batch.setColorAt(i,new T.Color(color))
 });
 batch.receiveShadow=batch.castShadow=true;group.add(batch);
}
function prepareLanding(e){
 const {w,depth:D,id,x,y,z}=e;
 // Keep the floor above terrain on sloping footprints.
 for(let i=0;i<pos.count;i++){
  const X=pos.getX(i),Z=pos.getZ(i);
  if(abs(X-x)>46||abs(Z-z)>46)continue;
  const [u,d]=entryLocal(e,X,Z);
  if(id===3644){
   if(abs(u)<w+6&&d> -D-6&&d<0)pos.setY(i,min(pos.getY(i),y-.05));
   else if(u> -21&&u<16&&d>=0&&d<6)pos.setY(i,min(pos.getY(i),y-.35-.2*d))
  }else if(abs(u)<w+(id===3900?.6:1.8)&&d> -D-1.8&&d<1.8)pos.setY(i,e.raised?min(pos.getY(i),y-.05):y-.05)
 }
}
entries.forEach(prepareLanding);pos.needsUpdate=true;g.computeVertexNormals();

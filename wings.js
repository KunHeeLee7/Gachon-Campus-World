// Provisional first-floor footprints, in local metres. No inter-floor travel.
const wingThemes={
 3900:['VISION TOWER',0x1c3a6b,'lobby'],3743:['AI  ·  CUBE',0x174f85,'digital'],
 3613:['ARTECHNE',0x1596d4,'lobby'],3614:['ENGINEERING 1',0x394b58,'lobby'],3902:['ENGINEERING 2',0x1596d4,'lobby'],3901:['BIONANO',0x2b7f7a,'lobby'],
 3644:['CENTRAL LIBRARY',0x895f40,'books'],3606:['AI LIBRARY',0x2f3b42,'books'],
 3620:['GLOBAL CENTER',0x43695a,'study'],3659:['STUDENT UNION',0xb47933,'study'],
 3615:['ART & SPORT  02',0x984e53,'gallery'],3616:['ART & SPORT  01',0x354b76,'gallery'],
 3643:['ARTECHNE',0x647d4b,'study'],3619:['GRADUATE SCHOOL',0x434565,'books'],
 3575:['LAW',0x353944,'books'],3740:['RESIDENCE  01',0x80614b,'residence'],3744:['RESIDENCE  03',0x447a70,'residence']
};
function buildFirstFloor(e){
 const {w,depth:D,id,x,y,z,r,c,s,name}=e, [title,accent,kind]=wingThemes[id]||[name,0x344961,'study'];
 const group=e.group=new T.Group();group.name=name;group.position.set(x,y,z);group.rotation.y=r;outdoor.add(group);
 const items=[],dark=0x34424b,ivory=0xeee7da,oak=0xb68c64;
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
 block(0,4.17,-D/2,w*2,.22,D+.38,ivory);
 block(0,2.1,-D,2*w,4.2,.26,ivory);
 if(id!==3743&&id!==3620&&id!==3643){block(0,2.2,-D+.16,6,1.48,.12,accent);
 textAt(title,0,2.19,-D+.24,5.2)}
 for(let i=0;i<D;i++)block(0,.095,-i,2*w,.009,.016,0x99948c);
 for(let i=-w+1;i<w;i++)block(i,.095,-D/2,.014,.009,D,0x99948c);
 for(const side of [-1,1]){
  block(side*w,2.1,-D/2,.25,4.22,D,ivory);
  block(side*(w-.15),.22,-D/2,.1,.27,D,dark);
  block(side*(w+2)*.5,1.8,0,w-2,3.6,.15,0x497184);
  for(let i=2;i<=w;i++)block(side*i,1.8,.12,.08,3.6,.14,dark);
  block(side*(w+2)*.5,1.24,.103,w-2,.095,.09,accent);
  block(side*2,1.79,0,.17,3.58,.38,dark);

  for(let i=1;i<D;i+=2)block(side*1.84,4.03,-i,.22,.05,1.5,0xfff9df);
  if(w<5)continue;
  const a=side*(w-1.56);
  if(kind==='books'){
   block(a,1.22,-D*.58,.92,2.28,D*.52,oak,true);
   for(let j=0;j<5;j++)for(let k=0;k<12;k++)block(a-side*.49,.41+j*.43,-D*(.351+.041*k),.13,.32,.034*D,[accent,dark,0x964f3b,ivory][(k+j)%4])
  }else if(kind==='gallery'){
   for(let j=0;j<3;j++){
    const d=-D*(.26+j*.26);
    block(a,1.44,d,1.94,2.76,.21,dark,true);
    for(let i=0;i<7;i++)block(a-.78+.26*i,1.43,d+.13,.25,1.15+.68*sin(i*2+j),.08,[accent,ivory,oak][(i+j)%3])
   }
  }else if(kind==='residence'){
   block(a,1.29,-D*.67,2.31,2.37,.52,oak,true);
   for(let j=0;j<4;j++)for(let k=0;k<4;k++)block(a-.837+.56*k,.44+j*.55,-D*.67+.28,.5,.5,.065,(k+j)%2?ivory:accent)
  }else{
   const count=D>=10?3:1;
   for(let j=0;j<count;j++){
    let d=-D*(.28+j*.232);
    block(a,.79,d,2.4,.11,1.08,oak,true);
    for(let k of [-1,1]){
     block(a+k,.43,d,.1,.7,.79,dark);
     block(a+k*.65,.38,d+.79,.67,.56,.64,accent,true);
     block(a+k*.65,.86,d+1.06,.67,.51,.085,accent)
    }
    if(kind==='digital'){
     block(a,1.08,d,.09,.54,.1,dark);block(a,1.36,d,1.14,.66,.085,dark);block(a,1.36,d+.06,1.08,.58,.045,0x5594bb)
    }
   }
   if(w>=7){
    const u=side*(w-3.7);
    block(u,1.46,-D+.16,2.21,2.91,.22,dark);
    for(let k of [-1,1])block(u+k*.46,1.35,-D+.32,.899,2.55,.1,0xb5b5b0);
    textAt('▲ 1',u,3.19,-D+.22,1.6,'#22282d')
   }
  }
 }
 }
 if(!custom){
  block(0,3.86,.13,2*w,.71,.47,accent);
  block(0,4.24,1.58,min(2*w,13),.24,3.8,ivory);
  textAt(name,0,3.87,.39,4.57)
 }
 // Differentiated fixtures at the approach to each lounge.
 const fixtures=[];
 const place=(a,h,b,W,H,L,k)=>{const m=new T.Matrix4().makeScale(W,H,L).setPosition(a,h,b);fixtures.push([m,k])};
 for(const t of [-1,1]){
  for(let i=1;i<D;i+=2)place(t*1.84,3.99,-i,.2,.04,1.49,0xfff8e7);
  if(w>=9&&['study','digital'].includes(kind)){
   const u=t*(w-4.64);
   for(let j=0;j<2;j++){
    const d=-D*(.43+.28*j);
    block(u,.37,d,1.59,.54,2.49,accent,true);
    block(u+t*.71,.86,d,.14,.53,2.49,accent);
    block(u-t*1.42,.61,d,.79,.12,1.44,oak,true);
    block(u-t*1.42,.33,d,.09,.56,.09,dark);
   }
  }
 }
 if(!custom&&id!==3606)wingDetails(e,block,place,textAt,accent);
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
 // Keep the floor above terrain on sloping footprints.
 for(let i=0;i<pos.count;i++){
  const X=pos.getX(i),Z=pos.getZ(i);
  if(abs(X-x)>46||abs(Z-z)>46)continue;
  const [u,d]=entryLocal(e,X,Z);
  if(id===3644){
   if(abs(u)<w+6&&d> -D-6&&d<0)pos.setY(i,min(pos.getY(i),y-.05));
   else if(u> -21&&u<16&&d>=0&&d<6)pos.setY(i,min(pos.getY(i),y-.35-.2*d))
  }else if(abs(u)<w+(id===3900?.6:1.8)&&d> -D-1.8&&d<1.8)pos.setY(i,y-.05)
 }
}
entries.forEach(buildFirstFloor);pos.needsUpdate=true;g.computeVertexNormals();


/* Details arranged in each building's entrance coordinate frame. */
function fitOut(e,block,label,place){
 const {id,w,depth:D,group}=e;
 const coal=0x27333c,wood=0xbe9367,cream=0xf0ede6,azure=0x2474a0;
 const put=(g,m,x,h,z,rz=0)=>{
  const o=new T.Mesh(g,m);o.position.set(x,h,z);o.rotation.z=rz;group.add(o);return o
 };
 const emit=c=>new T.MeshBasicMaterial({color:c});
 const paint=c=>new T.MeshLambertMaterial({color:c});
 function rod(x,y,z,r,h,c,tilt=0){
  const o=put(cylinder,paint(c),x,y,z,tilt);o.scale.set(r,h,r);return o
 }
 function desk(x,z,side,width=2.35){
  block(x,.84,z,width,.085,1.22,0xe1bd81,true);
  for(let j of [-1,1])for(let k of [-1,1]){
   block(x+j*(width/2-.15),.46,z+k*.5,.06,.78,.06,coal);
   let a=x+j*.61,b=z+k*.94;
   block(a,.48,b,.49,.095,.48,side,true);block(a,.74,b+k*.21,.49,.46,.07,side);
   for(let v of [-1,1])block(a+.19*v,.28,b,.046,.38,.42,coal)
  }
 }
 function stack(x,z,rows=5){
  block(x,1.27,z,2.32,2.44,.4,wood,true);
  for(let i=0;i<rows;i++){
   block(x,.22+.46*i,z+.3,2.31,.048,.33,0x805b42);
   for(let j=0;j<22;j++){
    const h=.27+.115*(.5+.5*cos(j*43+i));
    block(x-1.06+j*.1,.247+.46*i+h/2,z+.27,.088,h,.205,[0x994536,cream,coal,0x467376,0xcda754,0x617592][(i*7+j*11)%6])
   }
  }
 }
 function greenery(x,z){
  rod(x,.41,z,.32,.65,0xe2d8c9);e.blocks.push([x,z,.61,.61]);
  for(let i=0;i<11;i++){
   const a=i*2.4;
   const o=put(new T.SphereGeometry(1,7,6),paint([0x47773d,0x6d9847,0x234834][i%3]),x+.19*cos(a),1+.13*sin(a*3),z+.19*sin(a),-cos(a)*.73);
   o.scale.set(.105,.45,.08);o.rotation.x=sin(a)*.67
  }
 }
 // Individual public-space cues within the provisional entrance footprints.
 if(id===3743){
  for(let i=0;i<23;i++){
   const u=(i-11)*.32;
   block(u,2.02,-D+.28,.16,3.88,.22,0x242d38);
   place(u,2.03+.63*sin(i*.56),-D+.405,.057,.47+.86*abs(cos(i*1.77)),.035,0x65e7f2)
  }
  label('AI  /  CUBE',0,3.41,-D+.465,4.25,'#121d2e');
  for(const s of [-1,1]){
   for(const z of [-3.1,-8.43]){
    block(s*3.8,1.31,z,1.03,2.47,.4,coal,true);
    place(s*3.8,1.6,z+.22,.87,1.39,.05,0x8fc3da);
    label('AI',s*3.8,1.64,z+.26,.84,'#174f85')
   }
   for(let i=0;i<5;i++)place(s*(2+i*.68),3.95,-6.42,.054,.05,10.64,0xaee5ff)
  }
 }else if(id===3575||id===3619){
  for(let s of [-1,1])for(let j=0;j<2;j++){
   desk(s*4.3,-3.52-j*4.74,0x416055);
   block(s*4.3,1.09,-3.52-j*4.74,2.27,.41,.046,0x728f83)
  }
  for(let s of [-1,1])stack(s*5.8,-D+.45)
 }else if(id===3620||id===3643){
  for(let i=-3;i<=3;i++){
   const x=i*.54;
   block(x,1.58,-D+.48,.526,2.88,.15,0x604e42);
   block(x,1.9,-D+.6,.39,1.85,.086,0x58727e)
  }
  label(id===3620?'100   글로벌센터':'교육대학원',0,3.31,-D+.58,3.64,'#203852')
 }else if(id===3659){
  for(const s of [-1,1]){
   const a=s*4.08;
   block(a,.66,-D+2.64,3.95,1.13,1.46,wood,true);
   block(a,1.26,-D+2.64,4.04,.094,1.55,cream);
   for(let j=-1;j<=1;j++)block(a+1.15*j,1.58,-D+2.5,.68,.52,.094,coal);
   label('학생회관',a,.74,-D+3.4,3.06,'#134f52')
  }
 }else if(id===3615||id===3616){
  for(let s of [-1,1]){
   block(s*4,.54,-6,1.84,.93,1.84,cream,true);
   const art=put(new T.TorusKnotGeometry(.62,.14,84,9,2,id===3615?3:5),new T.MeshStandardMaterial({metalness:.76,roughness:.25,envMap:reflections,color:0xedb576}),s*4,2.06,-6);
   art.rotation.y=s
  }
 }else if(id===3740||id===3744){
  for(let s of [-1,1])for(let i=0;i<3;i++){
   block(s*(2.7+i),.62,-6,.27,1.07,1.71,0x6e797f,true);
   place(s*(2.7+i),1.17,-5.44,.18,.031,.28,0x60d9b1)
  }
 }
 greenery(-2.8,-1.07);greenery(2.8,-1.07)
}
// Shallow exterior details respect each surveyed doorway and facade length.
function wingDetails(e,block,place,label,accent){
 if(!e.roof||!e.span||e.roof<6)return;
 const span=min(e.span-1,62),h=e.roof,trim=0xe4e0d8,gun=0x495660;
 if(e.id===3743){
  const bays=Math.floor(span/2.2);
  for(let i=0;i<=bays;i++){
   const x=(i/bays-.5)*span;
   block(x,h/2+2.22,.21,.32,h-4.44,.65,trim);
   if(i<bays)for(let k=5;k<h-2;k+=3.9){
    block(x+span/bays/2,k,.13,span/bays-.35,.4,.28,0x9fa5a8);
    block(x+span/bays/2,k+1.78,.13,span/bays-.36,.1,.31,gun)
   }
  }
  block(0,h-2.38,.61,19.6,4.56,.36,0x46647a);
  label('가천대학교',0,h-1.9,.81,14.2);
  label('G A C H O N   U N I V E R S I T Y',0,h-3.57,.81,8.2);
  for(let k=-6;k<=6;k++)block(k,.5+h,-1,.15,.99,2.3,trim)
 }else if([3620,3659,3643,3615,3616,3740,3744].includes(e.id)){
  const fins=e.id===3620;
  for(let a of [-1,1]){
   block(a*min(7,span*.43),2.32,.6,.41,4.64,1.5,trim);
   if(fins)for(let i=0;i<8;i++)block(a*(4+i*.53),h/2+2.3,.44,.14,h-4.6,.89,0x8c989a);
   if([3615,3616,3659].includes(e.id))for(let i=0;i<4;i++)block(a*(5+i*.82),2.14,.44,.27,4.22,.51,accent)
  }
  for(let k=4.47;k<h;k+=3.95)block(0,k,.21,span,.19,.45,fins?gun:trim);
  block(0,h-.1,.53,span,.46,1.29,trim);
  if(e.id===3643)for(let i=-10;i<=10;i++)block(i*.63,4.5,1.72,.15,.3,3.6,0x8e7656)
 }
}

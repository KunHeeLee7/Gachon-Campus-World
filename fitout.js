/* Details arranged in each building's entrance coordinate frame. */
function fitOut(e,block,label,place){
 const {id,w,depth:D,group}=e;
 const coal=0x27333c,wood=0xbe9367,cream=0xf0ede6;
 const put=(g,m,x,h,z,rz=0)=>{
  const o=new T.Mesh(g,m);o.position.set(x,h,z);o.rotation.z=rz;group.add(o);return o
 };
 const emit=c=>new T.MeshBasicMaterial({color:c});
 const paint=c=>new T.MeshLambertMaterial({color:c});
 function rod(x,y,z,r,h,c,tilt=0){
  const o=put(cylinder,paint(c),x,y,z,tilt);o.scale.set(r,h,r);return o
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
  // Grey stone walls and a grid of small ceiling lights, as in the school's photo of the lobby. Counters and rooms are not documented.
  for(let i=0;i<5;i++)for(let j=0;j<8;j++)place((i-2)*1.6,4.045,-1-j*1.55,.17,.03,.17,0xfffbe8);
  for(const s of [-1,1])for(let j=1;j<5;j++)block(s*(w-.13),2.1,-j*D/5,.03,4.1,.03,0x9a9d9b);
 }else if(id===3619){
  // Rest space behind the lobby (school's lounge page, 1F): two dark armchairs and a drinks machine beside a stair with a metal rail.
  // The stair is a backdrop; the route from the door to this corner is not documented.
  for(const d of [-14.6,-16.1]){block(7.7,.36,d,.95,.5,.9,coal,true);block(8.2,.75,d,.2,.75,.9,coal);for(const k of [-.45,.45])block(7.7,.62,d+k,.95,.3,.13,coal)}
  block(8.35,.98,-18.2,.85,1.86,1,0x9fb6c4,true);block(7.9,1.2,-18.2,.05,1.2,.8,0x27455a);
  for(let i=0;i<9;i++)block(4.1,.09+(i+1)*.085,-13.6-i*.33,2.1,(i+1)*.17,.33,0xcabfae);
  e.blocks.push([4.1,-14.95,2.1,3.1]);block(4.1,.86,-18.2,2.1,1.55,3.2,0xcabfae,true);
  for(const k of [-1.05,1.05])for(let i=0;i<5;i++)rod(4.1+k,.65+i*.32,-13.7-i*.68,.03,1.05,0xb9bec0)
 }else if(id===3620){
  // Study lounge at the back (school's lounge page, 1F): grey stone with steel strips, a long wooden bar under black lamps, white chairs,
  // six-seat tables and glazed study rooms. Their exact arrangement is an estimate.
  for(const s of [-1,1])for(let j=1;j<12;j++)block(s*(w-.13),2.1,-j*2,.03,4.1,.05,0x7f8689);
  block(-w+1,1.02,-19.2,.62,.08,7.4,wood,true);block(-w+.75,.55,-19.2,.06,.9,7.2,coal);
  for(let j=0;j<6;j++){const d=-16.2-j*1.2;rod(-w+1,3.35,d,.012,1.5,coal);rod(-w+1,2.55,d,.16,.22,coal);block(-w+1.75,.5,d,.42,.07,.42,0xf3f3f0,true);block(-w+1.93,.78,d,.05,.5,.42,0xf3f3f0);rod(-w+1.75,.27,d,.03,.45,0x9da3a6)}
  for(const d of [-16.4,-20.6]){
   block(1.6,.76,d,2.1,.06,1,0xf0ede6,true);for(const k of [-.9,.9])block(1.6+k,.42,d,.06,.66,.8,coal);
   for(let j=-1;j<=1;j++)for(const k of [-1,1]){block(1.6+j*.68,.46,d+k*.86,.44,.06,.42,0xf3f3f0,true);block(1.6+j*.68,.72,d+k*1.05,.44,.5,.05,0xf3f3f0)}
  }
  block(4.1,1.5,-19,.07,2.85,7.6,0x9fc0c6,true);for(let j=0;j<=4;j++)block(4.1,1.5,-15.3-j*1.86,.1,2.9,.08,coal);block(4.1,2.95,-19,.1,.09,7.6,coal)
 }else if(id===3643){
  // The school lists a 30-seat lounge on this floor, straight in from the door. The seat plan is an estimate.
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=s*(j<2?4.6:8.6),d=j<2?-6.4-j*3.9:-8.3;if(s>0&&j===2)continue;
   block(x,.76,d,2.1,.06,1,wood,true);for(const k of [-.9,.9])block(x+k,.42,d,.06,.66,.8,coal);
   for(let i=-1;i<=1;i++)for(const k of [-1,1]){block(x+i*.68,.46,d+k*.86,.44,.06,.42,0x50636c,true);block(x+i*.68,.72,d+k*1.05,.44,.5,.05,0x50636c)}
  }
 }else if(id===3740||id===3744){
  // Speed gates at the lobby entrance are listed for every residence hall; their number and place are estimates.
  const n=w>4?3:2;
  for(const s of [-1,1]){
   for(let i=0;i<n;i++){const x=s*(.6+1.2*i);block(x,.6,-5.6,.22,1.02,1.5,0x8d9498,true);block(x,1.13,-5.6,.24,.05,1.54,0x22282c);place(x,1.17,-5.05,.12,.03,.24,0x60d9b1)}
   if(w>4){const a=.6+1.2*(n-1),L=w-a-.2;block(s*(a+L/2+.1),.62,-5.6,L,1,.06,0x9fc0c6,true);block(s*(a+L/2+.1),1.14,-5.6,L,.05,.09,0x8d9498)}
  }
 }
 if(w>=4)for(const s of [-1,1])greenery(s*2.8,-1.07)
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

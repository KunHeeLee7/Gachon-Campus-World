const cx=-76.3,cz=48.5;
mesh(new T.CylinderGeometry(6,6.5,.65,64),mat(0x637176),cx,.25,cz);
let env=canvas(512,256),grad=env.createLinearGradient(0,0,0,256);
['#273747','#667883','#fff','#394e51','#fbfbf6','#5088bb','#daeafa'].forEach((c,i)=>grad.addColorStop([0,.37,.46,.5,.54,.78,1][i],c));
env.fillStyle=grad;env.fillRect(0,0,512,256);let reflections=tex(env);reflections.mapping=T.EquirectangularReflectionMapping;
let verts=[],indices=[];
function curve(t){return new V(3.65*sin(2*t),9.95+8.55*cos(t),2.25*sin(t))}
for(let i=0;i<=180;i++){
 let t=i/180*TAU,v=curve(t),d=curve(t+.01).sub(curve(t-.01)).normalize(),u=d.clone().cross(new V(0,0,1)).normalize().applyAxisAngle(d,t*1.5),q=d.clone().cross(u);
 for(let j=0;j<=16;j++){
 let a=j*PI/8;verts.push(...v.clone().addScaledVector(u,1.35*cos(a)).addScaledVector(q,.65*sin(a)).toArray());
 let k=i*17+j;if(i&&j)indices.push(k-18,k-17,k,k-18,k,k-1)
 }}
let ribbon=new T.BufferGeometry();ribbon.setAttribute('position',new T.Float32BufferAttribute(verts,3));ribbon.setIndex(indices);ribbon.computeVertexNormals();
mesh(ribbon,new T.MeshStandardMaterial({envMap:reflections,metalness:.88,roughness:.2,side:T.DoubleSide}),cx,0,cz).rotation.y=-1.28;
let batches=new Map(),dummy=new T.Object3D();
function instance(g,x,y,z,w,h,d,c,r=0){
 if(!batches.has(g))batches.set(g,[]);
 dummy.position.set(x,y,z);dummy.rotation.y=r;dummy.scale.set(w,h,d);dummy.updateMatrix();batches.get(g).push([dummy.matrix.clone(),new T.Color(c)])
}
const crown=new T.DodecahedronGeometry(1,0),trunk=new T.CylinderGeometry(.65,1,1,7);
// Paved places keep clear of trees. The random sequence still advances, so every other tree stays where it was.
// Entrances as they were when the trees were laid out. Planting still runs against them, so moving a door moves no other tree.
const planted=[[3575,-200.05,194.95,1.56481,7,9],[3615,7.94,-74.584,2.88768,7,9],[3616,-121.45,-134.65,-1.32729,11,13],[3619,7.2,-176.15,.21389,7,9],[3620,-273.45,-104.25,-1.56506,11,13],[3643,158.15,-116.5,-2.71401,11,13],[3659,391.75,-247.6,2.28926,11,13],[3740,447,-587.55,.09295,11,13],[3743,305.75,-474.75,-2.76738,11,13],[3744,286.35,-533.25,.37458,11,13]];
const doorways=[...entries];
{
 const old=new Map(planted.map(([id,x,z,r,w,depth])=>[id,{id,x,z,c:cos(r),s:sin(r),r,w,depth,blocks:[]}]));
 entries.splice(0,entries.length,...doorways.map(e=>old.get(e.id)||e))
}
function paved(x,z){
 if(doorways.some(e=>{const [u,d]=entryLocal(e,x,z);return shells.has(e.id)&&abs(u)<e.w+3&&d<9&&d> -e.depth-3}))return true;
 {const [s,v]=unionLocal(x,z);if(s>10&&s<32&&v> -17&&v<13)return true}
 {const s=(x-318.1)*.9309-(z+479.6)*.3654,v=(318.1-x)*.3654-(z+479.6)*.9309;if(s> -8&&s<58&&v> -3&&v<20)return true}
 const [u,v]=uvStar(x,z);if(u> -46&&u<92&&v> -51&&v<24)return true;
 const [a,d]=eduLocal(x,z);return abs(a)<14&&d> -1&&d<26||inCourt(x,z)||hypot(x-329,z+492)<9
}
function tree(x,z,h){
 if(entries.some(e=>{const [u,d]=entryLocal(e,x,z);return abs(u)<e.w+5&&d<(e.id===3644?26:7)&&d> -e.depth-5}))return;
 const hide=paved(x,z);if(!hide)shade(x+1,z-.6,h*.68,h*.49,.48);let y=height(x,z),col=[0x4f943e,0x619f40,0x85b33b,0x357949,0x63954b][Math.floor(rand()*5)];
 if(!hide)instance(trunk,x,y+h*.28,z,.035*h,h*.6,h*.035,0x715947);
 for(let i=0;i<5;i++){
 let a=i*2.4,b=i?h*.22:0,k=h*(.24+rand()*.13);
 const tint=new T.Color(col).multiplyScalar(i?.75+rand()*.35:1.2);if(!hide)instance(crown,x+b*cos(a),y+h*(i?.67:.88),z+b*sin(a),k,k*1.14,k,tint,a)}
}
for(let i=0;i<4700;i++){
 let x=rand()*925-340,z=rand()*920-660;
 if(x>-275&&x<14&&z>-143&&z<205)continue;
 let j=4*(Math.floor((x+360)*4.096)+4096*Math.floor((z+680)*4.096));if(pixels[j+1]-pixels[j]<33||blocked(x,z)||inCourt(x,z)||doors.some(d=>hypot(x-d.x,z-d.z)<12))continue;
 tree(x,z,4+rand()*8)
}
entries.splice(0,entries.length,...doorways);
mask=pixels=null; // 64 MB of ground colours, only needed for planting.
for(let i=0;i<12;i++){
 let x=-195+13*i,z=-19+.33*(x+195);if(!blocked(x,z)&&!paved(x,z))tree(x,z,7+rand()*3)
}
for(let j of [-1,1]){
 let x=458+3.66*j,z=-453+42.85*j;
 for(let k of [-1,1])instance(cube,x+k*3.65,43.25,z,.15,2.5,.15,0xffffff);
 instance(cube,x,44.5,z,7.45,.15,.15,0xffffff)
}
for(let i=0;i<70;i++){
 let t=i*TAU/70;instance(crown,125+cos(t)*850,-38,-180+sin(t)*850,190,110+rand()*120,210,0x538776,t)
}
for(let [geo,items] of batches){
 let a=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),items.length);
 items.forEach(([m,c],i)=>{a.setMatrixAt(i,m);a.setColorAt(i,c)});a.castShadow=true;a.receiveShadow=true;outdoor.add(a)
}

spots.push(['정문',-265,53,-271,53]);
for(let j=0;j<8;j++){
 let x=-105+5.5*j,z=17+.35*(x+105);
 if(!blocked(x,z)&&!paved(x,z))box(x,.46,z,4.9,.95,1.4,0x559031,-.33)
}
root=inside;
box(0,-.12,0,26,.24,28,0xd1c5ac);box(0,4.6,0,26,.2,28,0xfdfbfa);
for(let j of [-1,1]){
 box(13*j,2,0,.2,5,28,0xe4e9ea);box(0,2,14*j,26,5,.2,0xf1ede4);
 box(j*9,2,2,8,5,.2,0xacc3d2);box(j*1,2,2,2,5,.2,0xacc3d2);
 box(j*6,2,-13.8,9,2.3,.1,0x2d5051);
 for(let i=0;i<4;i++)for(let k=0;k<3;k++){
 let x=j*(3.1+3*k),z=-1-i*2.4;box(x,.84,z,2.3,.12,.86,0xbd8a55);box(x,.4,z,.22,.8,.45,0x485568);box(x,.5,z+.75,.76,.92,.48,0x295386)
 }
 for(let i=0;i<5;i++){box(j*6,4.46,-10+i*5,5,.06,.5,0xffffff);box(j*12.83,2.6,-10+i*5,.1,2.7,4.4,0x88bbd9)}
 box(j*8,.57,8,4,1.14,1.55,0x316599);
 sign('강의실  10'+(j==1?2:1),j*6,3.35,2.13,5,0,'white','#245796')
}
box(0,1.7,13.8,5,3.4,.2,0x48677c);sign('EXIT   출구',0,3.86,13.6,4,PI,'white','#19856a');

box(0,2,-5,.18,4.8,14,0xd4dfe2);
for(let j of [-1,1]){
 for(let i=0;i<5;i++)box(j*6,4.44,-10+i*5,5,.05,.46,new T.MeshBasicMaterial({color:0xffffff}));
 box(j*8,.95,8.7,4,1.86,.28,0x295386)
}
let titleSign;root=outdoor;
const types={};
function variant(name){
 let group=new T.Group();inside.add(group);types[name]=group;root=group
}
variant('lab');
for(let j of [-1,1])for(let i=0;i<4;i++)for(let k=0;k<3;k++){
 let x=j*(3.1+3*k),z=-1-i*2.4;
 box(x,1.17,z,.13,.56,.13,0x25323b);box(x,1.55,z,1.22,.75,.1,0x172330);
 box(x,1.55,z+.06,1.13,.66,.02,new T.MeshBasicMaterial({color:0x1265aa}));
 box(x,.93,z+.28,.8,.06,.22,0x25323b)
}
variant('books');
for(let j of [-1,1])for(let i=0;i<4;i++){
 let x=j*11.75,z=-1-i*2.5;
 box(x,1.5,z,.5,3,2.45,0x744729);
 for(let a=0;a<5;a++){
 box(x, .22+a*.55,z,1,.1,2.45,0xba844f);
 for(let u=0;u<13;u++)box(x-j*.3,.47+a*.55,z-1.1+u*.18,.34,.32+rand()*.13,.15,[0x2477a3,0x9c5253,0xd1aa6d,0xe0d8cf,0x3e937e][Math.floor(rand()*5)])
 }}
variant('lounge');
for(let j of [-1,1])for(let i=0;i<3;i++){
 box(j*10,1.4,-11+i*4,2.8,2.8,.75,0x859fa5);
 box(j*10,1.5,-10.6+i*4,2.2,2.4,.1,0xe7dbcb)
}
root=outdoor;
function furnish(name){
 let type=/도서관/.test(name)?'books':/공학|반도체|공과/.test(name)?'lab':/생활관|학생회관/.test(name)?'lounge':'basic';
 for(let k in types)types[k].visible=k==type;
 for(let j of [-1,1]){
 let a=inside.children.find(o=>o.material?.map&&o.position.x===j*6&&o.position.z===2.13);
 if(a){a.geometry.dispose();a.material.map.dispose();a.material.dispose();inside.remove(a)}
 root=inside;sign(({lab:'실습실',books:'열람실',lounge:'휴게실',basic:'강의실'})[type]+'  10'+(j==1?2:1),j*6,3.35,2.13,5,0,'white','#245796');root=outdoor
 }
}

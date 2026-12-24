// All dimensions in metres. The architectural profiles are approximate.
const stone=0xe2d8ca,white=0xf7f5eb,steel=0x737e87,blue=0x165979;
const cylinder=new T.CylinderGeometry(1,1,1,20),parts=new Map();
function part(x,y,z,w,h,d,color,r=0,g=cube,roll=0){
 if(!parts.has(g))parts.set(g,[]);
 dummy.position.set(x,y,z);dummy.rotation.set(0,r,roll,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();
 parts.get(g).push([dummy.matrix.clone(),new T.Color(color)])
}
function finishParts(){
 for(let [g,items] of parts){
 let obj=new T.InstancedMesh(g,new T.MeshLambertMaterial(),items.length);
 items.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,c)});
 obj.castShadow=obj.receiveShadow=true;root.add(obj)
 }parts.clear()
}
function frameAt(x,y,z,r){
 return (u,h,v,w,H,d,c,g,roll)=>part(x+u*cos(r)+v*sin(r),y+h,z-u*sin(r)+v*cos(r),w,H,d,c,r,g,roll)
}
function panes(x,y,z,w,h,r,green=false){
 let c=canvas(1024,768),grad=c.createLinearGradient(0,0,0,768);
 [green?'#418696':'#719ac5',green?'#87b4b6':'#abc6d9',green?'#21535c':'#526d80','#243e4a'].forEach((color,i)=>grad.addColorStop([0,.44,.83,1][i],color));
 c.fillStyle=grad;c.fillRect(0,0,1024,768);
 let nx=Math.round(w/1.55),ny=Math.ceil(h/2.05),a=1024/nx,b=768/ny;
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
 c.fillStyle='rgba(0,32,48,'+(rand()<.027?.56:rand()*.14)+')';c.fillRect(i*a,j*b,a,b);
 c.strokeStyle='#253b5688';c.lineWidth=1.4;c.strokeRect(i*a,j*b,a,b);c.fillStyle='#d7f6ff66';c.fillRect(i*a+1,j*b,1,b);
 if(j%2){c.fillStyle='#16384c44';c.fillRect(i*a,j*b,a,b*.27)}
 }
 let glass=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex(c)}),x,y,z);glass.rotation.y=r;glass.userData.facade={w,h,kind:!green?"hall":x< -215?"vision":"other"}
}
// The Vision Tower itself is built in vision.js; its B3 entrance is the portal beside the glass prism.
{
 const spot=['비전타워',-244,104.5,-236,104.5];spots.push(spot);
 entries.push({id:3900,name:spot[0],x:-244,z:104.5,c:0,s:1,r:PI/2,y:-12.4,w:31,depth:21,blocks:[]})
}
// Road coordinates follow the main climb.
{
 const r=roadAngle,F=frameAt(-178.4,0,65.2,r),A=roadAt;
 // A narrow strip of the same turf covers the grid seam up to the stone cap.
 const turf=new T.PlaneGeometry(89,5,178,1),tp=turf.attributes.position;
 for(let j=0;j<tp.count;j++){
  const u=79+tp.getX(j),v=-13.5+tp.getY(j),[x,z]=A(u,v);
  tp.setXYZ(j,x,height(x,z)+.008,z);turf.attributes.uv.setXY(j,(x+360)/1000,(320-z)/1000)
 }
 turf.computeVertexNormals();mesh(turf,groundMaterial,0,0,0,false);
 for(let i=0;i<134;i++){
 let y=roadY(i);
 let tilt=roadY(i+1)-y;
 for(let v of [1.48,1.88,-5.37,5.37])F(i,y+.056,v,1.013,.018,.142,0xffdb4e,cube,tilt);
 if(i%8<4)F(i,y+.06,-1.87,1.015,.022,.14,white,cube,tilt);
 for(let k=0;k<4;k++){
 F(i-.375+.25*k,y+.038+tilt*(-.375+.25*k),-7.73,.242,.042,3.53,k%2?0xb77952:0xb16b4b,cube,tilt);
 F(i-.375+.25*k,y+.04+tilt*(-.375+.25*k),-7.7,.24,.06,.31,0xffc934,cube,tilt);
 }
 
 for(let j of [-1,1]){
 F(i,y+.073,j*5.77,1.02,.18,.36,0xc2bebe,cube,tilt);
 if(i%10==0){
 F(i,y+2.25,j*6.36,.075,4.5,.075,steel,cylinder);
 F(i,y+4.52,j*6.36,.29,.28,.29,white,cylinder);
 F(i,y+4.74,j*6.36,.46,.15,.46,steel,cylinder)
 }}
 if(i>34&&i<123){
 let up=lawnY(i);
 F(i,(up+y)/2-.14,-11.06,1.01,up-y+.28,2.03,stone);
 F(i,up+.018,-10.59,1.01,.09,1.12,0xc8c4b7);
 for(let a=.5;a<up-y;a+=.51)F(i,up-a,-10.03,1,.022,.06,0xbcb1a7);F(i,up+.61,-10.36,1.02,.083,.12,steel);
 for(let n of [0,.5])F(i+n,up+.3,-10.36,.054,.7,.054,steel);
 if(i>=59&&i<110)F(i,up+.32,-10.22,1.01,.73,.1,0x784782)
 }
 if(i%9==0&&i<116){
 let [x,z]=A(i,11.7);treeRoad(x,z,6.5,0x387641)
 }
 if(i%2==0)F(i,y+.52,10.5,2.1,1.27,1.75,0x547e3a,crown);
 if(i%13==0)for(let j of [-2.1,3.6])F(i,y+.065,j,1.15,.05,j<0?6:3.25,0x393d43,cube,tilt);
 }
 for(let i of [63,108,120])treeRoad(...A(i,-15.2),10,0x275438);
 for(let i=0;i<3;i++){let [x,z]=A(67+i*16,-10.135);sign(['GACHON UNIVERSITY','가천대학교 글로벌캠퍼스','GACHON UNIVERSITY'][i],x,height(...A(67+i*16,-14))+.34,z,5.8,r)}
 let B=frameAt(-124,-13,134,r);
 B(0,17,0,141,34,29,stone);
 panes(-119.2,5,120.24,140,31,r+PI,true);
 for(let i=1;i<9;i++)B(0,i*4,-14.8,141,.75,.8,stone);
 F(148,3,0,2,7,17,stone);F(146.9,1.8,0,.3,5,12,0x192330);
 F(146.65,5.1,0,.4,1.25,12,blue);
 let [tx,tz]=A(146.3,0);sign('P    지하주차장',tx,5.15,tz,7.8,r-PI/2);
 spots.push(['가천관 오르막길',...A(102,1),...A(24,1)]);
}
function treeRoad(x,z,h,color){
 const y=height(x,z);
 part(x,y+h*.36,z,.21,h*.72,.21,0x69503d,0,cylinder);
 for(let i=0;i<18;i++){
 let a=i*2.4,k=h*.28*rand();
 part(x+k*cos(a),y+h*.87+rand()*1.7-k*.55,z+k*sin(a),h*.22,h*.125,h*.21,new T.Color(color).multiplyScalar(.65+rand()*.68),a,crown)
 }
}
function newCone(){return newCone.g??=new T.ConeGeometry(1,1,10)}

for(let [x,z,r,txt] of [[-222,98,0,'가천관   ↑'],[-229,57,0,'가천관    →'],[-176,70,-1.24,'가천관    ↑'],[-217,74,PI,'가천대역   ↑']]){
 let y=height(x,z);
 part(x,y+1.5,z,.08,3,.08,steel,0,cylinder);
 part(x,y+2.8,z,3.7,.73,.12,blue,r);sign(txt,x+sin(r)*.07,y+2.8,z+cos(r)*.07,3.5,r)
}
finishParts();

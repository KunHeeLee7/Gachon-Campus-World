'use strict';
const T=THREE,$=id=>document.getElementById(id),V=T.Vector3,PI=Math.PI,TAU=2*PI,{sin,cos,hypot,min,max,abs}=Math;
let seed=42;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const renderer=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.09,1600);
document.body.append(renderer.domElement);
let qualityLevel=1;
function resize(){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio*[.8,1,1][qualityLevel],[.9,1.15,1.5][qualityLevel]));renderer.setSize(innerWidth,innerHeight)}
onresize=resize;resize();
const outdoor=new T.Group(),inside=new T.Group();scene.add(outdoor,inside);inside.visible=false;
let root=outdoor;
function mesh(g,m,x=0,y=0,z=0,shadow=true){
 const a=new T.Mesh(g,m);a.position.set(x,y,z);a.receiveShadow=true;a.castShadow=shadow;root.add(a);return a
}
const mats={},mat=c=>mats[c]??=new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),cube=new T.BoxGeometry();
function box(x,y,z,w,h,d,c,r=0){let a=mesh(cube,typeof c==='object'?c:mat(c),x,y,z);a.scale.set(w,h,d);a.rotation.y=r;return a}
// Drawing surfaces stay in ordinary memory: Chrome otherwise keeps a second GPU copy of every canvas.
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
// The canvas is emptied once every texture made from it is on the GPU. game.js reloads the page if the GPU context is lost.
const canvasUses=new WeakMap();
let roomUploads=null;
function tex(c){
 let t=new T.CanvasTexture(c.canvas);roomUploads?.add(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 if(c.canvas instanceof HTMLCanvasElement){
  const uses=n=>{const left=(canvasUses.get(c.canvas)||0)+n;canvasUses.set(c.canvas,left);return left};
  uses(1);t.onUpdate=()=>{t.onUpdate=null;if(!uses(-1))c.canvas.width=c.canvas.height=0}
 }
 return t
}
// Lettering is drawn when a sign first comes into view, and identical signs share one texture.
const signTextures=new Map();
function lazyTexture(key,draw){
 if(signTextures.has(key))return signTextures.get(key);
 const t=new T.Texture();let c=null;
 Object.defineProperty(t.source,'data',{get(){return c??=draw().canvas}});
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.needsUpdate=true;t.onUpdate=()=>{c=null};
 signTextures.set(key,t);return t
}
function sign(s,x,y,z,w,r=0,color='#fff',bg=''){
 // Rasterize short labels at 57 px per glyph height. Keep long or large signs sharp.
 const width=w>=9||s.length>20?1024:w>=5||s.length>11?768:512;
 const map=lazyTexture([s,color,bg,width].join('|'),()=>{
  const c=canvas(width,width*5/32);c.scale(width/1024,width/1024);
  if(bg){c.fillStyle=bg;c.fillRect(0,0,1024,160)}
  c.textAlign='center';c.font='900 114px Malgun Gothic, sans-serif';c.fillStyle=color;c.fillText(s,512,122,960);return c
 });
 let a=mesh(new T.PlaneGeometry(w,w/6.4),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z,false);a.rotation.y=r;return a
}
scene.background=new T.Color(0xc5e4f8);scene.fog=new T.FogExp2(0xcce5f3,.00225);
scene.add(new T.HemisphereLight(0xfffaff,0xc5d6ed,1.76));
let sun=new T.DirectionalLight(0xffefd2,2.16);scene.add(sun,sun.target);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-88,right:88,top:88,bottom:-88,near:5,far:430});sun.shadow.normalBias=.085;sun.shadow.bias=-.00018;
sun.shadow.camera.updateProjectionMatrix();const sky=mesh(new T.SphereGeometry(1200,32,24),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 v;
float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 col=mix(vec3(.88,.95,.99),vec3(.14,.53,.91),smoothstep(0.,.84,pow(h,.65)));vec2 p=d.xz/(h+.03)*2.;float f=noise(p)*.56+noise(p*2.5)*.25+noise(p*6.)*.12+noise(p*15.)*.07;col=mix(col,vec3(1.),smoothstep(.57,.78,f)*smoothstep(.04,.25,h)*.87);gl_FragColor=vec4(col,1.);}`}),0,0,0,false);
const clamp=(a,l,h)=>min(h,max(l,a)),rise=(n)=>clamp(n,0,1);

const roadAngle=-.3331,rc=cos(roadAngle),rs=sin(roadAngle);
const U=(x,z)=>(x+178.4)*rc-(z-65.2)*rs,VV=(x,z)=>(z-65.2)*rc+(x+178.4)*rs;
const roadAt=(u,v)=>[-178.4+u*rc+v*rs,65.2-u*rs+v*rc];
// The road crosses over B1. Its height is independent of the B3 courtyard.
const gateY=-2.25,gateWest=-248,gateEast=-178.4;
const gateAxis=x=>53.3+10.7*rise((x+221.6)/28.7)+1.2*rise((x+192.9)/14.5);
function roadY(u){return gateY*(1-rise(u/129))}
function lawnY(u){return roadY(u)*(1-rise((u-34.5)/17))}
function wallBarrier(x,z){
 const u=U(x,z),v=VV(x,z);
 return u>34.25&&u<122.75&&v> -11.05&&v< -9.7
}
const sr=-.334,sc=cos(sr),ss=sin(sr);
function starXY(u,v){return [-185+sc*u+ss*v,26-ss*u+sc*v]}
function uvStar(x,z){return [(x+185)*sc-(z-26)*ss,(x+185)*ss+(z-26)*sc]}
function plazaGrade(x,z,y){
 if(x< -257||x> -146||z< -16||z>176)return y;
 const [u,v]=uvStar(x,z);
 const lane=rise((16-abs(x+225))/6)*rise((z-26)/13)*rise((108-z)/6);
 const square=rise((26-abs(u))/6)*rise((27-abs(v))/7);
 const approach=rise((x+234)/7)*rise((-178-x)/5)*rise((z-23)/9)*rise((59-z)/11);
 const court=rise((x+250)/4)*rise((-205-x)/4)*rise((z-74)/5)*rise((176-z)/6);
 const k=max(lane,square,approach,court);
 return y+(-12.4+6.2*rise((100-z)/24)-y)*k
}
// The road between the semiconductor college and Stardom Plaza stays level with both first floors.
function chipGrade(x,z,y){
 if(x< -241||x> -204||z< -38||z>46)return y;
 return y+(-6.2-y)*rise((x+241)/4)*rise((-204-x)/6)*rise((z+38)/44)*rise((46-z)/6)
}
// Level forecourt north of Engineering 2, cut into the slope as far as its south wall.
function techGrade(x,z,y){
 if(x< -190||x> -87||z<153||z>205)return y;
 return y+(-3.9-y)*rise((x+190)/14)*rise((-87-x)/18)*rise((z-153)/8)*rise((205-z)/5)
}
// Level strip under the Bionano institute, from the kerb to its east wall.
const bioY=-2.1;
function bioGrade(x,z,y){
 if(x< -188||x> -160||z<88||z>163)return y;
 return y+(bioY-y)*rise((x+188)/3)*rise((-160-x)/4)*rise((z-88)/5)*rise((163-z)/2.4)
}
// Level forecourt at the door of the College of Korean Medicine.
const korY=-1.4;
function korGrade(x,z,y){
 if(x< -152||x> -128||z<104||z>132)return y;
 const u=-(x+95.9)*.9417-(z-108.7)*.3363,v=-(x+95.9)*.3363+(z-108.7)*.9417;
 return y+(korY-y)*rise((u-31)/5)*rise((52-u)/5)*rise((v-14)/3)*rise((31.5-v)/4)
}
// Stardom Plaza's east side: the main stair to the lawn and the lane beside the glass building (plaza axes, see terrace.js).
const mainStair=[18,44],stairRise=u=>-6.2+6.26*rise((u-mainStair[0])/(mainStair[1]-mainStair[0]));
function courtGrade(x,z,y){
 if(x< -181||x> -126||z< -20||z>46)return y;
 const [u,v]=uvStar(x,z);
 if(u<17||u>48||v< -24||v> -5)return y;
 const lane=1-rise((v+14.4)/1.8),target=stairRise(u)-.8;
 return y+(target+(-6.8-target)*lane-y)*rise((u-17.4)/1.2)*rise((47.6-u)/2.4)*rise((v+23.4)/3)*rise((-6-v)/1.2)
}
// Forecourt and broad steps of the Graduate School of Education, centred on its door.
const eduDoor=[153.89,-114.56],eduY=14.38,eduLocal=(x,z)=>[-(x-eduDoor[0])*.90997+(z-eduDoor[1])*.41467,-(x-eduDoor[0])*.41467-(z-eduDoor[1])*.90997];
const eduStep=d=>eduY-2.33*rise((d-9)/7);
function eduGrade(x,z,y){
 if(x<128||x>180||z< -150||z> -102)return y;
 const [u,d]=eduLocal(x,z);
 if(d< -1||d>28)return y;
 return y+(eduStep(d)-(d>8&&d<16.6?.35:.05)-y)*rise((12-abs(u))/4)*rise((28-d)/4)
}
// The courtyard of AI Engineering, traced from the aerial photo, and the open ground floor under the north wing (roadview, August 2026).
// Street frame: s runs east along the north wall, v points out to the road.
const aiFront=(s,v)=>[318.1+.9309*s-.3654*v,-479.6-.3654*s-.9309*v];
const aiCourt=[[331,-466.5],[331,-458],[367,-465.5],[366,-485.5],[331,-466.5]],aiPassage=[aiFront(15.7,.3),aiFront(50.1,.3),[366,-485.5],[331,-466.5],aiFront(15.7,.3)],aiFloor=-1.6;
const inCourt=(x,z)=>x>327&&x<368&&z> -499&&z< -457&&(within(x,z,aiCourt)||within(x,z,aiPassage));
// The road in front runs level with that floor and ends at a retaining wall (drawn in halls.js).
function laneGrade(x,z,y){
 const s=(x-318.1)*.9309-(z+479.6)*.3654,v=(318.1-x)*.3654-(z+479.6)*.9309;
 return y+(aiFloor-.06-y)*rise((s-2)/10)*rise((64-s)/6.8)*rise((v+6)/4)*rise((34-v)/19)
}
function aiGrade(x,z,y){
 if(x<305||x>380||z< -540||z> -452)return y;
 y=laneGrade(x,z,y);
 let far=inCourt(x,z)?0:9;
 if(far)for(const q of [aiCourt,aiPassage])for(let i=1;i<q.length;i++){
  const [a,b]=q[i-1],[c,d]=q[i],t=rise(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2));far=min(far,hypot(x-a-t*(c-a),z-b-t*(d-b)))
 }
 return y+(aiFloor-.06-y)*(1-rise((far-1.9)/3))
}
// Landing behind the way through under the glass building.
function passGrade(x,z,y){
 if(x< -215||x> -165||z< -22||z>10)return y;
 const [u,v]=uvStar(x,z);return y+(min(y,-2.7)-y)*rise((10-abs(u))/2)*rise((v+36)/3)*rise((-22-v)/2)
}
// The court floor stays level up to the library wall, as the visible ground does.
function libraryGrade(x,z,y){
 if(x< -185||x> -140||z<15||z>62)return y;
 const [u,v]=uvStar(x,z);return y+(min(y,-6.2)-y)*rise((u-16)/2)*rise((32-u)/4)*rise((v+9)/1.5)*rise((20.5-v)/3.5)
}
// Student Union: s runs east along the road front, v points out to the road. The front stands on columns above a grand stair.
const unionAt=(s,v)=>[342.1+.7437*s-.6685*v,-237.8-.6685*s-.7437*v],unionLocal=(x,z)=>[(x-342.1)*.7437-(z+237.8)*.6685,(342.1-x)*.6685-(z+237.8)*.7437];
const unionDeck=23.6,unionPassage=[[13.2,.3],[29.4,.3],[29.4,-9.8],[26.4,-9.8],[26.4,-10.5],[13.2,-10.5],[13.2,.3]].map(q=>unionAt(...q));
// Terrace in front of the College of Law, level with the road and above Freedom Plaza.
const lawDeck={x0:-226.5,x1:-203.5,z0:171.2,z1:178.3,y:-2.05};
function height(x,z){return libraryGrade(x,z,passGrade(x,z,aiGrade(x,z,eduGrade(x,z,courtGrade(x,z,baseHeight(x,z))))))}
function baseHeight(x,z){
 let u=U(x,z),v=VV(x,z);
 let base= 17*rise((-z-35)/255)+14*rise((x-22)/275)+11*rise((-z-295)/112)-10*rise((-x-140)/140)+max(0,min(1,(x-35)/170,(z+85)/120))*25;
 let weight=rise((x+300)/25)*rise((-x-18)/20)*rise((z+45)/53)*rise((200-z)/22);
 // Keep the entire lawn level to the coping. The height change is inside the wall.
 const back=rise((-v-16)/13);
 let grade=roadY(u)+(lawnY(u)-roadY(u))*rise((-v-10.08)/.65);
 grade*=1-back*rise((u-14)/20);
 if(x<-204)grade=grade+( -12.4-grade)*rise((-204-x)/14);
 let y=korGrade(x,z,bioGrade(x,z,techGrade(x,z,chipGrade(x,z,plazaGrade(x,z,terrainGrade(x,z,base+(grade-base)*weight))))));
 if(x>-300&&x< -160&&z>30&&z<86){
  const d=abs(z-gateAxis(x));
  const k=rise((15-d)/6)*rise((x+300)/14)*rise((-160-x)/10);
  const top=roadY(u),lower=rise(min(x-gateWest,gateEast-x)/3);
  if(d<15)y+=((top+(-6.2-top)*lower)-y)*k;
  // Continuous B1 paving through the underpass, right up to the stair landing.
  const walk=rise((x+247)/5)*rise((-191-x)/8)*rise((z-34)/7)*rise((77-z)/3);
  y+=(-6.2-y)*walk;
 }
 return y
}
data.push([3900,'b',[[-270,73],[-244,73],[-244,178],[-270,178],[-270,73]],'비전타워',7],// The front edge is the first-floor glass; the upper storeys overhang it by 2.75 m.
 [3901,'b',[[-180.7,95.3],[-180.7,162.2],[-182.5,163],[-183.2,164.6],[-182.5,166.2],[-181,166.9],[-172.1,167],[-172.1,160.5],[-164.7,160.5],[-164.7,95.3],[-180.7,95.3]],'바이오나노연구원',5],
 // Simplified from OpenStreetMap relation 13941209 and squared to the campus VR (frame shared with kor.js).
 [3903,'b',[[-95.9,108.7],[-99.4,118.6],[-102.8,117.4],[-105.3,124.4],[-145.0,110.3],[-147.3,116.9],[-161.8,111.7],[-153.3,88.2],[-95.9,108.7]],'한의과대학',5]);
// Engineering 2 is an OpenStreetMap relation (13941207) that the extract skipped. The outline is simplified from it;
// only the entrance recess in the north front is added.
data.push([3902,'b',[[-171.6,175.2],[-171.6,192.6],[-173.9,192.8],[-176.2,195.2],[-176.3,198],[-174.5,200.3],[-171.8,200.9],[-169.5,199.8],[-166,202.9],[-163.8,200.8],[-104.9,200.8],[-104.9,198],[-90.5,198],[-90.5,184.5],[-104.9,184.5],[-104.9,175.2],[-132,175.2],[-132,178.6],[-144,178.6],[-144,175.2],[-171.6,175.2]],'공과대학2',6]);
// The university's graduate school is also traced in the arts polygon.
const artsOutline=data.find(row=>row[0]===3616)[2];
const shared=artsOutline.findIndex(([x,z])=>x===-6.9&&z===-182.1);
if(shared>=0&&artsOutline[shared+2][0]===19.4)artsOutline.splice(shared+1,3);
// Engineering 1 is entered through a porch cut into its curved south wall (frame shared with engin.js).
{
 const p=data.find(a=>a[0]===3614)[2],c=Math.cos(.2337),s=Math.sin(.2337),at=(u,v)=>[-204.3+c*u+s*v,-75.2-s*u+c*v];
 p.splice(p.findIndex(([x,z])=>x===-190.8&&z===-49.4),2,at(4.3,27.9),at(4.3,20),at(22,20),at(22,28.3))
}
// Arts 2 changes its look 15 m along the north front. The front of Education and the north front of Law are each one straight wall.
{
 const p=data.find(a=>a[0]===3615)[2],i=p.findIndex(([x,z])=>x===15.2&&z===-72.7),[a,b]=p[i],[c,d]=p[i+1],k=15/Math.hypot(c-a,d-b);p.splice(i+1,0,[a+(c-a)*k,b+(d-b)*k]);
 const l=data.find(a=>a[0]===3575)[2];l.splice(11,5);
 const q=data.find(a=>a[0]===3643)[2];q.splice(q.findIndex(([x,z])=>x===148.3&&z===-112),1)
}
// Around Stardom Plaza the map traces lawn, decks and stairs as two solid blocks. The aerial photo, the campus VR (scenes 01, 08)
// and the roadview show a planted slope, a long glass bar and a small glass pavilion over the library lounge. Plaza axes.
{
 const trace=(id,list,label='')=>{const row=data.find(a=>a[0]===id),p=[...list,list[0]].map(q=>starXY(...q).map(n=>+n.toFixed(2)));row?row[2]=p:data.push([id,'b',p,label,3])};
 trace(3612,[[-44.5,-50.6],[-42.9,-46],[-39.4,-36.5],[-20.8,14.1],[-20.05,17.5],[-19.6,17.5],[-19.6,-17.2],[-19.6,-24.4],[-19.6,-50.2]]);
 trace(3606,[[24,22.2],[46,22.2],[46,-7.4],[23.2,-6.9]]);
 trace(3905,[[18.4,-24.4],[59.3,-24.4],[59.3,-17.2],[18.4,-17.2]]);
 trace(3906,[[-19.5,-24.4],[-6.05,-24.4],[-6.05,-17.2],[-19.5,-17.2]]);
 trace(3907,[[6.05,-24.4],[18.4,-24.4],[18.4,-17.2],[6.05,-17.2]])
}
const terraces=new Set([3606,3612,3905,3906,3907]);
const paths=data.filter(a=>a[1]!='b'),buildings=data.filter(([i,k,p])=>k=='b'&&p[0][0]>-325&&p[0][0]<555&&p[0][1]<255&&p[0][1]>-655);
const ground=canvas(4096),map=canvas(2000);
function line(c,p){c.beginPath();for(let [x,z] of p)c.lineTo(x,z)}
function paint(c,mini){
 let s=c.canvas.width/1000;c.setTransform(s,0,0,s,360*s,680*s);c.fillStyle=mini?'#c1dcb5':'#92bd61';c.fillRect(-360,-680,1000,1000);
 c.lineJoin=c.lineCap='round';
 function path(p,width,color){line(c,p);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 function area(p,color){line(c,p);c.fillStyle=color;c.fill()}
 for(let [i,k,p] of paths){
 if(!mini&&(i===3580||i===3828))continue;
 if(k=='field'||k=='square'){area(p,k=='square'?'#d9d6ca':i==3745?'#40a56b':'#c47765');continue}
 let walk=['steps','footway','path','cycleway','pedestrian'].includes(k),w=walk?3:k=='primary'?14:8;
 path(p,w+2,'#dfdcd1');path(p,w,mini?'#fff':walk?'#c9c1b5':'#717984')
 if(!walk&&!mini){c.setLineDash([4,5]);path(p,.16,'#f6e5aa');c.setLineDash([])}
 }
 if(!mini){
  path([[-284,53.3],[gateWest,53.3]],14,'#b8ae9e');
  path([[-284,53.3],[gateWest,53.3]],9.1,'#505964');
  area([[-244,41],[-201,41],[-201,75],[-244,75]],'#d5cfc3')
 }
 area([[-50,12],[-19,23],[-52,112],[-79,102]],'#d6d4cb');
 path([[-75,99],[-60,53],[-100,39]],4,'#ece3cd');
 path([[-105,45],[-82,5],[-41,20]],3,'#ede1cd');
 c.save();c.translate(-76.3,48.5);c.beginPath();c.arc(0,0,10,0,TAU);c.fillStyle='#dfd8c7';c.fill();c.restore();
 c.save();c.translate(458,-453);c.rotate(-.085);c.fillStyle='#39975b';c.fillRect(-26,-45,52,90);c.strokeStyle='white';c.lineWidth=.24;c.strokeRect(-24,-43,48,86);c.strokeRect(-24,0,48,.15);c.beginPath();c.arc(0,0,7,0,TAU);c.stroke();for(let j of [-1,1])c.strokeRect(-14,43*j,28,-13*j);c.restore();

 c.save();c.translate(-178.4,65.2);c.rotate(.3331);
 c.fillStyle=mini?'#fff':'#b27555';c.fillRect(-4,-10,142,20);
 c.fillStyle=mini?'#fff':'#515966';c.fillRect(-4,-5.6,142,11.2);
 if(!mini){
 for(let v of [-5.35,1.52,1.82,5.35]){c.fillStyle='#f2cb5a';c.fillRect(-4,v,141,.17)}
 for(let u=0;u<134;u+=7){c.fillStyle='#eee';c.fillRect(u,-1.93,3,.16)}
 c.fillStyle='#eed079';c.fillRect(0,-8,135,.32);
 for(let u of [1,102])for(let j=-5;j<=5;j++){c.fillStyle='#f7efdb';c.fillRect(u,j-.26,4,.53)}
 }
 c.restore();
 if(mini)for(let [i,k,p,n] of buildings){area(p,n?'#7297b9':'#a9b9bd');path(p,.9,'#f1f6f9')}
}
paint(ground,false);paint(map,true);
let mask=ground.getImageData(0,0,4096,4096),pixels=mask.data;
// Generate the same noise in a local loop. All products fit exactly in a double.
// Folding the high bits uses 2^31 = 1 mod 2147483647 without a division per pixel.
seed=(function applyGrain(data,state){
 for(let j=0;j<data.length;j+=4){
  const product=state*16807;
  state=(product&2147483647)+Math.floor(product/2147483648);
  if(state>=2147483647)state-=2147483647;
  const noise=(state/2147483647-.5)*18;
  data[j]+=noise;data[j+1]+=noise;data[j+2]+=noise
 }
 return state
})(pixels,seed);
ground.putImageData(mask,0,0);
// Drawn after the planting mask is taken, so that no tree elsewhere moves.
{
 const at=(...q)=>q.map(([s,v])=>aiFront(s,v)),strip=(p,color)=>{line(ground,p);ground.fillStyle=color;ground.fill()};
 strip(at([-8,0],[56,0],[56,4],[-8,4]),'#c9c1b5');strip(at([-8,4],[56,4],[56,18],[-8,18]),'#717984');
 // Paved ways up to two doors that the map leaves on grass.
 for(const [x,z,a,b,w,d] of [[-8.81,-78.93,.2511,-.968,4.5,13],[473.56,-590.03,.0928,.9957,2.9,12]])strip([[-w,0],[w,0],[w,d],[-w,d]].map(([u,v])=>[x+b*u+a*v,z-a*u+b*v]),'#cbc6bb');
 ground.fillStyle='#eceae0';for(let s=16;s<51;s+=2.6)strip(at([s,4],[s+.14,4],[s+.14,9],[s,9]),'#eceae0');
}

function shade(x,z,w,h,alpha){
 ground.save();ground.translate(x,z);ground.scale(w,h);let a=ground.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,'rgba(12,33,43,'+alpha+')');a.addColorStop(1,'rgba(12,33,43,0)');ground.fillStyle=a;ground.fillRect(-1,-1,2,2);ground.restore()
}
shade(-75,48,11,9,.62);

for(let [id,k,p] of buildings){
 if(id<3575||id>3744)continue;
 line(ground,p);ground.strokeStyle='rgba(15,25,46,.09)';for(let j of [2,4,7,11]){ground.lineWidth=j;ground.stroke()}
}
let g=new T.PlaneGeometry(1000,1000,550,550);g.rotateX(-PI/2);g.translate(140,0,-180);
let pos=g.attributes.position;
for(let j=0;j<pos.count;j++){
 const x=pos.getX(j),z=pos.getZ(j),u=U(x,z),v=VV(x,z);
 // Hide the coarse grid transition inside the wall, away from the sidewalk.
 pos.setY(j,u>33&&u<124&&v>=-12.55&&v< -9?roadY(u):height(x,z))
}
g.computeVertexNormals();
// Filled in strips by uploadGround() in game.js.
const groundMap=new T.FramebufferTexture(4096,4096);
Object.assign(groundMap,{colorSpace:T.SRGBColorSpace,anisotropy:4,flipY:true,magFilter:T.LinearFilter,minFilter:T.LinearMipmapLinearFilter});
const groundMaterial=new T.MeshLambertMaterial({map:groundMap,side:T.DoubleSide});
mesh(g,groundMaterial,0,0,0,false);
function within(x,z,p){let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[u,v]=p[j];if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes}return yes}
const entries=[],walls=[],doors=[],spots=[['무한대상',-76,49,-102,72],['프리덤광장',-244,123,-218,128],['스타덤광장',...starXY(0,-15),...starXY(0,15)],['대운동장',458,-453,458,-420]];
for(let [i,k,p,n,l] of buildings){
 if(i===3599)continue;
 let x=p.map(v=>v[0]),z=p.map(v=>v[1]);walls.push([min(...x),max(...x),min(...z),max(...z),p,i])
}
const hallAngle=-1.905,hallC=cos(hallAngle),hallS=sin(hallAngle);
function hallLocal(x,z){
 return [(x+40.1)*hallC-(z-60.1)*hallS,(x+40.1)*hallS+(z-60.1)*hallC]
}
function hallBlocked(x,worldZ){
 if(x< -61||x>10||worldZ<15||worldZ>112)return false;
 let [u,d]=hallLocal(x,worldZ),a=abs(u);
 if(a>37.7||d< -35||d>7)return false;
 if(d> .4){
  if(abs(a-11.5)<.16&&abs(d-6.4)<.16)return true;
  for(let i=0;i<10;i++){
   let w=37.3-i*2.475;
   if(d<4.94-i*.41&&a<=w&&a>=w-(i?1.18:3.1))return true
  }
  return false
 }
 if(d>-.1)return a>=1.91&&abs(a-8)>=1.91;
 const z=-d;
 if(a<12){
  if(z>23.42||a>11.78&&(z<2.25||z>8.94))return true;
  return abs(a-4.34)<.54&&abs(z-1.53)<.59||abs(a-6)<.56&&abs(z-9.1)<.64||
   abs(a-5)<.56&&abs(z-21.42)<.57||a<1.3&&abs(z-20.54)<.56
 }
 if(a>33.62)return true;
 if(z>=8.64)return !(a>24.16&&a<25.82&&z<14.87);
 if(u>0)return z<2.32;
 if(z<.32||a<12.23&&z<2.26||a<14.24&&z>8.12)return true;
 return [14,19,24,29,32].some(x=>abs(a-x)<1.36&&z>2.6&&z<4.25||abs(a-x)<.73&&z>.99&&z<2.34)
}
function hallZone(x,d){
 if(abs(x)<12)return d< -9?'중앙 홀':'로비';
 if(d< -9)return '계단';
 if(d< -3.2&&abs(x)>15&&abs(x)<22)return '엘리베이터 홀';
 if(x< -12&&d> -5.7)return '라곰스페이스';
 return (x<0?'왼쪽':'오른쪽')+' 복도'
}
function entryLocal(e,x,z){
 return [(x-e.x)*e.c-(z-e.z)*e.s,(x-e.x)*e.s+(z-e.z)*e.c]
}
// Doorways fixed from evidence instead of being picked by wall length. x, z is the middle of the doorway on the outer wall, out the
// direction it faces, w the half-width and depth the size of the room behind; y is given where the floor is not the terrain.
// reach is the clear distance in front of the door. Sources and certainty are listed in HANDOFF.md.
const portals=new Map([
 [3743,{x:331,z:-462.25,out:[1,0],w:4.2,depth:13,y:aiFloor,floor:'로비'}],
 [3659,{x:unionAt(13.2,-5)[0],z:unionAt(13.2,-5)[1],out:[.7437,-.6685],w:4.5,depth:9,y:unionDeck,floor:'로비',raised:true}],
 [3616,{x:-118.6,z:-123.18,out:[-.9705,.2411],w:5,depth:10,floor:'로비',canopy:false,glass:0x4a3029}],
 [3615,{x:-8.81,z:-78.93,out:[.2511,-.968],w:4.5,depth:9,floor:'로비'}],
 [3575,{x:-216.8,z:178.256,out:[.003,-1],w:7,depth:12,y:lawDeck.y,floor:'로비',raised:true,reach:5.5}],
 [3619,{x:7.2,z:-176.15,out:[.2123,.9772],w:9,front:7,depth:20,floor:'1F',canopy:false}],
 [3620,{x:-273.42,z:-101.8,out:[-1,-.0029],w:5.7,depth:24,floor:'1F'}],
 [3643,{x:eduDoor[0],z:eduDoor[1],out:[-.41467,-.90997],w:11,depth:13,floor:'1F'}],
 [3740,{x:473.56,z:-590.03,out:[.0928,.9957],w:2.9,depth:13,floor:'로비'}],
 [3744,{x:284.06,z:-532.35,out:[.3659,.9307],w:11,depth:13,floor:'1F'}]
]);
// Ground inside an outline that is open to the outside: courtyards and passages under a building.
const openGround=(id,x,z)=>id===3743?inCourt(x,z):id===3659&&within(x,z,unionPassage);
function entryAt(x,z){
 for(const e of entries){
  if(abs(x-e.x)>38||abs(z-e.z)>38)continue;
  const [u,d]=entryLocal(e,x,z);
  if(abs(u)<e.w+.12&&d<=.24&&d>=-e.depth-.1)return e
 }
}
function blocked(x,z){
 if(wallBarrier(x,z))return true;
 const e=entryAt(x,z);
 if(e){
  const [u,d]=entryLocal(e,x,z);
  if(abs(u)>e.w-.17||d< -e.depth+.23||d>-.27&&abs(u)>1.87)return true;
  if(!e.hasCollisionPlan&&e.ensureRoom){
   e.ensureRoom();
   if(!e.hasCollisionPlan)return true; // Keep the door closed until furniture collisions are available.
  }
  if(e.blocks.some(([a,b,w,l])=>abs(u-a)<w/2&&abs(d-b)<l/2))return true;
 }
 return hallBlocked(x,z)||walls.some(([a,b,c,d,p,id])=>id!==e?.id&&!openGround(id,x,z)&&x>=a&&x<=b&&z>=c&&z<=d&&within(x,z,p))||hypot(x+76.3,z-48.5)<5.8}
// The central library is entered between the round stone walls on its north side.
// Its low porch is drawn separately, so the main outline runs straight behind it.
function centralOutline(p){const q=p.slice(8,-1);return [...q,q[0]]}
function centralEntry(p,name){
 const [a,b]=p[1],[q,h]=p[2],x=(a+q)/2,z=(b+h)/2;
 let r=Math.atan2(b-h,q-a);if(within(x+sin(r)*.15,z+cos(r)*.15,p))r+=PI;
 return {x,z,c:cos(r),s:sin(r),r,id:3644,name,w:13,depth:29,y:14.5,i:-1,blocks:[]}
}
const opaqueWalls=[];
const faces=[],styles=[['#e8e2d6','#3b6480'],['#b67858','#314859'],['#edeae1','#3676a1'],['#cfcdbe','#405665'],['#ebedf1','#1762a0']];
function facade(index){
 let c=canvas(512,512),[base,glass]=styles[index];c.fillStyle=base;c.fillRect(0,0,512,512);
 let curtain=index==4;
 for(let j=0;j<8;j++){
 let y=j*64;c.fillStyle='#0003';c.fillRect(0,y,512,2);
 for(let a=0;a<8;a++){
 let x=a*64,u=curtain?1:5,v=curtain?3:12,h=curtain?59:37;
 let grad=c.createLinearGradient(0,y,0,y+64);grad.addColorStop(0,glass);grad.addColorStop(1,curtain?'#92cfe7':'#87a5b6');c.fillStyle=grad;c.fillRect(x+u,y+v,64-u*2,h);
 c.fillStyle='rgba(0,25,47,'+rand()*.32+')';c.fillRect(x+u,y+v,64-u*2,h);
 c.fillStyle='#163a57';c.fillRect(x+31,y+v,1.5,h);c.fillRect(x+u,y+v+9,64-u*2,1.6);
 c.fillStyle='#ffffff88';c.fillRect(x+u,y+v,1,h);if(rand()<.28)c.fillRect(x+u,y+v,25,rand()*23);
 }}
 let t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;
 faces.push({m:new T.MeshLambertMaterial({map:t,side:T.DoubleSide}),v:[],uv:[]})
}
styles.forEach((_,i)=>facade(i));
function flush(f){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(f.v,3));g.setAttribute('uv',new T.Float32BufferAttribute(f.uv,2));g.computeVertexNormals();mesh(g,f.m)}
const roofs={v:[],uv:[],m:mat(0xbfc9cc)};
// Hall builders load after world.js. Central Library retains the generated exterior.
const customHalls=new Map([
 [3900,{build:(e,label)=>visionHall(e,label)}],
 [3613,{build:(e,label)=>chipHall(e,label)}],
 [3614,{build:(e,label)=>enginHall(e,label)}],
 [3902,{build:(e,label)=>techHall(e,label)}],
 [3901,{build:(e,label)=>bioHall(e,label)}],
 [3903,{build:(e,label)=>korHall(e,label)}],
 [3644,{build:(e,label)=>centralHall(e,label),generatedExterior:true}]
]);
// Buildings whose outside is drawn in halls.js: roof height. Their doorways are in portals.
const shells=new Map([[3575,17.8],[3615,15],[3616,26],[3619,20.9],[3620,5.6],[3643,38.6],[3659,39.8],[3740,53],[3743,29.6],[3744,16]]);
for(let [id,k,p,name,levels] of buildings){
 if(id===3599){spots.push([name,-40.1,60.1,-40.1+hallS*10,60.1+hallC*10]);continue}
 const hallSpec=customHalls.get(id);
 if(hallSpec&&!hallSpec.generatedExterior)continue;
 let uni=id>=3575&&id<=3744,style=id===3743?2:id%4;
 let floors=uni?({3606:4,3644:6,3743:6,3740:10,3744:12}[id]||levels):min(levels,9);
 const shell=shells.get(id);
 let top=shell||(id===3644?31.3:max(...p.map(([x,z])=>height(x,z)))+floors*3.95);
 const outline=p;if(id===3644)p=centralOutline(p);
 let poly=p.slice(0,-1).map(a=>new T.Vector2(...a));
 if(!shell&&!terraces.has(id))for(let tri of T.ShapeUtils.triangulateShape(poly,[]))for(let j of tri){roofs.v.push(p[j][0],top,p[j][1]);roofs.uv.push(0,0)}
 let best=0,entry,portalEdge;
 if(id===3644)portalEdge=centralEntry(outline,name),entry=[portalEdge.x,portalEdge.z,portalEdge.r,20];
 else if(portals.has(id)){
  const {x,z,out:[a,b],y=height(x,z),...rest}=portals.get(id),r=Math.atan2(a,b);
  portalEdge={x,z,c:cos(r),s:sin(r),r,id,name,y,i:-1,reach:7,blocks:[],...rest};entry=[x,z,r,2*rest.w]
 }
 else if(uni&&name){
  for(let i=1;i<p.length;i++){
   const [a,b]=p[i-1],[q,h]=p[i],dx=q-a,dz=h-b,len=hypot(dx,dz);
   if(len<10)continue;
   const x=(a+q)/2,z=(b+h)/2;
   let r=Math.atan2(-dz,dx);if(within(x+sin(r)*.15,z+cos(r)*.15,p))r+=PI;
   const c=cos(r),s=sin(r);
   if([1,3,5,7].some(k=>blocked(x+s*k,z+c*k)))continue;
   for(const [w,depth] of id===3606?[[13,21]]:[[11,13],[9,11],[7,9],[5,7],[4,5]]){
    if(len<2*w+.4)continue;
    if([-w,0,w].some(u=>[.2,depth/2,depth].some(t=>!within(x+c*u-s*t,z-s*u-c*t,p))))continue;
    const score=(id===3606&&i===p.length-1?150:0)+w*5+min(len,85)-abs(height(x,z)-height(x+s*7,z+c*7))*4;
    if(score>best){best=score;entry=[x,z,r,len];portalEdge={x,z,c,s,r,id,name,w,depth,y:id===3606?-6.2:height(x,z),i,blocks:[]}}
    break
   }
  }
 }
 if(portalEdge)entries.push(Object.assign(portalEdge,{roof:top-portalEdge.y,span:entry[3]}));

 if(shell){
  const {x,z,s,c}=portalEdge;const k=portalEdge.reach??7;spots.push([name,x,z,x+s*k,z+c*k]);shells.set(id,{p,top,e:portalEdge});continue
 }
 if(terraces.has(id)){if(portalEdge)spots.push([name,portalEdge.x,portalEdge.z,portalEdge.x+portalEdge.s*4,portalEdge.z+portalEdge.c*4]);continue}
 for(let i=1;i<p.length;i++){
 let [a,b]=p[i-1],[u,v]=p[i],dx=u-a,dz=v-b,len=hypot(dx,dz);if(!len)continue;
 let x=(a+u)/2,z=(b+v)/2,low=id===3644&&i===p.length-1?portalEdge.y+4.2:min(height(a,b),height(u,v))-3;
 // Only use actual uninterrupted wall spans, excluding all entrance cutouts.
 if(len>12&&top-low>5&&portalEdge?.i!==i)opaqueWalls.push([a,b,u,v,low,top]);
 let f=faces[style],n=max(1,Math.round(len/3.5));
 if(portalEdge?.i===i){
  const k=portalEdge.w/len;
  for(const [l,h,bottom,ceiling] of [[0,.5-k,low,top],[.5+k,1,low,top],[.5-k,.5+k,portalEdge.y+4.2,top],[.5-k,.5+k,low,portalEdge.y]]){
   for(const [u,v] of [[l,bottom],[h,bottom],[h,ceiling],[l,bottom],[h,ceiling],[l,ceiling]]){
    f.v.push(a+dx*u,v,b+dz*u);f.uv.push(u*n/8,(v-top)/31.6)
   }
  }
 }else for(let [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
 f.v.push(a+s*dx,t?top:low,b+s*dz);f.uv.push(s*n/8,t?0:(low-top)/31.6)}
 if(!uni)continue;
 let r=Math.atan2(-dz,dx);if(within(x+sin(r)*.15,z+cos(r)*.15,p))r+=PI;
 box(x,top+.22,z,len+.25,.55,.55,0xe9e8e2,r);
 let score=len;
 if(!portalEdge&&score>best&&!blocked(x+sin(r)*7,z+cos(r)*7)){best=score;entry=[x,z,r,len]}
 }
 if(!uni||!name||!entry)continue;
 let [x,z,r,len]=entry,s=sin(r),c=cos(r),y=height(x,z),w=min(12,len*.84);
 let local=(a,b,d,W,H,D,color)=>box(x+c*a+s*d,y+b,z-s*a+c*d,W,H,D,color,r);
 if(portalEdge){spots.push([name,x,z,x+s*7,z+c*7]);continue}
 {local(0,2,.55,w,5,1.4,0x214865);local(0,4.8,2,w+1,.48,5,0xe3e3de);
 for(let j of [-1,1])local(j*(w/2-.4),2,3.7,.42,5,.42,0xb6c0c4);
 for(let j=-2;j<=2;j++)local(j*1.32,1.65,1.3,1.24,3.3,.12,0x76aaca);
 sign(name,x+s*1.45,y+3.96,z+c*1.45,6,r);
 sign(name,x+s*1.1,top-2.6,z+c*1.1,min(len*.85,14),r,'white','#125094');
 }
 let spot=[name,x,z,x+s*7,z+c*7];spots.push(spot);doors.push({name,x:x+s*2,z:z+c*2,r,spot});
}
faces.forEach(flush);flush(roofs);

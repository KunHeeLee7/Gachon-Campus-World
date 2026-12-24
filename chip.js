// College of Semiconductor. Massing and finishes follow the campus-map photo (south-east corner),
// the college photo (west front) and the aerial campus VR (scene 01). The first-floor lounge follows
// the ARTECHNE photo in the learning-lounge guide, which is shared by several buildings.
// Dimensions, the entrance position within the recess and all rooms except the lounge finish are estimates.
// Frame: u runs north along the east front, v points out toward the campus road, h is measured from 1F.
const chipR=1.5919374551818501,chipO=[-234.75,-4.9],chipY=-6.2,chipDoor=-20.5;
const chipAt=(u,v)=>[chipO[0]+cos(chipR)*u+sin(chipR)*v,chipO[1]-sin(chipR)*u+cos(chipR)*v];
const chipPosts=[[-43.4,3.3],[-37.2,3.3],[-31,3.3],[-24.6,3.3],[-43.4,-3.2],[-43.4,-9.4],[-8.5,1.3],[-1,1.3],[6.5,1.3],[14,1.3],[21.5,1.3],[29,1.3]];
function chipFree(x,z){
 if(abs(x-chipO[0])>14||abs(z-chipO[1])>50)return true;
 const a=x-chipO[0],b=z-chipO[1],u=a*cos(chipR)-b*sin(chipR),v=a*sin(chipR)+b*cos(chipR);
 if(u>-18.3&&u< -15.2&&v>-.3&&v<1.95||u>33.7&&u<40.5&&v>-.3&&v<1.6)return false;
 return !chipPosts.some(([p,q])=>hypot(u-p,v-q)<.72)
}
{
 const f=frameAt(chipO[0],chipY,chipO[1],chipR),stoneC=0xdacfc3,joint=0xb7aa9d,darkC=0x4c6d78,roofC=0x4fb88c,W=36.1,top=25.6,floor=4.2;
 let n=3613;const rnd=()=>((n=n*16807%2147483647)/2147483647);
 // One storey of ribbon glazing: blue-grey windows above a green ribbed spandrel. 12 m x one floor.
 const ribbons=(()=>{
  const c=canvas(1024,2048);
  for(let k=0;k<4;k++){
   const y=k*512;c.fillStyle='#3f8f80';c.fillRect(0,y,1024,512);
   for(let i=0;i<10;i++){
    const x=i*102.4,v=rnd(),g=c.createLinearGradient(0,y,0,y+290);
    g.addColorStop(0,v<.12?'#a7bcbf':'#456a78');g.addColorStop(.5,v<.3?'#8fb0bb':'#5d8696');g.addColorStop(1,'#3c5d68');
    c.fillStyle=g;c.fillRect(x,y+24,102,266);if(v>.86){c.fillStyle='rgba(230,232,220,.55)';c.fillRect(x,y+24,102,70+rnd()*120)}
    c.fillStyle='rgba(255,255,255,'+rnd()*.09+')';c.fillRect(x,y+290,102,222);
    c.fillStyle='#d5e3df';c.fillRect(x-2,y+24,4,266);c.fillStyle='#2f7567';c.fillRect(x-1,y+290,2,222)
   }
   c.fillStyle='#cfe0db';c.fillRect(0,y+20,1024,7);c.fillRect(0,y+286,1024,8);c.fillStyle='rgba(22,70,62,.5)';for(let j=0;j<5;j++)c.fillRect(0,y+330+j*38,1024,4)
  }
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
 })();
 const glazing=new T.MeshStandardMaterial({map:ribbons,roughness:.2,metalness:.2,envMap:reflections,envMapIntensity:.55,side:T.DoubleSide});
 // Glazed plane between two plan points, storeys aligned to the floor heights.
 const glaze=(u0,v0,u1,v1,h0,h1,mat=glazing,sx=12,sy=floor*4)=>{
  const L=hypot(u1-u0,v1-v0),g=new T.BufferGeometry(),P=[],Q=[];
  for(const [t,h] of [[0,h0],[1,h0],[1,h1],[0,h0],[1,h1],[0,h1]]){const [x,z]=chipAt(u0+(u1-u0)*t,v0+(v1-v0)*t);P.push(x,chipY+h,z);Q.push(L*t/sx,(h-floor)/sy)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(Q,2));g.computeVertexNormals();return mesh(g,mat)
 };
 const fin=(u0,u1,v,h,c=0x9fc3b8,d=.24,H=.07)=>f((u0+u1)/2,h,v,abs(u1-u0),H,d,c);
 const finV=(v0,v1,u,h,c=0x9fc3b8,d=.24,H=.07)=>f(u,h,(v0+v1)/2,d,H,abs(v1-v0),c);

 // Core: upper floors over the whole outline, lower parts around the first-floor rooms.
 f(-6.85,(top+4.5)/2,-W/2,66.7,top-4.5,W,stoneC);f(33.35,(top+4.5)/2,-14.4,13.7,top-4.5,28.8,stoneC);
 f(-36.95,-1.9,-W/2,6.5,12.8,W,stoneC);f(16.45,-1.9,-14.4,47.5,12.8,28.8,stoneC);f(9.6,-1.9,-32.4,33.8,12.8,7.4,stoneC);f(-20.5,-1.9,-28.25,26.4,12.8,15.7,stoneC);

 // East front, south block with the glazed corner bay.
 f(-31.6,15.2,.85,17.2,21.4,1.7,stoneC);f(-31.6,top+.35,-3,17.4,1.1,9.5,stoneC);
 for(let h=6;h<26;h+=1.05)f(-31.6,h,1.71,17.2,.025,.02,joint);
 for(const u of [-38.2,-34.9,-28.8,-25.6]){f(u,6.6,1.73,1.8,2.1,.08,darkC);f(u,6.6,1.79,.07,2.1,.05,0xc6d5d1);f(u,5.5,1.8,1.95,.1,.14,0xc9bdb0)}
 glaze(-40.45,1.98,-32.4,1.98,9.1,21.8);glaze(-40.45,1.98,-40.45,-6.4,9.1,21.8);
 glaze(-39.9,1.82,-32.9,1.82,21.8,24.4);glaze(-40.32,1.4,-40.32,-5.8,21.8,24.4);
 for(let i=0;i<6;i++){f(-39.8+i*1.35,23.1,1.92,.3,2.6,.2,stoneC);if(i<5)f(-40.38,23.1,.9-i*1.6,.2,2.6,.3,stoneC)}
 for(let k=0;k<3;k++)for(const h of [0,.5,1,1.5]){fin(-40.6,-32.3,2.1,9.2+k*floor+h*.42);finV(2.1,-6.5,-40.58,9.2+k*floor+h*.42)}
 for(let k=1;k<5;k++){const h=4.5+k*floor+1.9;f(-27.7,h,1.73,6.8,2.05,.08,darkC);for(let i=0;i<=5;i++)f(-31.1+i*1.36,h,1.79,.07,2.05,.06,0xc6d5d1);f(-27.7,h+.35,1.79,6.8,.06,.06,0xc6d5d1);f(-27.7,h-1.1,1.8,7,.1,.14,0xc9bdb0)}
 // Recess with the stair glazing and a sloping louvred hood above the door.
 glaze(-23,.06,-18,.06,4.5,24.6);for(let h=5;h<24.4;h+=.7)f(-20.5,h,.16,5,.09,.16,0x3d5753);
 f(-20.5,24.9,.5,5,.9,1,0xc3c9c8);for(let i=0;i<8;i++)f(-20.1,7.9-i*.13,.5+i*.42,6.2,.12,.4,0x8f9998);for(const u of [-23.1,-17.1])f(u,7.5,2,.16,.6,3.6,0x7d8786);
 // Stone pier, long glazed block and stone end.
 f(-15,15,.85,6,21.6,1.7,stoneC);f(-16.75,2.2,.85,2.5,4.6,1.7,stoneC);
 f(11,14.9,.55,46,21,1.1,0x39776b);glaze(-12,1.32,34,1.32,4.4,25.2);f(11,25.35,.8,46.3,.35,1.9,0xdfe5e2);
 for(let k=0;k<5;k++)for(let j=0;j<5;j++)fin(-12,34,1.44,4.6+k*floor+j*.38,0x8dc0ae,.2,.06);
 f(37.1,9.8,.7,6.2,31.8,1.4,stoneC);for(let h=-4;h<25;h+=1.05)f(37.1,h,1.41,6.2,.025,.02,joint);
 for(let k=0;k<5;k++)f(38.7,6.6+k*floor,1.43,.8,1.5,.07,darkC);
 // Ground storey beyond the rooms.
 glaze(-7.4,.05,33.8,.05,-1.9,4.2);f(-36.9,2.1,.06,6.3,4.2,.12,stoneC);f(-36.9,2,.14,3.4,2.2,.06,darkC);f(-36.9,2,.18,.08,2.2,.05,0xc6d5d1);

 f(-21.5,-.03,2.2,24,.1,4.3,0xb9aea2);for(let i=0;i<16;i++)f(-33+i*1.5,.022,2.2,.02,.01,4.3,0x948a80);
 // Canopy wrapping the south-east corner.
 f(-28.3,4.32,1.95,32.2,.34,5,0x3c4648);f(-28.3,4.12,1.95,31.8,.06,4.7,0xd5d2ca);f(-42.4,4.32,-5.6,4,.34,11,0x3c4648);f(-42.4,4.12,-5.6,3.7,.06,10.8,0xd5d2ca);
 for(const [u,v] of chipPosts){const [x,z]=chipAt(u,v),low=min(height(x,z)-chipY,0)-.3;f(u,(4.2+low)/2,v,v<3&&u>-12?.8:.62,4.2-low,v<3&&u>-12?.8:.62,0xcfc4b8)}

 // South gable: stone, two dark slots, a glazed bay and the vertical name.
 f(-40.4,15,-10.2,.4,21.4,6.6,stoneC);f(-40.4,15,-31.8,.4,21.4,8.6,stoneC);
 for(const v of [-14.3,-26.2]){f(-40.28,14.6,v,.2,20.6,1.7,0x2f4243);for(let k=0;k<5;k++)f(-40.5,5+k*floor,v,.7,.9,1.8,0x8b9391)}
 glaze(-40.62,-15.3,-40.62,-25.2,4.6,24.6);for(let k=0;k<5;k++)for(let j=0;j<4;j++)finV(-15.3,-25.2,-40.74,4.7+k*floor+j*.42);
 f(-40.3,top+.3,-W/2,.8,1,W,stoneC);
 [...'가천대학교'].forEach((s,i)=>{const [x,z]=chipAt(-40.68,-31.6);sign(s,x,chipY+22.6-i*2.1,z,12,chipR-PI/2,'#24488f')});
 // West front: glass behind close horizontal louvres, over a stone arcade facing the main road.
 glaze(-40.1,-W-.35,26.4,-W-.35,1.2,25.4);glaze(26.7,-29.15,40.1,-29.15,1.2,25.4);glaze(26.75,-W,26.75,-28.8,1.2,25.4);
 for(let h=1.4;h<25.4;h+=.62){f(-6.85,h,-W-.95,67.4,.07,.36,0x7faea4)}
 for(let i=0;i<=22;i++)f(-40.2+i*3.03,13.3,-W-.8,.06,24.2,.5,0xb9ccc8);
 f(-6.85,25.95,-W-.3,68.6,.45,4.2,0xeceeea);
 for(let i=0;i<=9;i++)f(-39.6+i*7.25,-2.6,-W-.5,1.5,7.4,1.1,0xcdbfae);f(-6.85,.75,-W-.6,67.4,.9,1.2,0xcdbfae);
 for(let i=0;i<9;i++)f(-35.95+i*7.25,-2.9,-W-.05,5.6,6.2,.12,0x2d4a50);
 {const [x,z]=chipAt(-9,-W-1.6);sign('반도체대학',x,chipY+27.6,z,17,chipR+PI,'#2a5fae')}
 // North gable.
 f(40.35,12,-14.4,.3,27,28.6,0xe2dcd2);for(let k=0;k<5;k++)for(let i=0;i<4;i++)f(40.53,6.6+k*floor,-4-i*6.6,.08,1.7,3.6,darkC);
 const lawn=(u,h,v,w,d)=>{const [x,z]=chipAt(u,v);mesh(new T.PlaneGeometry(w,d).rotateX(-PI/2),new T.MeshLambertMaterial({color:roofC}),x,chipY+h,z).rotation.y=chipR};
 // Roof: green deck, parapets, two light wells and plant rooms.
 lawn(-6.85,top+.16,-W/2,66.2,W-.6);lawn(33.35,top+.16,-14.4,13.6,28.2);
 f(11,top+.5,-.1,58,.8,.35,0xdfe0da);f(40.1,top+.5,-14.4,.35,.8,28.8,0xdfe0da);
 for(const [u,v,w,d] of [[-14,-17,13,8],[12,-19,11,7]]){f(u,top+.2,v,w,.12,d,0x1f3134);for(const s of [-1,1]){f(u,top+.65,v+s*d/2,w+.4,1,.3,0xcfd3cd);f(u+s*w/2,top+.65,v,.3,1,d,0xcfd3cd)}}
 f(-1,top+1.9,-18,8.5,3.6,7,0xe5e2da);lawn(-1,top+3.76,-18,8.5,7);for(let i=0;i<7;i++)f(29+i*1.4,top+1,-20,1.1,1.7,5,0x8b9390);
 sign('반도체대학',...(([x,z])=>[x,chipY+25.2,z])(chipAt(-36.6,1.86)),5.6,chipR,'#24488f');

 // First-floor glazing of the entrance and lounge.
 const clear=new T.MeshStandardMaterial({color:0x9cc8c4,transparent:true,opacity:.34,roughness:.1,metalness:.15,envMap:reflections,envMapIntensity:.5,depthWrite:false,side:T.DoubleSide});
 glaze(-33.4,.03,-22.4,.03,0,4.1,clear).castShadow=false;glaze(-15.5,.03,-7.6,.03,.9,4.1,clear).castShadow=false;
 for(let i=0;i<=7;i++)f(-33.4+i*1.57,2.05,.05,.08,4.1,.14,0xc4cbca);for(let i=0;i<=4;i++)f(-15.5+i*1.96,2.5,.05,.09,3.3,.16,0xc4cbca);
 for(const h of [.08,2.75,4.05])f(-27.9,h,.05,11,.09,.14,0xc4cbca);for(const h of [.95,1.55,4.05])f(-11.55,h,.05,7.9,.08,.16,0xc4cbca);
 f(-11.5,.42,0,8,.95,.3,stoneC);
 finishParts();

 const [x,z]=chipAt(chipDoor,0),[sx,sz]=chipAt(chipDoor,7);
 const at=['반도체대학',x,z,sx,sz];spots.push(at);
 entries.push({id:3613,name:at[0],x,z,c:cos(chipR),s:sin(chipR),r:chipR,y:chipY,w:13,depth:20,blocks:[]})
}

// Chairs, round tables and high counter shared by the ARTECHNE lounges.
function loungeKit({put,within,kit,tube},solid){
 const oakC=0xd0ab7e;
 const shell=(x,z,r,c)=>within(x,z,r,()=>{kit(0,.56,0,.5,.07,.46,c);kit(0,.86,.22,.5,.52,.055,c,.16);for(const s of [-1,1])kit(s*.25,.66,.06,.04,.18,.36,c);for(const a of [-1,1])for(const b of [-1,1])kit(a*.2,.33,b*.18,.028,.42,.028,0xd7dadb,-b*.14,a*.14)});
 const tones=[0xb9bec4,0x9fd0c6,0xe3b3a4,0x5b6675,0xd7dadd];
 const tulip=(x,z,k)=>{put('kit',cylinder,x,.84,z,.5,.035,.5,0xf6f6f4);put('kit',cylinder,x,.5,z,.045,.66,.045,0xf0f0ee);put('kit',cylinder,x,.15,z,.27,.04,.27,0xf0f0ee);for(let i=0;i<4;i++){const a=i*PI/2+.5;shell(x+.86*sin(a),z+.86*cos(a),a,tones[(i+k)%5])}solid(x,z,2,2)};
 const bar=(x0,z,n)=>{
  for(let k=0;k<n;k++){
   const x=x0+k*1.5;kit(x,1.17,z,1.5,.07,.85,oakC);for(const s of [-.72,.72])kit(x+s,.65,z,.06,1.04,.82,oakC);
   tube([x-.6,1.2,z],[x-.6,1.62,z],.014,0xe5e7e7);tube([x+.6,1.2,z],[x+.6,1.62,z],.014,0xe5e7e7);tube([x-.6,1.62,z],[x+.6,1.62,z],.014,0xe5e7e7);
   for(const s of [-1,1])for(const q of [-.36,.36])within(x+q,z+s*.72,s>0?0:PI,()=>{const c=k?0xf1f1ee:0x9fdccb;kit(0,.84,0,.38,.05,.36,c);kit(0,.98,.17,.38,.22,.04,c);for(const a of [-1,1])for(const b of [-1,1])kit(a*.17,.47,b*.16,.024,.72,.024,c,-b*.08,a*.08);kit(0,.4,-.17,.34,.02,.02,c)})
  }
  solid(x0+(n-1)*.75,z,n*1.5+.2,2.1)
 };
 return {tulip,bar}
}

// Interior: u is measured from the door, north positive; b is negative toward the back.
function chipHall(e,label){
 const {w,depth:D,group}=e,{put,within,wall,kit,lit,tube,plane,finish}=interiorKit(group);
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const H=3.9,white=0xecebe6,steelC=0xb9bdbe,ink=0x20262a,blue=0x1596d4;
 let seed=77;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 {
  const c=canvas(1024);for(let j=0;j<12;j++)for(let i=0;i<12;i++){const v=Math.round(172+noise()*15);c.fillStyle='rgb('+v+','+(v+1)+','+(v-1)+')';c.fillRect(i*85.33,j*85.33,84,84)}
  for(let i=0;i<50000;i++){c.fillStyle=i%2?'#33363a24':'#ffffff30';c.fillRect(noise()*1024,noise()*1024,1.7,1.7)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/7.8,D/7.8);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:.24,metalness:.06,envMap:reflections,envMapIntensity:.42})).position.set(0,.117,-D/2);
  // Dark plank floor under the lounge, edged with a metal strip.
  const k=canvas(512,1024);for(let i=0;i<8;i++)for(let j=-1;j<4;j++){const v=noise()*20;k.fillStyle='rgb('+Math.round(104+v)+','+Math.round(84+v)+','+Math.round(70+v)+')';k.fillRect(i*64,j*300+(i*137)%300,63,299);k.fillStyle='rgba(52,38,28,.16)';for(let q=0;q<5;q++)k.fillRect(i*64+noise()*60,j*300+(i*137)%300,2,299)}
  const o=tex(k);o.wrapS=o.wrapT=T.RepeatWrapping;o.repeat.set(5.2/1.6,9.7/3.2);
  const m=plane(new T.PlaneGeometry(5.2,9.7).rotateX(-PI/2),new T.MeshLambertMaterial({map:o}));m.position.set(8.05,.13,-2.75);m.rotation.y=PI/2;
  kit(8,.13,-5.4,9.8,.03,.08,steelC);kit(3.16,.13,-2.8,.08,.03,5.2,steelC)
 }
 wall(0,H+.1,-D/2,2*w,.2,D,white);lit(0,H-.005,-D/2,2*w,.01,D,0xd2d2cd);
 for(const s of [-1,1])wall(s*(w-.06),H/2,-D/2,.2,H,D,white);wall(0,H/2,-D+.06,2*w,H,.2,white);
 for(const s of [-1,1])kit(s*(w-.18),.2,-D/2,.04,.2,D,ink);
 for(let i=0;i<7;i++)for(let j=0;j<5;j++){put('kit',cylinder,-11.4+i*3.8,H-.03,-2-j*4,.15,.04,.15,0xc8c6bd);put('lit',cylinder,-11.4+i*3.8,H-.05,-2-j*4,.1,.03,.1,0xfff8e4)}
 for(const b of [-8,-13.5])for(let i=0;i<4;i++){kit(-9+i*6,H-.03,b,1.5,.05,.3,0xf4f4f0);lit(-9+i*6,H-.06,b,1.35,.02,.18)}

 // Lounge at the north end: blue wall, screen, high bar and shell chairs beside the windows.
 kit(w-.2,H/2+.05,-2.8,.1,H-.15,5.4,blue);kit(w-.3,2.2,-2.6,.07,.98,1.72,0x0c0f12);kit(w-.27,2.2,-2.6,.05,1.04,1.78,0x2b2f33);
 {
  const c=canvas(512,384);c.fillStyle='#ffffff';c.font='900 84px Arial';c.fillText('\u0245RTECHNE',10,110,490);c.font='800 70px Arial';c.fillText('SPACE',10,196);
  const o=plane(new T.PlaneGeometry(1.7,1.27),new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));o.position.set(w-.26,2.55,-4.45);o.rotation.y=-PI/2;
 }
 kit(w-.5,H-.12,-2.8,.05,.05,5.2,white);for(let i=0;i<5;i++){put('kit',cylinder,w-.55,H-.32,-.7-i*1.05,.06,.24,.06,0xf3f3f0,0,0,.35);}
 // Window ledge.
 kit(9,.55,-.33,7.8,.86,.42,0xe3e1da);kit(9,.99,-.36,7.9,.05,.5,0xf1f0ec);solid(9,-.25,8,.7);wall(3.7,H/2,-.12,2.8,H,.2,white);
 const {tulip,bar}=loungeKit({put,within,kit,tube},solid);
 tulip(11.65,-2.3,1);tulip(4.7,-2.1,2);tulip(4.7,-4.3,0);bar(7.35,-2.8,2);

 // Entrance lobby. Doors and services behind it are estimates; rooms are not modelled.
 for(const s of [-1,1]){kit(s*1.97,1.8,-.02,.12,3.6,.18,steelC);put('glass',cube,s*1.9,1.4,-.62,.04,2.5,1,0x9fc7c4);kit(s*1.86,1.25,-.62,.04,.06,.8,steelC)}
 kit(0,2.85,-.02,3.9,.1,.16,steelC);put('glass',cube,0,3.4,-.02,3.8,1,.03,0x9fc7c4);kit(0,.125,-1.5,3.4,.02,2.2,0x3f4346);
 for(const x of [-2.2,1.1]){kit(x,1.4,-D+.22,2.2,2.75,.12,0x858d90);for(const s of [-.5,.5])kit(x+s,1.3,-D+.31,.97,2.4,.05,0xc5c9c9);lit(x,2.95,-D+.3,.5,.16,.03,0xf0a13a);kit(x+1.36,1.3,-D+.2,.16,.34,.05,ink)}
 label('승강기',-.55,3.4,-D+.2,1.5,'#ffffff','#2f6f63');
 const door=(text,x,z,r)=>{within(x,z,r,()=>{kit(0,1.25,0,1.9,2.3,.1,0x7e8a8c);for(const s of [-.46,.46])kit(s,1.45,.06,.6,1.4,.03,0x9db9b8);kit(0,1.2,.08,.05,.7,.05,steelC)});label(text,x+.1*sin(r),2.72,z+.1*cos(r),1.5,'#ffffff','#2f6f63').rotation.y=r};
 door('계단',-7.6,-D+.24,0);door('화장실',7.4,-D+.24,0);door('복도',-w+.24,-14.5,PI/2);door('복도',w-.24,-14.5,-PI/2);
 for(const [x,z] of [[-6.4,-7],[-6.4,-13],[6.4,-9.4],[6.4,-15]]){wall(x,H/2,z,.75,H,.75,0xd8d0c5);solid(x,z,.8,.8)}
 // Directory: facilities named on the campus map, without floors because the map gives none.
 {
  const c=canvas(512,640);c.fillStyle='#f3f5f4';c.fillRect(0,0,512,640);c.fillStyle='#2f6f63';c.fillRect(0,0,512,110);c.fillStyle='#fff';c.textAlign='center';c.font='900 58px Malgun Gothic, sans-serif';c.fillText('반도체대학',256,76);
  c.fillStyle='#2c3639';c.font='700 40px Malgun Gothic, sans-serif';['공동기기원','창업보육센터','산학협력 · 연구공간','SW기초교육센터'].forEach((s,i)=>c.fillText(s,256,208+i*104));
  const o=plane(new T.PlaneGeometry(1.3,1.62),new T.MeshBasicMaterial({map:tex(c),color:0xe2e2e2}));o.position.set(-6.4,1.95,-6.61);kit(-6.4,1.95,-6.63,1.4,1.72,.03,steelC)
 }
 // Seating, notice board and vending machines on the south side.
 for(const z of [-2.2,-4.6]){kit(-10.6,.45,z,3.2,.14,.72,0x2f8576);for(const s of [-1.3,1.3])kit(-10.6+s,.26,z,.1,.28,.6,steelC);solid(-10.6,z,3.3,.8)}
 kit(-w+.2,1.85,-8.8,.06,1.35,3,0xb9875b);for(let i=0;i<10;i++)kit(-w+.25,1.5+noise()*.75,-7.7-noise()*2.2,.02,.36,.27,[0xf3f1ea,0xcfe3ea,0xf0dba8,0xe8c4b8][i%4]);
 for(let i=0;i<2;i++){const z=-17.2-i*1.15;kit(-w+.62,1.05,z,.8,1.9,1.05,i?0xb3262c:0x2456a4);lit(-w+1.03,1.3,z,.02,1.05,.82,0xe9f1f2);for(let r=0;r<4;r++)for(let q=0;q<6;q++)kit(-w+1.05,.93+r*.25,z-.32+q*.13,.02,.16,.07,[0xc23b32,0x3a7f4b,0x2d62a8,0xe0b03a][(r+q)%4]);solid(-w+.62,z,.9,1.15)}
 for(const [x,z] of [[-3.2,-1.1],[3,-6.3]]){put('kit',cylinder,x,.4,z,.26,.56,.26,0xe7e5df);for(let i=0;i<26;i++){const a=i*2.4,q=.08+.2*sin(i*.12+.3);kit(x+q*cos(a),.86+.026*i,z+q*sin(a),.075,.34,.02,i%3?0x4b7443:0x5f8a50,.7*sin(a),-.7*cos(a),a)}solid(x,z,.7,.7)}
 finish();
 const light=new T.PointLight(0xfff6e8,46,30,1.6);light.position.set(1,3.1,-8);group.add(light);e.lamp=light;light.visible=false
}

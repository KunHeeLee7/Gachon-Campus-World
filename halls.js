// Exteriors of ten buildings that used to share one generic facade. Outlines follow OpenStreetMap; storeys, colours and
// window patterns follow the campus-map photos, the aerial campus VR (scene 01) and Kakao roadview (August 2026).
// Heights, bay counts and every side that no source shows are estimates. HANDOFF.md lists the source for each building.
// Wall coordinates: u runs left to right as seen from outside, y is the absolute height and v points outwards.
const shellPosts=[],shellWalls=[]; // Round posts [x,z,radius] and straight walls [x,z,x,z,half thickness].
function hallsFree(x,z){
 return !shellPosts.some(([a,b,r])=>hypot(x-a,z-b)<r+.3)&&!shellWalls.some(([a,b,c,d,k])=>{
  const dx=c-a,dz=d-b,t=rise(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));return hypot(x-a-t*dx,z-b-t*dz)<k
 })
}
{
 let n=3575;const rnd=()=>((n=n*16807%2147483647)/2147483647);
 // Four bays by four storeys per tile, 64 pixels a bay like the shared facades. Windows are fractions of one bay: [x, y from the top, width, height, panes].
 function tile({wall,joint='rgba(70,64,60,.2)',grid=[4,5],glass=['#3d6f8c','#86b3c4'],frame='#dfe4e4',wins=[],draw,row}){
  const c=canvas(256);c.scale(.5,.5);c.fillStyle=wall;c.fillRect(0,0,512,512);
  for(let i=0;i<900;i++){c.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(40,36,34,.035)';c.fillRect(rnd()*512,rnd()*512,3+rnd()*22,2+rnd()*7)}
  c.fillStyle=joint;
  if(grid){for(let i=0;i<4*grid[0];i++)c.fillRect(i*128/grid[0],0,1,512);for(let j=0;j<4*grid[1];j++)c.fillRect(0,j*128/grid[1],512,1)}
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   const X=i*128,Y=j*128;draw?.(c,X,Y,i,j);
   for(const [a,b,w,h,panes=2] of row?row(i,j):wins){
    const x=X+a*128,y=Y+b*128,W=w*128,H=h*128,g=c.createLinearGradient(x,y,x+W*.3,y+H);
    g.addColorStop(0,glass[0]);g.addColorStop(1,glass[1]);c.fillStyle=g;c.fillRect(x,y,W,H);
    c.fillStyle='rgba(8,28,42,'+(.06+rnd()*.34)+')';c.fillRect(x,y,W,H);
    if(rnd()<.35){c.fillStyle='rgba(238,240,232,.42)';c.fillRect(x,y,W/panes,H*(.2+rnd()*.5))}
    c.fillStyle='rgba(10,20,28,.5)';c.fillRect(x,y,W,3);
    c.fillStyle=frame;for(let k=0;k<=panes;k++)c.fillRect(x+(W-2)*k/panes,y,2,H);c.fillRect(x,y+H-2,W,2);c.fillRect(x,y+H*.66,W,1.5)
   }
  }
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})
 }
 const pair=[[.08,.25,.38,.44],[.54,.25,.38,.44]],band=[[0,.24,1,.5,3]],teal=['#1f6f74','#5fb0ae'],sky=['#3f7fae','#9ccbe0'];
 const M={
  law:tile({wall:'#dcd2c9',wins:pair}),lawBand:tile({wall:'#dcd2c9',wins:band}),
  white:tile({wall:'#eceae4',grid:[2,4],joint:'rgba(90,90,90,.09)'}),
  stone:tile({wall:'#e6e1d9'}),global:tile({wall:'#e6e1d9',glass:teal,frame:'#4a7d7f',wins:[[0,.2,1,.56,3]]}),
  curtain:tile({wall:'#5c7f86',grid:null,glass:['#4f979d','#a9d4d4'],frame:'#e2ecea',wins:[[0,.02,1,.3,3],[0,.35,1,.3,3],[0,.68,1,.3,3]]}),
  piers:tile({wall:'#dfe5e8',grid:null,glass:['#2f4c60','#7c98a8'],wins:[[.14,.2,.72,.46]],draw:(c,x,y)=>{c.fillStyle='#a9cbdc';c.fillRect(x+18,y+88,92,36)}}),
  nano:tile({wall:'#d3d4d2',grid:[2,3],glass:['#33424c','#8c9aa1'],wins:[[.1,.2,.8,.5]]}),
  ribbon:tile({wall:'#e9e9e4',grid:[1,2],glass:['#3b5a68','#93b1bb'],wins:band}),
  brick:tile({wall:'#9a5443',grid:[8,20],joint:'rgba(230,215,200,.28)'}),
  mirror:tile({wall:'#6f9cb4',grid:null,glass:['#5f9cc0','#c4e2ec'],frame:'#48616d',wins:[[0,.02,1,.62],[0,.66,1,.32]]}),
  edu:tile({wall:'#c4c5c1',glass:['#3b6370','#8fb3b8'],wins:pair}),
  steel:tile({wall:'#3f474d',grid:null,glass:['#3d5663','#8aa5ae'],frame:'#23292d',wins:[[.08,.16,.84,.52,3]]}),
  dorm:tile({wall:'#e6e6e3',grid:[3,4],glass:['#4f7f93','#a4c8ce'],wins:[[.3,.24,.4,.44]],draw:(c,x,y)=>{c.fillStyle='#aebfbb';c.fillRect(x+34,y+25,60,5)}}),
  dorm3:tile({wall:'#b9bab8',grid:[3,6],glass:['#3f7294','#9cc3d6'],frame:'#30383d',row:(i,j)=>[[(i+j)%2?.1:.42,.24,.46,.44]],draw:(c,x,y,i,j)=>{c.fillStyle='#777b7d';c.fillRect(x+((i+j)%2?82:22),y,24,128)}}),
  dark:tile({wall:'#73777a',grid:[2,4]}),
  ai:tile({wall:'#cfd0cd',glass:sky,frame:'#4d6470',row:i=>i%2?[[0,.26,.82,.42,3]]:[[.18,.26,.82,.42,3]]}),aiPlain:tile({wall:'#cfd0cd',grid:[2,4]}),aiGlass:tile({wall:'#59646a',grid:null,glass:['#3d5c69','#9cc0ca'],frame:'#cfd6d8',wins:[[.02,.02,.96,.96,1]]}),aiBand:tile({wall:'#cfd0cd',glass:['#2c7486','#8cc3cb'],frame:'#41565e',wins:band})
 };
 // Collect quads by material so that each building needs only a few draw calls.
 let lots,floorY=0;
 const build=(paintAll)=>{lots=new Map();paintAll();
  for(const [m,{v,uv}] of lots){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.computeVertexNormals();mesh(q,m)}
 };
 function wallOf(a,b,poly,e){
  const [x0,z0]=a,[x1,z1]=b,len=hypot(x1-x0,z1-z0),mx=(x0+x1)/2,mz=(z0+z1)/2;
  let r=Math.atan2(z0-z1,x1-x0);if(within(mx+sin(r)*.05,mz+cos(r)*.05,poly))r+=PI;
  const c=cos(r),s=sin(r),ox=mx-c*len/2,oz=mz+s*len/2,at=(u,v=0)=>[ox+c*u+s*v,oz-s*u+c*v];
  // The doorway is cut wherever the entrance lies on this wall and faces the same way.
  const F=e?.front||e?.w,du=e?(e.x-ox)*c-(e.z-oz)*s:0,dv=e?(e.x-ox)*s+(e.z-oz)*c:9;
  const door=abs(dv)<.15&&du>F-.06&&du<len-F+.06&&cos(e.r-r)>.99?[du-F,du+F,e.y,e.y+4.2]:null,f0=frameAt(ox,0,oz,r);
  const quad=(u0,u1,y0,y1,m,bay=3.4,fh=3.95,v=0)=>{
   if(!lots.has(m))lots.set(m,{v:[],uv:[]});
   // Above ground the storeys are fitted to the wall, so no row of windows is cut.
   if(y0>floorY)fh=(y1-y0)/max(1,Math.round((y1-y0)/fh));
   const L=lots.get(m),bays=max(1,Math.round((u1-u0)/bay));
   const put=(a,b,c,d)=>{if(b-a<.01||d-c<.01)return;for(const [u,y] of [[a,c],[b,c],[b,d],[a,c],[b,d],[a,d]]){const [x,z]=at(u,v);L.v.push(x,y,z);L.uv.push((u-u0)/(u1-u0)*bays/4,(y-y1)/(4*fh))}};
   if(!door||v>1||door[1]<=u0||door[0]>=u1||door[3]<=y0||door[2]>=y1)return put(u0,u1,y0,y1);
   const a=max(u0,door[0]),b=min(u1,door[1]),lo=max(y0,door[2]),hi=min(y1,door[3]);
   put(u0,a,y0,y1);put(b,u1,y0,y1);put(a,b,y0,lo);put(a,b,hi,y1)
  };
  const f=(u,y,v,w,h,d,color,g,roll)=>f0(u,y,v,w,h,d,color,g,roll);
  const text=(label,u,y,width,color='#1f3f7a',v=.12,bg='')=>{const [x,z]=at(u,v);return sign(label,x,y,z,width,r,color,bg)};
  const post=(u,v,y0,y1,rad,color)=>{f(u,(y0+y1)/2,v,rad,y1-y0,rad,color,cylinder);const [x,z]=at(u,v);shellPosts.push([x,z,rad])};
  // How far along the wall a map position lies.
  const along=(x,z)=>(x-ox)*c-(z-oz)*s;
  // Closed glazed doors on the face of a wall, shown without a way in.
  const shut=(u,w,y,h=2.7)=>{f(u,y+h/2,.05,w,h,.08,0x2b4550);const n=max(2,Math.round(w/1.1));for(let i=0;i<=n;i++)f(u-w/2+i*w/n,y+h/2,.1,.07,h,.06,0xc3c9cb);f(u,y+h,.1,w+.1,.1,.08,0xc3c9cb)};
  return {len,at,quad,f,text,post,r,door,along,shut}
 }
 const lid=(P,y,color)=>{
  const a=P.map(q=>new T.Vector2(...q)),v=[];for(const t of T.ShapeUtils.triangulateShape(a,[]))for(const i of t)v.push(P[i][0],y,P[i][1]);
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.computeVertexNormals();mesh(q,mat(color))
 };
 // Walls round an outline. paintWall(i,W) returns true once it has drawn wall i itself.
 function ring(P,y0,y1,m,{roof=0xb9bdb8,cope=0xeae9e4,bay,fh,e,paint:paintWall}={}){
  P.forEach((b,k)=>{
   const i=k||P.length,a=P[i-1],W=wallOf(a,b,[...P,P[0]],e);if(W.len<.02)return;
   if(!paintWall?.(i,W))W.quad(0,W.len,y0,y1,m,bay,fh);
   if(cope)W.f(W.len/2,y1+.1,-.12,W.len+.24,.5,.5,cope)
  });
  if(roof)lid(P,y1-.02,roof)
 }
 // A box set on or against wall W, from u0 to u1 and v0 (inside) to v1.
 const boxOn=(W,u0,u1,v0,v1,y0,y1,m,o)=>ring([W.at(u0,v0),W.at(u1,v0),W.at(u1,v1),W.at(u0,v1)],y0,y1,m,o);
 const green=0x55b58b,offWhite=0xf0efea;
 // Level that the storeys of a facade start from, where the door stands at another height.
 const groundLine={3740:29.11,3575:-3.73};
 const make=(id,fn)=>{const s=shells.get(id);if(!s?.p)return;const P=s.p.slice(0,-1),low=min(...P.map(q=>height(...q)))-3;floorY=(groundLine[id]??s.e.y)+1;build(()=>fn({P,low,top:s.top,e:s.e,y:s.e.y}))};

 // College of Law. The north front with its glass strips and column porch follows the roadview of August 2026; the east wall is blank there.
 make(3575,({P,low,top,e,y})=>{
  ring(P,low,top,M.law,{e,bay:4,fh:3.7,roof:0xa9b28c,paint(i,W){
   if(i===7){W.quad(0,W.len,low,top,M.stone);boxOn(W,-.6,4,-9,.04,top-.2,top+2,M.stone);return true}
   if(i===1){W.quad(0,W.len,low,top,M.lawBand,3.4,3.7);return true}
   if(i!==11)return;
   W.quad(0,W.len,low,y,M.stone);W.quad(0,W.len,y,top-1.7,M.law,3.9,3.7);W.quad(0,W.len,top-1.7,top,M.stone);W.text('법과대학',3.8,top-1.1,4.8);
   for(const [a,b,h0,h1] of [[9.4,10.8,y+5,top-2.4],[12.4,19.6,y+4.6,top-1.4]]){W.quad(a-.4,b+.4,h0-.2,h1+.2,M.stone,3.4,3.7,.04);W.quad(a,b,h0,h1,M.mirror,1.6,3.7,.07)}
   // Mouth of the car-park ramp at the corner by the road, shown shut.
   W.f(3.4,y+1.25,.03,4.6,2.5,.06,0x23282b);W.f(3.4,y+2.62,.1,5,.24,.2,0xd8d2c8);
   for(const d of [-6.2,-3.2,3.2,6.2])W.post(W.door[0]+7+d,3,y-.2,y+4.15,.3,offWhite);
   return true
  }});
  // Terrace on columns above Freedom Plaza, with glass railings on its two open sides.
  const {x0,x1,z0,z1}=lawDeck,cx=(x0+x1)/2,cz=(z0+z1)/2,rail=(a,b,c,d)=>{
   const n=Math.round(hypot(c-a,d-b)/1.8),r=Math.atan2(b-d,c-a);part((a+c)/2,y+.62,(b+d)/2,hypot(c-a,d-b),.95,.03,0xa5cfcf,r);part((a+c)/2,y+1.13,(b+d)/2,hypot(c-a,d-b),.06,.09,0xcfd8da,r);
   for(let i=0;i<=n;i++)part(a+(c-a)*i/n,y+.55,b+(d-b)*i/n,.06,1.15,.06,0xcfd8da);shellWalls.push([a,b,c,d,.35])
  };
  part(cx,y-.28,cz,x1-x0,.56,z1-z0,0xcac6bd);
  for(let i=0;i<8;i++)part(x0+1.4+i*3.05,y+.004,cz,.05,.02,z1-z0,0xa9a59d);
  for(let x=x0+1;x<x1-3;x+=5.4)for(const z of [z0+.8,z1-.8]){const g=height(x,z);if(g<y-1.5)part(x,(g+y)/2-.4,z,.55,y-g,.55,0xdedbd3,0,cylinder)}
  rail(x0+.12,z0+.12,x1,z0+.12);rail(x0+.12,z0+.12,x0+.12,z1);
  // Footbridge over the road to Engineering 2: seen from the road, ends not open.
  part(-187,5.9,180.4,30.8,.5,3,0xd5d5d0);for(const k of [-1.45,1.45]){part(-187,6.75,180.4+k,30.8,1.1,.05,0xa5cfcf);part(-187,7.33,180.4+k,30.8,.07,.1,0xcfd8da)}
 });

 // Global Center: two stone blocks with rooftop signs and a lower glass link holding the entrance.
 make(3620,({P,low,top,e,y})=>{
  ring(P,low,top,M.global,{e,fh:4,roof:green,paint(i,W){
   if(i!==1)return;
   W.quad(0,W.len,low,top,M.curtain,3.2,4);
   for(let h=y+6;h<top;h+=1)W.f(28.45,h,.35,11.7,.09,.5,0xdfe9e8);W.text('글로벌센터',28.6,y+5.35,5.4,'#1f3f7a',1.3,'#f3f4f2');
   for(const [a,b,label] of [[-.1,22.4,'아름다운 인재의 샘'],[34.5,W.len+.1,'가천대학교']]){
    const T1=top+3.4;
    boxOn(W,a,b,-15,.9,low,T1,M.stone,{roof:green,paint(j,S){
     if(S.len<16){S.quad(0,S.len,low,T1,M.global,3.4,4);S.quad(0,S.len,T1-1.7,T1,M.stone,3.4,4,.03);return true}
    }});
    const m=(a+b)/2;
    W.quad(m-4.6,m+4.6,T1-4.4,T1-2.6,M.mirror,1.5,1.8,.96);W.quad(m-.6,m+.6,y+6,T1-6,M.global,1.2,4,.96);
    if(a>20)W.quad(a+.6,b-.6,y+6,T1-6.4,M.global,3.2,4,.98);
    W.f(m,T1+3.1,-.6,13.6,4.6,.5,0x2f3f86);W.f(m,T1+.5,-.9,12,1,.3,0x8d9498);
    W.text(label,m+1.2,T1+3.1,10,'#fff',-.32);W.f(m-5.2,T1+3.1,-.33,1.1,.1,1.1,0xffffff)
   }
   return true
  }})
 });

 // Arts and Physical Education 1, with the College of Bio-Nano Technology in the north wing.
 make(3616,({P,low,top,e,y})=>ring(P,low,top,M.nano,{e,bay:3.2,fh:3.9,roof:green,paint(i,W){
  if(i===2||i===5){
   const k=Math.round(W.len/3.4),from=low+1,gap=W.len/k,first=W.door?((W.door[0]+W.door[1])/2/gap+.5)%1*gap:0,last=W.door?first+(k-1)*gap:W.len;
   // Windows sit between the ribs; the part bays left at the ends stay plain.
   W.quad(first,last,low,top,M.piers,gap,3.9);if(W.door){W.quad(0,first,low,top,M.white);W.quad(last,W.len,low,top,M.white)}
   for(let j=0;j<=k;j++){// The ribs run to the ground in front of the doors too, with a gap at the doorway.
    let u=j*W.len/k;if(W.door){const m=(W.door[0]+W.door[1])/2;u=m+(j-Math.floor(m*k/W.len)-.5)*W.len/k;if(u>W.len||u<0)continue}
    W.f(u,(from+top)/2,1,.42,top-from,1.3,offWhite);if(W.door)shellWalls.push([...W.at(u,.4),...W.at(u,1.6),.28])}
   if(W.door){ // Entrance steps between the ribs and a second, shut doorway to their south.
    const m=(W.door[0]+W.door[1])/2;for(let n=0;n<3;n++)W.f(m,y-.03-n*.14,.55+n*.85,3,.3,.86,0xb9b7b0);W.shut(m+6.1,1.6,y,2.6)}
   W.f(W.len/2,top-.35,.85,W.len+.4,1.1,1.9,offWhite);
   if(i===2)W.text('예술·체육대학1',W.len-9,top-.3,8,'#1f3f7a',1.85);
   if(i===5){ // Grey stair tower and green panel at the corner, as in the 2026 roadview.
    boxOn(W,-1,6.4,-6.5,2,low,top+3.6,M.dark,{paint(j,S){S.quad(0,S.len,low,top+3.6,M.white,3,3.9);S.f(S.len/2,(y+5.5+top+3.6)/2,.03,S.len,top-y-1.9,.05,0xaebfca);return true}});
    boxOn(W,6.4,9.6,-4,1.5,low,top+2,M.white,{paint(j,S){S.quad(0,S.len,low,top+2,M.white);S.f(S.len/2,(low+top+2)/2,.03,S.len,top+2-low,.05,0x74c08a);return true}})
   }
   return true
  }
  if(W.len<2.2){W.quad(0,W.len,low,top,M.white);return true}
  if(i>12&&i<25)W.f(W.len/2,top-1,.12,W.len,2.2,.5,0xdedfdc);
  if(i===12){ // Blue gate, ribs and the round grey stair beside the serrated front.
   W.quad(0,W.len,low,top,M.white);const g=height(...W.at(4.5,2));
   for(let j=0;j<7;j++)W.f(1.2+j*.62,(g+5+top)/2,.2,.3,top-g-5,.4,offWhite);
   for(const u of [1.6,7.2])W.post(u,2.6,g-1,g+3.5,.2,0x3f7fc4);
   W.f(4.4,g+3.9,1.5,6.6,1.1,2.8,0x3f7fc4);W.text('바이오나노대학',4.4,g+3.9,5.6,'#fff',2.94);W.quad(2.4,6.4,g,g+3.3,M.mirror,1.4,3.3,.08);
   const [x,z]=W.at(W.len-.4,.2);W.f(W.len-.4,(low+top)/2,.2,3,top+.8-low,3,0x8f9293,cylinder);shellPosts.push([x,z,3]);
   for(let h=g+5;h<top-1;h+=3.9)W.f(W.len-.4,h,.2,3.05,1.5,3.05,0x2c3438,cylinder);
   return true
  }
 }}));

 // Arts and Physical Education 2: blank white hall, striped stage tower and a pointed fin by the door.
 make(3615,({P,low,top,e,y})=>ring(P,low,top,M.ribbon,{e,fh:4,roof:green,paint(i,W){
  if(i===16){
   W.quad(0,W.len,low,top,M.white);W.quad(3.2,8,top-4,top-2.6,M.mirror,1.6,1.4,.04);
   return true
  }
  if(i===17){ // Canopy door beside the stage tower, with a pointed fin and a small side door to its east.
   W.quad(0,W.len,low,top,M.white);W.text('예술·체육대학2',W.along(e.x,e.z),top-1.5,7.6);W.quad(1,3.2,y,y+2.9,M.mirror,1.1,2.9,.05);
   W.f(W.len-1,y+2.05,3,.9,4.3,.9,0xb9b6b0);{const [x,z]=W.at(W.len-1,3);shellPosts.push([x,z,.5])}
   const s=new T.Shape([[-1.5,0],[1.5,0],[1.1,3],[-1.3,19]].map(q=>new T.Vector2(...q))),q=new T.ExtrudeGeometry(s,{depth:.7,bevelEnabled:false});
   const [x,z]=W.at(4.4,.6),o=mesh(q,mat(offWhite),x,y-1,z);o.rotation.y=W.r;shellPosts.push([x,z,1.2]);
   return true
  }
  if(i===19){
   boxOn(W,-.2,W.len+.2,-20,.25,low,24.4,M.white,{roof:0xd8d9d5,bay:4});
   for(const [u,w,h,color] of [[11,2.2,8.5,0x2f9fd6],[14.6,2.6,11,0x2b4f9c],[19.4,2.2,7.5,0x58b7dc],[23,2.6,10,0x2f9fd6]])W.f(u,24-h/2,.3,w,h,.08,color);
   return true
  }
 }}));

 // Graduate School: symmetrical front with mirrored glass, a pergola crown, a round arch and a red-columned porch.
 make(3619,({P,low,top,e,y})=>ring(P,low,top,M.brick,{e,fh:4.5,bay:4,roof:0xbcb8b0,paint(i,W){
  const L=W.len,front=i===1,stoneC=0xd9d2c8;
  for(let h=y+4.6;h<top;h+=4.6)W.f(L/2,h,.2,L+.5,1.3,.7,stoneC);
  if(!front){W.quad(0,L,low,top,M.brick);const k=Math.round(L/4.2);for(let j=0;j<=k;j++)W.f(j*L/k,(low+top)/2,.2,1,top-low,.7,stoneC);for(let j=0;j<k;j++)W.quad((j+.28)*L/k,(j+.72)*L/k,y+.8,top-1,M.mirror,2,4.6,.05);return true}
  W.quad(0,L,low,top,M.brick);W.quad(5.6,L-5.6,y+4.2,top-.4,M.mirror,1.9,4.6,.3);
  for(const s of [-1,1]){
   for(const d of [12.2,7.2])W.f(L/2+s*d,(low+top)/2,.3,1.1,top-low,.9,stoneC);
   W.quad(L/2+s*9.7-1.6,L/2+s*9.7+1.6,y+.6,top-1,M.mirror,1.6,4.6,.06);
   W.f(L/2+s*2.6,(y+4.3+top)/2,.95,.5,top-y-4,.5,0xc3cdd2,cylinder);
   for(const d of [4.6,8.2,11.8])W.f(L/2+s*d,top+1,.3,.55,2,.6,stoneC);
   W.f(L/2+s*8.1,top+2.2,.4,9.2,.75,1.3,offWhite);
   W.post(L/2+s*3.2,4.6,y-.5,y+3.9,.42,0x8d4537)
  }
  W.f(L/2,y+4.55,2.7,8.8,1.5,5,offWhite);W.text('대학원',L/2,y+4.6,3.6,'#1f3f7a',5.24);
  const a=new T.Shape();a.absarc(0,0,3,0,PI);a.absarc(0,0,2.1,PI,0,true);
  const [x,z]=W.at(L/2,-.3),o=mesh(new T.ExtrudeGeometry(a,{depth:1.3,bevelEnabled:false,curveSegments:18}),mat(offWhite),x,top+1.4,z);o.rotation.y=W.r;
  for(const s of [-1,1])W.f(L/2+s*2.55,top+.6,.35,.9,1.8,1.3,offWhite);
  return true
 }}));

 // Graduate School of Education: grey stone below, two dark steel storeys and a wide flat roof above.
 make(3643,({P,low,top,e,y})=>ring(P,low,top,M.edu,{e,roof:0x6d7476,cope:0,paint(i,W){
  const k=top-7.6,L=W.len;W.quad(0,L,low,k,M.edu,3.8,3.9);W.quad(0,L,k,top,M.steel,3.8,3.8,L>3?.05:0);
  W.f(L/2,k,.18,L+.3,.35,.5,0xdadbd6);W.f(L/2,k-1.2,.06,L,.12,.14,0x9ea09c);
  if(L>5){const m=Math.round(L/3.8);for(let j=0;j<=m;j++)W.f(j*L/m,(k+top)/2,.55,.24,7.6,.5,0x2c3338);W.f(L/2,k+3.8,.3,L,.5,.5,0x2c3338)}
  W.f(L/2,top+.25,.6,L+(L>5?4.6:1),.5,4.2,0x4c5357);W.f(L/2,top+.02,.6,L+(L>5?4.2:.8),.1,3.9,0xb7bbb9);
  return true
 }}));

 // Student Union. Road front after the roadview of August 2026: a wide stair up to an open floor on round columns, through which the
 // inner garden shows; three storeys above. The curved west end keeps its blank wall under a ribbon of windows.
 make(3659,({P,low,top,e})=>{
  const deck=unionDeck,soffit=28.2,opening=(W,s0,s1,v)=>[W.along(...unionAt(s0,v)),W.along(...unionAt(s1,v))].sort((a,b)=>a-b);
  ring(P,low,top,M.ribbon,{e,fh:4,roof:green,cope:0xf3f3ef,paint(i,W){
   if(i===17||i===7){
    const [a,b]=i===17?opening(W,13.2,29.4,0):opening(W,13.2,26.4,-10.1);
    W.quad(0,W.len,soffit,top,M.ribbon,3.4,3.87);W.quad(0,a,low,soffit,M.white);W.quad(b,W.len,low,soffit,M.white);
    W.f((a+b)/2,soffit+.15,.12,b-a,.5,.4,0x9fc0c6);if(i===17)W.quad(a-4,a-.7,deck+.3,soffit-.5,M.mirror,1.6,3.8,.06);return true
   }
   if(i>7&&i<16){W.quad(0,W.len,low,top,M.white);W.quad(0,W.len,top-4,top-1.4,M.ribbon,2.2,2.6,.05);W.f(W.len/2,top-4.5,.25,W.len+.2,.35,.7,0xe3e2dc);return true}
   if(i===16){boxOn(W,-.5,W.len+1,-6,.8,low,top+6,M.white,{paint(j,S){S.quad(0,S.len,low,top+6,M.white);if(j!==1)S.quad(S.len*.22,S.len*.78,top-5,top+3,M.curtain,2,4,.06);return true}});return true}
  }});
  for(const [a,b] of [[[13.2,-10.1],[13.2,0]],[[29.4,0],[29.4,-9.8]],[[29.4,-9.8],[26.4,-9.8]],[[26.4,-9.8],[26.4,-10.1]]])wallOf(unionAt(...a),unionAt(...b),[[0,0],[0,0]],e).quad(0,hypot(a[0]-b[0],a[1]-b[1]),low,soffit,M.white);
  lid(unionPassage.slice(0,-1),soffit,0xcfd2d0);lid(unionPassage.slice(0,-1),deck,0xc9c5bb);
  // Frame of the road front: f(-s, height, v).
  const r=Math.atan2(-.6685,-.7437),f0=frameAt(342.1,0,-237.8,r),f=(s,h,v,w,H,d,...q)=>f0(-s,h,v,w,H,d,...q),post=(s,v)=>{f(s,(deck+soffit)/2,v,.36,soffit-deck,.36,offWhite,cylinder);const [x,z]=unionAt(s,v);shellPosts.push([x,z,.36])};
  for(const s of [15.9,22.3,28.7]){post(s,-.7);post(s,-7.6)}
  const wall=(s0,v0,s1,v1,k)=>shellWalls.push([...unionAt(s0,v0),...unionAt(s1,v1),k]);
  f(21.3,deck-.3,.65,16.2,.6,.9,stone);
  for(let i=0;i<19;i++)f(21.3,deck-.15*(i+1)-.3,1+(i+.5)*.4,16.2,.6,.42,i%2?0xbcb8ae:0xc3bfb5);
  const slope=Math.atan2(2.85,7.6);
  for(const s of [12.9,29.7]){for(let i=0;i<9;i++){const v=.4+i,h=deck+.75-2.85*rise((v-.6)/7.6);f(s,(h+19.6)/2,v,.5,h-19.6,1.02,offWhite)}wall(s,0,s,8.9,.55)}
  for(const s of [18.6,24]){for(let i=0;i<5;i++)f(s,deck+.45-.375*i*1.9,1+i*1.9,.05,1,.05,0xaeb4b6);part(...(([x,z])=>[x,deck+.95-1.425,z])(unionAt(s,4.8)),8.2,.06,.06,0xaeb4b6,r-PI/2,cube,-slope);wall(s,.9,s,8.7,.22)}
  // Garden side: the floor meets the slope behind over a short ramp.
  f(19.8,deck-.36,-10.3,13.2,.7,.42,0xc3bfb5);
  for(let i=0;i<4;i++)f(19.8,deck-.3-.2*i-.1,-10.6-i,13.2,.5,1.02,0xc3bfb5);
  for(const s of [12.95,26.65]){f(s,deck-.4,-12.2,.4,1.9,4.2,offWhite);wall(s,-10.4,s,-14.3,.45)}
 });

 // Student Residence 1: white wings with small windows, dark ground floor and green-edged projecting eaves.
 make(3740,({P,low,top,e,y})=>ring(P,low,top,M.dorm,{e,cope:0,roof:0xc3c8c4,paint(i,W){
  const L=W.len,k=33.71;W.quad(0,L,k,top,M.dorm,3.5,3.4);W.quad(0,L,low,k,M.dark,3.5,4);
  const m=Math.round(L/3.5);if(i===2||i===3)for(let j=0;j<=m;j++){const u=j*L/m;if(!W.door||u<W.door[0]-.3||u>W.door[1]+.3)W.f(u,(low+k)/2,.25,.7,k-low,.8,0xdcdcd8)}
  W.f(L/2,k,.25,L+.3,.4,.8,0xf0f0ec);W.f(L/2,top+.55,.9,L+3.6,.3,3.4,0xeef0ed);W.f(L/2,top+.4,2.55,L+3.6,.5,.16,0x6fae8c);
  for(let j=0;j<=2*m;j++)W.f(j*L/m/2,top+.2,1.2,.12,.5,2.5,0x9cc4ae);
  return true
 }}));

 // Student Residence 3: grey panels with staggered dark strips and a glazed inner corner. The east wing stands on piers.
 make(3744,({P,low,top,e,y})=>ring(P,low,top,M.dorm3,{e,roof:0xb1b5b4,cope:0x9b9fa0,paint(i,W){
  const L=W.len,k=y+4.5;W.quad(0,L,k,top,M.dorm3,3.3,3.5);W.quad(0,L,low,k,M.dark,3.3,4);W.f(L/2,k,.1,L,.3,.3,0x595e61);
  if(i===2){const u=W.along(270.5,-517.1);W.shut(u,5.6,y,3.2);W.f(u,y+3.6,1,7,.5,2,0xb9bdbf);W.text('학생식당',u,y+3.6,2.6,'#fff',2.03)} // Shown shut.
  if(i===4)W.shut(W.along(312.3,-523.2),5.6,y,3.2);
  if(i===3){W.quad(L-2.6,L-.2,k,top+.6,M.mirror,1.2,3.5,.12)}
  if(i===5)for(const u of [1,L/2,L-1])W.f(u,(low+k)/2,.9,1.2,k-low,1.8,0x85898b);
  if(i===4)W.quad(.2,2.6,k,top+.6,M.mirror,1.2,3.5,.12);
  return true
 }}));

 // AI Engineering building. North front after the roadview of August 2026: a two-storey open ground floor on square piers between
 // window-only end parts, the name on the beam and a glass band above it. The doors are inside, on the court.
 make(3743,({P,low,top,e})=>{
  const soffit=7.3,G=aiFloor,pier=0xc9cac6,court=aiCourt.slice(0,-1);
  ring(P,low,top,M.ai,{bay:3.4,fh:4,roof:0,paint(i,W){
   if(i!==5)return;
   const L=W.len,at=s=>L-s,u0=at(50.1),u1=at(15.7); // u runs from the east end.
   W.quad(0,L,11.4,top,M.ai,3.4,4);
   W.quad(0,u0,low,11.4,M.ai,3.4,4.2);W.quad(u1,L,low,11.4,M.ai,3.4,4.2);
   W.quad(u0,u1,soffit,9.2,M.aiPlain);W.quad(u0,u1,9.2,11.4,M.aiBand,3.4,2.2);
   W.text('AI관 · IT융합대학',at(35.2),8.3,7,'#26407a');
   for(const s of [24.2,34.6,44.4]){
    const u=at(s);W.f(u,(soffit+G)/2-.4,-.6,1,soffit-G+.8,1.2,pier);const [x,z]=W.at(u,-.6);shellPosts.push([x,z,.55]);
    // Inner row at the edge of the court.
    const [px,pz]=W.at(u,0),[nx,nz]=[-sin(W.r),-cos(W.r)],[ax,az]=[331,-466.5],[bx,bz]=[35,-19],t=(bx*(az-pz)-bz*(ax-px))/(bx*nz-bz*nx),v=-t+.5;
    W.f(u,(soffit+G)/2-.4,v,.9,soffit-G+.8,.9,pier);const [qx,qz]=W.at(u,v);shellPosts.push([qx,qz,.5])
   }
   return true
  }});
  // Roof with the triangular opening, the four court walls and the raised glass link of the campus-map photo.
  const V2=q=>new T.Vector2(...q),v=[],all=[...P,...court];
  for(const t of T.ShapeUtils.triangulateShape(P.map(V2),[court.map(V2)]))for(const i of t)v.push(all[i][0],top-.02,all[i][1]);
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.computeVertexNormals();mesh(q,mat(0xc2c6c4));
  court.forEach((b,i)=>{
   const W=wallOf(b,court[(i+3)%4],[[0,0],[0,0]],e),L=W.len; // Seen from the court.
   W.quad(0,L,soffit,top,M.ai,3.4,4);W.f(L/2,top+.15,0,L+.4,.6,.5,0xeae9e4);
   if(i===1){W.quad(0,L,G-2.6,soffit,M.aiGlass,1.7,4.2);return} // Two-storey glazed lobby front with the doors.
   if(i)W.quad(0,L,G-2.6,soffit,M.aiBand,3.4,4.2);
   if(i===3){const u=L/2+((b[1]+court[2][1])/2+477.6)/sin(W.r);W.quad(u-1.9,u+1.9,G,G+2.7,M.steel,1.9,3.6,.06);W.f(u,G+3.1,.9,5,.3,1.9,0xdfe0dc)} // A second door with a canopy, shown shut.
  });
  // Inner side walls and ceiling of the open ground floor.
  for(const [a,b] of [[aiPassage[0],court[0]],[aiPassage[1],court[3]]]){const W=wallOf(a,b,[[0,0],[0,0]]);W.quad(0,W.len,G-2.6,soffit,M.aiPlain,3.4,4.2)}
  lid(aiPassage.slice(0,-1),soffit,0x8f9391);
  const f=frameAt(353.5,0,-471,-.18),h=11.5;
  f(0,h,0,4.2,.4,18.6,0xe9eae7);f(0,h+3.8,0,4.2,.4,18.6,0xe9eae7);
  for(const s of [-1,1]){f(s*2,h+1.9,0,.12,3.6,18.4,0x7fa3b3);f(s*2.07,h+.6,0,.1,1.1,18.4,0xe9eae7);for(let j=-6;j<=6;j++)f(s*2.09,h+1.9,j*1.5,.08,3.6,.1,0x3a454b)}
  const cubeGlass=new T.Mesh(new T.BoxGeometry(7.4,7.4,7.4),M.mirror);cubeGlass.position.set(353.5,h+1.4,-471);cubeGlass.rotation.set(.32,.55,.3);cubeGlass.castShadow=cubeGlass.receiveShadow=true;root.add(cubeGlass);
  for(const area of [aiCourt,aiPassage])lid(area.slice(0,-1),G+(area===aiCourt?.02:.01),0xcfcac0);
  // Retaining wall at the end of the road.
  {const W=wallOf(aiFront(56.6,-.6),aiFront(56.6,34),[[0,0],[0,0]]),L=W.len;W.f(L/2,G+.4,0,L,5.6,.9,0xe2ddcf);W.f(L/2,G+3.25,0,L+.1,.16,1.1,0xc9c4b8);shellWalls.push([...aiFront(56.6,-.6),...aiFront(56.6,34),.75])}
 });
 finishParts()
}

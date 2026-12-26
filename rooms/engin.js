function enginHall(e,label){
 const {w,depth:D,group}=e,{put,within,wall,kit,lit,plane,finish}=interiorKit(group);
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const H=3.3,white=0xecebe6,steelC=0xb9bdbe,ink=0x2a3034,oakC=0xc49a68;
 let seed=41;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 {
  const c=canvas(512);c.scale(.5,.5);c.fillStyle='#000';c.fillRect(0,0,1024,1024);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=Math.round(188+noise()*10);c.fillStyle='rgb('+v+','+(v-4)+','+(v-12)+')';c.fillRect(i*128,j*128,127,127)}
  for(let i=0;i<60000;i++){c.fillStyle=['#5b514630','#ffffff30','#8b6f5830'][i%3];c.fillRect(noise()*1024,noise()*1024,2.2,2.2)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/4.8,D/4.8);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:.34,metalness:.03,envMap:reflections,envMapIntensity:.3})).position.set(0,.117,-D/2)
 }
 wall(0,H+.1,-D/2,2*w,.2,D,white);lit(0,H-.005,-D/2,2*w,.01,D,0xd4d4cf);
 for(let i=1;i<20;i++)lit(-w+i*1.2,H-.012,-D/2,.02,.01,D,0xbfc0bb);for(let i=1;i<13;i++)lit(0,H-.012,-i*1.2,2*w,.01,.02,0xbfc0bb);
 for(const s of [-1,1])wall(s*(w-.06),H/2,-D/2,.2,H,D,white);wall(0,H/2,-D+.06,2*w,H,.2,white);
 for(const s of [-1,1]){wall(s*(w+5.65)/2,H/2,-.12,w-5.65,H,.2,white);kit(s*(w-.18),.2,-D/2,.04,.2,D,ink)}
 for(const b of [-3,-7.8,-12.6])for(let i=0;i<4;i++){kit(-9+i*6,H-.03,b,1.3,.05,.34,0xf4f4f0);lit(-9+i*6,H-.06,b,1.15,.02,.22)}
 for(const s of [-1,1]){kit(s*1.97,1.65,-.02,.12,3.3,.18,0x5b6467);put('glass',cube,s*1.9,1.35,-.62,.04,2.4,1,0x9fc7c4);kit(s*1.86,1.2,-.62,.04,.06,.8,steelC)}
 kit(0,2.65,-.02,3.9,.1,.16,0x5b6467);put('glass',cube,0,3,-.02,3.8,.62,.03,0x9fc7c4);kit(0,.125,-1.5,3.4,.02,2.2,0x3f4346);
 for(const [x,z] of [[-5.2,-5.2],[5.2,-5.2],[-5.2,-10.6],[5.2,-10.6]]){wall(x,H/2,z,.7,H,.7,0xe2ded6);kit(x,.25,z,.73,.26,.73,ink);solid(x,z,.75,.75)}
 // Lifts, stair and corridor doors.
 for(const x of [-1.25,1.25]){kit(x,1.35,-D+.22,1.9,2.55,.12,0x858d90);for(const s of [-.43,.43])kit(x+s,1.28,-D+.31,.84,2.3,.05,0xc5c9c9);lit(x,2.78,-D+.3,.45,.15,.03,0xf0a13a)}kit(0,1.3,-D+.2,.16,.34,.05,ink);
 label('승강기',0,3.05,-D+.24,1.2,'#ffffff','#23497f');
 const door=(text,x,z,r)=>{within(x,z,r,()=>{kit(0,1.25,0,1.9,2.3,.1,0x7b8387);for(const s of [-.46,.46])kit(s,1.45,.06,.6,1.4,.03,0x9db3b6);kit(0,1.2,.08,.05,.7,.05,steelC)});label(text,x+.1*sin(r),2.68,z+.1*cos(r),1.3,'#ffffff','#23497f').rotation.y=r};
 door('계단',-7.4,-D+.24,0);door('화장실',7.4,-D+.24,0);door('복도',-w+.24,-8,PI/2);door('복도',w-.24,-8,-PI/2);
 // Directory: facilities on the campus map and the lounge named in the learning-lounge guide.
 {
  const c=canvas(512,640);c.fillStyle='#f3f5f6';c.fillRect(0,0,512,640);c.fillStyle='#23497f';c.fillRect(0,0,512,110);c.fillStyle='#fff';c.textAlign='center';c.font='900 58px Malgun Gothic, sans-serif';c.fillText('공과대학1',256,76);
  c.fillStyle='#2c3639';c.font='700 38px Malgun Gothic, sans-serif';['2층  아르테크네 스페이스','강의실','실습실','교수연구실','산업환경대학원'].forEach((s,i)=>c.fillText(s,256,196+i*92));
  const o=plane(new T.PlaneGeometry(1.24,1.55),new T.MeshBasicMaterial({map:tex(c),color:0xe2e2e2}));o.position.set(5.2,1.8,-4.8);kit(5.2,1.8,-4.83,1.32,1.63,.03,steelC)
 }
 // Notice boards, benches and work tables.
 const board=(x,z,r)=>within(x,z,r,()=>{kit(0,1.75,0,3,1.35,.06,0xb9875b);for(let i=0;i<11;i++)kit(-1.25+i*.25,1.55+noise()*.45,.05,.22,.33,.02,[0xf3f1ea,0xcfe3ea,0xf0dba8,0xe8c4b8][i%4])});
 board(-w+.2,-3.3,PI/2);board(w-.2,-12.2,-PI/2);
 for(const z of [-2.2,-4.6]){kit(-w+1.15,.45,z,.6,.12,1.9,oakC);for(const s of [-.75,.75])kit(-w+1.15,.26,z+s,.5,.28,.08,steelC);solid(-w+.75,z,1.5,2)}
 const chair=(x,z,r)=>within(x,z,r,()=>{kit(0,.55,0,.44,.05,.42,0x33527e);kit(0,.86,.2,.44,.4,.045,0x33527e,.12);for(const a of [-1,1])for(const b of [-1,1])kit(a*.18,.33,b*.17,.028,.42,.028,steelC)});
 for(const z of [-2.4,-5.2]){kit(9.1,.84,z,2.2,.05,.9,oakC);for(const a of [-1,1])for(const b of [-1,1])kit(9.1+a*.98,.47,z+b*.36,.05,.7,.05,ink);for(const a of [-.55,.55]){chair(9.1+a,z+.72,0);chair(9.1+a,z-.72,PI)}solid(9.1,z,2.3,1.95)}
 for(let i=0;i<2;i++){const z=-11.6-i*1.15;kit(-w+.62,1.05,z,.8,1.9,1.05,i?0xb3262c:0x2456a4);lit(-w+1.03,1.3,z,.02,1.05,.82,0xe9f1f2);for(let r=0;r<4;r++)for(let q=0;q<6;q++)kit(-w+1.05,.93+r*.25,z-.32+q*.13,.02,.16,.07,[0xc23b32,0x3a7f4b,0x2d62a8,0xe0b03a][(r+q)%4]);solid(-w+.62,z,.9,1.15)}
 finish();
 const light=new T.PointLight(0xfff6e8,40,28,1.6);light.position.set(0,2.8,-7);group.add(light);e.lamp=light;light.visible=false
}

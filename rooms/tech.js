function techHall(e,label){
 const {w,depth:D,group}=e,tools=interiorKit(group),{put,within,wall,kit,lit,plane,finish}=tools;
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const H=3.6,white=0xecebe6,steelC=0xb9bdbe,ink=0x2a3034,blue=0x1596d4;
 let seed=59;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 {
  const c=canvas(512);c.scale(.5,.5);c.fillStyle='#000';c.fillRect(0,0,1024,1024);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=Math.round(178+noise()*12);c.fillStyle='rgb('+v+','+v+','+(v-5)+')';c.fillRect(i*128,j*128,127,127)}
  for(let i=0;i<60000;i++){c.fillStyle=['#474b4d2c','#ffffff30','#6f6a622c'][i%3];c.fillRect(noise()*1024,noise()*1024,2,2)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/4.8,D/4.8);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:.32,metalness:.03,envMap:reflections,envMapIntensity:.3})).position.set(0,.117,-D/2);
  const k=canvas(512,1024);for(let i=0;i<8;i++)for(let j=-1;j<4;j++){const v=noise()*20;k.fillStyle='rgb('+Math.round(104+v)+','+Math.round(84+v)+','+Math.round(70+v)+')';k.fillRect(i*64,j*300+(i*137)%300,63,299)}
  const o=tex(k);o.wrapS=o.wrapT=T.RepeatWrapping;o.repeat.set(4.4,2.6);const m=plane(new T.PlaneGeometry(7.3,8.3).rotateX(-PI/2),new T.MeshLambertMaterial({map:o}));m.position.set(7.2,.13,-4.4);
  kit(7.2,.13,-8.57,7.4,.03,.08,steelC);kit(3.54,.13,-4.4,.08,.03,8.3,steelC)
 }
 wall(0,H+.1,-D/2,2*w,.2,D,white);lit(0,H-.005,-D/2,2*w,.01,D,0xd4d4cf);
 for(const s of [-1,1]){wall(s*(w-.06),H/2,-D/2,.2,H,D,white);wall(s*(w+5.8)/2,H/2,-.12,w-5.8,H,.2,white);kit(s*(w-.18),.2,-D/2,.04,.2,D,ink)}
 wall(0,H/2,-D+.06,2*w,H,.2,white);
 for(const b of [-3,-8,-13])for(let i=0;i<4;i++){kit(-8.2+i*5.5,H-.03,b,1.3,.05,.34,0xf4f4f0);lit(-8.2+i*5.5,H-.06,b,1.15,.02,.22)}
 for(const s of [-1,1]){kit(s*1.97,1.8,-.02,.12,3.6,.18,steelC);put('glass',cube,s*1.9,1.35,-.62,.04,2.4,1,0x9fc7c4);kit(s*1.86,1.2,-.62,.04,.06,.8,steelC)}
 kit(0,2.65,-.02,3.9,.1,.16,steelC);put('glass',cube,0,3.15,-.02,3.8,.9,.03,0x9fc7c4);kit(0,.125,-1.5,3.4,.02,2.2,0x3f4346);

 // Lounge to the right of the door.
 const {tulip,bar}=loungeKit(tools,solid);
 kit(w-.2,H/2+.05,-4.4,.1,H-.15,8,blue);kit(w-.3,2.1,-5.2,.07,.98,1.72,0x0c0f12);kit(w-.27,2.1,-5.2,.05,1.04,1.78,0x2b2f33);
 {
  const c=canvas(512,384);c.fillStyle='#ffffff';c.font='900 84px Arial';c.fillText('\u0245RTECHNE',10,110,490);c.font='800 70px Arial';c.fillText('SPACE',10,196);
  const o=plane(new T.PlaneGeometry(1.7,1.27),new T.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));o.position.set(w-.26,2.45,-2.6);o.rotation.y=-PI/2
 }
 kit(w-.5,H-.12,-4.4,.05,.05,7.6,white);for(let i=0;i<6;i++)put('kit',cylinder,w-.55,H-.32,-1.2-i*1.28,.06,.24,.06,0xf3f3f0,0,0,.35);
 bar(6.95,-2.6,2);tulip(9.4,-6.4,1);tulip(5.6,-6.6,2);

 // Lifts, stairs and doors at the back; rooms behind them are not modelled.
 for(const [x,z] of [[-4.6,-9.6],[4.6,-9.8]]){wall(x,H/2,z,.7,H,.7,0xe2e2de);kit(x,.25,z,.73,.26,.73,ink);solid(x,z,.75,.75)}
 for(const x of [-1.25,1.25]){kit(x,1.35,-D+.22,1.9,2.55,.12,0x858d90);for(const s of [-.43,.43])kit(x+s,1.28,-D+.31,.84,2.3,.05,0xc5c9c9);lit(x,2.78,-D+.3,.45,.15,.03,0xf0a13a)}kit(0,1.3,-D+.2,.16,.34,.05,ink);
 label('승강기',0,3.1,-D+.24,1.2,'#ffffff','#23418f');
 const door=(text,x,z,r)=>{within(x,z,r,()=>{kit(0,1.25,0,1.9,2.3,.1,0x7b8387);for(const s of [-.46,.46])kit(s,1.45,.06,.6,1.4,.03,0x9db3b6);kit(0,1.2,.08,.05,.7,.05,steelC)});label(text,x+.1*sin(r),2.68,z+.1*cos(r),1.3,'#ffffff','#23418f').rotation.y=r};
 door('계단',-7,-D+.24,0);door('화장실',7,-D+.24,0);door('복도',-w+.24,-12.8,PI/2);door('복도',w-.24,-12.8,-PI/2);
 {
  const c=canvas(512,640);c.fillStyle='#f3f5f6';c.fillRect(0,0,512,640);c.fillStyle='#23418f';c.fillRect(0,0,512,110);c.fillStyle='#fff';c.textAlign='center';c.font='900 58px Malgun Gothic, sans-serif';c.fillText('공과대학2',256,76);
  c.fillStyle='#2c3639';c.font='700 38px Malgun Gothic, sans-serif';['1층  아르테크네 스페이스','강의실','실습실','교수연구실','공학교육혁신센터'].forEach((s,i)=>c.fillText(s,256,196+i*92));
  const o=plane(new T.PlaneGeometry(1.24,1.55),new T.MeshBasicMaterial({map:tex(c),color:0xe2e2e2}));o.position.set(-4.6,1.8,-9.2);kit(-4.6,1.8,-9.23,1.32,1.63,.03,steelC)
 }
 // Notice board, benches and vending machines on the left.
 kit(-w+.2,1.85,-4,.06,1.35,3.4,0xb9875b);for(let i=0;i<12;i++)kit(-w+.25,1.6+noise()*.5,-2.6-i*.26,.02,.34,.23,[0xf3f1ea,0xcfe3ea,0xf0dba8,0xe8c4b8][i%4]);
 for(const z of [-2.6,-5.2]){kit(-w+.95,.47,z,.6,.12,2.1,0xc49a68);for(const s of [-.85,.85])kit(-w+.95,.27,z+s,.5,.28,.08,steelC);solid(-w+.7,z,1.4,2.2)}
 for(let i=0;i<2;i++){const z=-8.6-i*1.15;kit(-w+.62,1.05,z,.8,1.9,1.05,i?0xb3262c:0x2456a4);lit(-w+1.03,1.3,z,.02,1.05,.82,0xe9f1f2);for(let r=0;r<4;r++)for(let q=0;q<6;q++)kit(-w+1.05,.93+r*.25,z-.32+q*.13,.02,.16,.07,[0xc23b32,0x3a7f4b,0x2d62a8,0xe0b03a][(r+q)%4]);solid(-w+.62,z,.9,1.15)}
 finish();
 const light=new T.PointLight(0xfff6e8,42,28,1.6);light.position.set(0,3,-7.5);group.add(light);e.lamp=light;light.visible=false
}

function bioHall(e,label){
 const {w,depth:D,group}=e,tools=interiorKit(group),{put,within,wall,kit,lit,plane,finish}=tools;
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const H=4,white=0xeceae4,steelC=0xb9bdbe,ink=0x2a3034,teal=0x2b7f7a,oak=0xb98d5e;
 let seed=97;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 {
  const c=canvas(512);c.scale(.5,.5);c.fillStyle='#000';c.fillRect(0,0,1024,1024);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const v=Math.round(196+noise()*14);c.fillStyle='rgb('+v+','+(v-3)+','+(v-9)+')';c.fillRect(i*128,j*128,127,127)}
  for(let i=0;i<60000;i++){c.fillStyle=['#5a55502a','#ffffff34','#8a7c6c2c'][i%3];c.fillRect(noise()*1024,noise()*1024,2,2)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/4.8,D/4.8);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:.26,metalness:.03,envMap:reflections,envMapIntensity:.32})).position.set(0,.117,-D/2)
 }
 wall(0,H+.1,-D/2,2*w,.2,D,white);lit(0,H-.005,-D/2,2*w,.01,D,0xd6d6d0);wall(0,H/2,-D+.06,2*w,H,.2,white);
 for(const s of [-1,1]){wall(s*(w-.06),H/2,-D/2,.2,H,D,white);kit(s*(w-.18),.2,-D/2,.04,.2,D,ink)}
 for(const b of [-2.6,-6.4,-10.2])for(let i=0;i<5;i++){kit(-9.2+i*4.6,H-.03,b,1.3,.05,.34,0xf4f4f0);lit(-9.2+i*4.6,H-.06,b,1.15,.02,.22)}
 // Sliding door leaves parked open, mat and a teal feature wall behind the directory.
 for(const s of [-1,1]){kit(s*1.97,1.9,-.02,.12,3.8,.18,steelC);put('glass',cube,s*1.9,1.35,-.62,.04,2.4,1,0x9fc7c4)}
 kit(0,2.75,-.02,3.9,.1,.16,steelC);kit(0,.125,-1.5,3.4,.02,2.2,0x3f4346);
 kit(-6.8,H/2,-D+.2,7.6,H-.1,.06,teal);for(let i=0;i<13;i++)kit(-10.4+i*.6,H/2,-D+.25,.05,H-.1,.06,0x246b67);
 {
  const c=canvas(512,640);c.fillStyle='#f3f5f4';c.fillRect(0,0,512,640);c.fillStyle='#1f5f5b';c.fillRect(0,0,512,116);c.fillStyle='#fff';c.textAlign='center';c.font='900 50px Malgun Gothic, sans-serif';c.fillText('바이오나노연구원',256,78,470);
  c.fillStyle='#2c3639';c.font='700 38px Malgun Gothic, sans-serif';['예술·체육대학','연기예술학과 강의실','교수연구실','학생회실'].forEach((s,i)=>c.fillText(s,256,214+i*104));
  const o=plane(new T.PlaneGeometry(1.4,1.75),new T.MeshBasicMaterial({map:tex(c),color:0xe2e2e2}));o.position.set(-6.8,1.85,-D+.36);kit(-6.8,1.85,-D+.3,1.5,1.85,.05,steelC)
 }
 // Lifts, stairs and doors at the back; rooms behind them are not modelled.
 for(const x of [1.35,3.85]){kit(x,1.35,-D+.22,1.9,2.55,.12,0x858d90);for(const s of [-.43,.43])kit(x+s,1.28,-D+.31,.84,2.3,.05,0xc5c9c9);lit(x,2.78,-D+.3,.45,.15,.03,0xf0a13a)}kit(2.6,1.3,-D+.2,.16,.34,.05,ink);
 label('승강기',2.6,3.2,-D+.24,1.2,'#ffffff','#1f5f5b');
 const door=(text,x,z,r)=>{within(x,z,r,()=>{kit(0,1.25,0,1.9,2.3,.1,0x7b8387);for(const s of [-.46,.46])kit(s,1.45,.06,.6,1.4,.03,0x9db3b6);kit(0,1.2,.08,.05,.7,.05,steelC)});label(text,x+.1*sin(r),2.68,z+.1*cos(r),1.3,'#ffffff','#1f5f5b').rotation.y=r};
 door('화장실',7,-D+.24,0);door('계단',9.8,-D+.24,0);door('복도',-w+.24,-10.4,PI/2);door('복도',w-.24,-10.4,-PI/2);
 for(const x of [-5.6,5.6]){const z=-6.6;put('kit',cylinder,x,H/2,z,.36,H,.36,0xe3ded5);put('kit',cylinder,x,.24,z,.39,.24,.39,ink);solid(x,z,.8,.8)}
 // Seating by the glass and a notice board with poster-sized sheets.
 for(const x of [-9,-6.4,6.4,9]){kit(x,.5,-1.5,2.1,.12,.62,oak);for(const s of [-.8,.8])kit(x+s,.28,-1.5,.08,.34,.52,steelC);solid(x,-1.5,2.2,.8)}
 kit(w-.2,1.85,-5.2,.06,1.7,5,0xb48a5e);for(let i=0;i<7;i++){const z=-3.1-i*.7,k=[0x20303c,0xb23a3f,0xe8e2d2,0x2f6f73,0xd9a441,0x5a3f63,0xf1efe8][i];kit(w-.25,1.9,z,.02,.84,.58,k);kit(w-.265,2.05,z,.01,.12,.4,i%3===2?0x333333:0xf3efe2);kit(w-.265,1.66,z,.01,.05,.34,i%3===2?0x777777:0xd9d4c8)}
 for(let i=0;i<2;i++){const z=-4.4-i*1.15;kit(-w+.62,1.05,z,.8,1.9,1.05,i?0xb3262c:0x2456a4);lit(-w+1.03,1.3,z,.02,1.05,.82,0xe9f1f2);for(let r=0;r<4;r++)for(let q=0;q<6;q++)kit(-w+1.05,.93+r*.25,z-.32+q*.13,.02,.16,.07,[0xc23b32,0x3a7f4b,0x2d62a8,0xe0b03a][(r+q)%4]);solid(-w+.62,z,.9,1.15)}
 for(const x of [-10.9,10.9]){put('kit',cylinder,x,.4,-12,.3,.56,.3,0xd9d5cc);for(let i=0;i<9;i++)put('kit',crown,x+.22*cos(i*2.4),1+i*.09,-12+.22*sin(i*2.4),.26,.2,.26,0x3f6b3a);solid(x*1.04,-12.3,1.7,1.5)}
 finish();
 const light=new T.PointLight(0xfff6e8,27,28,1.6);light.position.set(0,3.2,-6);group.add(light);e.lamp=light;light.visible=false
}

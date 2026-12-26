function korHall(e,label){
 const {w,depth:D,group}=e,{put,within,wall,kit,lit,plane,finish}=interiorKit(group);
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const H=3.9,white=0xece9e2,steelC=0xb9bdbe,ink=0x2a3034,oak=0xb07f4f,dark=0x7a5233;
 let seed=39;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 {
  const c=canvas(512);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=Math.round(200+noise()*14);c.fillStyle='rgb('+v+','+(v-5)+','+(v-13)+')';c.fillRect(i*128,j*128,127,127)}
  for(let i=0;i<14000;i++){c.fillStyle=['#5a55502a','#ffffff34','#8a7c6c2c'][i%3];c.fillRect(noise()*512,noise()*512,2,2)}
  const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*w/2.4,D/2.4);
  plane(new T.PlaneGeometry(2*w,D).rotateX(-PI/2),new T.MeshStandardMaterial({map:t,roughness:.28,metalness:.03,envMap:reflections,envMapIntensity:.3})).position.set(0,.117,-D/2)
 }
 wall(0,H+.1,-D/2,2*w,.2,D,white);wall(0,H/2,-D+.06,2*w,H,.2,white);
 for(const s of [-1,1]){wall(s*(w-.04),H/2,-D/2,.16,H,D,white);kit(s*(w-.14),.2,-D/2,.04,.2,D,ink);wall(s*(w+1.9)/2,H/2,-.04,w-1.9,H,.12,white)}
 wall(0,3.35,-.04,3.8,1.1,.12,white);
 for(let z=-1.8;z>-D+1;z-=2.6){kit(0,H-.03,z,1.5,.05,.4,0xf4f4f0);lit(0,H-.06,z,1.35,.02,.28)}
 for(const s of [-1,1]){kit(s*1.95,1.45,-.03,.1,2.7,.16,steelC);put('glass',cube,s*1.88,1.35,-.62,.04,2.4,1,0x9fc7c4)}
 kit(0,2.8,-.03,3.9,.1,.16,steelC);kit(0,.125,-1.4,3,.02,1.8,0x3f4346);
 // Timber slats and the directory on the left, lifts on the right.
 kit(-w+.16,H/2,-5.6,.05,H-.1,5.4,dark);for(let i=0;i<27;i++)kit(-w+.21,H/2,-3-i*.2,.06,H-.1,.09,oak);
 {
  const c=canvas(512,640);c.fillStyle='#f6f3ec';c.fillRect(0,0,512,640);c.fillStyle='#25409a';c.fillRect(0,0,512,116);c.fillStyle='#fff';c.textAlign='center';c.font='900 60px Malgun Gothic, sans-serif';c.fillText('한의과대학',256,80,470);
  c.fillStyle='#2c3639';c.font='700 40px Malgun Gothic, sans-serif';['강의실','실습실','교수연구실','행정실'].forEach((s,i)=>c.fillText(s,256,214+i*104));
  const o=plane(new T.PlaneGeometry(1.3,1.62),new T.MeshBasicMaterial({map:tex(c),color:0xe2e2e2}));o.position.set(-w+.33,1.8,-4.2);o.rotation.y=PI/2;kit(-w+.28,1.8,-4.2,.05,1.72,1.4,steelC)
 }
 for(const z of [-5.2,-7.6]){kit(w-.17,1.35,z,.12,2.55,1.8,0x858d90);for(const s of [-.41,.41])kit(w-.25,1.28,z+s,.05,2.3,.8,0xc5c9c9);lit(w-.24,2.78,z,.03,.15,.45,0xf0a13a)}
 kit(w-.16,1.3,-6.4,.05,.34,.16,ink);label('승강기',w-.18,3.2,-6.4,1.2,'#ffffff','#25409a').rotation.y=-PI/2;
 const door=(text,x,z,r)=>{within(x,z,r,()=>{kit(0,1.25,0,1.7,2.3,.1,0x7b8387);for(const s of [-.41,.41])kit(s,1.45,.06,.52,1.4,.03,0x9db3b6);kit(0,1.2,.08,.05,.7,.05,steelC)});label(text,x+.1*sin(r),2.68,z+.1*cos(r),1.2,'#ffffff','#25409a').rotation.y=r};
 door('계단',w-.18,-10.4,-PI/2);door('화장실',w-.18,-13,-PI/2);door('복도',0,-D+.2,0);
 // A bench, a notice board and a cabinet of small drawers.
 kit(-w+.62,.5,-6.6,.6,.12,2.4,oak);for(const s of [-.95,.95])kit(-w+.62,.28,-6.6+s,.5,.34,.08,steelC);solid(-w+.55,-6.6,1,2.6);
 kit(-w+.2,1.85,-9.9,.06,1.5,2.2,0xb48a5e);for(let i=0;i<3;i++)kit(-w+.25,1.9,-9.2-i*.7,.02,.84,.56,[0x2f6f73,0xe8e2d2,0x5a3f63][i]);
 kit(-w+.5,1.02,-12.6,.66,1.8,2.2,dark);for(let r=0;r<6;r++)for(let q=0;q<7;q++){const z=-13.5+q*.3,h=.32+r*.28;kit(-w+.84,h,z,.03,.24,.26,oak);kit(-w+.87,h,z,.02,.04,.05,0x3b2a1c)}solid(-w+.45,-12.6,1.1,2.5);
 finish();
 const light=new T.PointLight(0xfff2de,17,20,1.6);light.position.set(0,3.2,-6);group.add(light);e.lamp=light;light.visible=false
}

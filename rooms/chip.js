function chipHall(e,label){
 const {w,depth:D,group}=e,{put,within,wall,kit,lit,tube,plane,finish}=interiorKit(group);
 const solid=(x,z,W,Z)=>e.blocks.push([x,z,W,Z]);
 const H=3.9,white=0xecebe6,steelC=0xb9bdbe,ink=0x20262a,blue=0x1596d4;
 let seed=77;const noise=()=>((seed=seed*16807%2147483647)/2147483647);
 {
  const c=canvas(512);c.scale(.5,.5);c.fillStyle='#77756f';c.fillRect(0,0,1024,1024);for(let j=0;j<12;j++)for(let i=0;i<12;i++){const v=Math.round(172+noise()*15);c.fillStyle='rgb('+v+','+(v+1)+','+(v-1)+')';c.fillRect(i*85.33,j*85.33,84,84)}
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

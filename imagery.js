// Drawn facade, stone, lawn and overview textures. No photographs are used.
const siteImages=[];
function projectPhotos(){
 let seed=20261;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const repeat=c=>{const t=tex(c);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;return t};
 // Curtain wall: glass panes in slightly different tones between thin frames.
 function curtain(w,h,cols,rows,tones,frame){
  const c=canvas(w,h),a=w/cols,b=h/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const g=c.createLinearGradient(i*a,j*b,i*a+a*.4,j*b+b),k=Math.floor(rnd()*tones.length);
   g.addColorStop(0,tones[k]);g.addColorStop(1,tones[(k+1)%tones.length]);c.fillStyle=g;c.fillRect(i*a,j*b,a+1,b+1);
   c.fillStyle='rgba(255,255,255,'+rnd()*.13+')';c.fillRect(i*a,j*b,a,b*(.2+rnd()*.5));
  }
  c.fillStyle=frame;for(let i=0;i<=cols;i++)c.fillRect(i*a-1.5,0,3,h);for(let j=0;j<=rows;j++)c.fillRect(0,j*b-1.5,w,3);
  return c
 }
 const blue=['#7fa3c4','#8fb2cf','#6f93b6','#9dbdd6'],teal=['#2f7472','#3c8582','#28625f','#4a9690'];
 const main=curtain(560,255,8,5,blue,'#5d7388'),vt=curtain(520,760,6,9,['#4f86b8','#3f77a8','#5f97c4',...teal],'#22383f'),lower=curtain(520,460,6,6,teal,'#1f3336');
 const stone=canvas(60,426);stone.fillStyle='#d6cdc2';stone.fillRect(0,0,60,426);
 for(let i=0;i<5200;i++){stone.fillStyle=i%2?'#a89a8a22':'#ffffff26';stone.fillRect(rnd()*60,rnd()*426,1+rnd()*2,1)}
 stone.fillStyle='#a99c8e';for(let j=0;j<14;j++)stone.fillRect(0,j*30.4,60,1);
 const entry=canvas(550,72);entry.fillStyle='#3a4a52';entry.fillRect(0,0,550,72);
 for(let i=0;i<22;i++){entry.fillStyle=['#54707c','#466370','#6a8791'][i%3];entry.fillRect(i*25+2,8,21,62)}entry.fillStyle='#d9d5ce';entry.fillRect(0,0,550,7);
 const header=canvas(470,62);header.fillStyle='#ddd6cc';header.fillRect(0,0,470,62);header.fillStyle='#2c5a86';header.font='900 46px Malgun Gothic, sans-serif';header.textAlign='center';header.fillText('가 천 대 학 교',235,48);
 const lawn=canvas(500,140);lawn.fillStyle='#8eab42';lawn.fillRect(0,0,500,140);
 for(let i=0;i<15000;i++){lawn.fillStyle=['#a4bf4c55','#75943355','#b7cb5c44','#6a893044'][i%4];lawn.fillRect(rnd()*500,rnd()*140,1,2+rnd()*4)}
 // Overview colours come from the game's own OpenStreetMap drawing, with greener open ground.
 const size=1024,view=canvas(size);view.drawImage(ground.canvas,0,0,size,size);
 const data=view.getImageData(0,0,size,size),q=data.data,n=64,grid=Array.from({length:(n+1)*(n+1)},rnd);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const k=4*(j*size+i);if(q[k+1]-Math.max(q[k],q[k+2])<9)continue;
  const x=i/size*n,y=j/size*n,a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,f=(1-v)*(grid[b*(n+1)+a]*(1-u)+grid[b*(n+1)+a+1]*u)+v*(grid[(b+1)*(n+1)+a]*(1-u)+grid[(b+1)*(n+1)+a+1]*u),t=f*.8+rnd()*.2;
  q[k]=62+t*62;q[k+1]=88+t*64;q[k+2]=44+t*34
 }
 view.putImageData(data,0,0);
 const satellite=tex(view),satUV=new T.Vector4(.36,.32,.001,-.001);
 const bays=canvas(vt.canvas.width,1536);
 for(let j=0;j<3;j++)bays.drawImage((j?lower:vt).canvas,0,j*512,bays.canvas.width,512);
 const hallGlass=tex(main),visionGlass=tex(bays);
 hallGlass.wrapS=hallGlass.wrapT=visionGlass.wrapS=T.RepeatWrapping;
 outdoor.traverse(o=>{
  const facade=o.userData.facade;
  if(facade&&facade.kind!=='other'){
   const hallWall=facade.kind==='hall',count=hallWall?3:Math.max(2,Math.round(facade.w/8.1));
   const uv=o.geometry.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*count,uv.getY(i)*(hallWall?7:1));
   uv.needsUpdate=true;
   const old=o.material.map;o.material.map=hallWall?hallGlass:visionGlass;old.dispose();o.material.needsUpdate=true
  }
  if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.position.y===55.45)o.visible=false
 });
 return {satellite,satUV,emblem:repeat(header),door:repeat(entry),wallStone:repeat(stone),yard:repeat(lawn),hallPhoto:repeat(main),visionPhoto:repeat(lower)}
}

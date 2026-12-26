// Surface shading and reflections. No transforms or collision volumes are changed.
const photoFiles=['surfaces.png','sky.png',...siteImages];
const baseTextures=[];
let shadeRoom;
const textureReady=Promise.all(photoFiles.map(src=>new Promise((resolve,reject)=>{
 const img=new Image(),webSrc=webDelivery&&({
  ['surfaces'+'.png']:'web/surfaces.webp',['sky'+'.png']:'web/sky.webp',

 })[src];
 img.onload=()=>resolve(img);
 img.onerror=()=>{img.onerror=()=>reject(Error('Missing campus image'));img.src=src};
 img.src=webSrc||src;
}))).then(async ([atlas,clouds,...shots])=>{
 const physical=projectPhotos(shots);
 await Promise.all([hallReady,starReady]);
 const maps=Array.from({length:4},(_,i)=>{
  const ctx=canvas(576),w=atlas.width/2,h=atlas.height/2;
  ctx.drawImage(atlas,(i%2)*w+9,Math.floor(i/2)*h+9,w-18,h-18,0,0,576,576);
  const t=tex(ctx);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.anisotropy=8;return t
 });
 const weather=new T.Texture(clouds);weather.colorSpace=T.SRGBColorSpace;weather.needsUpdate=true;weather.wrapS=T.MirroredRepeatWrapping;
 sky.material.uniforms.cloudPhoto={value:weather};
 sky.material.fragmentShader=`
 uniform sampler2D cloudPhoto;
 varying vec3 v;
 void main(){
 vec3 d=normalize(v);
 float u=atan(d.z,d.x)/3.14159265+.63;
 float f=asin(clamp(d.y,0.,1.))/1.570796;
 vec3 c=texture2D(cloudPhoto,vec2(u,f)).rgb;
 c=mix(c,vec3(.028,.16,.49),smoothstep(.68,.97,f));
 c=mix(vec3(.76,.853,.924),c,smoothstep(-.065,.16,d.y));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`;
 sky.material.needsUpdate=true;
 // The VR's vaulted sky mural is paler than the open sky.
 
 ceiling.material.map=weather;ceiling.material.color.setRGB(.86,.84,.8);
 ceiling.material.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
    vec3 mural=texture2D(map,vec2(vMapUv.x*.67+.12,vMapUv.y*.45+.075)).rgb;
    diffuseColor.rgb=mix(mural*vec3(.89,.82,.76),vec3(.38,.68,.78),.4);
  `);
 };ceiling.material.needsUpdate=true;
 const pool=new WeakMap();
 function decorate(m,kind){
  if(pool.has(m))return;pool.set(m,kind);
  m.customProgramCacheKey=()=>kind;
  m.onBeforeCompile=s=>{
   for(let [key,value] of Object.entries(physical))s.uniforms[key]={value};
   maps.forEach((map,i)=>s.uniforms['surface'+i]={value:map});
   s.vertexShader='varying vec3 site; varying vec3 outerN;\n'+s.vertexShader.replace('#include <project_vertex>',`
    vec4 wp=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     wp=instanceMatrix*wp;
    #endif
    site=(modelMatrix*wp).xyz;
    outerN=inverseTransformDirection(transformedNormal,viewMatrix);
    #include <project_vertex>`);
   s.fragmentShader=`
    varying vec3 site;varying vec3 outerN;
    uniform sampler2D satellite,emblem,door,wallStone,yard,hallPhoto,visionPhoto;uniform vec4 satUV;
    uniform sampler2D surface0,surface1,surface2,surface3;
    float grain(vec3 c){return dot(c,vec3(.29,.58,.13));}
    vec3 tile(sampler2D t,vec2 p){
     return .68*texture2D(t,p).rgb+.32*texture2D(t,mat2(.73,-.68,.68,.73)*p*.61).rgb;
    }
    vec3 triMap(sampler2D t,vec3 p,vec3 n){
     vec3 w=pow(abs(n),vec3(4.));w/=max(dot(w,vec3(1.)),.00001);
     return texture2D(t,p.zy).rgb*w.x+texture2D(t,p.xz).rgb*w.y+texture2D(t,p.xy).rgb*w.z;
    }
    float grout(vec2 p){
     vec2 edge=abs(fract(p+.5)-.5),aa=max(fwidth(p),vec2(.00001));
     vec2 g=(1.-smoothstep(vec2(.002),aa+.005,edge))*min(vec2(1.),.019/aa);
     return max(g.x,g.y);
    }
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 faceN=normalize(outerN);
    vec2 plan=site.xz;
    vec2 st=abs(faceN.y)>.7?plan:vec2(dot(site.xz,vec2(faceN.z,-faceN.x)),site.y);
    vec3 col=diffuseColor.rgb;
    `+shaders[kind]);
  };m.needsUpdate=true;
 }
 shadeRoom=o=>{
  if(o.isMesh&&o.material.userData.hallSurface)decorate(o.material,o.material.userData.hallSurface);
  if(!o.isMesh||!o.material.isMeshLambertMaterial)return;
  if(o.geometry===g)decorate(o.material,'terrain');
  else if(o.geometry===crown)decorate(o.material,'leaf');
  else if(o.userData.hallCladding||o.isInstancedMesh||o.geometry===cube||o.geometry===cylinder)decorate(o.material,'stone');
 };
 outdoor.traverse(shadeRoom);
 station.traverse(o=>{if(o.isInstancedMesh&&o.material.isMeshLambertMaterial)decorate(o.material,'indoor')});
 inside.traverse(o=>{if(o.isMesh&&o.material.isMeshLambertMaterial&&!o.material.map&&!pool.has(o.material))decorate(o.material,'stone')});
 const hemi=scene.children.find(o=>o.isHemisphereLight);hemi.intensity=1.49;
 sun.intensity=2.6;scene.fog.density=.00275;
 sun.shadow.normalBias=.043;sun.shadow.bias=-.00007;
 renderer.shadowMap.needsUpdate=true;
 setupGlass(weather);
 baseTextures.push(...maps,weather,...Object.values(physical));
}).catch(e=>console.error('Texture load error',e));

const shaders={
terrain:`
 float green=smoothstep(.03,.105,col.g-max(col.r,col.b));
 float grey=(1.-green)*(1.-smoothstep(.13,.37,col.r))*(1.-smoothstep(.035,.11,col.r-col.g));
 vec3 lawn=tile(surface0,plan*.42);
 vec3 stoneRead=tile(surface2,plan*.63);
 vec3 asphalt=tile(surface1,plan*.78);
 float clouding=grain(texture2D(surface3,plan*.025).rgb);
 vec3 grassRead=(lawn*vec3(.94,1.21,1.05)+vec3(.018,.034,.014))*(1.06+1.1*clouding)*clamp(col.g/.49,.29,1.32);
 vec2 road=mat2(.945,-.327,.327,.945)*(plan+vec2(178.4,-65.2));
 float brick=smoothstep(.045,.155,col.r-col.g);
 vec2 joint=road*vec2(4.,7.);joint.x+=.5*mod(floor(joint.y),2.);
 float seam=grout(joint);
 vec3 hardscape=col*(.53+.79*grain(stoneRead))*(1.-.22*grout(plan*1.42));
 hardscape*=1.-brick*.35*seam;
 vec3 remote=texture2D(satellite,satUV.xy+plan*satUV.zw).rgb;
 float airMix=smoothstep(15.,100.,abs(cameraPosition.y-site.y));
 float quadrangle=(1.-smoothstep(29.,51.,distance(plan,vec2(-76.,49.))));
 vec3 grassPhoto=tile(yard,plan/vec2(5.,2.));
 grassRead=mix(grassRead,grassPhoto*(.6+grain(lawn)),.57*quadrangle);
 float forest=smoothstep(.003,.06,remote.g-remote.r);
 float outdoorPhoto=(.11+.43*forest+.53*airMix)*(1.-.63*quadrangle);
 grassRead=mix(grassRead,remote*(1.24+grain(lawn)),min(.90,outdoorPhoto));
 grassRead*=1.-.16*(1.-smoothstep(0.,3.,abs(site.y)))*smoothstep(.57,.9,clouding);
 diffuseColor.rgb=mix(mix(hardscape,col*(.36+4.9*grain(asphalt)),grey),grassRead,green);
 diffuseColor.rgb=mix(diffuseColor.rgb,remote,airMix*.33*(1.-green));
`,
leaf:`
 vec3 leafRead=triMap(surface3,site*.27,faceN);
 float mid=grain(triMap(surface3,site*.11,faceN));
 float dark=clamp(.75+faceN.y*.48,.48,1.2);
 diffuseColor.rgb=dark*(.47*col+leafRead*.84)*(.57+3.2*mid);
`,
Travertine:`
 float depth=clamp(min(site.y,4.3-site.y),0.,1.);
 vec3 band=triMap(surface2,site*vec3(.29,1.6,.29),faceN);
 diffuseColor.rgb*= (.76+.53*grain(band))*(.68+.32*smoothstep(0.,.65,depth));
 diffuseColor.rgb*=1.-.16*grout(st/vec2(1.2,.8));
`,
Oak:`
 diffuseColor.rgb*=.52+grain(tile(surface2,st*vec2(3.,.2)));
`,
Porcelain:`
 vec2 axis=vec2(-.328,.9447);
 vec2 delta=plan-vec2(-40.1,60.1);
 vec2 q=vec2(abs(dot(delta,axis)),dot(delta,vec2(-axis.y,axis.x)));
 float pillar=length(max(vec2(abs(q.x-6.),min(abs(q.y+9.1),abs(q.y+21.42)))-.42,0.));
 float seat=length(max(vec2(abs(q.x-9.),min(abs(q.y+5.),abs(q.y+10.)))-vec2(.62,1.8),0.));
 float gap=min(min(pillar,seat),max(0.,min(11.88-q.x,14.9+q.y)));
 float ao=1.-.28*exp(-3.*pillar)*step(q.x,10.)-.06*exp(-.85*pillar);
 if(q.x>12.)ao=1.-.25*exp(-2.*abs(q.y+9.));
 vec3 grainMap=tile(surface2,plan*.48);
 diffuseColor.rgb*=ao*(.75+.49*grain(grainMap));
 vec2 eye=cameraPosition.xz-vec2(-40.1,60.1);
 float eyeX=dot(eye,axis);
 float mirrorX=abs(eyeX+(dot(delta,axis)-eyeX)*(1.+4.15/max(1.,cameraPosition.y)));
 float stripe=min(abs(mirrorX-2.),min(abs(mirrorX-5.),abs(mirrorX-9.)));
 diffuseColor.rgb+=vec3(.29,.24,.18)*exp(-stripe*3.6)*ao*(1.-smoothstep(-3.,0.,q.y));
`,
stone:`
 vec3 mineral=tile(surface2,st*.54);
 float stoneGrain=grain(mineral);
 float pale=smoothstep(.23,.64,col.r);
 float green=smoothstep(.02,.12,col.g-max(col.r,col.b));
 vec3 paver=col*(.50+.825*stoneGrain);
 paver*=1.-.21*grout(st/vec2(1.33,.82))*pale;
 paver*=1.-.14*smoothstep(.7,1.,abs(faceN.y))*(1.-smoothstep(.01,.35,abs(site.y+12.4)));
 vec3 leaves=texture2D(surface3,st*.27).rgb;
 float archShade=1.-.18*exp(-abs(site.y+12.4)*1.45);
 paver*=archShade;
 if(site.z>92.&&site.z<164.&&site.x< -212.&&site.x> -244.&&abs(site.y+12.4)<.2){
  vec2 shadow=vec2(site.x+236.,mod(site.z-105.,9.)-4.5);
  paver*=.54+.46*smoothstep(.26,2.,length(shadow));
 }
 vec2 dp=site.xz-vec2(-40.1,60.1);
 vec2 localWall=vec2(dot(dp,vec2(-.328,.9447)),dot(dp,vec2(-.9447,-.328)));
 float h=site.y;
 if(abs(localWall.x)<38.4&&localWall.y>-.48&&localWall.y<5.14&&h>=0.){
  if(pale>.4)paver=mix(paver,texture2D(wallStone,vec2(localWall.x/3.1,h/20.)).rgb,.67);
  if(h>54.02&&h<57.07&&abs(localWall.x)<15.51&&localWall.y>3.46)
   paver=texture2D(emblem,clamp(vec2(localWall.x/31.+.5,(h-54.38)/2.68),.01,.99)).rgb;
  if(h<3.5&&abs(localWall.x)<12.08&&localWall.y>1.06&&localWall.y<1.113)
   paver=texture2D(door,vec2(.5+localWall.x/24.15,h/3.49)).rgb*1.35;
 }
 if(abs(localWall.x)>37.86&&abs(localWall.x)<38.16&&localWall.y<0.&&localWall.y> -35.&&h<52.&&col.b>col.r)
  paver=texture2D(hallPhoto,vec2(localWall.y/23.,h/8.)).rgb;
 diffuseColor.rgb=mix(paver,col*(.36+5.*grain(leaves)),green);
`,
indoor:`
 float gr=grain(tile(surface2,st*.64));
 float floorWeight=smoothstep(.78,1.,faceN.y);
 float arcade=1.-smoothstep(11.9,13.4,site.z);
 float edge=mix(4.6-abs(site.x-.5),min(7.75-site.x,site.x+13.8),arcade);
 float poolLight=.62+.36*pow(.5+.5*cos(site.z*3.14159),3.);
 float lamps=mix(.66+.31*poolLight,.69+.115*cos(site.z*.92)*cos(site.x*1.9),arcade);
 lamps+=.12*exp(-.4*abs(site.x-6.2))+.07*smoothstep(1.,6.,site.y);
 float contact=smoothstep(-.08,1.45,edge);
 float underColumn=smoothstep(.62,1.9,min(min(distance(site.xz,vec2(-4.05,.4)),distance(site.xz,vec2(-4.05,6.2))),min(distance(site.xz,vec2(-12.7,-.3)),distance(site.xz,vec2(-8.4,-1.05)))));
 float ao=mix(.59+.41*smoothstep(0.,1.4,site.y),(.53+.47*contact)*(.42+.58*underColumn),floorWeight);
 float shine=pow(max(0.,dot(normalize(cameraPosition-site),faceN)),2.);
 diffuseColor.rgb=col*(.5+.78*gr)*ao*lamps+vec3(.085,.067,.048)*floorWeight*(1.-shine)*lamps;
`
};

// Use a mirrored camera on the nearest visible curtain wall. The oblique
// near plane clips everything behind the glass, including the building core.
const windows3D=[],mirrorCam=new T.PerspectiveCamera(),reflection=screenTarget(640,400);
// Off-screen views use the same output encoding as the screen, so every material keeps a single shader program.
// Their pixels are sRGB values: shaders that read them decode with screenColor().
function screenTarget(w,h){
 const t=new T.WebGLRenderTarget(w,h,{type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'});
 t.isXRRenderTarget=true;return t
}
const decodeScreen='vec3 screenColor(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}\n';
function renderView(target,camera){
 const pending=renderer.shadowMap.needsUpdate,fog=scene.fog.color.clone();
 if(arrived)uploadView(camera);
 renderer.shadowMap.needsUpdate=false;scene.fog.color.convertLinearToSRGB();
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);
 scene.fog.color.copy(fog);renderer.shadowMap.needsUpdate=pending
}
let prevReflection='',prevWall=null;
function setupGlass(weather){
 outdoor.traverse(o=>{
  if(!o.isMesh||!o.material.isMeshBasicMaterial||!o.material.map||!o.userData.facade)return;
  const u={mirror:{value:null},photo:{value:weather},projector:{value:new T.Matrix4()},weight:{value:0},paneN:{value:null}};
  const n=new V(0,0,1).applyQuaternion(o.quaternion);
  u.paneN.value=n;const m=o.material;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,u);
   s.vertexShader='varying vec3 wall;\n'+s.vertexShader.replace('#include <project_vertex>','wall=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
   s.fragmentShader=decodeScreen+'uniform sampler2D mirror,photo;uniform vec3 paneN;uniform float weight;uniform mat4 projector;varying vec3 wall;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 n=paneN;
    vec3 eye=normalize(wall-cameraPosition);
    vec3 ray=reflect(eye,n);
    vec3 clouds=texture2D(photo,vec2(atan(ray.z,ray.x)/3.14159265+.63,asin(clamp(ray.y,0.,1.))/1.570796)).rgb;
    vec4 clip=projector*vec4(wall,1.);
    vec2 q=clip.xy/clip.w*.5+.5;
    vec3 live=screenColor(texture2D(mirror,q).rgb);
    vec3 env=mix(vec3(.073,.123,.127),clouds,smoothstep(.035,.25,ray.y));
    vec3 reflected=mix(env,live,weight);
    float fres=pow(1.-clamp(dot(-eye,n),0.,1.),3.);
    float frame=smoothstep(.03,.21,diffuseColor.g);
    diffuseColor.rgb=diffuseColor.rgb*.83+(reflected*vec3(.68,.88,.95)+.012)*(.22+.32*fres)*(.48+.52*frame);
   `);
  };m.needsUpdate=true;windows3D.push({o,n,u})
 })
}
let mirrorTime=-Infinity;
function reflectScene(){
 if(qualityLevel===0){
  for(const w of windows3D)w.u.weight.value=0;
  prevWall=null;return
 }
 if(!outdoor.visible||!windows3D.length)return;
 cam.updateMatrixWorld();
 mainFrustum.setFromProjectionMatrix(viewMatrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 const direction=cam.getWorldDirection(new V());
 let nearest=null,score=0;
 for(let w of windows3D){
  let delta=cam.position.clone().sub(w.o.position),distance=delta.length();
  let rating=-direction.dot(delta.normalize())/distance;
  w.o.updateWorldMatrix(true,false);
  if(mainFrustum.intersectsObject(w.o)&&delta.dot(w.n)>.025&&distance<165&&rating>score){nearest=w;score=rating}
  w.u.weight.value=0;
 }
 if(!nearest)return;
 const {o,n,u}=nearest;
 const key=[...cam.position.toArray(),...direction.toArray(),cam.aspect].map(k=>k.toFixed(4)).join(',');
 if(prevWall===o&&(prevReflection===key||qualityLevel===1&&performance.now()-mirrorTime<65&&!arrived)){u.weight.value=1;return}
 mirrorTime=performance.now();prevWall=o;prevReflection=key;
 let distance=cam.position.clone().sub(o.position).dot(n);
 mirrorCam.position.copy(cam.position).addScaledVector(n,-2*distance);
 mirrorCam.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(n);
 mirrorCam.lookAt(mirrorCam.position.clone().add(direction.reflect(n)));
 mirrorCam.updateMatrixWorld();mirrorCam.projectionMatrix.copy(cam.projectionMatrix);
 const plane=new T.Plane().setFromNormalAndCoplanarPoint(n,o.position).applyMatrix4(mirrorCam.matrixWorldInverse);
 const clip=new T.Vector4(...plane.normal.toArray(),plane.constant);
 const proj=mirrorCam.projectionMatrix.elements;
 const v=new T.Vector4(Math.sign(clip.x)/proj[0],Math.sign(clip.y)/proj[5],-1,(1+proj[10])/proj[14]);
 clip.multiplyScalar(2/clip.dot(v));proj[2]=clip.x;proj[6]=clip.y;proj[10]=clip.z+1;proj[14]=clip.w;
 u.projector.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
 for(let w of windows3D){w.o.visible=false;w.u.mirror.value=null}
 sky.position.copy(mirrorCam.position);
 renderView(reflection,mirrorCam);sky.position.copy(cam.position);
 for(let w of windows3D)w.o.visible=true;
 u.mirror.value=reflection.texture;u.weight.value=1;
}



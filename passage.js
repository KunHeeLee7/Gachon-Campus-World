// Project an outdoor view onto the existing light panel at the station exit.
const exitPanel=station.children.find(o=>o.isMesh&&o.position.z===-20.2);
const outsideView=new T.WebGLRenderTarget(800,500);
const exitCamera=new T.PerspectiveCamera();
const exposure={value:0};
exitPanel.material=new T.ShaderMaterial({
 uniforms:{viewImage:{value:outsideView.texture},haze:exposure},
 vertexShader:`varying vec4 coord;
 void main(){coord=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=coord;}`,
 fragmentShader:`varying vec4 coord;uniform sampler2D viewImage;uniform float haze;
 void main(){
 vec2 uv=coord.xy/coord.w*.5+.5;
 vec3 image=texture2D(viewImage,uv).rgb;
 gl_FragColor=vec4(mix(image*1.08,vec3(.88,.935,1.),haze),1.);
 #include <colorspace_fragment>
 }`
});
let lastPortal='',previousZone='lawn';
function renderPassage(){
 if(!p.station||p.z>17||cos(p.yaw)<-.4)return;
 const key=[p.x,p.h,p.z,p.yaw,p.pitch,cam.aspect,window.photoReady].join(',');
 if(lastPortal===key)return;
 lastPortal=key;
 exposure.value=.53*rise((p.z+18.8)/22);
 exitCamera.copy(cam);
 exitCamera.position.set(-226+p.x,-12.4+1.75+p.h,155+min(4,p.z+18.8));
 // Keep the same direction as the player while the portal fills the viewport.
 station.visible=false;outdoor.visible=true;
 sky.position.copy(exitCamera.position);
 const pending=renderer.shadowMap.needsUpdate;
 renderer.shadowMap.needsUpdate=false;
 renderer.setRenderTarget(outsideView);renderer.render(scene,exitCamera);renderer.setRenderTarget(null);
 renderer.shadowMap.needsUpdate=pending;
 station.visible=true;outdoor.visible=false;sky.position.copy(cam.position);
}
function blendScene(){
 const zone=p.station?'station':p.room?'indoor':'lawn';
 if(zone!==previousZone){
  const day=zone==='lawn';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   surface.animate(day?[{filter:'brightness(1.54) saturate(.67)'},{filter:'none'}]:[{filter:'brightness(.57)'},{filter:'none'}],{duration:540,easing:'ease-out'});
  previousZone=zone
 }
 renderPassage()
}

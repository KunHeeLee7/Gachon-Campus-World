// Central library, first floor. Room order follows the library's 1F guide map and the campus VR (scene 12);
// the porch follows the VR exterior photos. Sizes, furniture counts and the hall proportions are estimates.
let centralDoor=null;
const centralLocal=(x,z)=>centralDoor&&abs(x-centralDoor.x)<45&&abs(z-centralDoor.z)<45?entryLocal(centralDoor,x,z):null;
// Porch and steps stand above the sloping forecourt.
const centralRamp=[3.3,12];
let centralRampFoot=0;
function centralFloor(x,z,y){
 const q=centralLocal(x,z);if(!q)return y;
 const [u,d]=q,top=centralDoor.y+.09,[a,b]=centralRamp;
 if(u>8.1&&u<10.5&&d>a&&d<b)return top+(centralRampFoot-top)*(d-a)/(b-a);
 if(u< -11||u>11||d<0||d>5.6)return y;
 return d<3.4?top:top+(y-top)*clamp((d-3.4)/2.2,0,1)
}
function centralFree(x,z){
 const q=centralLocal(x,z);if(!q)return true;
 const [u,d]=q;
 if(d>.24&&hypot((u-10)/5.15,(d+3)/5.6)<1||hypot(u+8.9,d-.2)<3.5)return false;
 if(u<-11.5&&u>-20.3&&d>-5.5&&d<4.3)return false;
 if(abs(u-10.35)<.3&&d>1.5&&d<12||abs(u-8.05)<.3&&d>3.7&&d<12)return false;
 return ![[-9.5,10.5],[-9.5,14]].some(([a,b])=>abs(u-a)<1.35&&abs(d-b)<1.25)
}

// One arc-second Skadi samples, N37E127. Local X east, Z south.
function elevationSample(x,z){
 const u=18+3600*x/88400,v=26.4+3600*z/111000;
 const a=Math.max(0,Math.min(51,Math.floor(u))),b=Math.max(0,Math.min(51,Math.floor(v)));
 const dx=Math.max(0,Math.min(1,u-a)),dy=Math.max(0,Math.min(1,v-b));
 return (1-dy)*(altitude[b][a]*(1-dx)+altitude[b][a+1]*dx)+dy*(altitude[b+1][a]*(1-dx)+altitude[b+1][a+1]*dx)
}
const surveyZero=65;
function terrainGrade(x,z,old){
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 const r=Math.hypot(Math.max(-279-x,0,x-10),Math.max(-9-z,0,z-204));
 let sample=elevationSample(x,z)*.52;
 for(const [a,b] of [[25,0],[-25,0],[0,30],[0,-30]])sample+=.12*elevationSample(x+a,z+b);
 let k=smooth(r/110);
 let y=old*(1-k)+(sample-surveyZero)*k;
 // Preserve a level playing field and allow a gradual transition to the slope.
 const d=Math.hypot(Math.max(0,Math.abs(x-458)-36),Math.max(0,Math.abs(z+453)-56));
 return 42+(y-42)*smooth(d/62)
}

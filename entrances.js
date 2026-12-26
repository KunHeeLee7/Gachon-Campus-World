// Floors in front of the doorways listed in portals (world.js) that are not the terrain: the terrace of the College of Law and the
// stair, open floor and garden ramp of the Student Union. Their shapes and walls are drawn in halls.js.
function approachFloor(x,z,y){
 if(z>lawDeck.z0-.1&&z<lawDeck.z1+.2&&x>lawDeck.x0-.1&&x<lawDeck.x1+1.5)return y+(lawDeck.y-y)*rise((lawDeck.x1+1.5-x)/1.5);
 if(x>330&&x<380&&z> -280&&z< -230){
  const [s,v]=unionLocal(x,z);
  if(s<13||s>29.6||v>8.7||v< -14||s>26.6&&v< -10)return y;
  if(v>1)return max(y,unionDeck-2.85*rise((v-1)/7.6));
  if(v> -10.1)return unionDeck;
  return unionDeck+(y-unionDeck)*rise((-10.1-v)/3.9)
 }
 return y
}
function approachLabel(x,z){
 if(p.air)return '';
 if(x>lawDeck.x0&&x<lawDeck.x1&&z>lawDeck.z0&&z<lawDeck.z1+.2)return '법과대학 앞 테라스';
 if(within(x,z,unionPassage))return '학생회관 필로티';
 return inCourt(x,z)?'AI공학관 중정':''
}

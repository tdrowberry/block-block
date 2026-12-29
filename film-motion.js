// Where everyone is, and where the camera looks, at any instant of a clip.
// Everything is a pure function of time, so pausing, seeking and replaying
// always land on exactly the same picture.
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const mix=(a,b,t)=>a+(b-a)*t;
export const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const isMemory=shot=>shot.prop.startsWith('memory');
export const placeOf=(film,shot)=>shot.place||film.place;
export const lightOf=(film,shot)=>shot.light||(shot.place&&shot.place!==film.place?'day':film.light)||'day';
// A cut starts a fresh picture (dissolved in); anything else flows on directly.
export function isCut(film,index){
 if(index<=0)return true;const a=film.shots[index-1],b=film.shots[index];
 return Boolean(b.bridge)||placeOf(film,a)!==placeOf(film,b)||lightOf(film,a)!==lightOf(film,b)||isMemory(a)!==isMemory(b);
}
export const dissolveTime=(film,index)=>index>0&&isCut(film,index)?(film.shots[index].bridge?1500:1000):0;
// Speed up, hold a steady pace, slow down. Steps then match the ground covered.
export function stride(t){const k=.18;t=clamp(t);const v=1/(1-k);return t<k?v*t*t/(2*k):t>1-k?1-v*(1-t)*(1-t)/(2*k):v*(t-k/2)}
const castOf=(shot,who)=>who==='b'||who==='t'?shot[who]:shot.friends.find(f=>f.shape===who)??null;
export function track(film,index,who,local){
 const shot=film.shots[index],now=castOf(shot,who),before=isCut(film,index)?null:castOf(film.shots[index-1],who);
 if(!now&&!before)return null;
 const role=now??before,from=now?.from??before?.x??(isCut(film,index)?role.x:role.x<400?-90:890),to=now?now.x:role.x<400?-100:900;
 const distance=Math.abs(to-from),limit=shot.duration*(role.gesture==='portal'?.62:.88),
  // Goodbyes take their time: anyone leaving walks for most of the shot.
  travel=to>830||to<-30||role.gesture==='portal'?limit:clamp(distance/(who==='b'?125:150)*1000,650,limit),t=distance<1?1:clamp(local/travel);
 return{role,before,from,to,x:mix(from,to,stride(t)),t:stride(t),distance,moving:distance>=1&&t<1,dir:Math.sign(to-from)};
}
const onStage=x=>x>-30&&x<830;
function framing(film,index,local){
 const shot=film.shots[index],spots=[],gestures=[];let walking=false;
 for(const who of ['b','t',...shot.friends.map(f=>f.shape)]){
  const spot=track(film,index,who,local);if(!spot||!castOf(shot,who))continue;
  if(spot.distance>160&&(who==='b'||who==='t'))walking=true;
  spots.push(clamp(onStage(spot.to)?mix(spot.x,spot.to,.5):spot.x,40,760));if(who==='b'||who==='t')gestures.push(spot.role.gesture);
 }
 const low=Math.min(...spots),high=Math.max(...spots),spread=high-low,drift=local/shot.duration;
 let zoom=clamp(560/(spread+190),1.04,1.34);
 if(spread<20)zoom=gestures.some(g=>['think','read','write','draw'].includes(g))?1.42:1.28;
 if(gestures.includes('hug'))zoom=1.46;
 if(walking)zoom=Math.min(zoom,1.14);
 if(gestures.includes('portal'))zoom=1.12;
 // Each clip opens wide on the place, then moves in.
 if(index===0)zoom=mix(1.02,Math.min(zoom,1.22),ease(drift*1.1));
 if(shot.endcard)zoom=mix(1.42,1.03,ease(drift*1.15));
 const pull=clamp((zoom-1)*3.2+.1);
 return{x:mix(400,(low+high)/2,pull),zoom:zoom*(1+.025*drift)};
}
export function cameraAt(film,index,local){
 let{x,zoom}=framing(film,index,local);
 if(!isCut(film,index)){const last=framing(film,index-1,film.shots[index-1].duration),t=ease(local/1500);x=mix(last.x,x,t);zoom=mix(last.zoom,zoom,t)}
 // Never look past the painted edges of the set.
 const half=400/zoom;return{x:clamp(x,half-34,834-half),y:225+(zoom-1)*82,zoom};
}

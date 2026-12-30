// Plays the story. One clock drives motion, camera and captions, so pausing,
// seeking and backgrounding always stay in sync. See film-motion.js for where
// things are, film-scenery.js for the sets and film-actors.js for the cast.
import {films,filmDuration,sampleFilm} from './cutscenes.js';
import {storyWorlds,storyEnding} from './story.js';
import {clamp,ease,placeOf,lightOf,dissolveTime,cameraAt} from './film-motion.js';
import {drawSet,drawSetFront,drawVignette,throughLens,fade} from './film-scenery.js';
import {stage,drawActor,drawHug,drawGroundProps,drawAirProps,drawThought} from './film-actors.js';

const titles=[...storyWorlds,storyEnding].map(beat=>beat.title);
function drawShot(c,film,index,local,t,still){
 const shot=film.shots[index],place=placeOf(film,shot),light=lightOf(film,shot),cam=still?cameraAt(film,index,film.shots[index].duration):cameraAt(film,index,local);
 const cast={b:stage(film,index,'b',local,t,still),t:stage(film,index,'t',local,t,still)},friends=[...new Set([...shot.friends,...(film.shots[index-1]?.friends??[])].map(f=>f.shape))].map(f=>stage(film,index,f,local,t,still));
 // The doorway flares as somebody steps through it.
 const crossing=Math.max(0,...[cast.b,cast.t].map(a=>a?.light?Math.sin(clamp(a.light*.5+(1-a.alpha)*.5)*Math.PI):0));
 drawSet(c,place,light,cam,t,crossing);
 throughLens(c,cam,'ground',()=>{
  drawGroundProps(c,shot,index,film,local,t,still);
  for(const f of friends)drawActor(c,f,t);
  drawActor(c,cast.b,t);drawActor(c,cast.t,t);drawHug(c,cast.b,cast.t);
 });
 drawSetFront(c,place,light,cam,t,crossing);
 throughLens(c,cam,'ground',()=>{drawAirProps(c,shot,cast,local,t,still);drawThought(c,shot,cast,local,t,still)});
 if(shot.prop.startsWith('memory')){
  // Memories are warmer, with soft light around the edges.
  c.save();c.globalCompositeOperation='multiply';c.fillStyle='#ffe9c4';c.fillRect(0,0,800,450);c.restore();
  const g=c.createRadialGradient(400,225,170,400,225,470);g.addColorStop(0,'#fff6df00');g.addColorStop(.75,'#fff6dfcc');g.addColorStop(1,'#fff6df');c.fillStyle=g;c.fillRect(0,0,800,450);
 }else drawVignette(c,light==='day'?.38:.8);
}
function words(c,text,y,size,alpha,{italic=false,spacing='0px'}={}){
 if(alpha<=0)return;c.save();c.globalAlpha=alpha;c.textAlign='center';c.textBaseline='middle';c.font=`${italic?'italic ':''}${size}px Georgia, serif`;if('letterSpacing' in c)c.letterSpacing=spacing;
 c.shadowColor='#10241fcc';c.shadowBlur=18;c.fillStyle='#fffaf0';c.fillText(text,400,y);c.shadowBlur=5;c.fillText(text,400,y);c.restore();
}
const appear=(local,from,to,soft=450)=>ease((local-from)/soft)*ease((to-local)/soft);
let buffer=null;
// opening: a picture to dissolve from (the last frame of the previous clip).
export function drawFilm(canvas,film,time,reduced=false,opening=null){
 const c=canvas.getContext('2d'),frame=sampleFilm(film,time),{shot,index,local}=frame,t=reduced?0:time/1000,scale=canvas.width/800;
 c.save();c.setTransform(scale,0,0,canvas.height/450,0,0);c.globalAlpha=1;
 drawShot(c,film,index,local,t,reduced);
 const dissolve=reduced?0:dissolveTime(film,index),blend=(source,k)=>{c.globalAlpha=1-ease(k);c.drawImage(source,0,0,800,450);c.globalAlpha=1};
 if(local<dissolve){
  buffer??=document.createElement('canvas');if(buffer.width!==canvas.width||buffer.height!==canvas.height){buffer.width=canvas.width;buffer.height=canvas.height}
  const b=buffer.getContext('2d'),last=film.shots[index-1].duration;b.save();b.setTransform(scale,0,0,canvas.height/450,0,0);drawShot(b,film,index-1,last+local,t,false);b.restore();blend(buffer,local/dissolve);
 }
 if(shot.bridge){const seen=reduced?Number(local<2200):appear(local,120,2300);c.fillStyle='#0d1f1b';c.globalAlpha=seen*.34;c.fillRect(0,0,800,450);c.globalAlpha=1;words(c,shot.bridge,72,31,seen,{italic:true})}
 if(index===0){
  const number=films.indexOf(film),seen=reduced?Number(local<3400):appear(local,opening?700:350,3500,600);
  if(seen>0&&number>=0){c.save();c.globalAlpha=seen*.55;c.fillStyle=fade(c,0,0,0,190,'#0d1f1b','#0d1f1b00');c.fillRect(0,0,800,190);c.restore();words(c,number===films.length-1?'THE LAST CHAPTER':`CHAPTER ${number+1}`,46,16,seen*.9,{spacing:'4px'});words(c,titles[number],82,36,seen)}
  if(!reduced){if(opening)blend(opening,local/1300);else if(local<900){c.globalAlpha=1-ease(local/900);c.fillStyle='#0d1f1b';c.fillRect(0,0,800,450);c.globalAlpha=1}}
 }
 if(shot.endcard)words(c,shot.endcard,78,46,reduced?1:ease((local-2600)/1100),{italic:true});
 c.restore();return frame;
}

export function createFilmPlayer(root,{onEnded=()=>{},onShot=()=>{},onPlaying=()=>{},reduced=false}={}){
 root.innerHTML='<div class="film-screen"><canvas width="1200" height="675" role="img" aria-label="Animated story scene"></canvas></div><div class="film-caption" aria-live="polite" aria-atomic="true"><span class="film-speaker"></span><p></p></div><div class="film-controls"><button type="button" data-action="pause">Pause</button><button type="button" data-action="replay">Replay clip</button><button type="button" data-action="caption">Next caption →</button></div><progress class="film-progress" max="1" value="0" aria-label="Scene playback progress"></progress><span class="film-status" role="status"></span>';
 const canvas=root.querySelector('canvas'),box=root.querySelector('.film-caption'),speaker=root.querySelector('.film-speaker'),caption=root.querySelector('.film-caption p'),pause=root.querySelector('[data-action="pause"]'),next=root.querySelector('[data-action="caption"]'),bar=root.querySelector('progress'),status=root.querySelector('.film-status');
 let film=films[0],time=0,running=false,raf=0,last=null,captionIndex=-1,ended=false,opening=null,pace=16;
 function say(shot){
  speaker.textContent=shot.speaker;caption.textContent=shot.text;box.dataset.speaker=shot.speaker.split(' ')[0].toLowerCase();canvas.setAttribute('aria-label',`${shot.bridge?shot.bridge+' ':''}${shot.speaker}: ${shot.text}`);
  if(!reduced)for(const line of [speaker,caption])line.animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
 }
 function paint(){const frame=drawFilm(canvas,film,time,reduced,opening);if(frame.index!==captionIndex){captionIndex=frame.index;say(frame.shot);onShot(frame.shot)}bar.value=time/filmDuration(film);pause.textContent=ended?'Play again':running?'Pause':'Play';pause.setAttribute('aria-label',running?'Pause scene':ended?'Play scene again':'Play scene');next.disabled=ended;return frame}
 function schedule(){if(running&&!raf)raf=requestAnimationFrame(tick)}
 function complete(){running=false;ended=true;status.textContent='Scene complete';paint();onEnded()}
 // A slower phone gets a smaller picture rather than a choppy one.
 function keepUp(step){pace+=(step-pace)*.04;if(pace>38&&canvas.width>800){canvas.width=800;canvas.height=450;pace=16}}
 function tick(now){raf=0;if(!running)return;if(!document.hidden){if(last!==null){time=Math.min(filmDuration(film),time+Math.min(100,now-last));keepUp(Math.min(100,now-last))}last=now;const frame=paint();if(frame.done){complete();return}}else last=null;schedule()}
 function play(){if(ended){time=0;ended=false;captionIndex=-1;opening=null}running=true;last=null;status.textContent='';onPlaying(true);paint();schedule()}
 function stop(){running=false;last=null;cancelAnimationFrame(raf);raf=0}
 // follow: dissolve straight out of the clip on screen instead of fading in.
 function load(index,{follow=false}={}){
  stop();if(!films[index])throw new RangeError('Unknown story scene');
  if(follow&&!reduced){opening=document.createElement('canvas');opening.width=canvas.width;opening.height=canvas.height;opening.getContext('2d').drawImage(canvas,0,0)}else opening=null;
  film=films[index];time=0;captionIndex=-1;ended=false;play();
 }
 const toggle=()=>{if(running){stop();paint();onPlaying(false)}else play()};
 pause.onclick=toggle;canvas.onclick=toggle;
 root.querySelector('[data-action="replay"]').onclick=()=>{stop();time=0;captionIndex=-1;ended=false;opening=null;play()};
 next.onclick=()=>{const frame=sampleFilm(film,time);time=film.shots.slice(0,frame.index+1).reduce((n,s)=>n+s.duration,0);last=null;if(time>=filmDuration(film)){stop();complete()}else paint()};
 return {load,stop,play,setStatus:text=>{status.textContent=text}};
}

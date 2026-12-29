// The picture on the menu, brought to life: Block and Triangle wave, hop, sing
// their song and hug on a few puzzle tiles. Tap them for a jump.
import {stage,drawActor,drawHug,drawAirProps,heart} from './film-actors.js';
import {GROUND} from './film-scenery.js';
import {clamp} from './film-motion.js';
const b=(gesture,x=352)=>({x,mood:'happy',gesture}),t=(gesture,x=452)=>({x,mood:'happy',gesture});
const act=(duration,block,triangle,prop='')=>({speaker:'',text:'',friends:[],prop,b:block,t:triangle,duration});
const opening=act(3600,b('wave'),t('rest'));
// The first act returns at the end, so the loop has no seam.
export const heroFilm={place:'home',shots:[opening,act(3800,b('rest'),t('hop')),act(6400,b('sing'),t('sing'),'music'),act(5200,b('hug',368),t('hug',444),'heart'),act(3000,b('rest'),t('wave')),opening]};
const lap=heroFilm.shots.slice(1).reduce((n,s)=>n+s.duration,0);
export function heroMoment(time){
 if(time<opening.duration)return{index:0,local:time};
 let local=(time-opening.duration)%lap,index=1;while(local>=heroFilm.shots[index].duration)local-=heroFilm.shots[index++].duration;return{index,local};
}
const face=(c,points,fill,edge)=>{c.beginPath();points.forEach((p,i)=>c[i?'lineTo':'moveTo'](...p));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=edge;c.lineWidth=1.3;c.stroke()};
function floor(c,time,bump){
 for(let row=0;row<2;row++)for(let col=0;col<4;col++){
  const x=214+col*94,y=GROUND-46+row*66,dip=Math.sin(time/1500+col*.9+row*1.4)*1.6+bump*4*Math.exp(-(((col-1.6)/1.1)**2));
  if(row)face(c,[[x,y+62+dip],[x+90,y+62+dip],[x+90,y+77+dip],[x,y+77+dip]],'#263d33','#314a3e');
  face(c,[[x,y+dip],[x+90,y+dip],[x+90,y+62+dip],[x,y+62+dip]],(row+col)%2?'#4b6457':'#526b5e','#7f958080');
 }
}
export function drawHero(canvas,time,{reduced=false,cheer=Infinity}={}){
 const c=canvas.getContext('2d'),s=canvas.width/640;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.setTransform(s,0,0,s,-82*s,-88*s);
 const{index,local}=reduced?{index:4,local:1500}:heroMoment(time),seconds=reduced?0:time/1000,leap=k=>k>0&&k<1?4*k*(1-k):0;
 const cast=['b','t'].map((who,i)=>{const a=stage(heroFilm,index,who,local,seconds,reduced),up=Math.max(leap(cheer/520-i*.18)*56,leap((cheer-560)/360-i*.2)*20);a.lift+=up;a.y-=up;a.tilt+=Math.sin(clamp(cheer/900)*Math.PI*2)*(i?.10:-.05)*(cheer<900?1:0);if(cheer<1100){a.pose.smile=1.15;a.pose.blush=1;a.mouth=Math.max(a.mouth,.55*(1-clamp((cheer-700)/400)))}return a});
 floor(c,reduced?0:time,cheer>480&&cheer<760?Math.sin((cheer-480)/280*Math.PI):0);
 drawActor(c,cast[0],seconds);drawActor(c,cast[1],seconds);drawHug(c,...cast);
 drawAirProps(c,heroFilm.shots[index],{b:cast[0],t:cast[1]},local,seconds,reduced);
 if(cheer<1500)for(let i=0;i<9;i++){const k=clamp(cheer/1500*1.25-i*.025);if(k<=0||k>=1)continue;const a=-Math.PI/2+(i-4)*.33,r=60+k*120;c.save();c.globalAlpha=Math.sin(k*Math.PI);heart(c,404+Math.cos(a)*r,250+Math.sin(a)*r*.8-k*18,.3+.28*Math.sin(k*Math.PI),i%2?'#f0a89d':'#f3cf93');c.restore()}
}
// Runs only while the menu is on screen.
export function createMenuHero(canvas,{reduced=false,visible=()=>true,onCheer=()=>{}}={}){
 let time=0,last=null,cheer=Infinity,painted=false;
 function fit(){const r=canvas.getBoundingClientRect(),w=Math.round(r.width*Math.min(devicePixelRatio||1,2)),h=Math.round(w*.5625);if(w&&canvas.width!==w){canvas.width=w;canvas.height=h;painted=false}}
 canvas.addEventListener('click',()=>{if(cheer<900)return;cheer=0;onCheer()});
 return{
  frame(now){
   if(!visible()){last=null;return}
   const step=last===null?0:Math.min(50,now-last);last=now;time+=step;cheer+=step;
   if(reduced&&painted)return;if(!painted)fit();if(!canvas.width)return;
   if(canvas.getBoundingClientRect().bottom<0&&painted)return;
   drawHero(canvas,time,{reduced,cheer:reduced?Infinity:cheer});painted=true;
  },
  refit(){painted=false},
 };
}

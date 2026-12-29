// Block, Triangle, their friends, and the things they carry. Bodies are rigid
// solids; all of the acting comes from tilt, eyes, mouth, brows and arms.
import {GROUND,shape,oval,line,fade,glow,flower} from './film-scenery.js';
import {clamp,mix,ease,track} from './film-motion.js';
const TAU=Math.PI*2;
const bodies={
 block:{half:37,tall:181,face:-86,eyes:14,shoulder:-52,skin:'#cfe0a4',ink:'#344b35',hand:5,arm:6.5},
 triangle:{half:45,tall:100,face:-33,eyes:10.5,shoulder:-20,skin:'#f0d29c',ink:'#76573c',hand:4.2,arm:5},
 circle:{half:32,tall:64,face:-38,eyes:10,shoulder:-28,skin:'#c7d7ee',ink:'#475966',hand:3.8,arm:4.4},
 square:{half:29,tall:58,face:-36,eyes:9.5,shoulder:-26,skin:'#e6c3cf',ink:'#5d4a57',hand:3.8,arm:4.4},
};
export function heart(c,x,y,s=1,color='#e88f8d'){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=color;c.beginPath();c.moveTo(0,10);c.bezierCurveTo(-30,-8,-19,-30,0,-15);c.bezierCurveTo(19,-30,30,-8,0,10);c.fill();c.fillStyle='#ffffff55';c.beginPath();c.ellipse(-8,-13,4,2.6,-.6,0,TAU);c.fill();c.restore()}
function paper(c,x,y,tilt=-.1,book=false,size=1){
 c.save();c.translate(x,y);c.rotate(tilt);c.scale(size,size);
 if(book){shape(c,[[-30,-19],[0,-14],[30,-19],[30,16],[0,21],[-30,16]],'#b46f5b');shape(c,[[-27,-20],[0,-15],[0,17],[-27,12]],'#fff6df');shape(c,[[27,-20],[0,-15],[0,17],[27,12]],'#f6e9c9');for(let i=0;i<3;i++){line(c,-22,-10+i*7,-6,-7+i*7,'#c9b78d',1.6);line(c,22,-10+i*7,6,-7+i*7,'#c9b78d',1.6)}}
 else{shape(c,[[-23,-20],[23,-20],[23,14],[-23,14]],'#fff5d6','#bfa878',1.4);shape(c,[[23,3],[23,14],[12,14]],'#ead9ad');for(let i=0;i<3;i++)line(c,-15,-12+i*7,i===2?1:15,-12+i*7,'#bfae82',1.7);heart(c,11,8,.22)}
 c.restore();
}

// A pose is a flat list of numbers, so any two poses can be blended smoothly.
function poseFor(kind,role,t,look){
 const b=bodies[kind],{mood,gesture}=role,front=look>=0?1:-1,out=(side,x,y)=>[side*(b.half+x),b.shoulder+y];
 let left=out(-1,17,17+Math.sin(t*1.5)*1.5),right=out(1,17,17+Math.sin(t*1.5+1)*1.5),tilt=Math.sin(t*1.1)*.008,gazeX=look,gazeY=0,hold=0;
 const near=(x,y)=>{front>0?right=out(1,x,y):left=out(-1,x,y)};
 if(gesture==='wave')near(19+Math.sin(t*7)*7,-38+Math.cos(t*7)*2);
 else if(gesture==='reach'){near(27,-12+Math.sin(t*1.8)*2);tilt+=front*.03}
 else if(gesture==='hop'){left=out(-1,17,-21+Math.sin(t*7)*4);right=out(1,17,-21+Math.cos(t*7)*4)}
 else if(gesture==='sing'){left=out(-1,20,-8+Math.sin(t*2.6)*9);right=out(1,20,-8-Math.sin(t*2.6)*9);tilt+=Math.sin(t*2.6)*.06}
 else if(gesture==='think'){front>0?right=[b.half*.35,b.face+(kind==='block'?32:27)]:left=[-b.half*.35,b.face+(kind==='block'?32:27)];gazeX=front*.8;gazeY=-1;tilt-=front*.035}
 else if(gesture==='look'){near(-b.half*.42,b.face-b.shoulder-(kind==='block'?25:20));gazeX=Math.sin(t*1.1);tilt+=Math.sin(t*1.1)*.03}
 else if(['read','write'].includes(gesture)){left=[-24,b.shoulder+18];right=[24,b.shoulder+18];if(gesture==='write')right=[9+Math.sin(t*8)*6,b.shoulder+13+Math.sin(t*3)*3];gazeX=Math.sin(t*1.7)*.5;gazeY=1;hold=1}
 else if(gesture==='draw'){near(26+Math.sin(t*3.2)*6,28+Math.cos(t*3.2)*3);gazeY=1;tilt+=front*.05}
 else if(gesture==='hug'){left=out(-1,look>0?14:22,look>0?14:-2);right=out(1,look>0?22:14,look>0?-2:14);tilt+=front*(.045+.012*Math.sin(t*1.4))}
 else if(gesture==='listen')tilt+=front*.022;
 const sad={sad:1,worried:.8}[mood]??0;
 return{lx:left[0],ly:left[1],rx:right[0],ry:right[1],tilt,gazeX,gazeY:gazeY||sad*.35*(gesture==='rest'||gesture==='walk'?1:0),hold,
  brow:sad?1:mood==='determined'?-.8:mood==='curious'?.35:0,brows:sad||mood==='determined'?1:mood==='curious'?.6:0,smile:{happy:1,hopeful:.75,curious:.4,determined:.45,worried:-.6,sad:-.85}[mood]??.5,lids:mood==='sad'?.24:gesture==='hug'?.9:0,blush:mood==='happy'||gesture==='hug'?1:.35};
}
const blend=(a,b,t)=>Object.fromEntries(Object.keys(b).map(k=>[k,mix(a[k]??b[k],b[k],t)]));
const says=(shot,kind)=>{const who=shot.speaker;if(/thinks|remembers|writes/.test(who))return 0;if(who==='Together')return kind==='block'||kind==='triangle'?1:0;const mine={block:/^Block/,triangle:/^Triangle/,circle:/^(Friends?|Neighbor|Traveler)$/,square:/^Friends$/}[kind];return mine.test(who)?1:0};

function solid(c,kind){
 if(kind==='block'){
  shape(c,[[-37,-130],[37,-130],[37,0],[-37,0]],fade(c,-20,-130,20,0,'#b2c97c','#93ab68','#7f965a'),'#e1edbc',2);shape(c,[[-37,-181],[37,-181],[37,-130],[-37,-130]],fade(c,0,-181,0,-130,'#e3f1ba','#cbdf9b'),'#f1f7da',2);
  shape(c,[[-30,-123],[30,-123],[30,-7],[-30,-7]],null,'#e9f4c93d',1.5);shape(c,[[-30,-174],[30,-174],[30,-137],[-30,-137]],null,'#ffffff55',1.5);shape(c,[[-37,-181],[-16,-181],[-37,-140]],'#ffffff2b');shape(c,[[37,-60],[37,0],[-10,0]],'#4d683a1f');
 }else if(kind==='triangle'){
  shape(c,[[-45,0],[0,-78],[0,-100],[-45,-22]],'#c69a60','#efce94');shape(c,[[0,-100],[45,-22],[45,0],[0,-78]],'#e9c68b','#f6ddae');shape(c,[[-45,0],[45,0],[0,-78]],fade(c,0,-78,0,0,'#f9e2b2','#e5bd80'),'#fff0c9');shape(c,[[-34,-6],[34,-6],[0,-65]],null,'#fff0cd80',1.5);
 }else if(kind==='circle'){oval(c,0,-32,32,32,fade(c,-14,-64,14,0,'#d3e0f4','#9fb4d4'));c.strokeStyle='#e9f1fb';c.lineWidth=2;c.beginPath();c.arc(0,-32,32,0,TAU);c.stroke();oval(c,-12,-49,8,4.5,'#ffffff66')}
 else{shape(c,[[-29,-58],[29,-58],[29,0],[-29,0]],fade(c,-10,-58,12,0,'#edcbd6','#cb9fae'),'#f8e4ea');shape(c,[[-23,-52],[23,-52],[23,-6],[-23,-6]],null,'#ffffff55',1.5)}
}
function face(c,kind,p,t,mouth){
 const b=bodies[kind],big=kind==='block'?1:kind==='triangle'?.82:.78,y=b.face,offset=kind.length*1.3;
 const beat=(t+offset)%3.9,wink=beat<.15?Math.sin(beat/.15*Math.PI):(t+offset)%11.7>11.55?1:0,open=Math.max(.06,(1-wink)*(1-p.lids));
 const gx=clamp(p.gazeX,-1,1)*2.6*big,gy=clamp(p.gazeY,-1,1)*2.4*big;
 c.save();c.globalAlpha*=.5*p.blush;for(const s of [-1,1])oval(c,s*b.eyes*1.62+gx*.4,y+10*big,5.6*big,3.4*big,'#e98d7f');c.restore();
 for(const s of [-1,1]){
  const x=s*b.eyes+gx,ey=y+gy;
  if(open>.2){oval(c,x,ey,4.7*big,6.3*big*open,b.ink);oval(c,x+1.5*big,ey-2.1*big*open,1.6*big,1.7*big*open,'#fffdf0');oval(c,x-1.4*big,ey+2.2*big*open,.8*big,.8*big*open,'#ffffff88')}
  else{c.strokeStyle=b.ink;c.lineWidth=2.4*big;c.lineCap='round';c.beginPath();c.moveTo(x-5*big,ey);c.quadraticCurveTo(x,ey+(p.smile>0?-4:3)*big,x+5*big,ey);c.stroke()}
  if(p.brows>.05){c.save();c.globalAlpha*=p.brows;const lift=-12.5*big,tip=p.brow*3.2*big;line(c,x-s*5*big,ey+lift-tip,x+s*5*big,ey+lift+tip,b.ink,2.4*big);c.restore()}
 }
 const my=y+19*big,w=8.8*big,curve=p.smile*8.5*big;c.strokeStyle=b.ink;c.lineCap='round';c.lineJoin='round';
 if(mouth>.08){const h=mouth*9.5*big;c.fillStyle=b.ink;c.beginPath();c.moveTo(gx-w*.85,my);c.quadraticCurveTo(gx,my+curve*.25-1,gx+w*.85,my);c.quadraticCurveTo(gx,my+curve*.6+h*1.9,gx-w*.85,my);c.fill();c.save();c.clip();oval(c,gx,my+h*1.15+2,w*.5,h*.45,'#dd8a80');c.restore()}
 else{c.lineWidth=2.6*big;c.beginPath();c.moveTo(gx-w,my);c.quadraticCurveTo(gx,my+curve,gx+w,my);c.stroke()}
}
function arm(c,b,side,hx,hy,swing){
 const sx=side*b.half*(b.half===45?.8:1),sy=b.shoulder;hx+=swing*.4;hy+=Math.abs(swing)*-.2;c.strokeStyle=b.skin;c.lineWidth=b.arm;c.lineCap='round';c.beginPath();c.moveTo(sx,sy);
 const reach=Math.hypot(hx-sx,hy-sy);c.quadraticCurveTo((sx+hx)/2+side*Math.max(3,17-reach*.2),(sy+hy)/2+8,hx,hy);c.stroke();oval(c,hx,hy,b.hand,b.hand,b.skin);
}
// Everything needed to place one character for this instant.
export function stage(film,index,who,local,t,still){
 const spot=track(film,index,who,still?1e9:local);if(!spot)return null;
 const shot=film.shots[index],kind={b:'block',t:'triangle'}[who]??who,b=bodies[kind],role=spot.role;
 let lift=0,tilt=0,swing=0,puff=null,alpha=1,light=0;
 if(spot.moving&&!still){
  // Whole numbers of steps, so every walk starts and ends flat on the ground.
  const steps=Math.max(1,Math.round(spot.distance/(kind==='block'?44:56))),phase=spot.t*steps*Math.PI,within=spot.t*steps%1;
  if(kind==='block'){tilt=.095*Math.sin(phase);lift=b.half*Math.abs(Math.sin(tilt));swing=Math.sin(phase)*15}
  else{lift=Math.abs(Math.sin(phase))*21;tilt=spot.dir*.15*Math.sin(phase*2)*(kind==='circle'?.4:1);swing=Math.cos(phase)*8}
  if(spot.t*steps>1)puff={x:spot.from+(spot.to-spot.from)*Math.floor(spot.t*steps)/steps,age:within};
 }else if(role.gesture==='hop'&&!still){const k=(t%.95)/.95,f=clamp(k/.62);lift=4*27*f*(1-f);tilt=.07*Math.sin(f*TAU);if(k>.62)puff={x:spot.x,age:(k-.62)/.38}}
 if(role.gesture==='portal'){const gone=still?clamp((local/shot.duration-.5)*2):clamp((spot.t-.82)/.18);light=clamp((spot.t-.45)/.45);alpha=1-ease(gone)}
 // Look where you are going, at whoever is here, or at whoever is talking.
 let look=spot.moving?spot.dir:0;
 if(!look){const others=['b','t',...shot.friends.map(f=>f.shape)].filter(o=>o!==who).map(o=>track(film,index,o,local)).filter(o=>o&&o.x>-40&&o.x<840);
  const nearest=others.sort((p,q)=>Math.abs(p.x-spot.x)-Math.abs(q.x-spot.x))[0];look=nearest?Math.sign(nearest.x-spot.x):spot.x>520?-1:1}
 const target=poseFor(kind,role,t,look),pose=still||!spot.before?target:blend(poseFor(kind,spot.before,t,look),target,ease(local/650));
 const speaking=says(shot,kind)&&!still&&local<Math.min(shot.duration-900,shot.text.length*62+300),mouth=speaking?clamp(Math.abs(Math.sin(t*9.3))*.75+Math.sin(t*15.1)*.25):0;
 return{kind,b,role,x:spot.x,y:GROUND-lift,lift,tilt:tilt+pose.tilt+(speaking?Math.sin(t*4.6)*.012:0),pose,swing,puff,alpha,light,look,mouth,shot};
}
export function drawActor(c,a,t,behind=false){
 if(!a||a.alpha<=0)return;const{b,kind,pose:p}=a;
 c.save();c.globalAlpha*=a.alpha;const near=1-clamp(a.lift/70);c.save();c.globalAlpha*=.28*near+.08;oval(c,a.x,GROUND+7,b.half*(1.24-.3*(1-near)),8,'#15332f');c.restore();
 if(a.puff){const q=a.puff.age;c.save();c.globalAlpha*=(1-q)*.5;for(const s of [-1,1])for(let i=0;i<2;i++)oval(c,a.puff.x+s*(b.half*.8+q*(16+i*9)),GROUND+4-q*(5+i*5),4+q*6-i,3+q*4-i,'#f7efdb');c.restore()}
 if(a.light>0)glow(c,a.x,a.y-b.tall*.5,b.tall*.95,'#e6d2ff',a.light*.8);
 c.translate(a.x,a.y);c.rotate(a.tilt);
 // While holding something, both hands come in front of the body.
 solid(c,kind);if(a.light>0){c.save();c.globalAlpha*=a.light*.65;c.globalCompositeOperation='lighter';solid(c,kind);c.restore()}
 face(c,kind,p,t,a.mouth);
 if(p.hold>.02){c.save();c.globalAlpha*=p.hold;paper(c,0,b.shoulder+(kind==='block'?20:25)+(1-p.hold)*12,-.06+Math.sin(t*1.3)*.02,a.shot.prop==='book',kind==='block'?1.08:.8);c.restore()}
 arm(c,b,-1,p.lx,p.ly,a.swing);arm(c,b,1,p.rx,p.ry,-a.swing);
 if(a.role.gesture==='write')line(c,p.rx,p.ry,p.rx+7,p.ry-13,'#8b6f4b',3);
 if(a.role.gesture==='draw'){const[x,y]=a.look>=0?[p.rx,p.ry]:[p.lx,p.ly];line(c,x-a.look*7,y-19,x+a.look*11,y+24,'#8b6f4b',3.6)}
 c.restore();
}
// In a hug, Block's far arm wraps across Triangle's back.
export function drawHug(c,block,triangle){
 if(block?.role.gesture!=='hug'||triangle?.role.gesture!=='hug')return;
 const close=clamp((130-Math.abs(triangle.x-block.x))/50);if(close<=0)return;
 c.save();c.globalAlpha*=close;c.strokeStyle='#cfe0a4';c.lineWidth=6.5;c.lineCap='round';c.beginPath();c.moveTo(block.x+35,GROUND-56);c.bezierCurveTo(triangle.x-8,GROUND-74,triangle.x+34,GROUND-62,triangle.x+31,GROUND-34);c.stroke();oval(c,triangle.x+31,GROUND-33,5,5,'#dfeabc');c.restore();
}

/* ---------- things ---------- */
const partial=(c,points,k,color,width,close=true)=>{
 // Lines appear as if they are being drawn right now.
 const loop=close?[...points,points[0]]:points,lengths=loop.slice(1).map((p,i)=>Math.hypot(p[0]-loop[i][0],p[1]-loop[i][1]));let left=lengths.reduce((a,b)=>a+b,0)*clamp(k);
 if(left<=0)return;c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...loop[0]);for(let i=0;i<lengths.length&&left>0;i++){const f=Math.min(1,left/lengths[i]);c.lineTo(mix(loop[i][0],loop[i+1][0],f),mix(loop[i][1],loop[i+1][1],f));left-=lengths[i]}c.stroke();
};
const triangleMark=[[-26,20],[0,-26],[26,20]],blockMark=[[-14,20],[-14,-40],[14,-40],[14,20]];
const shifted=(points,x)=>points.map(([a,b])=>[a+x,b]);
const heartLine=Array.from({length:41},(_,i)=>{const a=i/40*TAU-Math.PI;return[Math.sin(a)**3*88,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*4.4-6]});
export function drawGroundProps(c,shot,index,film,local,t,still){
 const prop=shot.prop,done=still?1:0,at=(from,length)=>Math.max(done,clamp((local-from)/length)),previous=film.shots[index-1]?.prop??'',drawing=[shot.b,shot.t].some(a=>a?.gesture==='draw');
 if(prop==='note'){const drop=film.shots[index-1]?.t&&shot.t&&!still?ease(local/900):1;paper(c,420-6*(1-drop),mix(300,331,drop),-.16+.3*(1-drop),false,.8)}
 if(['drawing','family-drawing','family-heart','home-drawing','home-heart'].includes(prop)){
  const sand=prop.startsWith('family')||prop==='drawing',ink=sand?'#8f6f3f':'#6d5836',home=prop.startsWith('home');c.save();c.translate(424,home?391:396);home?c.scale(.98,.8):c.scale(1.12,.62);
  if(home){shape(c,[[-92,-58],[92,-58],[104,48],[-104,48]],'#fff6dc','#cdb888',2);c.translate(0,14)}
  const draw=(points,from,length,color=ink,close=true)=>partial(c,points,drawing?at(from,length):1,color,home?3.4:5,close);
  if(home){draw([[-74,20],[-74,-22],[0,-60],[74,-22],[74,20]],300,1700);draw(shifted(blockMark,-20).map(([x,y])=>[x,y*.72+5]),1900,1200);draw(shifted(triangleMark,26).map(([x,y])=>[x,y*.6+8]),3100,1200)}
  else{draw(shifted(triangleMark,-6),shot.t?500:-1e5,2600);if(prop!=='drawing')draw(shifted(blockMark,48),700,2600)}
  if(prop==='family-heart')partial(c,shifted(heartLine,20),at(300,2200),'#c9705f',5.5,false);
  if(prop==='home-heart')heart(c,62,-32,.8*ease(at(400,700)),'#d98379');
  c.restore();
 }
 if(prop==='footprints'){const walker=track(film,index,'b',still?1e9:local);for(let i=0;i<13;i++){const x=70+i*62,k=walker&&shot.b?.gesture==='walk'&&!still?clamp((walker.x-x-30)/60):0;c.save();c.globalAlpha*=.62*(1-k*.75);shape(c,[[x-8,356+i%2*10],[x+8,356+i%2*10],[x,348+i%2*10]],'#55694f');c.restore()}}
 if(prop==='ribbon'){
  const tied=film.shots[index].t?ease(clamp((local-300)/900)):1;line(c,560,338,560,250,'#8a7350',6);oval(c,560,249,5,4,'#a58c66');
  if(tied>0||still){c.save();c.globalAlpha*=still?1:tied;for(const[dy,color,w]of[[0,'#df8f84',10],[9,'#f0b9a6',5]]){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();for(let i=0;i<=18;i++)c[i?'lineTo':'moveTo'](560+i*5.4,262+dy+Math.sin(t*4.2-i*.55)*i*.75);c.stroke()}oval(c,560,265,7,7,'#c97468');c.restore()}
 }
}
export function drawAirProps(c,shot,cast,local,t,still){
 const people=[cast.b,cast.t].filter(Boolean),center=people.length?people.reduce((n,a)=>n+a.x,0)/people.length:400,top=people.length?Math.min(...people.map(a=>GROUND-a.b.tall)):160;
 if(['heart','family-heart','home-heart'].includes(shot.prop)){
  c.save();if(shot.endcard)c.globalAlpha*=1-ease((local-1900)/800);
  if(still)heart(c,center,top-20,.8);
  else for(let i=0;i<6;i++){const age=local/3400-i/6;if(age<0)continue;const k=age%1;c.save();c.globalAlpha*=Math.sin(k*Math.PI)*.92;heart(c,center+Math.sin(i*2.6+k*4)*(22+i*7),top+26-k*88,.32+.34*Math.sin(k*Math.PI)+(i%3)*.09,i%2?'#f0a89d':'#e58582');c.restore()}
  c.restore();
 }
 if(shot.prop==='music'||shot.prop==='memory-music'){
  // Notes stream along a wandering stave: out from the singer, or in on the wind.
  const singers=people.filter(a=>a.role.gesture==='sing'),from=singers.length?singers.reduce((n,a)=>n+a.x,0)/singers.length:-60,base=singers.length?Math.min(...singers.map(a=>GROUND-a.b.tall))+30:150,y=x=>base-26*Math.sin((x-from)/125-t*.7)-Math.min(60,Math.abs(x-from)*.16);
  c.save();c.lineWidth=1.4;c.strokeStyle='#fff8dc';for(let s=0;s<4;s++){c.globalAlpha=.3;c.beginPath();for(let x=from;x<from+560;x+=12)c[x===from?'moveTo':'lineTo'](x,y(x)+s*7-10);c.stroke()}
  c.fillStyle='#fff6d4';c.strokeStyle='#fff6d4';for(let i=0;i<8;i++){const k=still?i/8:(t*.14+i/8)%1,x=from+24+k*520,h=y(x)+(i%3)*6-8;c.globalAlpha=Math.sin(k*Math.PI)*.98;c.save();c.translate(x,h);c.rotate(Math.sin(t*2+i)*.14);c.beginPath();c.ellipse(0,0,6.4,4.7,-.35,0,TAU);c.fill();c.lineWidth=2.2;c.beginPath();c.moveTo(5.6,-1);c.lineTo(5.6,-23);if(i%2)c.quadraticCurveTo(15,-18,12,-9);else{c.lineTo(20,-26);c.lineTo(20,-4)}c.stroke();if(i%2===0){c.beginPath();c.ellipse(14.4,-3,6.4,4.7,-.35,0,TAU);c.fill()}c.restore()}c.restore();
 }
}
// A thought bubble shows the idea itself, not more words to read.
export function drawThought(c,shot,cast,local,t,still){
 if(!shot.thought)return;const a=[cast.t,cast.b].find(p=>p&&(p.role.gesture==='think'||shot.speaker.startsWith(p.kind==='block'?'Block':'Triangle')))??cast.b??cast.t;if(!a||a.x>800)return;
 const show=still?1:ease((local-450)/600)*ease((shot.duration-local)/350);if(show<=0)return;
 const right=a.x<520,s=right?1:-1,x=a.x+s*(a.kind==='block'?92:78),y=GROUND-a.b.tall-(a.kind==='block'?-12:52),float=still?0:Math.sin(t*1.4)*3;
 c.save();c.globalAlpha*=show;for(let i=0;i<3;i++)oval(c,mix(a.x+s*a.b.half*.75,x-s*34,i/2.6),mix(GROUND-a.b.tall*.86,y+30,i/2.6)+float*.4,3+i*2,3+i*1.7,'#fffaf0f0');
 c.translate(x,y+float);c.scale(mix(.6,1,show),mix(.6,1,show));c.fillStyle='#fffaf0f2';c.beginPath();for(const[dx,dy,w,h]of[[0,0,52,34],[-34,8,26,22],[34,8,26,22],[-16,-17,28,21],[18,-18,28,21]]){c.moveTo(dx+w,dy);c.ellipse(dx,dy,w,h,0,0,TAU)}c.fill();
 const miniBlock=(px,py,k)=>{shape(c,[[px-9*k,py-20*k],[px+9*k,py-20*k],[px+9*k,py+16*k],[px-9*k,py+16*k]],'#a5bd72');shape(c,[[px-9*k,py-32*k],[px+9*k,py-32*k],[px+9*k,py-20*k],[px-9*k,py-20*k]],'#d5e6a8')},miniTriangle=(px,py,k)=>shape(c,[[px-16*k,py+16*k],[px+16*k,py+16*k],[px,py-13*k]],'#e9c68b','#d1a262',1.4*k);
 const beat=still?1:.5+.5*Math.sin(t*3);
 if(shot.thought==='corners'){shape(c,[[-42,-16],[-12,-16],[-12,14],[-42,14]],'#cfe0a4');for(const[px,py]of[[-42,-16],[-12,-16],[-12,14],[-42,14]])oval(c,px,py,3.4+beat,3.4+beat,'#7f9a4e');shape(c,[[10,14],[44,14],[27,-16]],'#f3d8a6');for(const[px,py]of[[10,14],[44,14],[27,-16]])oval(c,px,py,3.4+beat,3.4+beat,'#c2853c')}
 if(shot.thought==='dad'){miniBlock(0,5,1.05);heart(c,25,-12,.36+.06*beat)}
 if(shot.thought==='triangle'){miniTriangle(0,2,1.35);heart(c,27,-13,.34+.06*beat)}
 if(shot.thought==='family'){miniBlock(-13,6,.95);miniTriangle(15,6,.92);heart(c,2,-23,.36+.06*beat)}
 if(shot.thought==='home'){shape(c,[[-21,18],[-21,-6],[21,-6],[21,18]],'#f0dcae');shape(c,[[-28,-4],[0,-28],[28,-4]],'#b98070');shape(c,[[-6,18],[-6,3],[6,3],[6,18]],'#5f7f69');heart(c,0,-9,.24+.05*beat)}
 if(shot.thought==='place'){c.setLineDash([6,5]);c.lineDashOffset=still?0:-t*9;shape(c,[[-24,16],[24,16],[0,-22]],null,'#c2853c',3);c.setLineDash([]);flower(c,-37,20,17,'#e9a79b',t,.55);flower(c,37,20,17,'#c9a8dc',t,.55)}
 c.restore();
}

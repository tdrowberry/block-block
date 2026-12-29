// Board visuals only: nothing here can change a puzzle's rules or its state.
// Geometry and timing live in small pure functions; the renderer draws them.
export const TELEPORT_MS=860,SHATTER_MS=1120,FALL_MS=760,WIN_MS=680;
export const SPLIT_MS=300; // cracks race across the tile before it gives way
const HALF=.47,GRAVITY=2.5e-5;
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
export function seeded(seed){let s=seed>>>0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// Each cracked tile gets its own fixed break pattern. The idle cracks, the
// glowing stress lines and the falling pieces all share the same edges.
const patterns=new Map();
export function breakPattern(x,z){
 const key=`${x},${z}`;if(patterns.has(key))return patterns.get(key);
 const random=seeded(x*73856093^z*19349663),count=7,offset=random()*Math.PI*2;
 const center=[(random()-.5)*.16,(random()-.5)*.16];
 const angles=Array.from({length:count},(_,i)=>offset+(i+(random()-.5)*.45)*Math.PI*2/count);
 const rim=angle=>{const c=Math.cos(angle),s=Math.sin(angle);
  const reach=Math.min(c?((c>0?HALF:-HALF)-center[0])/c:Infinity,s?((s>0?HALF:-HALF)-center[1])/s:Infinity);
  return[clamp(center[0]+c*reach,-HALF,HALF),clamp(center[1]+s*reach,-HALF,HALF)]};
 const rays=angles.map(angle=>{const end=rim(angle),k=.42+random()*.16,bend=(random()-.5)*.07;
  return[center,[mix(center[0],end[0],k)-Math.sin(angle)*bend,mix(center[1],end[1],k)+Math.cos(angle)*bend],end]});
 const corners=[[-HALF,-HALF],[HALF,-HALF],[HALF,HALF],[-HALF,HALF]].map(p=>({p,a:Math.atan2(p[1]-center[1],p[0]-center[0])}));
 const turn=a=>(a%(Math.PI*2)+Math.PI*2)%(Math.PI*2),shards=[];
 rays.forEach((ray,i)=>{
  const next=rays[(i+1)%count],from=Math.atan2(ray[2][1]-center[1],ray[2][0]-center[0]),span=turn(Math.atan2(next[2][1]-center[1],next[2][0]-center[0])-from);
  const between=corners.filter(c=>{const d=turn(c.a-from);return d>1e-9&&d<span-1e-9}).sort((a,b)=>turn(a.a-from)-turn(b.a-from)).map(c=>c.p);
  shards.push([center,ray[1],next[1]],[ray[1],ray[2],...between,next[2],next[1]]);
 });
 const pattern={center,rays,shards:shards.map(points=>{
  const middle=points.reduce((m,p)=>[m[0]+p[0]/points.length,m[1]+p[1]/points.length],[0,0]);
  return{points,middle,delay:Math.hypot(...middle)*150+random()*45,hop:.0036+random()*.0026,spin:(.0022+random()*.004)*(random()<.75?1:-1),twist:(random()-.5)*2.4};
 })};
 patterns.set(key,pattern);return pattern;
}
export const polygonArea=points=>Math.abs(points.reduce((sum,p,i)=>{const q=points[(i+1)%points.length];return sum+p[0]*q[1]-q[0]*p[1]},0))/2;

// Cut a face at floor level. The hidden half can then go behind nearer tiles
// while the half still above the floor stays in front of them.
export function clipFace(points,side){
 const out=[];points.forEach((p,i)=>{const q=points[(i+1)%points.length],a=p[1]*side,b=q[1]*side;
  if(a>=0)out.push(p);
  if(a>=0!==b>=0){const t=a/(a-b),cut=p.map((v,j)=>mix(v,q[j],t));cut[1]=0;cut.cut=true;out.push(cut)}
 });return out;
}
export function rotate([x,y,z],axis,[px,py,pz],angle){
 const co=Math.cos(angle),si=Math.sin(angle);
 if(axis==='x'){const q=x-px,h=y-py;return[px+q*co-h*si,py+q*si+h*co,z]}
 const q=z-pz,h=y-py;return[x,py+h*co-q*si,pz+h*si+q*co];
}
// Tip over the last supported edge, or keep the roll's momentum if nothing is
// underneath. Returns null when the block should simply drop straight down.
export function planFall(cells,isSupported,dir){
 const missing=cells.filter(c=>!isSupported(c)),row=Math.max(...missing.map(c=>c[1])),held=cells.filter(isSupported);
 if(held.length&&cells.length>1){
  const axis=cells[0][0]===cells[1][0]?'z':'x',i=axis==='x'?0:1,first=isSupported(cells[0]),last=isSupported(cells.at(-1));
  if(first!==last){
   const edge=first?Math.max(...held.map(c=>c[i]))+.5:Math.min(...held.map(c=>c[i]))-.5;
   return{row,axis,edge,sign:axis==='x'?(first?-1:1):(first?1:-1)};
  }
 }
 if(!dir||held.length)return{row,axis:'x',edge:null,sign:0,drift:[0,0]};
 const side=dir==='left'||dir==='right';
 return{row,axis:side?'x':'z',edge:null,sign:dir==='right'||dir==='up'?-1:1,drift:{right:[1,0],left:[-1,0],down:[0,1],up:[0,-1]}[dir]};
}
const centerOf=v=>v.reduce((c,p)=>c.map((n,i)=>n+p[i]/v.length),[0,0,0]);
export function fallPose(v,plan,ms){
 const tip=250,lean=.72,center=centerOf(v);
 if(plan.edge!==null){
  const pivot=[plan.edge,0,plan.edge],turnTo=t=>plan.sign*lean*(t/tip)**2;
  if(ms<=tip)return v.map(p=>rotate(p,plan.axis,pivot,turnTo(ms)));
  const start=rotate(center,plan.axis,pivot,turnTo(tip)),before=rotate(center,plan.axis,pivot,turnTo(tip-1)),free=ms-tip;
  const now=start.map((n,i)=>n+(n-before[i])*free-(i===1?GRAVITY*free*free/2:0)),angle=turnTo(tip)+plan.sign*2*lean/tip*free;
  return v.map(p=>rotate(p,plan.axis,center,angle).map((n,i)=>n-center[i]+now[i]));
 }
 const now=[center[0]+plan.drift[0]*ms*.0011,center[1]-GRAVITY*ms*ms/2,center[2]+plan.drift[1]*ms*.0011];
 return v.map(p=>rotate(p,plan.axis,center,plan.sign*ms*.0042).map((n,i)=>n-center[i]+now[i]));
}
// The block shudders while the cracks spread, then drops with the pieces.
export function shatterPose(v,ms,dir){
 const press=clamp(ms/SPLIT_MS);
 if(ms<SPLIT_MS){const shake=Math.sin(ms*.13)*.022*press;return v.map(([x,y,z])=>[x+shake,y-.05*press*press,z])}
 const t=ms-SPLIT_MS,center=centerOf(v),axis=dir==='up'||dir==='down'?'z':'x',sign=dir==='right'||dir==='up'?-1:1;
 return v.map(p=>rotate(p,axis,center,sign*.34*smooth(clamp(t/620)))).map(([x,y,z])=>[x,y-.05-GRAVITY*t*t/2,z]);
}
// Pieces hop up and out around the block, then follow it down through the gap.
export function shardPose(shard,x,z,ms){
 const t=ms-SPLIT_MS-shard.delay*.35,[mx,mz]=shard.middle,spread=Math.hypot(mx,mz)||1,out=[mx/spread,mz/spread];
 const air=2*shard.hop/GRAVITY,free=Math.max(0,t),y=shard.hop*free-GRAVITY*free*free/2,reach=Math.sin(clamp(free/air)*Math.PI)*.34,pull=1-.3*clamp((free-air*.6)/200);
 const angle=shard.spin*free,co=Math.cos(angle),si=Math.sin(angle),sway=shard.twist*clamp(free/500),cw=Math.cos(sway),sw=Math.sin(sway);
 const place=(u,v,h)=>{let a=u-mx,b=v-mz;[a,b]=[a*cw-b*sw,a*sw+b*cw];const along=a*out[0]+b*out[1],across=b*out[0]-a*out[1],r=along*co+h*si;
  return[x+mx*pull+out[0]*(r+reach)-out[1]*across,y-along*si+h*co,z+mz*pull+out[1]*(r+reach)+out[0]*across]};
 return{top:shard.points.map(([u,v])=>place(u,v,0)),bottom:shard.points.map(([u,v])=>place(u,v,-.2)),depth:y};
}
// Fold into a thread of light, cross to the partner tile, then unfold.
export function teleportPose(t){
 const leave=clamp((t-.17)/.27),arrive=clamp((t-.55)/.35);
 if(arrive>0){const e=1-(1-arrive)**3,back=1+2.2*(arrive-1)**3+1.2*(arrive-1)**2;return{at:'to',width:.1+.9*back,stretch:1+1.3*(1-e),lift:(1-e)*1.1,alpha:clamp(arrive*4),glow:1-smooth(arrive)}}
 const e=leave*leave;return{at:'from',width:1-.9*e,stretch:1+1.3*e,lift:1.1*e,alpha:leave>=1?0:1-leave**4,glow:clamp(t/.3)};
}

export function createBoardEffects({ctx,project,polygon,getScale}){
 let particles=[],waves=[];
 const sprites=new Map();
 function sprite(kind,color){
  const key=kind+color;if(sprites.has(key))return sprites.get(key);
  const s=document.createElement('canvas'),w=s.width=64,h=s.height=kind==='beam'?256:64,c=s.getContext('2d');
  if(kind==='beam'){
   // Soft colored sides, a white-hot core, and a fade toward the sky.
   const g=c.createLinearGradient(0,0,w,0);for(const [at,a] of [[0,0],[.22,.28],[.5,1],[.78,.28],[1,0]])g.addColorStop(at,`rgba(255,255,255,${a})`);
   c.fillStyle=g;c.fillRect(0,0,w,h);c.globalCompositeOperation='source-in';const tint=c.createLinearGradient(0,0,w,0);tint.addColorStop(0,color);tint.addColorStop(.42,color);tint.addColorStop(.5,'#fff');tint.addColorStop(.58,color);tint.addColorStop(1,color);c.fillStyle=tint;c.fillRect(0,0,w,h);
   c.globalCompositeOperation='destination-in';const fade=c.createLinearGradient(0,0,0,h);fade.addColorStop(0,'rgba(0,0,0,0)');fade.addColorStop(.55,'rgba(0,0,0,.65)');fade.addColorStop(1,'#000');c.fillStyle=fade;c.fillRect(0,0,w,h);
  }else{
   const g=c.createRadialGradient(32,32,0,32,32,32);for(const [at,a] of kind==='dust'?[[0,.55],[.5,.3],[1,0]]:[[0,1],[.18,.75],[.45,.24],[1,0]])g.addColorStop(at,`rgba(0,0,0,${a})`);
   c.fillStyle=g;c.fillRect(0,0,64,64);c.globalCompositeOperation='source-in';c.fillStyle=color;c.fillRect(0,0,64,64);
   if(kind==='glow'){c.globalCompositeOperation='source-atop';const core=c.createRadialGradient(32,32,0,32,32,10);core.addColorStop(0,'rgba(255,255,255,.95)');core.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=core;c.fillRect(0,0,64,64)}
  }
  sprites.set(key,s);return s;
 }
 const stamp=(kind,color,x,y,r,alpha)=>{if(alpha<=.01||r<=0)return;ctx.globalAlpha=Math.min(1,alpha);ctx.drawImage(sprite(kind,color),x-r,y-r,r*2,r*2)};
 function floorRing(x,z,radius,color,alpha,width,y=.03){
  if(alpha<=.01||radius<=0)return;const[cx,cy]=project([x,y,z]),rx=project([x+radius,y,z])[0]-cx,ry=project([x,y,z+radius])[1]-cy;
  ctx.globalAlpha=Math.min(1,alpha);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);ctx.stroke();
 }
 function floorGlow(x,z,radius,color,alpha){
  if(alpha<=.01)return;const[cx,cy]=project([x,.02,z]),rx=project([x+radius,.02,z])[0]-cx,ry=project([x,.02,z+radius])[1]-cy;
  ctx.globalAlpha=Math.min(1,alpha);ctx.drawImage(sprite('glow',color),cx-rx,cy-ry,rx*2,ry*2);
 }
 function beam(x,z,color,alpha,width,height){
  if(alpha<=.01)return;const[cx,cy]=project([x,0,z]),top=project([x,height,z])[1],half=project([x+width/2,0,z])[0]-cx;
  ctx.globalAlpha=Math.min(1,alpha);ctx.drawImage(sprite('beam',color),cx-half,top,half*2,cy-top+half*.35);
 }
 const tileTop=(x,z,inset=.47)=>[[x-inset,.02,z-inset],[x+inset,.02,z-inset],[x+inset,.02,z+inset],[x-inset,.02,z+inset]];
 const additive=draw=>{ctx.save();ctx.globalCompositeOperation='lighter';draw();ctx.restore()};
 function cue(a,name,ready,fire){a.cues??=new Set();if(ready&&!a.cues.has(name)){a.cues.add(name);fire()}}
 const add=p=>{if(particles.length<220)particles.push({age:0,g:0,drag:1,...p})};
 function sparks(x,z,color,count,{up=2.4,out=1.5,y=.1,life=.7,size=.13,g=3.4}={}){
  for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=out*(.35+Math.random()*.65);add({kind:'spark',x:x+Math.cos(a)*.2,y:y+Math.random()*.3,z:z+Math.sin(a)*.2,vx:Math.cos(a)*s,vy:up*(.35+Math.random()*.65),vz:Math.sin(a)*s,g,life:life*(.6+Math.random()*.6),size:size*(.6+Math.random()*.8),color})}
 }
 function dust(x,z,count,color,{out=.9,size=.2,life=.5,ring=.46}={}){
  for(let i=0;i<count;i++){const a=(i+Math.random())/count*Math.PI*2;add({kind:'dust',x:x+Math.cos(a)*ring,y:.03,z:z+Math.sin(a)*ring,vx:Math.cos(a)*out*(.5+Math.random()*.5),vy:.25+Math.random()*.3,vz:Math.sin(a)*out*(.5+Math.random()*.5),drag:.05,life:life*(.7+Math.random()*.6),size:size*(.7+Math.random()*.6),color})}
 }
 return{
  sparks,dust,
  wave(x,z,color,{life=.75,reach=4.6,strength=.6}={}){waves.push({x,z,color,life,reach,strength,age:0})},
  clear(){particles=[];waves=[]},
  // Clamped time steps keep effects sane after a dialog or a background tab.
  step(dt){
   for(const p of particles){p.age+=dt;const k=Math.pow(p.drag,dt);p.vx*=k;p.vz*=k;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}
   particles=particles.filter(p=>p.age<p.life&&(p.kind==='chip'||p.y>-.05));
   for(const w of waves)w.age+=dt;waves=waves.filter(w=>w.age<w.life);
  },
  // A ring of light that runs outward from tile to tile.
  drawWaves(tiles){
   if(!waves.length)return;additive(()=>{for(const w of waves){const t=w.age/w.life,r=smooth(t)*w.reach,fade=(1-t)*w.strength;
    for(const[x,z]of tiles){const k=Math.exp(-(((Math.hypot(x-w.x,z-w.z)-r)/.62)**2))*fade;if(k>.02){ctx.globalAlpha=k;polygon(tileTop(x,z),w.color)}}
    floorRing(w.x,w.z,r,w.color,fade*.8,2)}});
  },
  drawParticles(){
   if(!particles.length)return;const unit=getScale();ctx.save();
   for(const p of particles){const t=p.age/p.life,[x,y]=project([p.x,p.y,p.z]);
    if(p.kind==='dust'){ctx.globalCompositeOperation='source-over';stamp('dust',p.color,x,y,p.size*unit*(1+t*1.6),(1-t)*.6)}
    else if(p.kind==='chip'){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=clamp((1-t)*2);ctx.save();ctx.translate(x,y);ctx.rotate(p.spin*p.age);const s=p.size*unit;ctx.fillStyle=p.color;ctx.beginPath();ctx.moveTo(-s,-s*.5);ctx.lineTo(s*.8,-s*.7);ctx.lineTo(s*.4,s*.7);ctx.closePath();ctx.fill();ctx.restore()}
    else{ctx.globalCompositeOperation='lighter';const[px,py]=project([p.x-p.vx*.045,p.y-p.vy*.045,p.z-p.vz*.045]);ctx.globalAlpha=(1-t)*.6;ctx.strokeStyle=p.color;ctx.lineWidth=Math.max(1,p.size*unit*.16);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke();stamp('glow',p.color,x,y,p.size*unit*1.3,(1-t)*.95)}
   }ctx.restore();
  },
  portalIdle(x,z,color,time){additive(()=>{
   const pulse=.5+.5*Math.sin(time/520+x);beam(x,z,color,.13+.07*pulse,.8,1.15);
   for(let i=0;i<3;i++){const t=(time/2100+i/3+x*.17)%1,a=time/640+i*2.1;stamp('glow',color,...project([x+Math.cos(a)*.26*(1-t*.5),t*1.05,z+Math.sin(a)*.26*(1-t*.5)]),getScale()*.075,Math.sin(t*Math.PI)*.75)}
  })},
  exitIdle(x,z,color,time){additive(()=>{for(let i=0;i<4;i++){const t=(time/2600+i/4)%1;stamp('glow',color,...project([x+Math.sin(i*2.4+time/900)*.27,t*.95,z+Math.cos(i*3.1)*.25]),getScale()*.07,Math.sin(t*Math.PI)*.7)}})},
  teleportUnder(a,t,color,view){
   const{from:f,to:d}=a,charge=clamp(t/.3),gone=clamp((t-.44)/.2),land=clamp((t-.52)/.12),calm=1-clamp((t-.62)/.38);
   // Dim the room for a moment so the light has something to push against.
   ctx.save();ctx.globalAlpha=.42*smooth(clamp(t/.2))*smooth(clamp((1-t)/.35));ctx.fillStyle='#050912';ctx.fillRect(0,0,view.width,view.height);ctx.restore();
   cue(a,'land',t>=.55,()=>{this.wave(d.x,d.z,color,{life:.85,reach:5.4,strength:.85});sparks(d.x,d.z,color,26,{up:3.4,out:2.2,life:.85});sparks(d.x,d.z,'#ffffff',8,{up:4.2,out:1.1,life:.6,size:.1})});
   cue(a,'leave',t>=.2,()=>{this.wave(f.x,f.z,color,{life:.5,reach:2.4,strength:.5});sparks(f.x,f.z,color,14,{up:5,out:.5,life:.6,g:.5})});
   additive(()=>{
    floorGlow(f.x,f.z,1.5,color,.75*charge*(1-gone));floorGlow(d.x,d.z,1.1+1.1*land,color,(.35*charge+.65*land)*calm);
    ctx.globalAlpha=.6*charge*(1-gone);if(ctx.globalAlpha>.01)polygon(tileTop(f.x,f.z),color);ctx.globalAlpha=(.25*charge+.6*land)*calm;polygon(tileTop(d.x,d.z),color);
    for(let i=0;i<3;i++){const r=((1-t*2.6+i/3)%1+1)%1;floorRing(f.x,f.z,.25+r*1.15,color,Math.sin(r*Math.PI)*.8*charge*(1-gone),2)}
    beam(f.x,f.z,color,.85*smooth(charge)*(1-gone),.95*(1-.45*gone),5);beam(d.x,d.z,color,(.22*charge+.78*land)*calm,.95+.5*land*calm,5.6);
   });
  },
  teleportOver(a,t,color){
   const{from:f,to:d}=a,unit=getScale(),charge=clamp(t/.3),fly=clamp((t-.38)/.18),land=clamp((t-.54)/.4),far=Math.hypot(d.x-f.x,d.z-f.z),rise=2+Math.min(1.6,far*.22);
   additive(()=>{
    for(let i=0;i<4;i++){const k=clamp(charge*1.5-i*.16),h=k*(1.9-i*.12)*(1-.2*i);if(t<.46&&k>0)floorRing(f.x,f.z,.56-.1*k,color,.85*(1-k*.45)*clamp((.46-t)*12),2,h)}
    if(fly>0&&fly<1||land>0&&land<.35){
     const at=k=>{const e=smooth(clamp(k));return project([mix(f.x,d.x,e),1.7+Math.sin(e*Math.PI)*rise-1.1*e,mix(f.z,d.z,e)])};
     const tail=fly<1?0:land*2.9;for(let i=22;i>=0;i--){const k=fly-i*.036;if(k<=tail||k>1)continue;const[x,y]=at(k);stamp('glow',i?color:'#ffffff',x,y,unit*(i?.42-.014*i:.62),(1-i/24)*.8)}
    }
    if(land>0){const q=1-land;stamp('glow','#ffffff',...project([d.x,.75,d.z]),unit*(1.5+land*1.6),q*q*q*.95);for(let i=0;i<3;i++){const k=clamp(land*1.5-i*.18);if(k>0&&k<1)floorRing(d.x,d.z,.5+k*.25,color,(1-k)*.9,2,(1-k)*2.1)}}
   });
  },
  // Dark gap, warm light from below, and the pieces that are already falling.
  shatterHole(x,z){
   ctx.save();const[cx,cy]=project([x,0,z]),r=getScale()*.62,g=ctx.createRadialGradient(cx,cy,1,cx,cy,r);g.addColorStop(0,'#05080a');g.addColorStop(1,'#0b1210');ctx.beginPath();tileTop(x,z,.5).forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...project(p)));ctx.closePath();ctx.fillStyle=g;ctx.globalAlpha=.8;ctx.fill();ctx.restore();
  },
  // Anything under the floor is hidden by every tile that is still in place.
  underFloor(tiles,except,view,draw){
   ctx.save();ctx.beginPath();ctx.rect(0,0,view.width,view.height);
   for(const[x,z]of tiles){if(except&&except[0]===x&&except[1]===z)continue;tileTop(x,z,.5).forEach(([a,,b],i)=>ctx[i?'lineTo':'moveTo'](...project([a,0,b])));ctx.closePath()}
   ctx.clip('evenodd');draw();ctx.restore();
  },
  shards(x,z,ms,colors,below,front){
   const poses=breakPattern(x,z).shards.map(s=>({s,...shardPose(s,x,z,ms)})).filter(p=>p.depth<-.04===below&&p.s.middle[1]>0===front&&p.depth>-7).sort((a,b)=>a.s.middle[1]-b.s.middle[1]);
   for(const{top,bottom,depth}of poses){ctx.save();ctx.globalAlpha=clamp(1+(depth+2)/4);
    const facing=ps=>{let sum=0;ps.forEach((p,i)=>{const[a,b]=project(p),[c,d]=project(ps[(i+1)%ps.length]);sum+=a*d-c*b});return sum};
    top.forEach((p,i)=>{const j=(i+1)%top.length;polygon([p,top[j],bottom[j],bottom[i]],colors.side,colors.side,.6)});
    const up=facing(top)>0;polygon(up?top:bottom,up?colors.top:colors.side);if(up)polygon(top,colors.wash,colors.edge,1);ctx.restore()}
  },
  // Idle tiles show a few fine cracks; stress lights up the whole pattern.
  cracks(x,z,grow,color,{alpha=1,glow=0,only=null}={}){
   const{rays}=breakPattern(x,z),spot=([u,v])=>project([x+u,.03,z+v]),part=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
   ctx.save();ctx.strokeStyle=color;ctx.lineCap='round';ctx.lineJoin='round';ctx.globalAlpha=alpha;ctx.lineWidth=Math.max(1.3,getScale()*.035)*(1+glow*.7);if(glow){ctx.shadowColor=color;ctx.shadowBlur=12*glow}
   const stroke=(from,...points)=>{ctx.beginPath();ctx.moveTo(...spot(from));for(const p of points)ctx.lineTo(...spot(p));ctx.stroke()};
   rays.forEach(([a,b,c],i)=>{if(only&&!only.includes(i))return;const g=clamp(grow*1.25-(i%3)*.12);if(g<=0)return;if(g<=.5)stroke(a,part(a,b,g*2));else stroke(a,b,part(b,c,g*2-1))});
   if(!only)rays.forEach(([,b],i)=>{const g=clamp(grow*2-1);if(g>0)stroke(b,part(b,rays[(i+1)%rays.length][1],g))});
   ctx.restore();
  },
  shatterGlow(a,x,z,ms){
   const heat=ms<SPLIT_MS?clamp(ms/SPLIT_MS)**2:Math.max(0,1-(ms-SPLIT_MS)/520);
   cue(a,'split',ms>=SPLIT_MS,()=>{
    dust(x,z,14,'#d8b48a',{out:1.6,size:.26,life:.75});sparks(x,z,'#ffb765',12,{up:2.7,out:1.5,life:.6,size:.09,g:7});this.wave(x,z,'#ffb765',{life:.5,reach:2.6,strength:.34});
    for(let i=0;i<16;i++){const q=Math.random()*Math.PI*2;add({kind:'chip',x:x+Math.cos(q)*.4,y:.06,z:z+Math.sin(q)*.4,vx:Math.cos(q)*(.4+Math.random()*1.1),vy:1.6+Math.random()*2.2,vz:Math.sin(q)*(.3+Math.random()*.7),g:8.5,life:.45+Math.random()*.3,size:.035+Math.random()*.05,spin:(Math.random()-.5)*22,color:i%3?'#a98c66':'#e3b87e'})}
   });
   additive(()=>{floorGlow(x,z,1.15,'#ff9d3c',heat*.9);beam(x,z,'#ffb04a',heat*.6,1.15,1.5)});
  },
  exitUnder(a,t,color){
   const g=a.at;cue(a,'open',true,()=>{this.wave(g[0],g[1],color,{life:.9,reach:6,strength:.6});sparks(g[0],g[1],color,20,{up:3.6,out:1.3,life:.9})});
   additive(()=>{const k=Math.sin(clamp(t*1.05)*Math.PI);floorGlow(g[0],g[1],1.7,color,k*.8);beam(g[0],g[1],color,k*.9,1.15,5.2)});
  },
  exitOver(a,t,color){additive(()=>{for(let i=0;i<4;i++){const k=clamp(t*1.5-i*.13);if(k>0&&k<1)floorRing(a.at[0],a.at[1],.62+.12*Math.sin(k*3),color,Math.sin(k*Math.PI)*.8,2,k*2.4)}})},
 };
}

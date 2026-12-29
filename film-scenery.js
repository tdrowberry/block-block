// Painted sets for the story. Each place is a stack of still layers, painted
// once and kept, with live details (water, fire, birds, light) drawn on top.
import {clamp,mix} from './film-motion.js';
const TAU=Math.PI*2,LEFT=-90,WIDE=1000,HIGH=450;
export const GROUND=338;
export function dice(seed){let s=seed;return()=>{s=s*16807%2147483647;return s/2147483647}}
export function shape(c,points,fill,stroke,width=2){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke()}}
export function oval(c,x,y,rx,ry,fill){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,TAU);c.fill()}
export function line(c,x1,y1,x2,y2,color,width=3){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
export function fade(c,x1,y1,x2,y2,...stops){const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
export function glow(c,x,y,r,color,alpha=1){if(alpha<=0||r<=0)return;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(.35,color+'77');g.addColorStop(1,color+'00');c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
const box=(c,x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};

/* ---------- building blocks ---------- */
function ridge(c,y,height,seed,top,bottom,rough=0){
 const r=dice(seed),a=r()*TAU,b=r()*TAU,d=r()*TAU,at=x=>y-height*(.5+.3*Math.sin(x/170+a)+.2*Math.sin(x/83+b)+rough*Math.sin(x/29+d));
 c.beginPath();c.moveTo(LEFT,HIGH);for(let x=LEFT;x<=LEFT+WIDE;x+=8)c.lineTo(x,at(x));c.lineTo(LEFT+WIDE,HIGH);c.closePath();c.fillStyle=fade(c,0,y-height,0,y+90,top,bottom);c.fill();return at;
}
// The whole world is built from simple shapes, trees included.
function tree(c,x,y,size,kind,color,dark){
 box(c,x-size*.06,y-size*.42,size*.12,size*.44,'#7a6550');
 if(kind===0){oval(c,x,y-size*.72,size*.36,size*.4,color);c.save();c.beginPath();c.ellipse(x,y-size*.72,size*.36,size*.4,0,0,TAU);c.clip();oval(c,x+size*.2,y-size*.56,size*.36,size*.42,dark);c.restore()}
 else if(kind===1)for(let i=0;i<3;i++){const w=size*(.38-.08*i),b=y-size*(.26+.24*i);shape(c,[[x-w,b],[x+w,b],[x,b-size*.42]],color);shape(c,[[x,b],[x+w,b],[x,b-size*.42]],dark)}
 else{box(c,x-size*.3,y-size*1.02,size*.6,size*.62,color);box(c,x+size*.02,y-size*1.02,size*.28,size*.62,dark)}
}
function forest(c,at,seed,count,size,color,dark,spread=.5){const r=dice(seed);for(let i=0;i<count;i++){const x=LEFT+(i+r())*WIDE/count;tree(c,x,at(x)+4,size*(1-spread/2+r()*spread),Math.floor(r()*3),color,dark)}}
function path(c,{top='#a4b892',edge='#c8d6b0',side='#5b7565',soil='#77a06f',deep='#4b6f57'}={}){
 c.fillStyle=fade(c,0,322,0,HIGH,soil,soil,mixed(soil,deep),deep);c.fillRect(LEFT,322,WIDE,HIGH-322);const r=dice(44);for(let i=0;i<34;i++)oval(c,LEFT+r()*WIDE,392+r()*54,9+r()*16,2+r()*2.4,'#ffffff0d');
 c.fillStyle=side;c.globalAlpha=.35;c.fillRect(LEFT,332,WIDE,36);c.globalAlpha=1;c.fillStyle=edge;c.globalAlpha=.5;c.fillRect(LEFT,332,WIDE,34);c.globalAlpha=1;
 for(let x=LEFT-20,i=0;x<LEFT+WIDE;x+=110,i++){
  shape(c,[[x+3,332],[x+101,332],[x+119,366],[x-13,366]],fade(c,0,332,0,366,top,edge),'#ffffff2e',1.5);
  shape(c,[[x+14,336],[x+92,336],[x+104,362],[x+2,362]],null,'#ffffff24',1.5);
  shape(c,[[x-13,367],[x+119,367],[x+119,381],[x-13,381]],side);box(c,x-13,367,132,2.5,'#ffffff1c');
 }
}
function mixed(a,b){const n=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),p=n(a),q=n(b);return`rgb(${p.map((v,i)=>Math.round((v+q[i])/2)).join()})`}
function grass(c,seed,y,count,color,height=9){const r=dice(seed);c.strokeStyle=color;c.lineWidth=2;c.lineCap='round';for(let i=0;i<count;i++){const x=LEFT+r()*WIDE,h=height*(.6+r()*.8),b=y+r()*5;c.beginPath();c.moveTo(x,b);c.quadraticCurveTo(x+1,b-h*.6,x+(r()-.5)*8,b-h);c.stroke()}}
export function flower(c,x,y,h,hue,t,size=1){
 const lean=Math.sin(t*1.1+x*.05)*h*.07,tx=x+lean,ty=y-h;c.strokeStyle='#4f7a55';c.lineWidth=2.6*size;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x,y-h*.6,tx,ty);c.stroke();
 oval(c,x+5*size,y-h*.42,7*size,2.8*size,'#679263');for(let i=0;i<5;i++){const a=i*TAU/5+lean*.05;oval(c,tx+Math.cos(a)*6.5*size,ty+Math.sin(a)*6.5*size,5*size,5*size,hue)}oval(c,tx,ty,4*size,4*size,'#f8e6a8');
}
function clouds(c,t,color,alpha=.75,seed=4){const r=dice(seed);c.save();c.fillStyle=color;for(let i=0;i<5;i++){const s=.6+r()*.8,y=44+r()*95,x=((r()*1300+t*(3+r()*4))%1300)-200;c.globalAlpha=alpha*(.45+r()*.45);c.beginPath();for(const[dx,dy,w,h]of[[0,0,58,15],[-22,-8,26,17],[12,-15,31,24],[36,-5,22,14]]){c.moveTo(x+dx*s+w*s,y+dy*s);c.ellipse(x+dx*s,y+dy*s,w*s,h*s,0,0,TAU)}c.fill()}c.restore()}
function birds(c,t,color,seed,count=3){const r=dice(seed);c.save();c.strokeStyle=color;c.lineWidth=2;c.lineCap='round';for(let i=0;i<count;i++){const x=((r()*900+t*(16+r()*8))%1100)-120,y=70+r()*70+Math.sin(t*.8+i)*7,s=6+r()*4,flap=Math.sin(t*6+i*2)*s*.55;c.beginPath();c.moveTo(x-s,y-flap);c.quadraticCurveTo(x-s*.4,y-s*.2,x,y+2);c.quadraticCurveTo(x+s*.4,y-s*.2,x+s,y-flap);c.stroke()}c.restore()}
function stars(c,t,seed,count=46){const r=dice(seed);c.save();c.fillStyle='#fffdf0';for(let i=0;i<count;i++){const x=LEFT+r()*WIDE,y=8+r()*165,s=.7+r()*1.5;c.globalAlpha=.55+.45*Math.sin(t*(1+r()*2)+i);c.beginPath();c.arc(x,y,s,0,TAU);c.fill()}c.restore();
 const q=t%9;if(q<.9){const p=q/.9,x=mix(180,470,p),y=mix(28,112,p);c.save();c.globalAlpha=Math.sin(p*Math.PI);c.strokeStyle=fade(c,x-70,y-20,x,y,'#ffffff00','#ffffff');c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(x-70,y-20);c.lineTo(x,y);c.stroke();c.restore()}}
function moon(c,x,y,r){glow(c,x,y,r*3.4,'#cfe0ff',.6);oval(c,x,y,r,r,'#fdf7dd');c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();for(const[a,b,s]of[[-.3,-.25,.2],[.28,.1,.26],[-.12,.42,.15],[.42,-.42,.12]])oval(c,x+a*r,y+b*r,s*r,s*r,'#e8dfbd');c.restore()}
function sun(c,x,y,r,core='#fff6d2',halo='#ffe9a6'){glow(c,x,y,r*4.2,halo,.75);oval(c,x,y,r,r,core)}
function rays(c,t,x,y,color='#fff3c4',alpha=.09){c.save();c.globalCompositeOperation='lighter';c.translate(x,y);c.rotate(Math.sin(t*.07)*.09);for(let i=0;i<7;i++){const a=.9+i*.25,w=.035+.018*Math.sin(t*.4+i*2);c.globalAlpha=alpha*(.6+.4*Math.sin(t*.5+i*1.7));c.fillStyle=fade(c,0,0,Math.cos(a)*560,Math.sin(a)*560,color,'#ffffff00');c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-w)*620,Math.sin(a-w)*620);c.lineTo(Math.cos(a+w)*620,Math.sin(a+w)*620);c.fill()}c.restore()}
function motes(c,t,seed,count,color,{y0=120,y1=400,size=2.4,rise=6,sway=22}={}){const r=dice(seed);c.save();c.fillStyle=color;for(let i=0;i<count;i++){const span=y1-y0,y=y1-((r()*span+t*rise*(.5+r()))%span),x=LEFT+r()*WIDE+Math.sin(t*.5+i*1.9)*sway;c.globalAlpha=Math.sin((y1-y)/span*Math.PI)*(.35+.45*Math.sin(t*1.3+i)**2);c.beginPath();c.arc(x,y,size*(.5+r()*.8),0,TAU);c.fill()}c.restore()}
function fireflies(c,t,seed,count){const r=dice(seed);for(let i=0;i<count;i++){const x=r()*820+Math.sin(t*.45+i*2)*34,y=205+r()*150+Math.cos(t*.6+i)*15;glow(c,x,y,13,'#ffe98a',clamp(.5+.6*Math.sin(t*1.5+i*2.3)))}}
function butterfly(c,t,i,color){const x=((i*330+t*(17+i*3))%1000)-90,y=218+i*21+Math.sin(t*1.7+i)*24,w=Math.abs(Math.sin(t*9+i))*5+3.5;c.save();c.translate(x,y);c.rotate(.3);oval(c,-w*.6,-2,w,6,color);oval(c,w*.6,-2,w,6,color);line(c,0,-6,0,5,'#5c5346',1.6);c.restore()}
// Loose shapes close to the lens add depth at the bottom corners.
function foreground(c,t,color,seed=3){const r=dice(seed);c.save();c.fillStyle=color;for(let i=0;i<22;i++){const side=i%2,x=side?800+38-r()*175:-38+r()*175,h=44+r()*82*(1-Math.abs(x-(side?838:-38))/230),lean=Math.sin(t*.9+i)*5+(side?-1:1)*(6+r()*14);c.beginPath();c.moveTo(x-7,460);c.quadraticCurveTo(x-3,450-h*.5,x+lean,450-h);c.quadraticCurveTo(x+6,450-h*.45,x+8,460);c.fill()}c.restore()}

function house(c){
 // Chimney, gable, walls, then the small things that make it theirs.
 box(c,206,74,24,54,'#a8786a');box(c,202,70,32,8,'#8c6055');
 box(c,52,158,206,176,fade(c,0,158,0,334,'#f0dcae','#dcc290'));box(c,52,158,206,10,'#00000014');box(c,52,322,206,12,'#a99c7e');
 shape(c,[[30,166],[155,62],[280,166]],fade(c,0,62,0,166,'#b98070','#96604f'),'#e9bf9c',3);for(let i=1;i<5;i++)line(c,155-i*25,62+i*21,155+i*25,62+i*21,'#00000012',2);
 oval(c,155,126,15,15,'#f7e6b8');line(c,155,111,155,141,'#a77f5c',2);line(c,140,126,170,126,'#a77f5c',2);
 c.fillStyle='#5f7f69';c.beginPath();c.moveTo(126,334);c.lineTo(126,244);c.quadraticCurveTo(155,216,184,244);c.lineTo(184,334);c.fill();c.strokeStyle='#e8d4a5';c.lineWidth=4;c.stroke();oval(c,174,288,3.4,3.4,'#f3d48c');box(c,116,331,78,7,'#bfb291');
 for(const x of [72,202]){box(c,x-3,198,44,48,'#a77f5c');box(c,x,201,38,42,'#fbeeba');line(c,x+19,201,x+19,243,'#a77f5c',2.5);line(c,x,222,x+38,222,'#a77f5c',2.5);box(c,x-5,246,48,8,'#8d6a4c');for(let i=0;i<4;i++)oval(c,x+2+i*12,244,5,5,['#e59a94','#f3cf7c','#e59a94','#c8a3dc'][i])}
}
const windowsLit=(c,t)=>{const f=.9+.1*Math.sin(t*2.3);for(const x of [91,221])glow(c,x,222,74,'#ffc65e',.7*f);glow(c,155,126,34,'#ffc65e',.5);glow(c,155,250,60,'#ffb64a',.35)};
function smoke(c,t){for(let i=0;i<6;i++){const k=(t*.16+i/6)%1;c.globalAlpha=(1-k)*.4;oval(c,218+Math.sin(t*.6+i)*7*k+k*34,66-k*66,6+k*15,5+k*12,'#f4efe2')}c.globalAlpha=1}
function fence(c,x0,x1,color,shade){for(let x=x0;x<x1;x+=26){shape(c,[[x,330],[x,292],[x+6,284],[x+12,292],[x+12,330]],color,shade,1)}box(c,x0-4,300,x1-x0+4,6,color);box(c,x0-4,316,x1-x0+4,6,color)}

export function portalRing(c){for(let i=0;i<12;i++){const a=i/12*TAU,x=675+Math.cos(a)*62,y=232+Math.sin(a)*112;c.save();c.translate(x,y);c.rotate(Math.atan2(Math.sin(a)*112,Math.cos(a)*62));box(c,-10,-17,20,34,i%2?'#8d86ae':'#7a739d');box(c,-10,-17,5,34,'#ffffff26');c.restore()}}
// The spinning doorway itself, then (separately) the light it throws around.
export function portalSwirl(c,t,boost=0){
 c.save();c.translate(675,232);c.scale(1,1.9);const g=c.createRadialGradient(0,0,1,0,0,54);g.addColorStop(0,'#fff3ff');g.addColorStop(.22,'#e3c6ff');g.addColorStop(.62,'#8f6fe0');g.addColorStop(1,'#4a3aa6');c.fillStyle=g;c.beginPath();c.arc(0,0,54,0,TAU);c.fill();
 c.lineCap='round';for(let arm=0;arm<5;arm++){c.strokeStyle=['#ffffff','#ffc9f2','#b9d2ff'][arm%3];for(let i=0;i<26;i++){const k=i/26,a=n=>arm*TAU/5+n*4.6-t*1.3-boost*2.4,q=(i+1)/26,r=4+k*47,e=4+q*47;c.globalAlpha=(1-k)*.75+.08;c.lineWidth=1+k*3;c.beginPath();c.moveTo(Math.cos(a(k))*r,Math.sin(a(k))*r);c.lineTo(Math.cos(a(q))*e,Math.sin(a(q))*e);c.stroke()}}
 c.restore();
}
export function portalLight(c,t,boost=0){
 c.save();c.translate(675,232);glow(c,0,0,170+boost*110,'#a98bff',.3+.05*Math.sin(t*2)+boost*.32);glow(c,0,0,60+boost*75,'#ffffff',.12+boost*.4);
 for(let i=0;i<22;i++){const k=(t*.2+boost*.35+i/22)%1,a=i*2.4+t*.6,r=1-k;glow(c,Math.cos(a)*r*125,Math.sin(a)*r*155,7+boost*5,i%3?'#d9bfff':'#ffffff',Math.sin(k*Math.PI)*.9)}
 c.restore();c.save();c.globalAlpha=.32+boost*.3;c.scale(1,.2);glow(c,675,1755,170+boost*160,'#b89aff',1);c.restore();
}

/* ---------- places ---------- */
const skies={
 day:{home:['#8fc4d8','#cfe4c9','#f4e8c1'],shore:['#77bfd4','#b9e2d8','#f2ecc8'],garden:['#93cbd0','#cfe6bd','#f3f0c6'],bridge:['#86bccb','#c4e0d3','#f0eccb'],hills:['#7fb9d3','#c2e0cf','#f3efca'],portal:['#4a4583','#8d7bbd','#dcb8d4'],stepping:['#8cc3cc','#cce4d6','#eff0d2'],picnic:['#8dc6d4','#d6e7bd','#fae9b4'],ribbon:['#76b3d6','#bfdfe0','#f5efce']},
 dawn:['#7f9fcb','#e9bfb4','#fbe2b6'],dusk:['#5f64a4','#dd8f8d','#fbcf93'],night:['#26386f','#4460a0','#8199c4'],
};
const tints={dawn:'#ffeadd',dusk:'#ffdcc8',night:'#aab8ee',fire:'#ffdfbf'};
const greens={far:['#a8c9b4','#8fb79d'],mid:['#86ad84','#6a946f'],near:['#6f9a6c','#557f5c']};
function land(c,layer,seed,trees=8){
 if(layer==='far'){ridge(c,262,150,seed,'#a9c8c8','#a9cbb4',.02);ridge(c,284,104,seed+3,...greens.far)}
 if(layer==='mid'){const at=ridge(c,318,82,seed+7,...greens.mid);forest(c,at,seed+11,trees,64,'#7fa877','#6b9468')}
}
const places={
 home:{
  far:c=>land(c,'far',21),mid:c=>land(c,'mid',21,7),
  ground(c){path(c);fence(c,292,800,'#efe6cb','#c9bd9c');house(c);tree(c,742,332,172,0,'#84ae74','#6d9863');grass(c,5,330,70,'#7ba26f')},
  live(c,t,light){smoke(c,t);for(let i=0;i<9;i++)flower(c,306+i*47,331,16+i%3*7,['#e9a79b','#f4d589','#c9a8dc'][i%3],t,.7);if(light==='day')for(let i=0;i<2;i++)butterfly(c,t,i,['#f6d27a','#e8a6a0'][i])},
  lights:(c,t,light)=>{if(light!=='day')windowsLit(c,t);if(light==='night')fireflies(c,t,8,7)},
 },
 den:{
  indoor:true,
  far(c){
   c.fillStyle=fade(c,0,0,0,330,'#8a5f52','#a87860');c.fillRect(LEFT,0,WIDE,HIGH);for(let x=LEFT;x<LEFT+WIDE;x+=44)box(c,x,0,20,300,'#ffffff0b');
   box(c,LEFT,262,WIDE,70,'#7b5244');box(c,LEFT,258,WIDE,7,'#b98a6c');for(let x=LEFT+10;x<LEFT+WIDE;x+=74)c.strokeStyle='#ffffff14',c.lineWidth=2,c.strokeRect(x,274,56,44);
   // Night outside, a family portrait, and plenty of books.
   box(c,528,72,136,132,'#5d3c31');box(c,536,80,120,116,fade(c,0,80,0,196,'#24386f','#5c78b4'));const r=dice(6);for(let i=0;i<20;i++)oval(c,540+r()*112,84+r()*70,.8+r(),.8+r(),'#fff6d8');oval(c,624,108,13,13,'#fdf3cf');line(c,596,80,596,196,'#5d3c31',5);line(c,536,138,656,138,'#5d3c31',5);
   shape(c,[[514,62],[548,62],[534,206],[510,214]],'#c9796a');shape(c,[[678,62],[644,62],[658,206],[682,214]],'#c9796a');box(c,504,56,184,9,'#7d5544');
   box(c,356,86,92,74,'#d9ac6c');box(c,363,93,78,60,'#f6ead0');box(c,378,108,17,38,'#a5bd72');box(c,378,103,17,9,'#d5e6a8');shape(c,[[402,146],[430,146],[416,121]],'#e9c68b');c.fillStyle='#df9d95';c.beginPath();c.arc(397,100,3,0,TAU);c.arc(402,100,3,0,TAU);c.fill();
   box(c,716,96,110,236,'#6b4538');for(let s=0;s<4;s++){box(c,722,104+s*56,98,46,'#4d3129');let x=725;while(x<812){const w=6+r()*8,h=26+r()*16;box(c,x,150+s*56-h,w,h,['#a5bd72','#d8a06a','#c9796a','#8ba7b8','#e0c68e'][Math.floor(r()*5)]);x+=w+1.5}}
  },
  ground(c){
   c.fillStyle=fade(c,0,326,0,HIGH,'#a9744f','#7b4f38');c.fillRect(LEFT,326,WIDE,130);for(let y=342;y<450;y+=22)line(c,LEFT,y,LEFT+WIDE,y,'#0000001f',2);const r=dice(9);for(let i=0;i<30;i++){const y=342+Math.floor(r()*5)*22,x=LEFT+r()*WIDE;line(c,x,y,x,y+22,'#0000001a',2)}
   oval(c,410,366,262,32,'#b9604f');oval(c,410,366,238,27,'#e3bb84');oval(c,410,366,206,22,'#8fa66c');
   box(c,92,110,150,222,'#9b6a58');for(let y=0;y<11;y++)for(let x=0;x<5;x++)c.strokeStyle='#00000018',c.lineWidth=1.5,c.strokeRect(92+x*32-(y%2)*16,110+y*20,32,20);box(c,78,196,178,14,'#6b4233');box(c,120,232,94,100,'#2b1a18');shape(c,[[118,332],[216,332],[226,344],[108,344]],'#6f5148');
   box(c,96,168,9,28,'#f6ecd2');box(c,226,174,9,22,'#f6ecd2');oval(c,150,186,12,10,'#8fa66c');oval(c,176,188,9,8,'#d9a86c');
  },
  live(c,t){
   for(let i=0;i<7;i++){const x=137+i*10,h=26+15*Math.sin(t*5+i*1.7)+9*Math.sin(t*8.3+i*.8);for(const[w,k,color]of[[11,1,'#f0813c'],[7,.68,'#ffb84d'],[4,.4,'#fff0b0']]){c.fillStyle=color;c.beginPath();c.moveTo(x-w,326);c.quadraticCurveTo(x-w*.8,326-h*k*.6,x+Math.sin(t*6+i)*3,326-h*k-8*k);c.quadraticCurveTo(x+w*.8,326-h*k*.6,x+w,326);c.fill()}}
   line(c,134,328,200,323,'#6b4431',9);line(c,136,322,198,329,'#7d5139',8);
   // Snack time: cookies and something warm.
   oval(c,604,342,56,9,'#00000030');box(c,598,300,12,40,'#6b4538');oval(c,604,300,58,12,'#c58f62');oval(c,604,297,55,10,'#dba877');oval(c,586,294,24,6,'#f3ead6');for(const[x,y]of[[578,291],[590,290],[584,286]]){oval(c,x,y,8,4.4,'#c98d4e');oval(c,x-2,y-1,1.3,1,'#6b4330');oval(c,x+3,y,1.3,1,'#6b4330')}
   box(c,622,278,17,18,'#8ba7b8');c.strokeStyle='#8ba7b8';c.lineWidth=3;c.beginPath();c.arc(641,287,5,-1.4,1.4);c.stroke();c.strokeStyle='#ffffff66';c.lineWidth=2;for(let i=0;i<2;i++){c.beginPath();for(let k=0;k<=8;k++)c[k?'lineTo':'moveTo'](627+i*7+Math.sin(t*2+k*.8+i)*2.4,274-k*3);c.stroke()}
  },
  lights(c,t){const f=.82+.1*Math.sin(t*7)+.08*Math.sin(t*12.7);glow(c,167,300,290*f,'#ff9a45',.5*f);glow(c,100,164,28,'#ffd88a',.8*f);glow(c,230,170,28,'#ffd88a',.8*f);for(let i=0;i<7;i++){const k=(t*.4+i/7)%1;glow(c,150+i*6+Math.sin(t*2+i)*7,316-k*120,5,'#ffb65c',(1-k)*.9)}glow(c,612,120,120,'#8fb0ff',.13)},
 },
 shore:{
  far(c){c.fillStyle=fade(c,0,214,0,340,'#5fb1c2','#9ad9cf');c.fillRect(LEFT,214,WIDE,HIGH);shape(c,[[LEFT,216],[-20,190],[60,178],[130,204],[190,216]],'#9fc3b4');shape(c,[[640,216],[700,196],[770,186],[860,200],[910,216]],'#a9c9b8')},
  mid:()=>{},
  ground(c){
   c.beginPath();c.moveTo(LEFT,HIGH);c.lineTo(LEFT,322);for(let x=LEFT;x<=LEFT+WIDE;x+=20)c.lineTo(x,321+Math.sin(x/70)*4);c.lineTo(LEFT+WIDE,HIGH);c.fillStyle=fade(c,0,316,0,HIGH,'#f3e3b8','#d7bd85');c.fill();
   const r=dice(12);for(let i=0;i<120;i++)oval(c,LEFT+r()*WIDE,330+r()*118,1.6,1,'#b89a6433');for(let x=LEFT-20,i=0;x<LEFT+WIDE;x+=88,i++)oval(c,x+44,354+i%2*5,34,8,'#c9b07b55');
   for(const[x,y]of[[96,410],[700,418],[560,428]]){c.save();c.translate(x,y);c.scale(1,.6);c.fillStyle='#e7a08a';c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10-.3,q=i%2?5:13;c[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}c.fill();c.restore()}
   for(const[x,y]of[[210,424],[640,404]]){c.fillStyle='#f8efe0';c.beginPath();c.arc(x,y,9,Math.PI,0);c.fill();for(let i=-2;i<3;i++)line(c,x,y,x+i*3.6,y-7,'#d9b9a4',1.2)}
  },
  live(c,t){
   // A palm leaning toward the water.
   c.strokeStyle='#9c7a58';c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(728,336);c.quadraticCurveTo(742,240,704,166);c.stroke();for(let i=0;i<6;i++){const a=-2.9+i*.54,x=704+Math.cos(a)*74,y=160+Math.sin(a)*42+26;c.fillStyle=i%2?'#6f9e6c':'#82b07a';c.beginPath();c.moveTo(704,162);c.quadraticCurveTo((704+x)/2,Math.min(162,y)-34,x,y);c.quadraticCurveTo((704+x)/2+4,Math.min(162,y)-12,704,168);c.fill()}oval(c,699,172,6,6,'#8a6446');oval(c,710,174,6,6,'#8a6446');
   for(let i=0;i<3;i++){const x=((i*330+t*22)%1100)-140,y=112+i*19+Math.sin(t+i)*8,f=Math.sin(t*4+i)*6;c.strokeStyle='#fffdf4';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(x-13,y-f);c.quadraticCurveTo(x-6,y-6,x,y);c.quadraticCurveTo(x+6,y-6,x+13,y-f);c.stroke()}},
  water(c,t){
   const bx=250+Math.sin(t*.1)*70,by=228+Math.sin(t*1.2)*2;c.save();c.translate(bx,by);c.rotate(Math.sin(t*1.1)*.04);shape(c,[[-20,0],[20,0],[13,9],[-13,9]],'#a56b55');shape(c,[[1,-3],[1,-34],[19,-5]],'#fbf3df');shape(c,[[-2,-3],[-2,-27],[-14,-5]],'#ecc58f');c.restore();
   for(let row=0;row<6;row++){const y=232+row*15+row*row*.7;c.strokeStyle=row%2?'#d9f3ea':'#bfe6e0';c.globalAlpha=.28+row*.06;c.lineWidth=1.4+row*.35;c.beginPath();for(let x=LEFT;x<LEFT+WIDE;x+=9){const w=Math.sin(x/(26+row*5)+t*(.9+row*.12)+row*2)*(1.5+row*.7);Math.sin(x/71+row*4+t*.25)>-.1?c.lineTo(x,y+w):c.moveTo(x,y+w)}c.stroke()}
   c.globalAlpha=.8;const r=dice(31);for(let i=0;i<26;i++){const k=Math.sin(t*2.4+i*3.1);if(k>.35)oval(c,430+(r()-.5)*(r()*520),226+r()*84,2.8*k,1,'#fffbe0');else r()}c.globalAlpha=1;
  },
  foam(c,t){const reach=324+Math.sin(t*.7)*5;c.fillStyle='#ffffffbb';c.beginPath();for(let x=LEFT;x<=LEFT+WIDE;x+=12)c.lineTo(x,reach+Math.sin(x/47+t*.9)*3.4);for(let x=LEFT+WIDE;x>=LEFT;x-=12)c.lineTo(x,reach-6+Math.sin(x/39+t*.8)*3);c.fill();c.fillStyle='#9ad9cf';c.beginPath();c.moveTo(LEFT,reach-24);for(let x=LEFT;x<=LEFT+WIDE;x+=12)c.lineTo(x,reach-5+Math.sin(x/39+t*.8)*3);c.lineTo(LEFT+WIDE,reach-24);c.fill()},
 },
 garden:{
  far:c=>land(c,'far',54),
  mid(c){land(c,'mid',54,5);for(let x=LEFT;x<LEFT+WIDE;x+=58)oval(c,x+20,320,42,34,x%116?'#779f6c':'#6c9564')},
  ground(c){path(c);for(let x=LEFT;x<LEFT+WIDE;x+=40)oval(c,x,330,30,17,x%80?'#6a955f':'#5f8a58');
   c.strokeStyle='#f3ead2';c.lineWidth=7;c.beginPath();c.moveTo(700,334);c.lineTo(700,212);c.arc(745,212,45,Math.PI,0);c.lineTo(790,334);c.stroke();c.lineWidth=2.5;for(let i=0;i<5;i++)line(c,700,326-i*26,790,326-i*26,'#f3ead288',2.5);const r=dice(77);for(let i=0;i<44;i++){const a=r(),x=a<.5?700+(r()-.5)*14:745+Math.cos(Math.PI+r()*Math.PI)*45,y=a<.5?220+r()*110:212-Math.abs(Math.sin(r()*3))*46;oval(c,x,y,5+r()*3,5+r()*3,['#e9938f','#7da36c','#f2b8a8','#6f9762'][i%4])}},
  live(c,t){const hues=['#ea9e93','#f5d684','#c4a4dd','#f7efe0','#f0b777'];for(let i=0;i<23;i++)flower(c,-60+i*33,334,26+(i*37)%62,hues[i%5],t,.85+(i%3)*.12);for(let i=0;i<3;i++)butterfly(c,t,i,['#f6d27a','#e8a6a0','#b9c8ee'][i])},
  front(c,t){for(let i=0;i<13;i++)flower(c,-50+i*72,438+i%3*7,26+i%4*6,['#e6a094','#f0d98f','#cbb0de'][i%3],t+i,1.15)},
  air:(c,t)=>motes(c,t,15,16,'#fff4d0',{rise:9}),
 },
 bridge:{
  far(c){land(c,'far',90);c.beginPath();c.moveTo(410,310);c.bezierCurveTo(446,250,440,176,496,160);c.bezierCurveTo(540,146,580,158,602,186);c.bezierCurveTo(632,226,640,270,676,310);c.fillStyle=fade(c,430,0,660,0,'#9dbcab','#86a596','#77978a');c.fill();c.fillStyle=fade(c,0,164,0,300,'#dff3f3','#a8d6da');c.beginPath();c.moveTo(512,163);c.quadraticCurveTo(536,157,560,166);c.lineTo(570,302);c.lineTo(500,302);c.fill()},
  mid(c){const at=ridge(c,322,84,33,...greens.mid);forest(c,at,8,8,70,'#7ba577','#668f66')},
  ground(c){path(c);c.clearRect(222,322,376,HIGH);c.fillStyle=fade(c,0,322,0,HIGH,'#64a9b4','#3f8294');c.fillRect(222,322,376,HIGH);
   shape(c,[[LEFT,322],[214,322],[236,372],[222,HIGH],[LEFT,HIGH]],null);shape(c,[[222,332],[246,366],[232,410],[250,HIGH],[222,HIGH]],'#6d7d6b');shape(c,[[598,332],[574,366],[590,410],[570,HIGH],[598,HIGH]],'#5e6f60');
   for(let x=214;x<606;x+=25){shape(c,[[x+3,334],[x+25,334],[x+27,364],[x-1,364]],x%50?'#c99e6b':'#bc9160','#8b6443',1.5);box(c,x-1,364,28,6,'#7f5b3e')}
   rail(c,284,'#a98058')},
  live(c,t){c.strokeStyle='#cdeeee';c.lineCap='round';for(let i=0;i<13;i++){const y=386+(i*29)%60,x=250+((i*97+t*(34+i%4*9))%300);c.globalAlpha=.5*Math.sin((x-250)/300*Math.PI);c.lineWidth=2.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y-3,x+30,y);c.stroke()}c.globalAlpha=1},
  water(c,t){c.save();c.lineCap='round';for(let i=0;i<11;i++){const k=(t*(.5+i%3*.12)+i*.37)%1,x=mix(514+i*4.4,504+i*6,k);c.globalAlpha=.85*Math.sin(k*Math.PI);line(c,x,170+k*112,x,188+k*112,'#ffffff',2.6)}c.restore();for(let i=0;i<7;i++)glow(c,490+i*15,298+Math.sin(t*2+i)*3,24,'#ffffff',.5)},
  rail:c=>rail(c,347,'#c79c6c',368,[0]),
 },
 hills:{
  far:c=>land(c,'far',140),
  mid(c){const at=ridge(c,316,96,152,'#93bb86','#6f9a6c');forest(c,at,19,6,58,'#7ba577','#678f64');
   // The shining path winds away over the hill.
   c.save();c.lineCap='round';for(const[w,color]of[[15,'#f8e9a955'],[7,'#fdf3c6cc']]){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(330,334);c.bezierCurveTo(470,312,420,292,520,286);c.bezierCurveTo(610,280,570,262,642,254);c.stroke()}c.restore();
   shape(c,[[170,262],[204,262],[197,196],[177,196]],'#f1e6cc');shape(c,[[172,198],[202,198],[187,180]],'#b27464');box(c,183,242,9,20,'#8a6650')},
  ground(c){path(c);grass(c,8,331,150,'#79a56a',15);grass(c,18,388,90,'#6f9a6388',12)},
  mill(c,t){c.save();c.translate(187,200);c.rotate(t*.5);for(let i=0;i<4;i++){c.rotate(TAU/4);box(c,-2,0,4,46,'#a98a66');box(c,2,8,11,36,'#fbf4e2')}c.restore()},
  live(c,t){for(let i=0;i<10;i++)flower(c,-50+i*96,333,15+i%3*8,['#f6efdc','#f2cf7c','#e3a49a'][i%3],t,.7)},
  air:(c,t)=>motes(c,t,41,18,'#fffdf2',{rise:12,sway:60}),
 },
 portal:{
  far(c){ridge(c,286,120,61,'#7f77b0','#6d6a9e',.03);for(const[x,y,s]of[[150,150,1],[420,112,.7],[300,196,.55]]){oval(c,x,y,58*s,10*s,'#93a98f');shape(c,[[x-55*s,y+2],[x+55*s,y+2],[x+22*s,y+40*s],[x-6*s,y+56*s],[x-30*s,y+34*s]],'#6a628f');tree(c,x-14*s,y,48*s,1,'#86a98c','#6f9079');tree(c,x+20*s,y,40*s,0,'#8fb394','#789a80')}},
  mid(c){ridge(c,322,66,64,'#5f5c8c','#4f4d79');const r=dice(17);for(let i=0;i<9;i++){const x=20+i*92+r()*30,h=30+r()*46;shape(c,[[x-9,322],[x-12,322-h*.7],[x,322-h],[x+11,322-h*.65],[x+9,322]],'#a392dc');shape(c,[[x,322],[x,322-h],[x+11,322-h*.65],[x+9,322]],'#7f70bd')}},
  ground(c){path(c,{top:'#8f8ab4',edge:'#b3add0',side:'#4f4a75',soil:'#5b5785',deep:'#37345a'});portalRing(c)},
  live:(c,t,light,boost)=>portalSwirl(c,t,boost),lights:(c,t,_,boost)=>{portalLight(c,t,boost);motes(c,t,71,20,'#e9dcff',{rise:14,size:2.8})},
 },
 stepping:{
  far(c){land(c,'far',201)},
  mid(c){const at=ridge(c,274,54,203,...greens.mid);forest(c,at,29,10,48,'#7ba577','#678f64');c.fillStyle=fade(c,0,272,0,HIGH,'#8cc3c1','#4e8f9c');c.fillRect(LEFT,272,WIDE,HIGH);c.globalAlpha=.25;for(let i=0;i<10;i++)oval(c,LEFT+i*105,290,52,20,'#6a946f');c.globalAlpha=1},
  ground(c){for(let x=LEFT,i=0;x<LEFT+WIDE;x+=90,i++){oval(c,x+45,360,46,11,'#2f6b7855');oval(c,x+45,354,41,13,'#6d7f78');oval(c,x+45,348,41,13,fade(c,x,340,x+80,356,'#c4cfb8','#9aac9a'));oval(c,x+38,345,20,4.5,'#dfe6cf88')}
   for(const[x,y]of[[70,404],[180,428],[520,416],[660,432],[742,398]]){c.fillStyle='#5f9a72';c.beginPath();c.moveTo(x,y);c.ellipse(x,y,25,8,0,.35,TAU-.1);c.fill();if(x%4===0){for(let i=0;i<5;i++)oval(c,x+(i-2)*4,y-5-Math.abs(2-i)*-1.4,4,6,'#f4c5c4')}}},
  water(c,t){c.lineCap='round';for(let i=0;i<20;i++){const y=286+(i*41)%160,x=((i*137+t*(6+i%3*4))%1000)-90;c.globalAlpha=.32;line(c,x,y,x+20+i%4*9,y,'#e6f6ee',1.8)}c.globalAlpha=1},
  live(c,t){for(let i=0;i<5;i++){const k=(t*.3+i/5)%1,x=40+i*180;c.globalAlpha=(1-k)*.6;c.strokeStyle='#eefaf2';c.lineWidth=2;c.beginPath();c.ellipse(x,372,44+k*34,11+k*10,0,0,TAU);c.stroke()}c.globalAlpha=1;for(let i=0;i<2;i++){const x=300+i*260+Math.sin(t*.7+i*3)*90,y=250+Math.sin(t*1.3+i)*26;line(c,x-10,y,x+8,y,'#4d8a96',3);for(const s of [-1,1])oval(c,x,y+s*(2+Math.abs(Math.sin(t*22))*5),9,2.6,'#ffffff99')}},
 },
 picnic:{
  far:c=>land(c,'far',260),mid:c=>land(c,'mid',262,6),
  ground(c){path(c);grass(c,28,331,120,'#7ba56a',12);tree(c,738,334,300,0,'#8ab274','#719b61');tree(c,20,334,210,0,'#86ae72','#6d965e');
   shape(c,[[470,394],[716,394],[752,440],[438,440]],'#e9b7a2');c.save();c.beginPath();c.moveTo(470,394);c.lineTo(716,394);c.lineTo(752,440);c.lineTo(438,440);c.clip();for(let i=0;i<9;i++)line(c,470+i*31,394,438+i*40,440,'#f8dfcf',7);for(let i=0;i<3;i++)line(c,430,402+i*15,760,402+i*15,'#f8dfcf99',5);c.restore();
   box(c,508,392,44,26,'#b98553');for(let i=0;i<5;i++)line(c,510+i*10,392,510+i*10,418,'#9a6a3e',2);c.strokeStyle='#9a6a3e';c.lineWidth=4;c.beginPath();c.arc(530,392,20,Math.PI,0);c.stroke();oval(c,612,416,27,8,'#fbf5e6');shape(c,[[596,414],[628,414],[612,397]],'#f2d08d');oval(c,678,420,20,6,'#fbf5e6');for(let i=0;i<4;i++)oval(c,668+i*7,414-i%2*4,5,5,['#d9736b','#e08a6c'][i%2])},
  live(c,t){c.strokeStyle='#fdf6e2';c.lineWidth=2;c.beginPath();for(let i=0;i<=30;i++){const k=i/30;c[i?'lineTo':'moveTo'](mix(60,690,k),118+Math.sin(k*Math.PI)*46)}c.stroke();for(let i=1;i<15;i++){const k=i/15,x=mix(60,690,k),y=118+Math.sin(k*Math.PI)*46,s=Math.sin(t*2+i)*3,color=['#e59a8e','#f2ce7d','#9fc0b2','#c3a5da'][i%4];if(i%3===0)oval(c,x+s,y+11,9,9,color);else if(i%3===1)shape(c,[[x-9,y],[x+9,y],[x+s,y+19]],color);else shape(c,[[x-8,y],[x+8,y],[x+8+s,y+17],[x-8+s,y+17]],color)}},
  air:(c,t)=>motes(c,t,51,12,'#fff3c8',{rise:7}),
 },
 sunset:{
  far(c){ridge(c,268,112,301,'#a77d9b','#a5768d',.02);ridge(c,292,80,305,'#8d6f8f','#7c6582')},
  mid(c){const at=ridge(c,322,72,309,'#6f7a6d','#58685e');forest(c,at,12,9,66,'#647563','#536353')},
  ground(c){path(c,{top:'#b7ab86',edge:'#e3c99a',side:'#5f5a56',soil:'#6e7a58',deep:'#474f44'});grass(c,55,331,140,'#8a8a5a',13)},
  live(c,t){birds(c,t,'#5f4a66',14,5)},lights(c,t){glow(c,560,232,330,'#ffae5e',.36+.03*Math.sin(t))},
  air:(c,t)=>motes(c,t,81,16,'#ffe3a8',{rise:8}),
 },
 moon:{
  far:c=>land(c,'far',340),mid(c){const at=ridge(c,318,82,344,...greens.mid);forest(c,at,63,11,78,'#6f9a76','#5b8465')},
  ground(c){path(c);grass(c,65,331,120,'#74a070',13);line(c,632,334,632,206,'#5d5148',7);line(c,632,212,606,212,'#5d5148',5);box(c,592,214,24,30,'#5d5148');box(c,596,219,16,20,'#ffe7a0')},
  live:()=>{},lights(c,t){glow(c,604,229,105+5*Math.sin(t*3),'#ffcb66',.75);fireflies(c,t,22,16)},
 },
 music:{
  far:c=>land(c,'far',402),mid(c){land(c,'mid',404,8)},
  ground(c){path(c);grass(c,85,331,120,'#7ea674',12)},
  live(c,t){for(let i=0;i<4;i++){c.save();c.globalAlpha=.2;const x=((i*320+t*9)%1250)-220;c.fillStyle=fade(c,0,252+i*17,0,300+i*17,'#ffffff00','#ffffff','#ffffff00');c.beginPath();c.ellipse(x,276+i*17,240,22,0,0,TAU);c.fill();c.restore()}},
  air:(c,t)=>motes(c,t,91,14,'#fff6dd',{rise:6}),
 },
 ribbon:{
  far:c=>land(c,'far',450),mid(c){const at=ridge(c,318,90,452,'#8fb783','#6c9769');forest(c,at,75,6,60,'#7ba577','#678f64')},
  ground(c){path(c);grass(c,95,331,170,'#7ba56a',17)},
  live(c,t){for(let i=0;i<8;i++)flower(c,-30+i*112,333,16+i%3*8,['#f2cf7c','#f6efdc','#e3a49a'][i%3],t*1.8,.7)},
  kite(c,t){const x=250+Math.sin(t*.6)*46,y=92+Math.sin(t*.9)*20;c.save();c.strokeStyle='#ffffffaa';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+110,y+120,x+220,330);c.stroke();c.strokeStyle='#df9488';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let i=0;i<=20;i++)c[i?'lineTo':'moveTo'](x-i*4.6,y+30+i*3.2+Math.sin(t*4-i*.5)*i*.55);c.stroke();c.translate(x,y);c.rotate(.35+Math.sin(t*1.3)*.1);shape(c,[[0,-36],[24,0],[0,38],[-24,0]],'#e9c17c');shape(c,[[0,-36],[24,0],[0,0]],'#a9c47a');shape(c,[[-24,0],[0,0],[0,38]],'#df9488');c.restore()},
  air:(c,t)=>{c.save();c.strokeStyle='#ffffff66';c.lineWidth=2;c.lineCap='round';for(let i=0;i<6;i++){const k=(t*.35+i/6)%1,x=-80+k*960,y=130+i*37;c.globalAlpha=Math.sin(k*Math.PI)*.7;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+34,y-9,x+60,y+8,x+96,y-3);c.stroke()}c.restore()},
 },
};
function rail(c,y,color,base=GROUND+12,ropes=[0,16]){for(let x=226;x<=594;x+=61){box(c,x-4,y-6,8,base-y+6,color);oval(c,x,y-7,5,4,'#e8c79a')}c.strokeStyle='#ecd6ae';c.lineWidth=3.5;for(const dy of ropes){c.beginPath();for(let x=226;x<594;x+=61){c.moveTo(x,y+dy);c.quadraticCurveTo(x+30,y+dy+9,x+61,y+dy)}c.stroke()}}

/* ---------- layers ---------- */
const depth={sky:.08,far:.3,mid:.62,ground:1,front:1.3},density={sky:.6,far:1,mid:1.35,ground:1.65};
const kept=new Map();
function layerSet(place,light){
 const key=`${place}/${light}`;if(kept.has(key)){const set=kept.get(key);kept.delete(key);kept.set(key,set);return set}
 const spec=places[place]??places.garden,set={};
 for(const name of ['sky','far','mid','ground']){
  if(name!=='sky'&&!spec[name])continue;
  const s=document.createElement('canvas'),d=density[name];s.width=WIDE*d;s.height=HIGH*d;const c=s.getContext('2d');c.scale(d,d);c.translate(-LEFT,0);
  if(name==='sky'){const colors=Array.isArray(skies[light])?skies[light]:skies.day[place]??skies.day.garden;c.fillStyle=fade(c,0,0,0,330,...colors);c.fillRect(LEFT,0,WIDE,HIGH);if(!spec.indoor)skyLight(c,place,light)}
  else spec[name](c);
  set[name]=s;
 }
 kept.set(key,set);while(kept.size>3)kept.delete(kept.keys().next().value);return set;
}
function skyLight(c,place,light){
 if(light==='night'){moon(c,place==='moon'?640:660,place==='moon'?96:84,place==='moon'?44:30);return}
 if(place==='portal'){glow(c,420,250,340,'#ffc9e4',.5);return}
 if(light==='dawn')sun(c,600,208,38,'#fff1cf','#ffd9a0');
 else if(light==='dusk')sun(c,place==='sunset'?560:610,place==='sunset'?196:204,place==='sunset'?64:44,'#fff0c4','#ffb86c');
 else sun(c,650,80,36,'#fffdf0','#fff0b8');
}
export function throughLens(c,cam,layer,draw){
 const d=depth[layer],zoom=1+(cam.zoom-1)*(.35+.65*d);
 c.save();c.translate(400,225);c.scale(zoom,zoom);c.translate(-(400+(cam.x-400)*d),-(225+(cam.y-225)*d));draw(c);c.restore();
}
export function drawSet(c,place,light,cam,t,boost=0){
 const spec=places[place]??places.garden,set=layerSet(place,light),put=name=>set[name]&&c.drawImage(set[name],LEFT,0,WIDE,HIGH);
 throughLens(c,cam,'sky',()=>{put('sky');if(spec.indoor)return;if(light==='night'||place==='portal')stars(c,t,5);if(light==='day'&&place!=='portal')rays(c,t,650,80);clouds(c,t,{night:'#7f95cf',dusk:'#ffd9c4',dawn:'#fff0e4'}[light]??(place==='portal'?'#c9b2e6':'#fffdf3'),light==='night'||place==='portal'?.35:.85,place.length+3)});
 throughLens(c,cam,'far',()=>{put('far');if(place==='shore'||place==='bridge')spec.water(c,t);if(light==='day'&&['hills','ribbon','picnic','bridge'].includes(place))birds(c,t,'#4f6f76',place.length*7)});
 throughLens(c,cam,'mid',()=>{put('mid');spec.mill?.(c,t);spec.kite?.(c,t);if(place==='stepping')spec.water(c,t)});
 throughLens(c,cam,'ground',()=>{if(spec.foam){put('ground');spec.foam(c,t)}else put('ground');spec.live?.(c,t,light,boost)});
}
export function drawSetFront(c,place,light,cam,t,boost=0){
 const spec=places[place]??places.garden;
 throughLens(c,cam,'ground',()=>{spec.rail?.(c);spec.front?.(c,t);spec.air?.(c,t)});
 if(!spec.indoor)throughLens(c,cam,'front',()=>foreground(c,t,{portal:'#2b2850d0',shore:'#a98f5fcc',sunset:'#3d4238d0'}[place]??'#2f5341cc',place.length*5));
 if(tints[light]){c.save();c.globalCompositeOperation='multiply';c.fillStyle=tints[light];c.fillRect(0,0,800,450);c.restore()}
 if(spec.lights){c.save();c.globalCompositeOperation='lighter';throughLens(c,cam,'ground',()=>spec.lights(c,t,light,boost));c.restore()}
}
let lens=null;
export function drawVignette(c,strength=1){
 if(!lens){lens=document.createElement('canvas');lens.width=400;lens.height=225;const v=lens.getContext('2d'),g=v.createRadialGradient(200,108,110,200,112,250);g.addColorStop(0,'#0a1a1800');g.addColorStop(1,'#0a1a18a8');v.fillStyle=g;v.fillRect(0,0,400,225)}
 c.save();c.globalAlpha=strength;c.drawImage(lens,0,0,800,450);c.restore();
}

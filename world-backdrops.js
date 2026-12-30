// A quiet, living place behind every board. paintBackdrop draws the still part
// once; driftBackdrop adds a few moving things per frame. Both stay dim and
// low in contrast so the puzzle is always the brightest thing on screen.
// Motion is a pure function of time, so pausing never makes anything jump.
const TAU=Math.PI*2,seed=(i,k=1)=>{const x=Math.sin(i*91.7+k*47.3)*43758.5453;return x-Math.floor(x)},wrap=(n,size)=>((n%size)+size)%size;
const hsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${l}%,${a})`;
function ridge(c,w,h,base,rise,waves,phase,fill){c.fillStyle=fill;c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+12;x+=12)c.lineTo(x,base-rise*(.5+.5*Math.sin(x/w*TAU*waves+phase))*(.75+.25*Math.sin(x/w*TAU*waves*2.7+phase*2)));c.lineTo(w,h);c.fill()}
const disc=(c,x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()};
const leaf=(c,x,y,r,turn,flip,fill)=>{c.save();c.translate(x,y);c.rotate(turn);c.scale(1,.25+.75*Math.abs(Math.cos(flip)));c.fillStyle=fill;c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*.85,r,0);c.quadraticCurveTo(0,r*.85,-r,0);c.fill();c.restore()};
function halo(c,x,y,r,h,s,l,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hsl(h,s,l,a));g.addColorStop(1,hsl(h,s,l,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
// Slow falling or rising specks that wrap around the edges of the screen.
function flock(count,w,h,time,{fall=14,sway=22,wind=0,size=[4,8]},draw){for(let i=0;i<count;i++){const pace=.6+.8*seed(i,2),r=size[0]+(size[1]-size[0])*seed(i,3),x=wrap(seed(i)*w+wind*pace*time/1000+Math.sin(time/1000*(.35+.3*seed(i,5))+i*2)*sway,w+60)-30,y=wrap(seed(i,4)*(h+60)+fall*pace*time/1000,h+60)-30;draw(x,y,r,i,time/1000*(.5+seed(i,6))+i)}}

const places={
 Moss:{
  still(c,w,h){for(let i=0;i<4;i++){const x=w*(.12+i*.24);c.save();c.globalAlpha=.05;c.fillStyle='#e9f7c4';c.beginPath();c.moveTo(x,-10);c.lineTo(x+w*.07,-10);c.lineTo(x+w*.07-h*.24,h*.86);c.lineTo(x-w*.10-h*.24,h*.86);c.fill();c.restore()}
   ridge(c,w,h,h*.86,h*.10,1.4,1,hsl(152,26,16,.75));ridge(c,w,h,h*.95,h*.09,2.1,3.2,hsl(150,28,12,.95));
   for(let i=0;i<w/16;i++){const x=i*16+seed(i)*10,tall=12+seed(i,2)*24;c.strokeStyle=hsl(130,28,20+seed(i,3)*8,.8);c.lineWidth=2;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x+4,h-tall*.6,x+(seed(i,4)-.5)*22,h-tall);c.stroke()}},
  drift(c,w,h,t){flock(9,w,h,t,{fall:13,sway:34,wind:7,size:[5,9]},(x,y,r,i,a)=>leaf(c,x,y,r,a,a*1.7,hsl(95+seed(i,7)*40,38,48,.3)));for(let i=0;i<9;i++){const x=w*seed(i,8)+Math.sin(t/2300+i*3)*40,y=h*(.25+.7*seed(i,9))+Math.cos(t/1900+i*5)*26,k=Math.max(0,Math.sin(t/900+i*2.3));halo(c,x,y,13,68,85,72,.55*k);disc(c,x,y,1.6,hsl(68,90,82,.8*k))}}},
 Ocean:{
  still(c,w,h){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,hsl(190,50,42,.28));g.addColorStop(.5,hsl(200,50,30,0));c.fillStyle=g;c.fillRect(0,0,w,h);ridge(c,w,h,h*.97,h*.07,1.6,2,hsl(208,34,15,.9));
   for(let i=0;i<w/38;i++){const x=i*38+seed(i)*26,tall=22+seed(i,2)*46;for(const s of[-1,0,1]){c.strokeStyle=hsl(178,30,24+seed(i,3)*8,.6);c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x,h);c.bezierCurveTo(x+s*8,h-tall*.4,x+s*20-6,h-tall*.6,x+s*13,h-tall*(1-.2*Math.abs(s)));c.stroke()}}},
  drift(c,w,h,t){c.save();for(let i=0;i<5;i++){const x=w*(.1+.2*i)+Math.sin(t/4200+i*1.9)*w*.07,a=.045+.03*Math.sin(t/2100+i*2.2);c.fillStyle=hsl(185,70,80,Math.max(0,a));c.beginPath();c.moveTo(x-12,0);c.lineTo(x+26,0);c.lineTo(x+92+Math.sin(t/3000+i)*18,h);c.lineTo(x-52,h);c.fill()}c.restore();
   flock(13,w,h,t,{fall:-24,sway:12,size:[2.5,8]},(x,y,r)=>{c.strokeStyle=hsl(185,60,80,.34);c.lineWidth=1.3;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();disc(c,x-r*.35,y-r*.35,r*.2,hsl(185,70,92,.5))});
   for(let i=0;i<4;i++){const way=i%2?1:-1,x=wrap(seed(i,3)*w+way*t*.018*(.7+seed(i,4)),w+80)-40,y=h*(.12+.76*seed(i,5))+Math.sin(t/1500+i)*9,s=7+seed(i,6)*6;c.save();c.translate(x,y);c.scale(way,1);c.fillStyle=hsl(188,42,52,.24);c.beginPath();c.ellipse(0,0,s*1.5,s*.7,0,0,TAU);c.fill();const flap=Math.sin(t/170+i)*s*.3;c.beginPath();c.moveTo(-s*1.2,0);c.lineTo(-s*2.2,-s*.7+flap);c.lineTo(-s*2.2,s*.7+flap);c.fill();c.restore()}}},
 Sunset:{
  still(c,w,h){const x=w*.5,y=h*.80,r=Math.min(w,h)*.34;halo(c,x,y,r*2.6,24,80,56,.26);const g=c.createLinearGradient(0,y-r,0,y+r*.4);g.addColorStop(0,hsl(42,82,64,.34));g.addColorStop(1,hsl(8,70,50,.18));disc(c,x,y,r,g);ridge(c,w,h,h*.90,h*.11,1.2,.6,hsl(12,30,17,.92));ridge(c,w,h,h*.98,h*.08,2,2.6,hsl(8,32,12,.96))},
  drift(c,w,h,t){for(let i=0;i<6;i++){const y=h*(.08+.13*i),x=wrap(seed(i)*w+t*.006*(.6+seed(i,2)),w+260)-130,s=.7+seed(i,3)*.8;c.fillStyle=hsl(26,60,70,.055);for(const[dx,dy,rx,ry]of[[0,0,70,9],[-30,-7,34,8],[26,-9,40,10]]){c.beginPath();c.ellipse(x+dx*s,y+dy*s,rx*s,ry*s,0,0,TAU);c.fill()}}
   for(let i=0;i<5;i++){const x=wrap(seed(1)*w+t*.022+i*26,w+160)-80,y=h*.17+Math.abs(i-2)*11+Math.sin(t/1700)*10,f=Math.sin(t/190+i*.9)*4;c.strokeStyle=hsl(20,50,72,.38);c.lineWidth=1.7;c.lineCap='round';c.beginPath();c.moveTo(x-7,y-f);c.quadraticCurveTo(x-3,y-3,x,y);c.quadraticCurveTo(x+3,y-3,x+7,y-f);c.stroke()}
   flock(12,w,h,t,{fall:-11,sway:18,size:[1,2.2]},(x,y,r,i,a)=>disc(c,x,y,r,hsl(38,90,70,.25+.25*Math.sin(a*2))))}},
 Grape:{
  still(c,w,h){disc(c,w*.80,h*.15,26,hsl(48,60,84,.34));disc(c,w*.80+11,h*.15-7,23,hsl(275,30,16,1));halo(c,w*.78,h*.15,110,270,60,72,.18);ridge(c,w,h,h*.92,h*.13,1.1,2.2,hsl(272,30,17,.9));ridge(c,w,h,h*.99,h*.09,1.9,.4,hsl(275,32,12,.96))},
  drift(c,w,h,t){for(let i=0;i<34;i++){const a=.18+.32*Math.max(0,Math.sin(t/(700+500*seed(i,3))+i*1.7));disc(c,w*seed(i),h*.75*seed(i,2),.7+seed(i,4)*.9,hsl(280+seed(i,5)*60,70,88,a))}
   flock(6,w,h,t,{fall:-9,sway:16,size:[7,11]},(x,y,r,i,a)=>{const lit=.75+.25*Math.sin(a*4);halo(c,x,y,r*4,34,90,64,.24*lit);c.save();c.translate(x,y);c.rotate(Math.sin(a)*.12);c.fillStyle=hsl(30,85,64,.5*lit);c.beginPath();c.moveTo(-r*.7,-r);c.lineTo(r*.7,-r);c.lineTo(r*.9,r*.6);c.lineTo(-r*.9,r*.6);c.fill();c.fillStyle=hsl(45,95,82,.6*lit);c.fillRect(-r*.32,-r*.2,r*.64,r*.8);c.restore()});
   const s=wrap(t,9000)/900;if(s<1){const x=w*(.15+.6*seed(Math.floor(t/9000)))+s*130,y=h*.08+s*62;c.strokeStyle=hsl(290,80,90,.6*Math.sin(s*Math.PI));c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x-34,y-16);c.stroke()}}},
 Rose:{
  still(c,w,h){for(let i=0;i<9;i++)halo(c,w*seed(i),h*seed(i,2),50+90*seed(i,3),335+seed(i,4)*40,50,56,.10);ridge(c,w,h,h*.96,h*.08,1.5,4,hsl(338,28,15,.9));for(let i=0;i<w/30;i++){const x=i*30+seed(i)*20,y=h-8-seed(i,2)*h*.055,r=6+seed(i,3)*7;disc(c,x,y,r,hsl(342,38,34,.55));c.strokeStyle=hsl(345,45,48,.5);c.lineWidth=1.4;c.beginPath();for(let a=0;a<9;a+=.4)c.lineTo(x+Math.cos(a)*a*r*.09,y+Math.sin(a)*a*r*.09);c.stroke()}},
  drift(c,w,h,t){flock(17,w,h,t,{fall:17,sway:36,wind:5,size:[4,8]},(x,y,r,i,a)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(1,.3+.7*Math.abs(Math.cos(a*1.6)));c.fillStyle=hsl(340+seed(i,7)*24,62,68,.32);c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*1.3,0,-r*.7,-r,0,-r*.5);c.bezierCurveTo(r*.7,-r,r*1.3,0,0,r);c.fill();c.restore()})}},
 Gold:{
  still(c,w,h){halo(c,w*.5,h*.08,Math.max(w,h)*.55,46,80,60,.17);ridge(c,w,h,h*.93,h*.08,1.3,1.4,hsl(40,34,18,.85))},
  drift(c,w,h,t){const n=Math.min(34,Math.ceil(w/15));for(let i=0;i<=n;i++){const x=i/n*w,tall=h*(.07+.055*seed(i)),bend=Math.sin(t/1300-x/90)*8+Math.sin(t/2900+i)*4;c.strokeStyle=hsl(43,48,40+seed(i,2)*12,.42);c.lineWidth=1.7;c.beginPath();c.moveTo(x,h);c.quadraticCurveTo(x,h-tall*.6,x+bend,h-tall);c.stroke();for(let k=0;k<3;k++)leaf(c,x+bend*(1-k*.13)+(k%2?2.8:-2.8),h-tall+k*5.4,4.6,k%2?1.0:2.1,0,hsl(45,62,56,.42))}
   flock(16,w,h,t,{fall:-8,sway:26,wind:12,size:[1.2,2.6]},(x,y,r,i,a)=>{const k=.4+.6*Math.max(0,Math.sin(a*2.2));disc(c,x,y,r,hsl(48,90,74,.5*k));if(i%4===0)halo(c,x,y,r*6,48,90,70,.22*k)})}},
 Neon:{
  still(c,w,h){const y=h*.80;halo(c,w*.5,y,w*.7,300,80,60,.2);const g=c.createLinearGradient(0,y-3,0,y+3);g.addColorStop(0,hsl(300,90,70,0));g.addColorStop(.5,hsl(300,90,74,.55));g.addColorStop(1,hsl(300,90,70,0));c.fillStyle=g;c.fillRect(0,y-3,w,6);c.strokeStyle=hsl(280,80,66,.17);c.lineWidth=1.2;for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(w/2+i*w*.045,y);c.lineTo(w/2+i*w*.24,h);c.stroke()}
   for(let i=0;i<w/24;i++){const tall=8+seed(i)*h*.085,x=i*24;c.fillStyle=hsl(262,38,13,.95);c.fillRect(x,y-tall,20,tall);for(let k=0;k<tall/9-1;k++)if(seed(i,k+3)>.55){c.fillStyle=hsl(seed(i,k)>.5?165:310,80,70,.35);c.fillRect(x+4+(k%2)*8,y-tall+5+k*9,3,3)}}},
  drift(c,w,h,t){const y=h*.80;for(let i=0;i<7;i++){const k=((i/7+t/9000)%1)**2.2;c.strokeStyle=hsl(300,85,70,.08+.3*k);c.lineWidth=1+k;c.beginPath();c.moveTo(0,y+(h-y)*k);c.lineTo(w,y+(h-y)*k);c.stroke()}
   flock(11,w,h*.78,t,{fall:-12,sway:10,size:[3,8]},(x,y,r,i,a)=>{c.save();c.translate(x,y);c.rotate(a*.6);c.strokeStyle=hsl(i%2?165:305,85,72,.32+.12*Math.sin(a*3));c.lineWidth=1.4;if(i%3)c.strokeRect(-r,-r,r*2,r*2);else{c.beginPath();c.moveTo(0,-r);c.lineTo(r,r*.8);c.lineTo(-r,r*.8);c.closePath();c.stroke()}c.restore()});
   const s=wrap(t,5200)/5200;c.fillStyle=hsl(165,90,76,.5*Math.sin(s*Math.PI));c.fillRect(w*s*1.2-w*.1,h*.80-1,46,2)}},
 Candy:{
  still(c,w,h){for(let i=0;i<7;i++){const x=w*seed(i,2),y=h*seed(i,3),r=40+60*seed(i,4);halo(c,x,y,r,i%2?325:200,60,66,.09)}for(const[base,hue,l]of[[.94,322,22],[1.01,300,16]]){c.fillStyle=hsl(hue,32,l,.92);c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+60;x+=52)c.arc(x,h*base,34+10*Math.sin(x),Math.PI,0);c.lineTo(w,h);c.fill()}
   for(let i=0;i<w/120;i++){const x=40+i*120+seed(i)*40,y=h-52-seed(i,2)*34,r=13+seed(i,3)*6;c.strokeStyle=hsl(340,20,80,.28);c.lineWidth=3;c.beginPath();c.moveTo(x,y);c.lineTo(x,h);c.stroke();disc(c,x,y,r,hsl(i%2?185:340,55,66,.42));c.strokeStyle=hsl(0,0,100,.32);c.lineWidth=2.4;c.beginPath();for(let a=0;a<12;a+=.35)c.lineTo(x+Math.cos(a)*a*r/12.5,y+Math.sin(a)*a*r/12.5);c.stroke()}},
  drift(c,w,h,t){flock(22,w,h,t,{fall:15,sway:14,size:[4,7]},(x,y,r,i,a)=>{c.save();c.translate(x,y);c.rotate(a);c.strokeStyle=hsl([340,195,48,150,280][i%5],72,72,.4);c.lineWidth=3.2;c.lineCap='round';c.beginPath();c.moveTo(-r*.7,0);c.lineTo(r*.7,0);c.stroke();c.restore()});
   flock(4,w,h,t,{fall:9,sway:24,size:[8,11]},(x,y,r,i,a)=>{c.save();c.translate(x,y);c.rotate(Math.sin(a)*.6);const hue=i%2?340:190;c.fillStyle=hsl(hue,60,68,.32);for(const s of[-1,1]){c.beginPath();c.moveTo(s*r*.8,0);c.lineTo(s*r*1.8,-r*.6);c.lineTo(s*r*1.8,r*.6);c.fill()}disc(c,0,0,r,hsl(hue,62,70,.36));c.strokeStyle=hsl(0,0,100,.3);c.lineWidth=2;c.beginPath();c.arc(0,0,r*.55,.4,2.6);c.stroke();c.restore()})}},
};
export const backdropNames=Object.keys(places);
export function paintBackdrop(c,name,w,h){c.save();places[name].still(c,w,h);c.restore()}
export function driftBackdrop(c,name,w,h,time){c.save();places[name].drift(c,w,h,time);c.restore()}

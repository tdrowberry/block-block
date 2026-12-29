import test from 'node:test';
import assert from 'node:assert/strict';
import {breakPattern,polygonArea,clipFace,planFall,fallPose,shatterPose,shardPose,teleportPose,SHATTER_MS,SPLIT_MS,FALL_MS} from './board-effects.js';

const near=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<e,`${a} is not ${b}`);
const box=(x,z,h=2)=>[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,h,0],[1,h,0],[1,h,1],[0,h,1]].map(([a,b,c])=>[x-.5+a,b,z-.5+c]);
const lowest=v=>Math.min(...v.map(p=>p[1])),middle=(v,i)=>v.reduce((n,p)=>n+p[i],0)/v.length;

test('a cracked tile breaks into pieces that exactly make up the whole tile',()=>{
 for(let x=0;x<14;x++)for(let z=0;z<14;z++){
  const{shards,rays}=breakPattern(x,z);
  near(shards.reduce((n,s)=>n+polygonArea(s.points),0),.94*.94,1e-6);
  assert.equal(shards.length,rays.length*2);
  for(const s of shards)for(const p of s.points)assert.ok(p.every(v=>Math.abs(v)<=.47+1e-9));
  assert.equal(breakPattern(x,z),breakPattern(x,z),'the same tile always breaks the same way');
 }
});
test('the block and every piece are gone by the end of the crack animation',()=>{
 const block=box(3,4);assert.ok(lowest(shatterPose(block,0,'right'))>-.001);
 assert.ok(Math.max(...shatterPose(block,SHATTER_MS,'right').map(p=>p[1]))<-3);
 for(const s of breakPattern(3,4).shards){
  near(shardPose(s,3,4,SPLIT_MS).depth,0,.05);
  assert.ok(shardPose(s,3,4,SHATTER_MS).depth<-1.5);
 }
});
test('cutting a face at floor level keeps both halves and loses nothing',()=>{
 const face=[[0,-1,0],[1,-1,0],[1,3,0],[0,3,0]],above=clipFace(face,1),below=clipFace(face,-1),area=f=>polygonArea(f.map(([x,y])=>[x,y]));
 near(area(above),3);near(area(below),1);assert.ok(above.every(p=>p[1]>=0));assert.ok(below.every(p=>p[1]<=0));
 assert.equal(clipFace(face.map(([x,y,z])=>[x,y+2,z]),-1).length,0);
});
test('a half-supported block tips toward the side with no floor',()=>{
 for(const [cells,open,axis,edge,sign,toward]of[
  [[[2,5],[3,5]],2,'x',2.5,-1,1],[[[2,5],[3,5]],3,'x',2.5,1,-1],
  [[[5,2],[5,3]],2,'z',2.5,1,1],[[[5,2],[5,3]],3,'z',2.5,-1,-1],
 ]){
  const i=axis==='x'?0:1,plan=planFall(cells,c=>c[i]===open,'up');
  assert.deepEqual([plan.axis,plan.edge,plan.sign],[axis,edge,sign]);
  const long=box(0,0,1).map(([x,y,z])=>axis==='x'?[(x+.5)*2+1.5,y,z+5]:[x+5,y,(z+.5)*2+1.5]),k=axis==='x'?0:2,end=fallPose(long,plan,FALL_MS);
  assert.ok((middle(end,k)-middle(long,k))*toward>0);assert.ok(middle(end,1)<-2);
 }
 const off=planFall([[9,9]],()=>false,'right');assert.equal(off.edge,null);assert.deepEqual(off.drift,[1,0]);
});
test('falls begin exactly where the block landed and never jump',()=>{
 const start=box(2,2),plan=planFall([[2,2]],()=>false,'down');
 fallPose(start,plan,0).forEach((p,i)=>p.forEach((v,j)=>near(v,start[i][j])));
 for(let t=0,last=start;t<=FALL_MS;t+=8){const now=fallPose(start,plan,t);now.forEach((p,i)=>assert.ok(Math.hypot(...p.map((v,j)=>v-last[i][j]))<.35));last=now}
});
test('teleporting starts solid at one portal and ends solid at the other',()=>{
 const start=teleportPose(0),end=teleportPose(1);
 assert.deepEqual([start.at,start.width,start.stretch,start.lift,start.alpha,start.glow],['from',1,1,0,1,0]);
 assert.equal(end.at,'to');for(const [k,v]of[['width',1],['stretch',1],['lift',0],['alpha',1],['glow',0]])near(end[k],v);
 assert.equal(teleportPose(.5).alpha,0,'nothing is standing on either tile mid-flight');
});

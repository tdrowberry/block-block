import test from 'node:test';
import assert from 'node:assert/strict';
import {films} from './cutscenes.js';
import {track,cameraAt,isCut,stride,dissolveTime} from './film-motion.js';

const everyone=['b','t','circle','square'];
test('nobody jumps between shots unless the picture dissolves',()=>{
 for(const film of films)film.shots.forEach((shot,i)=>{
  if(isCut(film,i)){assert.equal(dissolveTime(film,i)>0,i>0);return}
  for(const who of everyone){const before=track(film,i-1,who,film.shots[i-1].duration),now=track(film,i,who,0);if(before&&now)assert.ok(Math.abs(before.x-now.x)<1e-6,`${who} jumps at "${shot.text}"`)}
 });
});
test('every jump to a new time or place is explained on screen',()=>{
 for(const film of films)film.shots.forEach((shot,i)=>{
  if(i===0){assert.equal(shot.speaker,'Narrator');return}
  const castChanged=['b','t'].some(who=>!shot[who]!==!film.shots[i-1][who])&&!shot.prop.startsWith('memory')&&!film.shots[i-1].prop.startsWith('memory');
  if(castChanged)assert.ok(shot.bridge,`"${shot.text}" needs a bridge`);
 });
});
test('the camera glides, and never shows past the edge of a set',()=>{
 for(const film of films)film.shots.forEach((shot,i)=>{
  let last=i>0&&!isCut(film,i)?cameraAt(film,i-1,film.shots[i-1].duration):null;
  for(let t=0;t<=shot.duration;t+=50){
   const cam=cameraAt(film,i,t),half=400/cam.zoom;
   assert.ok(cam.zoom>=1&&cam.zoom<1.6);assert.ok(cam.x-half>=-34.001&&cam.x+half<=834.001);
   if(last){assert.ok(Math.abs(cam.x-last.x)<16,`camera jerks at "${shot.text}" ${t}`);assert.ok(Math.abs(cam.zoom-last.zoom)<.05)}
   last=cam;
  }
 });
});
test('walks arrive before their shot ends and keep a steady pace',()=>{
 for(const film of films)film.shots.forEach((shot,i)=>{for(const who of everyone){const end=track(film,i,who,shot.duration);if(end)assert.equal(end.x,end.to)}});
 let last=0;for(let t=0;t<=1.0001;t+=.01){const now=stride(t);assert.ok(now>=last-1e-9&&now-last<.0125);last=now}
 assert.equal(stride(1),1);
});

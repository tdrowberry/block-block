import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {backdropNames,paintBackdrop,driftBackdrop} from './world-backdrops.js';
import {heroFilm,heroMoment} from './menu-hero.js';
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8');
// A canvas that records whether anything asked it to draw at an impossible place.
function recorder(){let calls=0;const gradient={addColorStop(){}};return new Proxy({},{get:(own,key)=>key==='calls'?calls:key in own?own[key]:key.toString().startsWith('create')?()=>gradient:(...args)=>{calls++;for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),`${String(key)}(${args})`);if(key==='arc'||key==='ellipse')assert.ok(args[2]>=0)},set:(own,key,value)=>{own[key]=value;return true}})}
test('every color world has a backdrop that draws at any size and time',()=>{
 const themes=[...source('./game.js').match(/const themes=\[(.*?)\];/)[1].matchAll(/\['(\w+)'/g)].map(m=>m[1]);assert.deepEqual([...backdropNames].sort(),[...themes].sort());
 for(const name of themes)for(const[w,h]of[[320,240],[390,650],[1600,800]]){const c=recorder();paintBackdrop(c,name,w,h);assert.ok(c.calls>5);for(const t of[0,1234,86400000]){const d=recorder();driftBackdrop(d,name,w,h,t);assert.ok(d.calls>10&&d.calls<1500,`${name} ${d.calls}`)}}});
test('the menu scene loops without a seam',()=>{
 assert.deepEqual(heroMoment(0),{index:0,local:0});for(let t=0;t<120000;t+=370){const{index,local}=heroMoment(t);assert.ok(local>=0&&local<heroFilm.shots[index].duration)}
 assert.equal(heroFilm.shots[0],heroFilm.shots.at(-1))});
test('the offline app stores every module the game loads',()=>{
 const saved=source('./sw.js'),seen=new Set(),visit=file=>{if(seen.has(file))return;seen.add(file);assert.ok(saved.includes(`'./${file}'`),`${file} is missing from sw.js`);for(const[,next]of source(`./${file}`).matchAll(/from '\.\/([\w-]+\.js)'/g))visit(next)};visit('game.js');assert.ok(seen.has('music.js')&&seen.has('songs.js')&&seen.has('world-backdrops.js')&&seen.has('menu-hero.js'))});

import test from 'node:test';import assert from 'node:assert/strict';
import {songs,worldSongs,arrange,readMelody,readChords,songForLevel,songForFilm,hums,HUM_EIGHTH,inKey} from './songs.js';
import {renderNote,renderDrum} from './music.js';
import {films} from './cutscenes.js';
const major=[0,2,4,5,7,9,11],pitch=n=>(n%12+12)%12;
test('every bar of every song is full and has a chord',()=>{for(const[id,s]of Object.entries(songs))for(const[name,part]of Object.entries(s.parts)){
 const bars=part.melody.split('|');assert.equal(bars.length,part.chords.split(' ').length,`${id} ${name}`);
 bars.forEach((bar,i)=>assert.equal(bar.trim().split(/\s+/).reduce((n,w)=>n+Number(w.slice(w.indexOf('.')+1)),0),s.bar,`${id} ${name} bar ${i+1}`))}});
test('melodies stay in key, land on chord notes and never rub against the harmony',()=>{for(const[id,s]of Object.entries(songs))for(const[name,part]of Object.entries(s.parts)){
 const chords=readChords(part.chords,s.bar);let downbeats=0,sweet=0;
 for(const n of readMelody(part.melody,s.bar)){const {tones}=chords.findLast(c=>c.at<=n.at),p=pitch(n.note),at=`${id} ${name} beat ${n.at}`;
  assert.ok(tones.includes(p)||major.includes(pitch(p-s.key)),`${at} is out of key`);
  if(n.at%s.bar===0){downbeats++;sweet+=tones.includes(p)}
  if(n.length>=3)assert.ok(tones.includes(p)||!tones.includes(pitch(p-1)),`${at} holds a note that clashes`)}
 assert.ok(sweet/downbeats>=.75,`${id} ${name} ${sweet}/${downbeats}`)}});
test('arranged songs are in order, playable and long enough not to nag',()=>{for(const id of Object.keys(songs))for(const visit of [0,1,2]){const a=arrange(id,visit);
 assert.ok(a.seconds>40,id);if(worldSongs.includes(id))assert.ok(a.seconds>85,`${id} ${a.seconds}`);
 a.events.reduce((last,e)=>{assert.ok(e.at>=last&&e.at<a.length&&e.length>0&&e.force>0&&e.level>0);return e.at},0);
 for(const e of a.events)if(e.note!==null)assert.ok(e.note>=28&&e.note<=100,`${id} ${e.part} ${e.note}`)}});
test('bass and chords only use notes from the song',()=>{for(const id of Object.keys(songs)){const s=songs[id],a=arrange(id),used=new Set(Object.values(s.parts).flatMap(p=>readChords(p.chords,s.bar).flatMap(c=>c.tones)));for(const e of a.events)if(['bass','arp','pad'].includes(e.part))assert.ok(used.has(pitch(e.note))||major.includes(pitch(e.note-s.key)),`${id} ${e.part}`)}});
test('every world and every story scene has music, and later worlds sound new',()=>{
 for(let i=0;i<100;i++){const s=songForLevel(i);assert.ok(songs[s.id]);assert.deepEqual(s,songForLevel(Math.floor(i/5)*5))}
 assert.notEqual(arrange('moss',0).key,arrange('moss',1).key);assert.notEqual(songForLevel(0).visit,songForLevel(40).visit);
 films.forEach((_,i)=>assert.ok(songs[songForFilm(i).id]))});
test('the hummed bedtime song is the menu theme and fits its shots',()=>{
 assert.deepEqual(hums.triangle[0].map(n=>n.note).slice(0,3),readMelody(songs.theme.parts.A.melody,6).map(n=>n.note).slice(0,3));
 const sung=films.flatMap(f=>f.shots.filter(s=>s.hum));assert.equal(sung.length,3);for(const shot of sung){assert.ok(hums[shot.hum]);for(const line of hums[shot.hum]){const last=line.at(-1);assert.ok((last.at+last.length)*HUM_EIGHTH*1000+350<shot.duration)}}});
test('sound effects stay in the key of the song',()=>{for(const id of Object.keys(songs)){const{key}=arrange(id);for(let i=-5;i<15;i++)assert.ok(major.includes(pitch(inKey(key,i)-key)))}});
test('instruments are in tune, start and end silent, and never clip',()=>{const rate=44100;
 for(const voice of ['kalimba','musicbox','marimba','toy','bass','piano','pulse','keys','guitar','pizz'])for(const note of voice==='bass'?[36,45]:[57,69,78]){const{data,pitch:own}=renderNote(voice,note,rate),f=own??440*2**((note-69)/12);
  assert.ok(data.every(v=>Number.isFinite(v)&&Math.abs(v)<=1.001),voice);assert.ok(Math.abs(data[0])<.02&&Math.abs(data.at(-1))<.001,voice);
  assert.ok(Math.abs(1200*Math.log2(f/(440*2**((note-69)/12))))<60);
  // The note it claims to be must be louder than a note 25 cents to either side.
  const loud=g=>{let a=0,b=0;for(let i=0;i<20000;i++){const w=.5-.5*Math.cos(2*Math.PI*i/20000);a+=data[i]*w*Math.cos(2*Math.PI*g*i/rate);b+=data[i]*w*Math.sin(2*Math.PI*g*i/rate)}return Math.hypot(a,b)};
  if(f>120){assert.ok(loud(f)>loud(f*1.0145)&&loud(f)>loud(f/1.0145),`${voice} ${note} is out of tune`)}}
 for(const drum of ['kick','shaker','hat','brush','snap','wood','surf'])assert.ok(renderDrum(drum,rate).every(v=>Math.abs(v)<=1.001),drum)});

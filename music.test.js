import test from 'node:test';import assert from 'node:assert/strict';
import {createSound} from './music.js';
import {arrange} from './songs.js';
// A pretend audio context with a clock the test controls. It counts what is played.
function stage(){
 const world={time:0,started:[],gains:[],timers:[]};
 const param=(value=0)=>({value,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(v){this.value=v},cancelScheduledValues(){}});
 const node=()=>({gain:param(1),frequency:param(),detune:param(),Q:param(),pan:param(),delayTime:param(),playbackRate:param(1),connect(to){return to},disconnect(){},setPeriodicWave(){},start(at){world.started.push(at)},stop(){}});
 class Context{constructor(){this.state='running';this.sampleRate=8000;this.destination=node()}get currentTime(){return world.time}resume(){this.state='running';return Promise.resolve()}suspend(){this.state='suspended';return Promise.resolve()}createPeriodicWave(){return{}}createBuffer(channels,length){const data=Array.from({length:channels},()=>new Float32Array(length));return{getChannelData:i=>data[i],copyToChannel(){}}}}
 for(const name of ['Gain','BiquadFilter','Convolver','StereoPanner','Oscillator','BufferSource'])Context.prototype[`create${name}`]=node;
 const real={AudioContext:globalThis.AudioContext,setInterval:globalThis.setInterval,setTimeout:globalThis.setTimeout};
 globalThis.AudioContext=Context;globalThis.setInterval=f=>{world.timers.push(f);return world.timers.length};globalThis.setTimeout=()=>0;
 world.run=seconds=>{const before=world.started.length;for(let t=0;t<seconds;t+=.1){world.time+=.1;for(const f of world.timers)f()}return world.started.length-before};
 world.restore=()=>Object.assign(globalThis,real);return world;
}
const using=run=>()=>{const world=stage();try{run(world)}finally{world.restore()}};
test('nothing plays before the first tap, then the song starts',using(world=>{const s=createSound();s.play({id:'moss',visit:0});assert.equal(world.started.length,0);s.unlock();assert.ok(world.started.length>0);assert.equal(s.title,'Morning Moss')}));
test('a song keeps playing for minutes and loops',using(world=>{const s=createSound();s.play({id:'theme',visit:0});s.unlock();const seconds=arrange('theme').seconds;for(let i=0;i<Math.ceil(seconds*2.2/10);i++)assert.ok(world.run(10)>10,`went quiet around ${i*10}s`)}));
test('notes are never booked in the past or in a rush after the phone sleeps',using(world=>{const s=createSound();s.play({id:'neon',visit:0});s.unlock();world.run(5);world.time+=600;const before=world.started.length;const played=world.run(2);assert.ok(played>0&&played<120,`${played}`);assert.ok(world.started.slice(before).every(at=>at>=600))}));
test('after two rounds the player is offered another song once',using(world=>{let offers=0;const s=createSound({onFinished:()=>offers++});s.play({id:'candy',visit:0});s.unlock();world.run(arrange('candy').seconds*2-3);assert.equal(offers,0);world.run(6);assert.equal(offers,1);assert.ok(world.run(5)>10)}));
test('turning sound off stops every note and turning it on brings the song back',using(world=>{const s=createSound();s.play({id:'gold',visit:0});s.unlock();world.run(3);s.turn(false);assert.equal(world.run(3),0);s.note(3);s.effect(()=>assert.fail('played while off'));assert.equal(world.run(1),0);s.turn(true);assert.ok(world.run(3)>5)}));
test('sound that starts off never opens an audio device',using(world=>{const s=createSound({on:false});s.play({id:'gold',visit:0});s.unlock();s.note(1);s.hum('block');s.muffle(true);s.duck();assert.equal(world.run(2),0)}));
test('music at zero is silent while effects still work',using(world=>{const s=createSound({music:0});s.play({id:'rose',visit:0});s.unlock();assert.equal(world.run(3),0);s.note(2);assert.equal(world.started.length,1);s.volume('music',.5);assert.ok(world.run(3)>0)}));

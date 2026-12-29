// Plays the score in songs.js and every sound effect. All instruments are made
// here from plain arithmetic, so there is nothing to download and it works
// offline. Plucked and struck notes are rendered once into small samples and
// reused; held notes use a few oscillators.
import {arrange,hums,HUM_EIGHTH,inKey} from './songs.js';
const TAU=Math.PI*2,clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),hertz=note=>440*2**((note-69)/12);

/* ---------- instruments ---------- */
// Each entry: partials as [ratio, loudness, seconds to fade], plus a little noise for the touch.
const struck={
 kalimba:{seconds:1.8,partials:[[1,1,.62],[2,.16,.3],[5.4,.16,.07],[8.9,.05,.03]],touch:.05,peak:.9},
 musicbox:{seconds:2.4,partials:[[1,1,.85],[2,.28,.5],[3.01,.2,.3],[5.42,.14,.14],[8.2,.05,.05]],touch:.03,peak:.62},
 marimba:{seconds:1.1,partials:[[1,1,.3],[3.93,.26,.09],[9.24,.08,.03]],touch:.08,peak:1},
 toy:{seconds:1.3,partials:[[1,1,.4],[1.004,.5,.36],[2.76,.32,.18],[5.4,.16,.08]],touch:.05,peak:.8},
 bass:{seconds:1.6,partials:[[1,1,.62],[2,.62,.42],[3,.3,.26],[4,.16,.17],[5,.08,.1]],touch:.025,peak:1},
};
// Adds one fading overtone. Each step is two multiplications instead of a sine,
// which keeps the first bars of a song from stalling a slow phone.
function ring(out,turn,loud,fade){const k=Math.exp(-1/fade),a=2*k*Math.cos(turn),b=k*k;let y1=0,y2=-loud*Math.sin(turn)/k;const end=Math.min(out.length,Math.ceil(fade*9));for(let i=0;i<end;i++){out[i]+=y1;const y=a*y1-b*y2;y2=y1;y1=y}}
const random=seed=>()=>{seed=seed*16807%2147483647;return seed/2147483647};
export function renderNote(voice,note,rate){
 const f=hertz(note),noise=random(note*97+voice.length*13+1);
 if(struck[voice]){
  const{seconds,partials,touch,peak}=struck[voice],out=new Float32Array(Math.ceil(seconds*rate)),bright=2**((60-note)/30);
  for(const[ratio,loud,fade]of partials){const w=TAU*f*ratio/rate;if(w<2.6)ring(out,w,loud,fade*bright*rate)}
  for(let i=0;i<rate*.018;i++)out[i]+=(noise()*2-1)*touch*(1-i/(rate*.018));
  return soften(out,rate,peak);
 }
 if(voice==='piano'||voice==='pulse'){
  // Felt piano: overtones that fade faster the higher they are. Pulse: a bright, short synth pluck.
  const piano=voice==='piano',seconds=piano?3:.5,out=new Float32Array(Math.ceil(seconds*rate)),sustain=piano?1.25*2**((60-note)/22):.16;
  for(let n=1;n<=(piano?9:14);n++){const ratio=n*Math.sqrt(1+(piano?.0004:0)*n*n),w=TAU*f*ratio/rate;if(w>2.6)break;const loud=piano?n**-1.55*Math.exp(-n*Math.max(0,note-50)*.006):n**-1.05,fade=sustain/(1+.62*(n-1))*rate;for(const off of piano?[-.0006,.0007]:[-.002,.002])ring(out,w*(1+off),loud*.5,fade)}
  if(piano){let low=0;for(let i=0;i<rate*.05;i++){low+=((noise()*2-1)-low)*.06;out[i]+=low*.5*(1-i/(rate*.05))}}
  return soften(out,rate,piano?.9:.5,piano?.004:.002);
 }
 if(voice==='keys'){
  // Electric piano: one sine bending another, with a small bell on top.
  const out=new Float32Array(Math.ceil(2.6*rate)),w=TAU*f/rate,sustain=.95*2**((60-note)/26);
  for(let i=0;i<out.length;i++){const s=i/rate,fade=Math.exp(-s/sustain);out[i]=fade*(Math.sin(w*i+(1.15*Math.exp(-s/.35)+.18)*Math.sin(w*i))*(1+.1*Math.sin(TAU*4.6*s))+.07*Math.exp(-s/.06)*Math.sin(w*(f<500?14:7)*i))}
  return soften(out,rate,.8,.003);
 }
 // Plucked strings: a burst of noise running round a loop the length of the string.
 const pizz=voice==='pizz',damp=pizz?.5:.3,period=Math.max(2,Math.floor(rate/f-damp)),line=new Float32Array(period),out=new Float32Array(Math.ceil((pizz?.7:2.4)*rate)),keep=pizz?.965:.9965;let smooth=0;
 for(let i=0;i<period;i++){smooth+=((noise()*2-1)-smooth)*(pizz?.5:.75);line[i]=smooth}
 const pick=Math.floor(period*.18),shaped=line.map((v,i)=>v-line[(i+period-pick)%period]*.8);let last=0;
 for(let i=0;i<out.length;i++){const j=i%period,v=shaped[j];out[i]=v;shaped[j]=keep*((1-damp)*v+damp*last);last=v}
 return{...soften(out,rate,pizz?.85:.8,.002),pitch:rate/(period+damp)};
}
// Click-free start and end, at a known loudness.
function soften(out,rate,peak,attack=.0025){
 let top=0;for(const v of out)top=Math.max(top,Math.abs(v));const a=attack*rate,b=.08*rate;
 for(let i=0;i<out.length;i++)out[i]*=peak/(top||1)*Math.min(1,i/a,(out.length-1-i)/b);return{data:out};
}
export function renderDrum(name,rate){
 const noise=random(name.length*331+7),make=(seconds,fill)=>{const out=new Float32Array(Math.ceil(seconds*rate));let low=0,slow=0;for(let i=0;i<out.length;i++){const n=noise()*2-1;low+=(n-low)*.35;slow+=(n-slow)*.03;out[i]=fill(i/rate,n,n-low,slow)}return out},hit=(s,fade)=>Math.exp(-s/fade);let turn=0;
 if(name==='kick')return make(.32,s=>{turn+=TAU*(46+95*hit(s,.028))/rate;return Math.sin(turn)*hit(s,.1)*Math.min(1,s/.002)});
 if(name==='shaker')return make(.12,(s,n,high)=>high*.42*Math.min(1,s/.018)*hit(s,.028));
 if(name==='hat')return make(.06,(s,n,high)=>high*.3*hit(s,.012));
 if(name==='brush')return make(.26,(s,n,high)=>(high*.3+n*.09)*Math.min(1,s/.006)*hit(s,.055));
 if(name==='snap')return make(.14,(s,n,high)=>(high*.5*(hit(s,.008)+.5*hit(Math.abs(s-.011),.012)))*Math.min(1,s/.001));
 if(name==='wood')return make(.12,s=>(Math.sin(TAU*860*s)+.4*Math.sin(TAU*1410*s))*.5*hit(s,.022)*Math.min(1,s/.001));
 // Surf: a slow wave of soft noise.
 return make(5.2,(s,n,high,slow)=>slow*2.1*Math.sin(Math.min(1,s/5.2)*Math.PI)**2);
}
const places={lead:.06,second:-.22,sparkle:.4,arp:-.3,bass:0,pad:0,drums:.18};

/* ---------- the band ---------- */
// Everything needed to sound a list of notes on one audio context. Works on an
// OfflineAudioContext too, which is how the songs are measured and previewed.
export function createBand(context,output){
 const samples=new Map(),rate=context.sampleRate,room=context.createConvolver(),wet=context.createGain();
 const echo=context.createBuffer(2,Math.ceil(rate*1.9),rate);for(let side=0;side<2;side++){const data=echo.getChannelData(side),noise=random(side*77+5);let low=0;for(let i=0;i<data.length;i++){const s=i/rate;low+=((noise()*2-1)-low)*(.62*Math.exp(-s/.8)+.12);data[i]=low*Math.exp(-s/.42)*Math.min(1,s/.012)}}
 // Phone speakers are small: trim the rumble, lift the sparkle, keep the echo out of the bass.
 const shelf=(type,at,gain)=>{const filter=context.createBiquadFilter();filter.type=type;filter.frequency.value=at;filter.gain.value=gain;return filter},mix=shelf('lowshelf',150,-4.5),thin=shelf('highpass',260,0);
 room.buffer=echo;wet.gain.value=.5;room.connect(thin).connect(wet).connect(mix);mix.connect(shelf('highshelf',2000,6)).connect(output);
 const waves={pad:context.createPeriodicWave(new Float32Array(8),new Float32Array([0,.8,.5,.34,.16,.12,.06,.05])),strings:context.createPeriodicWave(new Float32Array(9),new Float32Array([0,.8,.6,.45,.3,.22,.16,.1,.07])),synth:context.createPeriodicWave(new Float32Array(8),new Float32Array([0,1,.12,.36,.06,.2,.03,.1]))};
 const buffer=data=>{const b=context.createBuffer(1,data.length,rate);b.copyToChannel(data,0);return b};
 function sample(voice,note){
  if(note===null){let found=samples.get(voice);if(!found)samples.set(voice,found={buffer:buffer(renderDrum(voice,rate)),speed:1});return found}
  // One sample covers three neighboring notes.
  const near=Math.round(note/3)*3,key=voice+near;let found=samples.get(key);
  if(!found){const{data,pitch}=renderNote(voice,near,rate);samples.set(key,found={buffer:buffer(data),pitch:pitch??hertz(near)})}
  return{buffer:found.buffer,speed:hertz(note)/found.pitch};
 }
 // One shared channel per part: its place in the room, its echo, its filter.
 function channel(to,part,send,cut=0){
  const key=`${part}|${send}|${cut}`;let found=to.channels.get(key);if(found)return found;
  found=context.createGain();to.channels.set(key,found);let end=found;const pan=places[part]??0;
  if(cut){const filter=context.createBiquadFilter();filter.type='lowpass';filter.frequency.value=cut;end.connect(filter);end=filter}
  if(pan&&context.createStereoPanner){const side=context.createStereoPanner();side.pan.value=pan;end.connect(side);end=side}
  end.connect(to.dry);if(send&&to.wet){const share=context.createGain();share.gain.value=send;end.connect(share).connect(to.wet)}return found;
 }
 const envelope=(to,part,send,cut)=>{const gain=context.createGain();gain.connect(channel(to,part,send,cut));return gain};
 function play(event,when,seconds,to){
  const{voice,note,part,send}=event,level=event.level*event.force,at=Math.max(context.currentTime,when);
  if(voice==='pad'||voice==='strings'){
   const gain=envelope(to,part,send,voice==='pad'?1300:2100),peak=level*.17,rise=Math.min(.7,seconds*.4);
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(peak,at+rise);gain.gain.setValueAtTime(peak,at+Math.max(rise,seconds-.15));gain.gain.linearRampToValueAtTime(0,at+seconds+.55);
   for(const off of [-5,5]){const osc=context.createOscillator();osc.setPeriodicWave(waves[voice]);osc.frequency.value=hertz(note);osc.detune.value=off+(note%3-1);osc.connect(gain);osc.start(at);osc.stop(at+seconds+.6)}
   return;
  }
  if(voice==='whistle'||voice==='synth'){
   const whistle=voice==='whistle',gain=envelope(to,part,send,whistle?0:1900),osc=context.createOscillator(),wave=context.createOscillator(),depth=context.createGain(),held=Math.max(.12,seconds*.96),f=hertz(note);
   whistle?osc.type='sine':osc.setPeriodicWave(waves.synth);osc.frequency.setValueAtTime(f*(whistle?.985:1),at);osc.frequency.linearRampToValueAtTime(f,at+.06);
   wave.frequency.value=5.1;depth.gain.setValueAtTime(0,at);depth.gain.linearRampToValueAtTime(f*.006,at+Math.min(.5,held));wave.connect(depth).connect(osc.frequency);
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level*.6,at+.05);gain.gain.linearRampToValueAtTime(level*.46,at+held*.7);gain.gain.linearRampToValueAtTime(0,at+held+.14);
   osc.connect(gain);osc.start(at);wave.start(at);osc.stop(at+held+.2);wave.stop(at+held+.2);return;
  }
  const{buffer:data,speed}=sample(voice,note),source=context.createBufferSource(),gain=envelope(to,part,send,0);source.buffer=data;source.playbackRate.value=speed;gain.gain.value=level*.5;source.connect(gain);
  // Bass and guitar stop when the next note is due; bells and chimes ring on.
  if(['bass','guitar'].includes(voice)&&part!=='lead'){const stop=at+seconds+(voice==='bass'?.05:.5);gain.gain.setValueAtTime(level*.5,stop);gain.gain.linearRampToValueAtTime(0,stop+.12);source.start(at);source.stop(stop+.14)}
  else source.start(at);
 }
 // A closed mouth hum: soft, a little nasal, sliding from note to note.
 function hum(notes,eighth,start,level,to){
  const osc=context.createOscillator(),wave=context.createOscillator(),depth=context.createGain(),throat=context.createBiquadFilter(),nose=context.createBiquadFilter(),gain=envelope(to,'hum',.45,0),low=notes[0].note<62;
  osc.setPeriodicWave(waves.strings);throat.type='lowpass';throat.frequency.value=low?420:900;throat.Q.value=.8;nose.type='peaking';nose.frequency.value=low?260:520;nose.gain.value=7;nose.Q.value=1.1;osc.connect(throat).connect(nose).connect(gain);
  wave.frequency.value=low?4.8:5.6;wave.connect(depth).connect(osc.detune);depth.gain.value=low?16:22;gain.gain.setValueAtTime(0,start);
  for(const[i,n]of notes.entries()){const at=start+n.at*eighth,end=at+n.length*eighth,f=hertz(n.note);if(i)osc.frequency.setTargetAtTime(f,at,.028);else{osc.frequency.setValueAtTime(f*.93,at);osc.frequency.setTargetAtTime(f,at,.05)}gain.gain.setTargetAtTime(level,at,.045);gain.gain.setTargetAtTime(level*.35,end-.07,.03)}
  const last=notes.at(-1),end=start+(last.at+last.length)*eighth;gain.gain.setTargetAtTime(0,end-.05,.09);osc.start(start);wave.start(start);osc.stop(end+.7);wave.stop(end+.7);return end;
 }
 const missing=(voice,note)=>!['pad','strings','whistle','synth'].includes(voice)&&!samples.has(note===null?voice:voice+Math.round(note/3)*3);
 return{play,hum,room,mix,sample,missing};
}

/* ---------- the sound desk ---------- */
// Owns the audio context, volume and what is playing. Nothing is created until
// the first tap, because browsers keep pages silent until then.
export function createSound({on=true,music=.7,effects=.8,onSong=()=>{},onFinished=()=>{}}={}){
 let context=null,band,bus,tone,shade,out,ears,aside,timer=0,wanted=null,current=null,held=false;const places=new Map();
 const now=()=>context.currentTime;
 function wake(){
  if(!on)return false;
  try{
   if(!context){
    const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;if(!Audio)return false;context=new Audio();
    out=context.createGain();out.connect(context.destination);bus=context.createGain();bus.gain.value=music;shade=context.createGain();tone=context.createBiquadFilter();tone.type='lowpass';tone.frequency.value=18000;tone.Q.value=.3;tone.connect(shade).connect(bus).connect(out);
    ears=context.createGain();ears.gain.value=effects;ears.connect(out);band=createBand(context,tone);aside={dry:ears,wet:band.room,channels:new Map()};
   }
   if(context.state!=='running')context.resume()?.catch?.(()=>{});return true;
  }catch{return false}
 }
 // Notes are booked a moment ahead, so a busy frame never makes the band stumble.
 function book(){
  if(!current||!context||context.state!=='running')return;const{score,to}=current,ahead=now()+.45;
  // If the phone was asleep, carry on from the next note instead of rushing to catch up.
  const due=current.time+(score.events[current.index]?.at??score.length)*score.eighth;if(due<now()-.5)current.time+=now()+.1-due;
  for(;;){
   if(current.index>=score.events.length){current.time+=score.seconds;current.index=0;
    // After two full rounds, offer the listener something else.
    if(++current.loops===2){const done=current;onFinished();if(current!==done)return}}
   const event=score.events[current.index],at=current.time+event.at*score.eighth;if(at>ahead)break;
   current.index++;if(at>now()-.08)band.play(event,at,event.length*score.eighth,to);
  }
 }
 function silence(seconds=.9){
  if(!current)return;const old=current;current=null;
  // Remember the bar, so a song picks up where it was after a story scene.
  const beats=(now()-old.time)/old.score.eighth,bar=Math.max(0,Math.floor(beats/old.score.bar))*old.score.bar;places.set(old.key,bar%old.score.length);
  old.to.dry.gain.cancelScheduledValues(now());old.to.dry.gain.setTargetAtTime(0,now(),seconds/4);setTimeout(()=>{old.to.dry.disconnect();old.to.wet.disconnect()},seconds*1000+400);
 }
 function start(){
  if(!wanted||held||!on||!wake()||music<=0)return;const key=`${wanted.id}:${wanted.visit}`;
  if(current?.key===key)return;silence();
  const score=arrange(wanted.id,wanted.visit),from=places.get(key)??0,dry=context.createGain(),wet=context.createGain();dry.gain.setValueAtTime(0,now());dry.gain.linearRampToValueAtTime(score.gain,now()+.7);dry.connect(band.mix);wet.connect(band.room);
  current={key,score,to:{dry,wet,channels:new Map()},time:now()+.18-from*score.eighth,index:Math.max(0,score.events.findIndex(e=>e.at>=from-.05)),loops:0};
  // Tune the remaining instruments one at a time while the first bars play.
  const playing=current,left=score.events.filter(e=>band.missing(e.voice,e.note)),tune=()=>{if(current!==playing)return;while(left.length&&!band.missing(left[0].voice,left[0].note))left.shift();if(left.length){const next=left.shift();band.sample(next.voice,next.note);setTimeout(tune,45)}};setTimeout(tune,60);
  onSong(score.title);if(!timer)timer=setInterval(book,90);book();
 }
 return{
  // Call from any tap or key press. Safe to call as often as you like.
  unlock(){if(on&&wake()&&!current)start()},
  play(song){wanted=song;if(context)start()},
  get title(){return current?.score.title??(wanted?arrange(wanted.id,wanted.visit).title:'')},
  get on(){return on},
  turn(next){on=next;if(on){this.unlock();if(out)out.gain.setTargetAtTime(1,now(),.05)}else if(context){out.gain.setTargetAtTime(0,now(),.04);silence(.2);setTimeout(()=>{if(!on)context.suspend()},350)}},
  volume(kind,value){value=clamp(value);if(kind==='music'){const silent=music<=0;music=value;if(bus)bus.gain.setTargetAtTime(value,now(),.05);if(value<=0)silence(.3);else if(silent)start()}else{effects=value;if(ears)ears.gain.setTargetAtTime(value,now(),.03)}},
  // Behind a dialog the music sounds as if it is in the next room.
  muffle(yes){if(context){tone.frequency.setTargetAtTime(yes?620:18000,now(),.12);shade.gain.setTargetAtTime(yes?.6:1,now(),.12)}},
  // Step back for a moment, then return.
  duck(seconds=1,depth=.35){if(context){shade.gain.cancelScheduledValues(now());shade.gain.setTargetAtTime(depth,now(),.05);shade.gain.setTargetAtTime(1,now()+seconds,.35)}},
  hum(who){if(!on||!context||music<=0)return;const start=now()+.35;let end=start;for(const notes of hums[who]??[])end=band.hum(notes,HUM_EIGHTH,start,.11*Math.min(1,music*1.4),aside);this.duck(end-now(),.22)},
  pause(){context?.suspend()},
  resume(){if(on&&context)context.resume()?.catch?.(()=>{})},
  // A free-form effect: build(gainNode, startTime, context).
  effect(build,delay=0){if(!on||effects<=0||!wake())return;try{const gain=context.createGain();gain.connect(ears);build(gain,now()+delay,context)}catch{}},
  // One soft note from the current song's own scale.
  note(step,{voice='kalimba',level=.3,delay=0,length=.4,send=.25}={}){if(!on||effects<=0||!wake())return;try{band.play({voice,note:inKey(current?.score.key??0,step),part:'sfx',level,force:1,send},now()+delay,length,aside)}catch{}},
 };
}

// The score: every song in the game, written as notes rather than recordings.
// Pure data and arithmetic, so the tests can read the music. music.js plays it.
// key is the major scale the notes come from (minor songs name their relative major).
//
// Melodies are "note.length" words with lengths in eighth notes, "_" is a rest
// and "|" ends a bar. Chords are one per bar, or two with a comma between them.
//
// Block and Triangle's bedtime song (the theme, starting E D C) comes back in
// the menu, in every story scene, and hummed by the two of them.

const theme={
 A:{chords:'C Am F G C Am G C',melody:'E5.4 D5.2 | C5.4 G4.2 | A4.4 C5.2 | D5.6 | E5.4 D5.2 | C5.4 E5.2 | D5.4 B4.2 | C5.6'},
 B:{chords:'C F Dm Am F C G C',melody:'G5.4 E5.2 | A5.4 G5.2 | F5.2 E5.2 D5.2 | E5.6 | F5.4 A5.2 | G5.4 E5.2 | D5.4 B4.2 | C5.6'},
};
// The same tune over darker chords, for when Triangle is on his own.
const themeAlone={
 A:{chords:'Am F Dm7 G Am F G Am',melody:theme.A.melody},
 B:{chords:'C F Dm Am F C G Am',melody:theme.B.melody},
};
const waltz={steps:[0,null,2,null,3,null]};

export const songs={
 theme:{title:'Different Shapes',bpm:88,bar:6,key:0,gain:1.02,parts:theme,
  lead:{voice:'musicbox',level:.88,send:.5},pad:{voice:'pad',level:.27,base:55},arp:{voice:'piano',level:.26,base:52,...waltz},bass:{voice:'bass',level:.4,steps:[[0,'root',5]]},
  form:[['A','arp pad',4],['A','lead arp pad bass'],['B','lead arp pad bass'],['A','lead arp pad bass second'],['B','lead arp bass second'],['A','arp pad bass',4]]},
 alone:{title:'A Small Shape by the Sea',bpm:69,bar:6,key:0,gain:1.2,parts:themeAlone,
  lead:{voice:'piano',level:.66,send:.6},pad:{voice:'strings',level:.3,base:52},arp:{voice:'piano',level:.17,base:52,steps:[0,1,2,3,2,1]},bass:{voice:'bass',level:.3,steps:[[0,'root',6]]},
  form:[['A','pad arp',2],['A','lead pad arp'],['B','lead pad arp bass'],['A','lead pad arp bass']]},
 journey:{title:'Little Footprints',bpm:112,bar:6,key:0,gain:.85,parts:theme,
  lead:{voice:'whistle',level:.3,send:.4},pad:{voice:'pad',level:.26,base:55},arp:{voice:'guitar',level:.36,base:52,steps:[0,2,1,3,2,1]},bass:{voice:'bass',level:.42,steps:[[0,'root',3],[4,'fifth',2]]},drums:{level:.3,shaker:'x.o.o.',wood:'....o.'},
  form:[['A','arp bass drums',4],['A','lead arp bass drums pad'],['B','lead arp bass drums pad'],['A','lead arp bass drums pad second']]},
 home:{title:'The Way Home',bpm:92,bar:6,key:0,gain:.91,parts:theme,
  lead:{voice:'piano',level:.7,send:.4},pad:{voice:'strings',level:.36,base:55},arp:{voice:'guitar',level:.32,base:52,steps:[0,1,2,3,2,1]},bass:{voice:'bass',level:.44,steps:[[0,'root',4],[4,'fifth',2]]},sparkle:{voice:'musicbox',level:.2},
  form:[['A','pad arp',2],['A','lead pad arp bass'],['B','lead pad arp bass second sparkle'],['A','lead pad arp bass second sparkle']]},

 moss:{title:'Morning Moss',bpm:88,bar:8,key:7,gain:1.13,parts:{
   A:{chords:'G D Em C G D C G',melody:'B4.2 D5.2 E5.3 D5.1 | A4.4 _.2 A4.1 B4.1 | B4.2 E5.2 D5.3 B4.1 | G4.6 _.2 | B4.2 D5.2 G5.3 E5.1 | D5.3 A4.1 B4.2 A4.2 | E5.3 D5.1 B4.2 A4.2 | G4.6 _.2'},
   B:{chords:'Em C G D Em C Am,D G',melody:'E5.1 G5.1 E5.2 B4.4 | C5.1 D5.1 E5.2 G5.4 | D5.1 B4.1 D5.2 G5.2 D5.2 | A4.6 _.2 | E5.1 G5.1 E5.2 B4.2 G4.2 | C5.1 D5.1 E5.2 D5.1 C5.1 G4.2 | A4.2 C5.2 A4.2 F#4.2 | G4.6 _.2'}},
  lead:{voice:'kalimba',level:.6,send:.35},pad:{voice:'pad',level:.24,base:55},arp:{voice:'guitar',level:.44,base:50,steps:[0,2,1,3,2,1,3,2]},bass:{voice:'bass',level:.42,steps:[[0,'root',4],[5,'fifth',3]]},drums:{level:.3,shaker:'o.x.o.x.',kick:'x....o..'},
  form:[['A','arp pad',2],['A','lead arp bass'],['A','lead arp bass drums pad'],['B','lead arp bass drums pad'],['A','lead arp bass drums pad second'],['B','arp bass pad'],['A','lead arp pad']]},
 ocean:{title:'Tidepool',bpm:84,bar:6,key:2,gain:.85,parts:{
   A:{chords:'Dmaj7 Gmaj7 Dmaj7 Gmaj7 Bm7 A Gmaj7 A',melody:'F#5.3 A5.3 | B5.3 A5.2 F#5.1 | A5.5 _.1 | _.3 F#5.1 E5.1 D5.1 | F#5.3 D5.3 | E5.4 C#5.2 | D5.3 B4.3 | A4.5 _.1'},
   B:{chords:'Gmaj7 A F#m7 Bm7 Gmaj7 A Dmaj7 Dmaj7',melody:'B4.1 D5.1 F#5.1 G5.3 | E5.3 C#5.2 E5.1 | A5.3 C#5.3 | D5.3 F#5.3 | G5.2 F#5.1 D5.3 | E5.2 F#5.1 E5.1 C#5.2 | D5.6 | _.6'}},
  lead:{voice:'keys',level:.7,send:.5},pad:{voice:'pad',level:.34,base:54},arp:{voice:'keys',level:.2,base:54,steps:[0,1,2,4,3,2]},bass:{voice:'bass',level:.4,steps:[[0,'root',5]]},drums:{level:.5,surf:'x.....',surfEvery:4},
  form:[['A','pad arp drums',4],['A','lead pad arp drums'],['A','lead pad arp bass drums'],['B','lead pad arp bass drums'],['A','lead pad arp bass drums second'],['B','pad arp bass drums'],['A','lead pad drums']]},
 sunset:{title:'Long Shadows',bpm:76,bar:8,key:0,swing:.32,gain:.95,parts:{
   A:{chords:'Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Dm7,G7 Cmaj7',melody:'A4.3 C5.1 E5.4 | D5.3 B4.1 G4.4 | A4.3 C5.1 D5.4 | E5.3 D5.1 C5.4 | A4.3 C5.1 E5.2 G5.2 | D5.3 E5.1 B4.4 | F5.2 E5.1 D5.1 B4.2 D5.2 | C5.6 _.2'},
   B:{chords:'Am7 Em7 Fmaj7 Cmaj7 Am7 Em7 Dm7 G7',melody:'C5.2 E5.2 A5.3 G5.1 | E5.4 _.2 D5.1 E5.1 | C5.2 A4.2 C5.3 D5.1 | E5.6 _.2 | C5.2 E5.2 A5.3 B5.1 | G5.4 E5.4 | F5.2 D5.2 A4.2 C5.2 | B4.4 D5.2 G4.2'}},
  lead:{voice:'whistle',level:.32,send:.45},pad:{voice:'pad',level:.16,base:55},arp:{voice:'keys',level:.34,base:53,chord:[[0,3],[3,2],[6,1]]},bass:{voice:'bass',level:.5,steps:[[0,'root',3],[3,'root',1],[4,'fifth',3],[7,'step',1]]},drums:{level:.4,kick:'x..o.x..',brush:'..x...x.',hat:'xoxoxoxo'},
  form:[['A','arp bass',4],['A','lead arp bass drums'],['B','lead arp bass drums'],['A','lead arp bass drums pad'],['B','arp bass drums pad'],['A','lead arp bass drums pad']]},
 grape:{title:'Lantern Walk',bpm:104,bar:6,key:7,gain:1.15,parts:{
   A:{chords:'Em Em C B Em Am B Em',melody:'B4.2 E5.2 F#5.2 | G5.4 F#5.1 E5.1 | E5.2 C5.2 G5.2 | F#5.4 D#5.2 | E5.2 B4.2 G4.2 | A4.2 C5.2 E5.2 | D#5.2 F#5.2 B4.2 | E5.6'},
   B:{chords:'G D C G Am Em B B',melody:'G5.2 B5.2 A5.1 G5.1 | F#5.4 D5.2 | E5.2 G5.2 F#5.1 E5.1 | D5.4 B4.2 | C5.2 E5.2 A5.2 | G5.4 E5.2 | F#5.2 E5.2 D#5.2 | B4.6'}},
  lead:{voice:'musicbox',level:.66,send:.55},pad:{voice:'strings',level:.24,base:52},arp:{voice:'pizz',level:.36,base:52,chord:[[2,1],[4,1]]},bass:{voice:'pizz',level:.6,steps:[[0,'root',2]]},drums:{level:.22,shaker:'..o.o.'},
  form:[['A','arp bass',2],['A','lead arp bass'],['A','lead arp bass pad'],['B','lead arp bass pad drums'],['A','lead arp bass pad drums second'],['B','arp bass pad drums'],['A','lead pad']]},
 rose:{title:'Paper Hearts',bpm:72,bar:8,key:5,gain:1.21,parts:{
   A:{chords:'F C Dm Bb F C Bb,C F',melody:'A4.1 C5.1 F5.3 E5.1 C5.2 | E5.3 D5.1 C5.2 G4.2 | A4.1 D5.1 F5.3 G5.1 A5.2 | F5.4 D5.4 | A4.1 C5.1 F5.3 G5.1 A5.2 | G5.3 E5.1 C5.2 E5.2 | D5.2 F5.2 E5.3 C5.1 | F5.6 _.2'},
   B:{chords:'Bb C Am Dm Bb C F F',melody:'D5.2 F5.2 Bb5.4 | G5.2 E5.2 C5.4 | C5.1 E5.1 A5.2 G5.2 E5.2 | F5.6 D5.2 | D5.1 F5.1 Bb5.3 A5.1 F5.2 | G5.3 F5.1 E5.2 G5.2 | F5.6 _.2 | _.8'}},
  lead:{voice:'piano',level:.56,send:.4},pad:{voice:'strings',level:.28,base:53},arp:{voice:'piano',level:.24,base:50,steps:[0,1,2,3,4,3,2,1]},bass:{voice:'bass',level:.36,steps:[[0,'root',7]]},
  form:[['A','arp',2],['A','lead arp bass'],['A','lead arp bass pad'],['B','lead arp bass pad'],['A','lead arp bass pad second'],['B','arp pad']]},
 gold:{title:'Harvest Skip',bpm:108,bar:8,key:2,gain:1.17,parts:{
   A:{chords:'D G D A Bm G A D',melody:'D5.1 F#5.1 A5.2 F#5.1 D5.1 A4.2 | B4.1 D5.1 G5.2 D5.1 E5.1 D5.2 | F#5.1 E5.1 D5.2 A4.4 | C#5.1 D5.1 E5.2 A4.4 | D5.1 F#5.1 B5.2 A5.1 F#5.1 D5.2 | B4.1 D5.1 G5.2 F#5.1 E5.1 D5.2 | E5.1 F#5.1 E5.1 D5.1 C#5.2 E5.2 | D5.4 _.4'},
   B:{chords:'G D G D Em A D A',melody:'G5.2 B5.2 A5.1 G5.1 D5.2 | F#5.2 A5.2 D5.4 | G5.1 F#5.1 E5.1 D5.1 B4.2 D5.2 | F#5.3 E5.1 D5.4 | E5.2 G5.2 B5.2 G5.2 | A5.2 E5.2 C#5.2 E5.2 | F#5.1 G5.1 F#5.1 E5.1 D5.2 A4.2 | C#5.2 E5.2 A4.2 _.2'}},
  lead:{voice:'marimba',level:.62,send:.25},pad:{voice:'pad',level:.16,base:54},arp:{voice:'guitar',level:.34,base:50,steps:[0,2,3,2,1,3,2,3]},bass:{voice:'bass',level:.48,steps:[[0,'root',2],[4,'fifth',2]]},drums:{level:.34,kick:'x...x...',snap:'..x...x.',shaker:'oxoxoxox'},
  form:[['A','arp bass',4],['A','lead arp bass'],['A','lead arp bass drums'],['B','lead arp bass drums pad'],['A','lead arp bass drums second'],['B','arp bass drums pad'],['A','lead arp bass drums pad second']]},
 neon:{title:'Night Circuit',bpm:96,bar:8,key:0,gain:.88,parts:{
   A:{chords:'Am F C G Am F G Am',melody:'A4.3 C5.3 E5.2 | C5.3 A4.3 C5.2 | G4.3 C5.3 E5.2 | D5.6 B4.2 | A4.3 C5.3 E5.2 | A5.3 G5.3 F5.2 | G5.3 D5.3 B4.2 | A4.6 _.2'},
   B:{chords:'F G Em Am F G C E',melody:'A5.3 C6.3 A5.2 | B5.3 G5.3 D5.2 | G5.3 E5.3 B4.2 | C5.3 E5.3 A5.2 | F5.3 A5.3 C6.2 | B5.3 A5.1 G5.4 | E5.6 G5.2 | E5.3 G#4.3 B4.2'}},
  lead:{voice:'synth',level:.34,send:.5},pad:{voice:'pad',level:.32,base:52},arp:{voice:'pulse',level:.26,base:57,steps:[0,1,2,3,1,2,3,2],double:true},bass:{voice:'bass',level:.46,steps:[[0,'root',1],[1,'root',1],[2,'root',1],[3,'root',1],[4,'root',1],[5,'root',1],[6,'root',1],[7,'root',1]]},drums:{level:.42,kick:'x...x...',brush:'..x...x.',hat:'.o.o.o.o'},
  form:[['A','pad arp',4],['A','pad arp bass'],['A','lead pad arp bass drums'],['B','lead pad arp bass drums'],['A','lead pad arp bass drums second'],['B','pad arp bass'],['A','lead pad arp bass drums']]},
 candy:{title:'Sugar Steps',bpm:112,bar:8,key:0,swing:.22,gain:1.5,parts:{
   A:{chords:'C Am F G C Am Dm,G C',melody:'G4.1 C5.1 E5.1 C5.1 G5.2 E5.2 | A5.1 G5.1 E5.1 C5.1 A4.4 | A4.1 C5.1 F5.1 C5.1 A5.2 F5.2 | G5.1 F5.1 D5.1 B4.1 G4.4 | G4.1 C5.1 E5.1 C5.1 G5.2 E5.2 | A5.1 B5.1 C6.2 A5.2 E5.2 | F5.1 E5.1 D5.2 G5.1 F5.1 B4.2 | C5.2 G4.1 G4.1 C5.2 _.2'},
   B:{chords:'F C F C Dm Am D G',melody:'F5.2 A5.1 G5.1 F5.2 C5.2 | E5.2 G5.1 F5.1 E5.2 C5.2 | F5.2 A5.1 C6.1 A5.2 F5.2 | G5.4 E5.4 | D5.1 F5.1 A5.2 F5.2 D5.2 | C5.1 E5.1 A5.2 E5.2 C5.2 | D5.1 F#5.1 A5.2 F#5.2 A5.2 | G5.2 D5.2 B4.2 G4.2'}},
  lead:{voice:'toy',level:.62,send:.25},pad:{voice:'pad',level:.12,base:55},arp:{voice:'pizz',level:.46,base:52,chord:[[2,1],[6,1]]},bass:{voice:'bass',level:.48,steps:[[0,'root',1.5],[4,'fifth',1.5]]},drums:{level:.28,kick:'x...x...',snap:'..x...x.',wood:'...o..oo'},
  form:[['A','arp bass drums',4],['A','lead arp bass drums'],['B','lead arp bass drums'],['A','lead arp bass drums second'],['B','arp bass drums pad'],['A','lead arp bass drums pad second']]},
};
export const worldSongs=['moss','ocean','sunset','grape','rose','gold','neon','candy'];

/* ---------- reading the score ---------- */
const letters={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
export function noteNumber(name){const[,letter,sign,octave]=/^([A-G])([#b]?)(\d)$/.exec(name);return 12*(Number(octave)+1)+letters[letter]+(sign==='#'?1:sign==='b'?-1:0)}
const qualities={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10]};
export function chordTones(name){const[,letter,sign,quality]=/^([A-G])([#b]?)(.*)$/.exec(name),root=letters[letter]+(sign==='#'?1:sign==='b'?-1:0);return qualities[quality].map(step=>(root+step+12)%12)}
// [{at, length, note}] for a melody, in eighth notes from the start of the part.
export function readMelody(text,bar){
 const notes=[];text.split('|').forEach((words,index)=>{let at=index*bar;for(const word of words.trim().split(/\s+/)){const[name,length]=[word.slice(0,word.indexOf('.')),Number(word.slice(word.indexOf('.')+1))];if(name!=='_')notes.push({at,length,note:noteNumber(name)});at+=length}});return notes;
}
export function readChords(text,bar){return text.split(' ').flatMap((names,index)=>{const list=names.split(',');return list.map((name,i)=>({at:index*bar+i*bar/list.length,length:bar/list.length,name,tones:chordTones(name)}))})}
// Chord tones stacked upward from a base note. Keeping every chord in the same
// octave means the inner voices move as little as possible between chords.
export function voicing(tones,base,count){const stack=tones.map(t=>base+(t-base%12+12)%12).sort((a,b)=>a-b);return Array.from({length:count},(_,i)=>stack[i%stack.length]+12*Math.floor(i/stack.length))}
const under=(note,tones)=>{for(let n=note-3;n>note-10;n--)if(tones.includes((n%12+12)%12))return n;return note-12};
const scale=[0,2,4,5,7,9,11];
const wiggle=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
const leads={kalimba:'musicbox',musicbox:'kalimba',piano:'keys',keys:'kalimba',whistle:'keys',marimba:'toy',toy:'marimba',synth:'keys'};

// Turns a song into one long list of notes. Later visits to a world play its
// song in a new key with a different lead, so worlds 9 to 20 feel fresh.
export function arrange(id,visit=0){
 const song=songs[id],shift=[0,-2,3][visit%3],eighth=30/song.bpm,events=[];let start=0,count=0;
 const lead=visit?{...song.lead,voice:leads[song.lead.voice]??song.lead.voice,level:song.lead.level*(song.lead.voice==='whistle'||song.lead.voice==='synth'?1.3:1)}:song.lead;
 const add=(part,at,length,note,force,settings,extra={})=>{
  // Swing leans on the off beat; tiny timing slips keep it from sounding stiff.
  const swung=song.swing&&Math.abs(at%2-1)<.01?at+song.swing:at,slip=(wiggle(++count)-.5)*.05;
  events.push({at:Math.max(0,start+swung+slip),length,note:note===null?null:note+shift,force:force*(.9+.2*wiggle(count+.5)),part,voice:settings.voice,level:settings.level,send:settings.send??.3,...extra});
 };
 for(const[name,playing,bars]of song.form){
  const part=song.parts[name],chords=readChords(part.chords,song.bar),total=(bars??part.chords.split(' ').length)*song.bar,has=new Set(playing.split(' ')),within=e=>e.at<total,strong=at=>at%song.bar===0?1:at%2===0?.86:.74;
  if(has.has('lead'))for(const n of readMelody(part.melody,song.bar).filter(within)){
   const tones=chords.findLast(c=>c.at<=n.at).tones;add('lead',n.at,n.length,n.note,strong(n.at),lead);
   if(has.has('second')&&n.length>=2)add('second',n.at,n.length,under(n.note,tones),strong(n.at)*.6,lead);
   if(has.has('sparkle')&&song.sparkle&&n.length>=4)add('sparkle',n.at+n.length/2,2,n.note+12,.7,song.sparkle);
  }
  for(const[i,chord]of chords.entries())if(within(chord)){
   if(has.has('pad')&&chords[i-1]?.name!==chord.name){let length=chord.length;for(let j=i+1;chords[j]?.name===chord.name&&within(chords[j]);j++)length+=chords[j].length;for(const note of voicing(chord.tones,song.pad.base,chord.tones.length))add('pad',chord.at,length,note,1,song.pad)}
   if(has.has('arp')){
    const{steps,chord:stabs,double,base}=song.arp,stack=voicing(chord.tones,base,8);
    if(stabs)for(const[at,length]of stabs)if(at<chord.length||song.bar===chord.length)stack.slice(0,chord.tones.length).forEach((note,j)=>add('arp',chord.at+at+j*.03,length,note,strong(at)*.8,song.arp));
    if(steps)for(let at=0;at<chord.length;at+=double?.5:1){const step=steps[(double?at*2:chord.at%song.bar+at)%steps.length];if(step!==null&&step!==undefined)add('arp',chord.at+at,double?.6:2,stack[step],strong(at),song.arp)}
   }
   if(has.has('bass'))for(const[at,degree,length]of song.bass.steps)if(at<chord.length){
    const root=36+chord.tones[0],next=36+(chords[(i+1)%chords.length].tones[0]),low=root>=45?root-12:root,target=next>=45?next-12:next;let note=degree==='fifth'?low+(low>40?-5:7):low;
    if(degree==='step'){const way=target>low?-1:1;note=target+way;while(!scale.includes((note-song.key+24)%12))note+=way}
    add('bass',chord.at+at,length,note+(song.bass.voice==='pizz'?12:0),at?.8:1,song.bass);
   }
  }
  if(has.has('drums')){const{level,surfEvery=1,...kit}=song.drums;for(const[drum,beat]of Object.entries(kit))for(let bar=0;bar*song.bar<total;bar++)if(drum!=='surf'||bar%surfEvery===0)[...beat].forEach((hit,i)=>{if(hit!=='.')add('drums',bar*song.bar+i,1,null,hit==='x'?1:.55,{voice:drum,level,send:.12})})}
  start+=total;
 }
 return{id,title:song.title,eighth,bar:song.bar,length:start,seconds:start*eighth,gain:song.gain,key:(song.key+shift+12)%12,events:events.sort((a,b)=>a.at-b.at)};
}

/* ---------- what plays where ---------- */
export const songForLevel=index=>{const world=Math.floor(index/5);return{id:worldSongs[world%worldSongs.length],visit:Math.floor(world/worldSongs.length)}};
const moods={theme:[0,8,9,12,16,17],alone:[2,5,10,13],home:[18,19,20]};
export const songForFilm=index=>({id:Object.keys(moods).find(id=>moods[id].includes(index))??'journey',visit:0});
// The bedtime song as the characters hum it: Triangle asks, Block answers.
const humLine=(text,shift)=>readMelody(text,6).map(n=>({...n,note:n.note+shift}));
const question='E5.4 D5.2 | C5.4 G4.2 | A4.4 C5.2 | D5.5 _.1',answer='E5.4 D5.2 | C5.4 E5.2 | D5.4 B4.2 | C5.5 _.1';
export const hums={triangle:[humLine(question,0)],block:[humLine(answer,-12)],both:[humLine(answer,0),humLine('C5.4 B4.2 | A4.4 C5.2 | B4.4 G4.2 | G4.5 _.1',-12)]};
export const HUM_EIGHTH=.185;
// Five notes that always sit well together, for sound effects that stay in tune.
export const inKey=(key,step)=>{const scale=[0,2,4,7,9],n=Math.round(step),octave=Math.floor(n/5);return 60+(key>6?key-12:key)+12*octave+scale[n-octave*5]};

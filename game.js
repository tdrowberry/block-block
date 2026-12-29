import {createFilmPlayer} from './film-player.js';
import {nextFilm} from './cutscenes.js';
import {planTip,advanceTip} from './tips.js';
import {createTipWallet,tipStatus} from './free-tips.js';
const tipWallet=createTipWallet({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
import {createMoveBuffer} from './motion.js';
import {createBoardEffects,TELEPORT_MS,SHATTER_MS,FALL_MS,WIN_MS,SPLIT_MS,clamp,clipFace,planFall,fallPose,shatterPose,teleportPose} from './board-effects.js';
import {storyWorlds,storyEnding,storyChapterNames,storyForLevel,availableStory as storyPages} from './story.js';
import {tutorialLessons} from './tutorial.js';

let tutorialIndex=null,tutorialReady=false,tutorialDemoPending=false,tutorialDemoRunning=false,tutorialDemoAt=0;
const currentBoard=()=>tutorialIndex===null?levels[levelIndex]:tutorialLessons[tutorialIndex].level;
const moveBuffer=createMoveBuffer();
let completionBusy=false,hiddenAt=null;
let activeTip=null,tipCandidate=null,tipBusy=false;
import {levels,roll,cells,supported,won,swipeDirection,sizeOf,activate} from './logic.js';
import {minimumMoves} from './minimum-moves.js';
import {escapeRating,sassyEscapes} from './ratings.js';
let sassIndex=Math.floor(Math.random()*sassyEscapes.length);
import {projectUnits,cameraDepth} from './camera.js';
import {scoreKey,cleanScores,unlockedThrough,canPlay,recordWin} from './progress.js';
const $=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d');
let levelIndex=0,state={x:1,z:1,o:'u'},history=[],animation=null,phase='menu',screen='levels',width=0,height=0,scale=40,origin=[0,0],sound=false,audio,touch=null;
let bests={};try{bests=cleanScores(JSON.parse(localStorage.getItem('block-block-best')||'{}'),levels.length)}catch{}
try{sound=localStorage.getItem('block-block-sound')==='on'}catch{}
$('sound').textContent=`♪ ${sound?'ON':'OFF'}`;$('sound').setAttribute('aria-label',sound?'Disable sound':'Enable sound');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const themes=[['Moss',150,80],['Ocean',205,175],['Sunset',20,40],['Grape',275,305],['Rose',340,15],['Gold',42,52],['Neon',255,160],['Candy',325,345]];
const themeOf=i=>{const[name,h,a]=themes[Math.floor(i/5)%themes.length];return{name,h,a}};
let th=themeOf(0);
function applyTheme(i){th=themeOf(i);const r=document.documentElement.style;r.setProperty('--accent',`hsl(${th.a},55%,74%)`);r.setProperty('--bgc',`hsl(${th.h},30%,12%)`);document.querySelector('meta[name=theme-color]').content=`hsl(${th.h},30%,12%)`}
const worldFilm=createFilmPlayer($('world-film'),{reduced});
// Visual-only board state: tile dips, bridge folding, the level intro and holes.
let gone=null,introAge=9999,introFrom=[0,0],bridgeAge=9999,bridgeFrom=[0,0],lastFrame=0,resting=false,backdrop=null,backdropKey='';
const dips=new Map();
function resetBoardLook(intro){gone=null;effects.clear();dips.clear();bridgeAge=9999;introAge=intro&&!reduced?0:9999;introFrom=[state.x,state.z]}
let splashFor=-1,splashTimer=0,bits=[];const cv=$('confetti'),cctx=cv?.getContext('2d');
function hideWorld(){worldFilm.stop();clearTimeout(splashTimer);if($('world'))$('world').hidden=true;if(phase==='splash')phase='playing'}
function showWorld(i){
 const beat=storyForLevel(i);splashFor=i;phase='splash';$('world-num').textContent=`WORLD ${Math.floor(i/5)+1} · ${th.name.toUpperCase()}`;$('world-name').textContent=beat.title;$('world').hidden=false;worldFilm.load(Math.floor(i/5));$('world-continue').focus();
}
let lastConf=0;
function celebrate(count){
 if(reduced||!cctx)return;const r=$('play-screen').getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,2);cv.width=r.width*ratio;cv.height=r.height*ratio;cctx.setTransform(ratio,0,0,ratio,0,0);lastConf=0;
 const colors=[`hsl(${th.a},70%,72%)`,`hsl(${th.a},55%,86%)`,`hsl(${th.h},55%,62%)`,'#f4d7a0','#ffffff'];
 for(let i=0;i<count;i++){const side=i%2?1:-1;bits.push({x:r.width/2-side*r.width*.5,y:r.height*.62,vx:side*(4+Math.random()*9)*Math.min(1.25,r.width/620+.35),vy:-7-Math.random()*9,rot:Math.random()*6,vr:(Math.random()-.5)*.35,s:6+Math.random()*8,life:1.25+Math.random()*.5,c:colors[i%colors.length]})}
}
function confetti(time){
 const k=Math.min(4,Math.max(.2,(time-lastConf)/16.7||1));lastConf=time;if(!bits.length)return;cctx.clearRect(0,0,cv.width,cv.height);
 for(const b of bits){b.vy+=.28*k;b.vx*=Math.pow(.99,k);b.x+=b.vx*k;b.y+=b.vy*k;b.rot+=b.vr*k;b.life-=.006*k;cctx.save();cctx.globalAlpha=Math.max(0,Math.min(1,b.life*2));cctx.translate(b.x,b.y);cctx.rotate(b.rot);cctx.scale(1,Math.abs(Math.cos(b.rot*1.7))+.2);cctx.fillStyle=b.c;cctx.fillRect(-b.s/2,-b.s/4,b.s,b.s/2);cctx.restore()}
 bits=bits.filter(b=>b.life>0&&b.y<innerHeight+30);if(!bits.length)cctx.clearRect(0,0,cv.width,cv.height);
}
$('world-continue').onclick=()=>{hideWorld();resetBoardLook(true);canvas.focus({preventScroll:true})};
const chapterNames=storyChapterNames.map((name,i)=>`${String(i+1).padStart(2,'0')} · ${name}`);
function renderLevels(){
 const frontier=unlockedThrough(bests,levels.length);$('levels').replaceChildren();
 for(let start=0;start<levels.length;start+=10){
  const chapter=document.createElement('section');chapter.className='chapter';const title=document.createElement('h3');title.className='chapter-heading';title.textContent=chapterNames[start/10];chapter.append(title);const tally=document.createElement('span');tally.className='chapter-count';tally.textContent=`${levels.slice(start,start+10).filter((_,j)=>bests[scoreKey(start+j)]!=null).length} / ${Math.min(10,levels.length-start)}`;title.append(tally);
  const grid=document.createElement('div');grid.className='chapter-grid';chapter.append(grid);
  levels.slice(start,start+10).forEach((l,j)=>{const i=start+j,unlocked=canPlay(bests,i,levels.length),cleared=bests[scoreKey(i)]!=null,b=document.createElement('button');b.className=`level-button${cleared?' completed':''}${i===frontier&&!cleared?' current':''}`;b.disabled=!unlocked;b.setAttribute('aria-label',`Level ${i+1}: ${l.name}, ${!unlocked?(cleared?'completed, locked':'locked'):cleared?'completed':'available'}`);const perfect=cleared&&bests[scoreKey(i)]===minimumMoves[i];b.classList.toggle('perfect',perfect);if(perfect)b.setAttribute('aria-label',`Level ${i+1}: ${l.name}, perfect${!unlocked?', locked':''}`);b.title=`Minimum: ${minimumMoves[i]} moves${cleared?` · Best: ${bests[scoreKey(i)]}`:''}`;
   const number=document.createElement('span');number.className='level-number';number.textContent=String(i+1).padStart(2,'0');const badge=document.createElement('span');badge.className='level-state';badge.textContent=cleared?(!unlocked?'✓ 🔒':perfect?'★ PERFECT':'✓ DONE'):!unlocked?'🔒':'PLAY';b.append(number,badge);{const t=themeOf(i);b.style.setProperty('--t',`hsl(${t.a},55%,62%)`)}b.onclick=()=>load(i);
   const tile=document.createElement('div');tile.className='level-tile';tile.append(b);
   const pages=availableStory(),scene=i%5===0?Math.floor(i/5):i===levels.length-1&&pages.includes(storyEnding)?pages.length-1:null;
   if(unlocked&&scene!==null&&scene<pages.length){const replay=document.createElement('button');replay.className='level-scene';replay.textContent='▷ Scene';replay.setAttribute('aria-label',`Watch ${pages[scene]===storyEnding?'ending':`level ${i+1} story scene`}: ${pages[scene].title}`);replay.title=pages[scene].title;replay.onclick=()=>openStory(scene);tile.append(replay)}
   grid.append(tile);
  });$('levels').append(chapter);
 }
 const count=Object.keys(bests).length;$('progress-label').textContent=`${count} / ${levels.length} completed`;$('progress-percent').textContent=`${Math.round(count/levels.length*100)}%`;$('progress-bar').value=count;$('progress-bar').max=levels.length;
 $('continue').textContent=`${count===levels.length?'Replay':frontier===0?'Start':'Continue'} level ${String(frontier+1).padStart(2,'0')} ↗`;
}
function showLevels(){if(completionBusy)return;tutorialIndex=null;tutorialDemoPending=false;tutorialDemoRunning=false;$('tutorial-panel').hidden=true;$('tutorial-hand').hidden=true;$('play-screen').classList.remove('tutorial-active');$('tip-button').hidden=false;moveBuffer.clear();activeTip=null;applyTheme(0);splashFor=-1;hideWorld();bits=[];screen='levels';phase='menu';animation=null;touch=null;$('result').hidden=true;$('play-screen').hidden=true;$('level-screen').hidden=false;document.body.style.overflow='';renderLevels();applyControls();window.scrollTo(0,0)}
function loadTutorial(index=0){
 if(completionBusy)return;
 tutorialIndex=index;tutorialReady=false;tutorialDemoRunning=false;tutorialDemoPending=Boolean(tutorialLessons[index].demo);
 tutorialDemoAt=performance.now()+700;
 const lesson=tutorialLessons[index];moveBuffer.clear();activeTip=null;hideWorld();bits=[];state={...lesson.state};history=[];animation=null;touch=null;phase='playing';screen='play';applyTheme(0);resetBoardLook(true);
 $('level-screen').hidden=true;$('play-screen').hidden=false;$('play-screen').classList.add('tutorial-active');document.body.style.overflow='hidden';$('result').hidden=true;$('tutorial-panel').hidden=false;$('tip-button').hidden=true;
 $('level-tag').textContent=`TUTORIAL · ${index+1} / ${tutorialLessons.length}`;$('level-name').textContent=lesson.title;$('tutorial-instruction').textContent=lesson.text;$('status').textContent=lesson.demo?'Watch this first.':'Your turn.';
 $('tutorial-next').disabled=true;$('tutorial-next').textContent=index===tutorialLessons.length-1?'Start level 01':'Next lesson';$('tutorial-hand').hidden=reduced;$('tutorial-hand').dataset.direction=lesson.dir;$('tutorial-hand').classList.toggle('demo-hand',Boolean(lesson.demo));$('tutorial-hand').classList.remove('demo-playing');
 $('tip-progress').textContent='';update();applyControls();resize();canvas.focus({preventScroll:true});
}
function tutorialLanded(){
 tutorialReady=true;tutorialDemoRunning=false;phase='playing';animation=null;moveBuffer.clear();$('tutorial-hand').hidden=true;$('tutorial-instruction').textContent=tutorialLessons[tutorialIndex].after;$('status').textContent='Lesson complete. Continue when you are ready.';$('tutorial-next').disabled=false;
}
$('tutorial-start').onclick=()=>loadTutorial();$('tutorial-replay').onclick=()=>{ $('help-dialog').close();loadTutorial() };
function skipTutorial(){try{localStorage.setItem('block-block-tutorial','skipped')}catch{}$('tutorial-offer').close();showLevels();load(0)}
$('tutorial-skip').onclick=skipTutorial;$('tutorial-offer-skip').onclick=skipTutorial;
$('tutorial-offer-start').onclick=()=>{$('tutorial-offer').close();try{localStorage.setItem('block-block-tutorial','started')}catch{}loadTutorial()};
$('tutorial-offer').addEventListener('cancel',event=>{event.preventDefault();skipTutorial()});
$('tutorial-next').onclick=()=>{
 if(!tutorialReady||animation)return;
 if(tutorialIndex===tutorialLessons.length-1){try{localStorage.setItem('block-block-tutorial','complete')}catch{}showLevels();load(0)}else loadTutorial(tutorialIndex+1);
};
function tone(freq=160,duration=.08){if(!sound)return;try{audio??=new AudioContext();audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(freq,audio.currentTime);osc.frequency.exponentialRampToValueAtTime(freq*.65,audio.currentTime+duration);gain.gain.setValueAtTime(.06,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+duration)}catch{}}
function voice(build,delay=0){if(!sound)return;try{audio??=new AudioContext();audio.resume();const gain=audio.createGain();gain.connect(audio.destination);build(gain,audio.currentTime+delay)}catch{}}
function sweep(from,to,duration,{type='sine',volume=.05,delay=0}={}){voice((gain,at)=>{const osc=audio.createOscillator();osc.type=type;osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+duration);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+duration*.35);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);osc.connect(gain);osc.start(at);osc.stop(at+duration)},delay)}
function rumble(duration,cutoff,volume=.12,delay=0){voice((gain,at)=>{const length=Math.ceil(audio.sampleRate*duration),buffer=audio.createBuffer(1,length,audio.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*(1-i/length)**2*(Math.random()<.3?1:.35);const source=audio.createBufferSource(),filter=audio.createBiquadFilter();source.buffer=buffer;filter.type='lowpass';filter.frequency.value=cutoff;gain.gain.value=volume;source.connect(filter).connect(gain);source.start(at)},delay)}
function update(){ $('moves').textContent=String(history.length).padStart(2,'0');$('minimum').textContent=tutorialIndex===null?minimumMoves[levelIndex]:'—';$('best').textContent=tutorialIndex===null?(bests[scoreKey(levelIndex)]??'—'):'—';canvas.setAttribute('aria-busy',String(Boolean(animation)));}
function load(i,afterFall=false){
 if(completionBusy||!canPlay(bests,i,levels.length))return;moveBuffer.clear();
 activeTip=null;$('tip-progress').textContent='';levelIndex=i;applyTheme(i);state={x:levels[i].start[0],z:levels[i].start[1],o:'u'};history=[];animation=null;touch=null;phase='playing';screen='play';resetBoardLook(!afterFall);
 $('level-screen').hidden=true;$('play-screen').hidden=false;document.body.style.overflow='hidden';$('result').hidden=true;
 $('level-tag').textContent=`LEVEL ${String(i+1).padStart(2,'0')} / ${levels.length} · ${th.name.toUpperCase()}`;$('level-name').textContent=levels[i].name;
 $('status').textContent=(!afterFall&&i%5===0&&i>0?`New world: ${th.name}! `:'')+(afterFall==='crack'?'New attempt. Cracked tiles need a cube or a block lying flat.':afterFall?'New attempt. Keep the whole block on the tiles.':levels[i].description?levels[i].description:'Swipe to roll. Stand upright on the glowing exit.');
 update();resize();canvas.focus({preventScroll:true});
 hideWorld();if(!afterFall&&i%5===0&&splashFor!==i)showWorld(i);
}
function move(dir,repeat=false,demo=false){
 if(document.hidden||screen!=='play'||($('help-dialog').open||$('settings-dialog').open||$('tip-dialog').open||$('story-dialog').open)||phase!=='playing')return;
 if(tutorialIndex!==null){
  const lesson=tutorialLessons[tutorialIndex];
  if(animation||tutorialReady||repeat||lesson.demo&&!demo)return;
  if(dir!==lesson.dir){$('status').textContent=`Try swiping ${lesson.dir.toUpperCase()} for this lesson.`;return;}
 }
 if(animation){moveBuffer.offer(dir,repeat);return}
 if(repeat)return;
 if(tutorialIndex!==null&&!demo)$('tutorial-hand').hidden=true;
 history.push({...state});animation={kind:'roll',from:{...state},to:roll(state,dir),dir,start:performance.now(),duration:reduced?60:demo?900:175};tone();update()
}
async function finish(success){
 moveBuffer.clear();gone??={};
 if(tutorialIndex!==null){tutorialLanded();return;}
 if(!success){tone(90,.2);load(levelIndex,gone.tile?'crack':true);return}
 const firstClear=bests[scoreKey(levelIndex)]==null;
 phase='won';bests=recordWin(bests,levelIndex,history.length,levels.length);try{localStorage.setItem('block-block-best',JSON.stringify(bests))}catch{}
 const tipEarned=firstClear&&tipStatus(bests,levels.length).completed%3===0;
 update();const rating=escapeRating(history.length,minimumMoves[levelIndex],sassIndex);if(rating.extra>20)sassIndex++;
 const ending=levelIndex===levels.length-1;
 $('result-story').hidden=!ending;
 $('result-title').textContent=ending?storyEnding.title:rating.title;
 $('result-moves').textContent=history.length;$('result-minimum').textContent=minimumMoves[levelIndex];
 $('result-rating').textContent=rating.perfect?'★ PERFECT ESCAPE':`${rating.extra} MOVES FROM PERFECT`;
 $('result-replay').textContent=rating.perfect?'Replay level':'Try for perfect ↻';
 $('result-tip').textContent=rating.perfect?'Every move counted. Perfect score earned!':`Can you escape in ${minimumMoves[levelIndex]} moves? Replay to earn your perfect star.`;
 $('result-text').textContent=`Escaped in ${history.length} moves. ${levelIndex===levels.length-1?'All 100 paths completed. Block and Triangle are home together.':`Level ${levelIndex+2} is now unlocked.`}`;
 if(tipEarned)$('result-text').textContent+=' You earned 1 free Tip!';
 $('result-primary').textContent=levelIndex===levels.length-1?'Back to levels':'Next level ↗';$('result').hidden=false;$('result-primary').focus();celebrate(rating.perfect?130:60);tone(520,.25);sweep(520,1040,.4,{delay:.08,volume:.035});if(ending)openStory(storyWorlds.length);
}
$('result-primary').onclick=()=>{if(phase==='won'){if(levelIndex===levels.length-1)showLevels();else load(levelIndex+1)}};
$('result-replay').onclick=()=>{if(phase==='won')load(levelIndex)};
$('result-secondary').onclick=showLevels;$('level-menu').onclick=showLevels;$('continue').onclick=()=>load(unlockedThrough(bests,levels.length));$('restart').onclick=()=>tutorialIndex===null?load(levelIndex):loadTutorial(tutorialIndex);
$('sound').onclick=()=>{sound=!sound;try{localStorage.setItem('block-block-sound',sound?'on':'off')}catch{}$('sound').textContent=`♪ ${sound?'ON':'OFF'}`;$('sound').setAttribute('aria-label',sound?'Disable sound':'Enable sound');tone(300)};
let controlMode='swipe';try{if(localStorage.getItem('block-block-controls')==='arrows')controlMode='arrows'}catch{}
function applyControls(){
 touch=null;document.querySelector('.direction-pad').hidden=tutorialIndex!==null||controlMode!=='arrows';document.querySelector('.swipe-label').hidden=tutorialIndex===null&&controlMode!=='swipe';
 document.querySelectorAll('[name="controls"]').forEach(input=>input.checked=input.value===controlMode);
 canvas.setAttribute('aria-label',(tutorialIndex!==null||controlMode==='swipe'?'Swipe':'Use arrow buttons')+' or use keyboard arrows or WASD to roll. R restarts. Escape opens levels.');
 resize();
}
let settingsOpenedAt=0;
function openSettings(){if(completionBusy)return;moveBuffer.clear();settingsOpenedAt=performance.now();touch=null;$('settings-dialog').showModal()}
$('play-settings').onclick=openSettings;$('menu-settings').onclick=openSettings;
$('close-settings').onclick=()=> $('settings-dialog').close();$('settings-done').onclick=()=> $('settings-dialog').close();
$('settings-dialog').addEventListener('close',()=>{if(animation)animation.start+=performance.now()-settingsOpenedAt});
for(const input of document.querySelectorAll('[name="controls"]'))input.addEventListener('change',()=>{if(!input.checked)return;controlMode=input.value;try{localStorage.setItem('block-block-controls',controlMode)}catch{}applyControls()});
applyControls();
let helpOpenedAt=0;
function openHelp(){if(completionBusy)return;moveBuffer.clear();helpOpenedAt=performance.now();touch=null;$('help-dialog').showModal()}
$('how-to-play').onclick=openHelp;$('play-help').onclick=openHelp;$('close-help').onclick=()=> $('help-dialog').close();$('help-done').onclick=()=> $('help-dialog').close();
$('help-dialog').addEventListener('close',()=>{if(animation)animation.start+=performance.now()-helpOpenedAt});
document.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>move(b.dataset.dir));
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||($('help-dialog').open||$('settings-dialog').open||$('tip-dialog').open||$('story-dialog').open)||screen!=='play')return;const k=e.key.toLowerCase(),dir={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',s:'down',a:'left',d:'right'}[k];if(dir){e.preventDefault();move(dir,e.repeat)}else if(k==='r'){tutorialIndex===null?load(levelIndex):loadTutorial(tutorialIndex)}else if(k==='escape'){e.preventDefault();showLevels()}});
canvas.addEventListener('pointerdown',e=>{if((tutorialIndex===null&&controlMode!=='swipe')||!e.isPrimary||e.button!==0||screen!=='play'||phase!=='playing'||($('help-dialog').open||$('settings-dialog').open||$('tip-dialog').open))return;touch={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointerup',e=>{if((tutorialIndex===null&&controlMode!=='swipe')||!touch||touch.id!==e.pointerId)return;const dir=swipeDirection(e.clientX-touch.x,e.clientY-touch.y);touch=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(dir)move(dir)});
for(const event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(touch?.id===e.pointerId)touch=null});
function resize(){
 if(screen!=='play')return;resting=false;const r=canvas.getBoundingClientRect();width=r.width;height=r.height;const ratio=Math.min(devicePixelRatio||1,2);const w=Math.round(width*ratio),h=Math.round(height*ratio);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}ctx.setTransform(ratio,0,0,ratio,0,0);
 const points=[];currentBoard().map.forEach((row,z)=>[...row].forEach((c,x)=>{if(c==='1'||c==='b'||c==='f')for(const dx of [-.5,.5])for(const dz of [-.5,.5])points.push(projectUnits([x+dx,0,z+dz]))}));
 const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1]))+projectUnits([0,3,0])[1],maxY=Math.max(...points.map(p=>p[1]))+.3;
 const landscape=height<350;scale=Math.max(1,Math.min((width-28)/(maxX-minX),(height-(landscape?115:80))/(maxY-minY)));
 origin=[width/2-(minX+maxX)*scale/2,(height-(landscape?110:0))/2+15-(minY+maxY)*scale/2];
 // Resizing clears the canvas after this frame was painted, so paint it again now.
 if(width&&height&&lastFrame)drawBoard(lastFrame);
}
window.addEventListener('resize',resize);new ResizeObserver(resize).observe(canvas);
let installPrompt;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});$('install').onclick=async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;$('install').hidden=true};
if(location.hostname!=='appassets.androidplatform.net'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
function project(point){const[x,y]=projectUnits(point);return[origin[0]+x*scale,origin[1]+y*scale]}
function polygon(points,fill,stroke,lw=1){ctx.beginPath();points.forEach((v,i)=>{const p=project(v);i?ctx.lineTo(...p):ctx.moveTo(...p)});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.lineJoin='round';ctx.stroke()}}
const powerColor=(pad,isBridge)=>({grow:'#ffb45e',shrink:'#bc9cff',normal:'#d8f38c',bridge:'#67e0ef',teleport:pad?.pair==='B'?'#78aaff':'#ff75d1'})[pad?.type]??(isBridge?'#67e0ef':'#d8f38c');
function drawPowerGlyph(x,z,pad,isBridge,time,color){
 const[cx,cy]=project([x,.06,z]),pulse=.5+.5*Math.sin(time/330+x*.8+z*.55),radius=Math.max(6,Math.min(18,scale*.27));
 ctx.save();ctx.shadowColor=color;ctx.shadowBlur=10+9*pulse;ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=Math.max(1.5,radius*.12);
 ctx.globalAlpha=.48+.18*pulse;ctx.beginPath();ctx.ellipse(cx,cy,radius*1.12,radius*.72,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
 const type=pad?.type??(isBridge?'bridge':'normal');
 if(type==='grow'||type==='shrink'||type==='normal'){
  const count={grow:3,shrink:1,normal:2}[type],side=radius*.42,gap=radius*.20,total=count*side+(count-1)*gap;
  ctx.shadowBlur=5;for(let i=0;i<count;i++)ctx.fillRect(cx-total/2+i*(side+gap),cy-side/2,side,side);
 }else if(type==='bridge'){
  ctx.shadowBlur=6;ctx.beginPath();ctx.arc(cx,cy,radius*.52,-Math.PI*.72,Math.PI*.72);ctx.stroke();ctx.beginPath();ctx.moveTo(cx,cy-radius*.72);ctx.lineTo(cx,cy-radius*.04);ctx.stroke();
 }else{
  const spin=time/650+(pad?.pair==='B'?Math.PI:0);ctx.shadowBlur=8;ctx.lineCap='round';
  for(const offset of [0,Math.PI]){ctx.beginPath();ctx.arc(cx,cy,radius*.56,spin+offset,spin+offset+Math.PI*.72);ctx.stroke();const end=spin+offset+Math.PI*.72;ctx.beginPath();ctx.arc(cx+Math.cos(end)*radius*.56,cy+Math.sin(end)*radius*.56,radius*.10,0,Math.PI*2);ctx.fill()}
  ctx.shadowBlur=3;ctx.font=`800 ${Math.max(8,radius*.70)}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(pad?.pair??'A',cx,cy);
 }
 ctx.restore();
}
const effects=createBoardEffects({ctx,project,polygon,getScale:()=>scale});
// Vertical offset and fade for one tile: the level intro, and a small dip when
// the block lands on it. Neither affects support or timing.
function tileMotion(x,z){
 let y=0,alpha=1;
 if(introAge<1100){const t=clamp((introAge-Math.min(560,Math.hypot(x-introFrom[0],z-introFrom[1])*62))/420),e=1-(1-t)**3;y-=(1-e)*1.5;alpha=e}
 const dip=dips.get(`${x},${z}`);if(dip!==undefined)y-=.075*Math.exp(-dip/70)*Math.cos(dip/38);
 return{y,alpha};
}
function specialTile(x,z,time,press=0){
 if(reduced)time=0;
 const l=currentBoard(),isBridge=l.map[z][x]==='b',{y,alpha}=tileMotion(x,z);
 if(alpha<=0)return;
 let fold=1;
 if(isBridge){
  // Bridges unfold outward from the switch that was touched.
  const t=reduced?1:clamp((bridgeAge-Math.min(420,Math.hypot(x-bridgeFrom[0],z-bridgeFrom[1])*55))/260);fold=state.open?t:1-t;
  if(fold<1){ctx.save();ctx.globalAlpha=alpha;ctx.setLineDash([3,3]);polygon([[x-.45,0,z-.45],[x+.45,0,z-.45],[x+.45,0,z+.45],[x-.45,0,z+.45]],'#6ccddd09','#6ccddd70');ctx.restore()}
  if(fold<=0)return;
 }
 ctx.save();ctx.globalAlpha=alpha*fold;ctx.translate(0,project([0,y-press-(1-fold)*.8,0])[1]-project([0,0,0])[1]);
 const goal=x===l.goal[0]&&z===l.goal[1];tile(x,z,goal,time);
 if(l.map[z][x]==='f'){
  polygon([[x-.43,.02,z-.43],[x+.43,.02,z-.43],[x+.43,.02,z+.43],[x-.43,.02,z+.43]],'#a985573d','#d3aa76');
  effects.cracks(x,z,1,'#f3c58b',{alpha:alpha*.95,only:[0,2,4]});
 }
 const pad=l.pads?.find(p=>p.x===x&&p.z===z);
 if(pad||isBridge){const color=powerColor(pad,isBridge),pulse=.5+.5*Math.sin(time/330+x*.8+z*.55);ctx.save();ctx.shadowColor=color;ctx.shadowBlur=12+10*pulse;polygon([[x-.40,.02,z-.40],[x+.40,.02,z-.40],[x+.40,.02,z+.40],[x-.40,.02,z+.40]],color+'26',color);ctx.restore();if(pad&&alpha===1)drawPowerGlyph(x,z,pad,isBridge,time,color)}
 if(isBridge&&fold<1){ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.sin(fold*Math.PI)*.7;polygon([[x-.46,.02,z-.46],[x+.46,.02,z-.46],[x+.46,.02,z+.46],[x-.46,.02,z+.46]],'#67e0ef')}
 ctx.restore();
}
function landOn(spots,color){
 if(reduced)return;
 for(const[x,z]of spots){if('1bf'.includes(currentBoard().map[z]?.[x]??'0')){dips.set(`${x},${z}`,0);effects.dust(x,z,4,color??`hsl(${th.h},18%,72%)`,{size:.13,life:.34,out:.7})}}
}
function completeLanding(time,dir=null){
 if(activeTip){const previous=activeTip;activeTip=advanceTip(activeTip,state);$('tip-progress').textContent=activeTip?`${activeTip.steps.length} TIP MOVES LEFT`:previous.finishes&&won(currentBoard(),state)?'': 'Tip ended. Choose Tip for another preview.';}

 const l=currentBoard();update();tone(120+sizeOf(state)*35,.035);
 if(!supported(l,state)){
  phase='falling';const tall=state.o==='u'&&sizeOf(state)>1;
  if(tall&&l.map[state.z]?.[state.x]==='f'){
   $('status').textContent='Crack! That tile cannot hold a tall block.';
   animation={kind:'shatter',tile:[state.x,state.z],row:state.z,dir,start:time,duration:reduced?420:SHATTER_MS};
   rumble(.28,2600,.07);rumble(.7,520,.3,SPLIT_MS/1000);sweep(190,48,.6,{volume:.06,delay:SPLIT_MS/1000});
  }else{
   $('status').textContent='Watch the edge…';
   const holds=([x,z])=>{const c=l.map[z]?.[x];return c==='1'||c==='f'&&!tall||c==='b'&&Boolean(state.open)},plan=planFall(cells(state),holds,dir);
   animation={kind:'fall',plan,row:plan.row,start:time,duration:reduced?100:FALL_MS};sweep(240,70,.5,{volume:.045});
  }
 }
 else if(sizeOf(state)!==2&&cells(state).some(([x,z])=>x===l.goal[0]&&z===l.goal[1])){$('status').textContent='You have to escape as a size 2 block. Find the two-square symbol to return to normal.'}
 else if(won(l,state)){phase='escaping';$('status').textContent='A perfect fit.';animation={kind:'win',at:[...l.goal],row:l.goal[1],start:time,duration:reduced?100:WIN_MS};sweep(260,780,.5,{volume:.04})}
 if(animation?.kind!=='shatter')landOn(cells(state));
 if(tutorialIndex!==null&&!animation)tutorialLanded();
}
function tile(x,z,goal,time){const a=x-.47,b=x+.47,c=z-.47,d=z+.47,depth=-.30;polygon([[a,0,d],[b,0,d],[b,depth,d],[a,depth,d]],`hsl(${th.h},22%,20%)`,`hsl(${th.h},25%,16%)`);polygon([[b,0,c],[b,0,d],[b,depth,d],[b,depth,c]],`hsl(${th.h},25%,17%)`,`hsl(${th.h},25%,16%)`);if(goal){polygon([[a,0,c],[b,0,c],[b,0,d],[a,0,d]],`hsl(${th.a},40%,63%)`,`hsl(${th.a},70%,76%)`);polygon([[a+.09,.005,c+.09],[b-.09,.005,c+.09],[b-.09,.005,d-.09],[a+.09,.005,d-.09]],`hsl(${th.h},40%,7%)`);ctx.save();ctx.shadowColor=`hsl(${th.a},75%,72%)`;ctx.shadowBlur=12+4*Math.sin(time/600);polygon([[a+.025,.015,c+.025],[b-.025,.015,c+.025],[b-.025,.015,d-.025],[a+.025,.015,d-.025]],null,`hsl(${th.a},70%,76%)`);ctx.restore()}else{const shade=(x*7+z*13)%4;polygon([[a,0,c],[b,0,c],[b,0,d],[a,0,d]],[39,40,38,41].map(l=>`hsl(${th.h},17%,${l}%)`)[shade],`hsla(${th.h},25%,70%,.40)`);polygon([[a+.07,.006,c+.07],[b-.07,.006,c+.07],[b-.07,.006,d-.07],[a+.07,.006,d-.07]],null,`hsla(${th.a},25%,80%,.07)`);}}
function vertices(s){const n=sizeOf(s),w=s.o==='x'?n:1,h=s.o==='u'?n:1,d=s.o==='z'?n:1;return [[0,0,0],[w,0,0],[w,0,d],[0,0,d],[0,h,0],[w,h,0],[w,h,d],[0,h,d]].map(([x,y,z])=>[s.x-.5+(x===0?.055:x-.055),y===0?.025:y-.025,s.z-.5+(z===0?.055:z-.055)])}
function rollPose(a,t){
 // Gather speed like something tipping over; the slow tutorial demo eases out.
 const eased=a.duration>300?t*t*(3-2*t):t*t*(1.9-.9*t),v=vertices(a.from),s=a.from,w=s.o==='x'?sizeOf(s):1,d=s.o==='z'?sizeOf(s):1;
 const horizontal=a.dir==='left'||a.dir==='right',pivot=horizontal?(a.dir==='right'?s.x+w-.5:s.x-.5):(a.dir==='down'?s.z+d-.5:s.z-.5),angle=eased*Math.PI/2*(a.dir==='right'||a.dir==='up'?-1:1),co=Math.cos(angle),si=Math.sin(angle);
 return v.map(([x,y,z])=>{if(horizontal){const q=x-pivot;return[pivot+q*co-y*si,q*si+y*co,z]}const q=z-pivot;return[x,y*co-q*si,pivot+y*si+q*co]});
}
// Where the block is right now, how solid it looks, and how brightly it glows.
function blockPose(time){
 const a=animation;
 if(!a){
  const drop=introAge<1100?clamp((introAge-90)/300):1,bounce=clamp((introAge-390)/170);
  const y=(1-drop*drop)*2.4+(drop>=1&&bounce<1?Math.sin(bounce*Math.PI)*.10:0);
  return{v:vertices(state).map(([x,h,z])=>[x,h+y,z]),alpha:clamp(drop*3),glow:0};
 }
 const ms=time-a.start,t=clamp(ms/a.duration);
 if(a.kind==='roll')return{v:rollPose(a,t),alpha:1,glow:0};
 if(a.kind==='morph'){const from=vertices(a.from),to=vertices(a.to),e=t*t*(3-2*t);return{v:from.map((v,i)=>v.map((c,j)=>c+(to[i][j]-c)*e)),alpha:1,glow:reduced?0:Math.sin(t*Math.PI)*.75,color:a.color}}
 if(a.kind==='teleport'){
  if(reduced)return{v:vertices(t<.5?a.from:a.to),alpha:Math.abs(1-2*t),glow:0};
  const p=teleportPose(t),s=p.at==='from'?a.from:a.to;
  return{v:vertices(s).map(([x,y,z])=>[s.x+(x-s.x)*p.width,y*p.stretch+p.lift,s.z+(z-s.z)*p.width]),alpha:p.alpha,glow:p.glow,color:a.color};
 }
 if(reduced)return{v:vertices(state),alpha:1-t,glow:0};
 if(a.kind==='shatter')return{v:shatterPose(vertices(state),ms,a.dir),alpha:clamp((a.duration-ms)/260),glow:0};
 if(a.kind==='fall')return{v:fallPose(vertices(state),a.plan,ms),alpha:clamp((a.duration-ms)/260),glow:0};
 const sink=clamp((t-.14)/.7);return{v:vertices(state).map(([x,y,z])=>[x,y+Math.sin(clamp(t/.2)*Math.PI)*.10-sink*sink*2.3,z]),alpha:1,glow:.15+.7*sink,color:`hsl(${th.a},80%,72%)`};
}
const blockFaces=[[0,3,2,1],[0,1,5,4],[3,0,4,7],[1,2,6,5],[2,3,7,6],[4,5,6,7]];
const facesCamera=points=>{const flat=points.map(project);return flat.reduce((sum,[x,y],i)=>{const[u,v]=flat[(i+1)%flat.length];return sum+x*v-u*y},0)>.01};
function outline(points,color,lw){
 if(!points.some(p=>p.cut)){polygon(points,null,color,lw);return}
 ctx.strokeStyle=color;ctx.lineWidth=lw;points.forEach((p,i)=>{const q=points[(i+1)%points.length];if(p.cut&&q.cut)return;ctx.beginPath();ctx.moveTo(...project(p));ctx.lineTo(...project(q));ctx.stroke()});
}
// side: 1 draws only what is above the floor, -1 only what is below, 0 all of it.
function drawBlock(v,{alpha=1,side=0,glow=0,color='#ffffff',ghost=false}={}){
 if(alpha<=0)return;
 const colors=[41,63,55,65,55,80].map(l=>`hsl(${th.a},${l>70?60:40}%,${l}%)`),ends=[35,54,48,56,48,72];
 const ordered=blockFaces.map((f,i)=>({points:f.map(j=>v[j]),i,depth:f.reduce((sum,j)=>sum+cameraDepth(v[j]),0)/4})).sort((a,b)=>a.depth-b.depth);
 ctx.save();ctx.globalAlpha=alpha;
 for(const{points,i}of ordered){
  if(alpha<1&&!ghost&&!facesCamera(points))continue;
  const shape=side?clipFace(points,side):points;if(shape.length<3)continue;
  const ys=points.map(p=>project(p)[1]),material=ctx.createLinearGradient(0,Math.min(...ys),0,Math.max(...ys)+1);material.addColorStop(0,colors[i]);material.addColorStop(1,`hsl(${th.a},35%,${ends[i]}%)`);
  polygon(shape,material);outline(shape,`hsl(${th.a},75%,88%)`,Math.max(.7,scale*.018));
  const center=points.reduce((c,p)=>c.map((n,j)=>n+p[j]/4),[0,0,0]),inner=points.map(p=>p.map((n,j)=>center[j]+(n-center[j])*.83)),inset=side?clipFace(inner,side):inner;
  if(inset.length>2)outline(inset,`hsla(${th.a},90%,96%,.22)`,Math.max(.6,scale*.012));
  if(glow>0&&facesCamera(points)){ctx.save();ctx.globalAlpha=alpha*glow*.72;polygon(shape,color);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=alpha*glow*glow*(i===5?.5:.26);polygon(shape,'#ffffff');ctx.restore()}
 }
 ctx.restore();
}
// The backdrop never moves, so it is painted once per board instead of per frame.
function drawBackdrop(l,tiles){
 const key=[canvas.width,canvas.height,origin,scale,th.name,tutorialIndex,levelIndex].join();
 if(key!==backdropKey){
  backdropKey=key;backdrop??=document.createElement('canvas');backdrop.width=canvas.width;backdrop.height=canvas.height;
  const c=backdrop.getContext('2d'),ratio=canvas.width/width;c.setTransform(ratio,0,0,ratio,0,0);
  const bg=c.createRadialGradient(width*.5,height*.52,10,width*.5,height*.5,Math.max(width,height)*.62);bg.addColorStop(0,`hsl(${th.h},26%,20%)`);bg.addColorStop(1,`hsl(${th.h},30%,10%)`);c.fillStyle=bg;c.fillRect(0,0,width,height);
  c.fillStyle=`hsla(${th.a},30%,75%,.05)`;for(let x=18;x<width;x+=26)for(let y=16;y<height;y+=26){c.beginPath();c.arc(x,y,.7,0,Math.PI*2);c.fill()}
  c.filter='blur(15px)';c.beginPath();for(const[x,z]of tiles){[[x-.5,-.65,z-.5],[x+.5,-.65,z-.5],[x+.5,-.65,z+.5],[x-.5,-.65,z+.5]].forEach((p,i)=>i?c.lineTo(...project(p)):c.moveTo(...project(p)));c.closePath()}c.fillStyle='#00000030';c.fill();
 }
 ctx.drawImage(backdrop,0,0,width,height);
}
function drawBoard(time){
 const l=currentBoard(),tiles=[];l.map.forEach((row,z)=>[...row].forEach((c,x)=>{if(c==='1'||c==='b'||c==='f')tiles.push([x,z])}));
 ctx.clearRect(0,0,width,height);drawBackdrop(l,tiles);
 const a=animation,ms=a?time-a.start:0,t=a?clamp(ms/a.duration):0,pose=gone?null:blockPose(time);
 const sinking=Boolean(a)&&['fall','shatter','win'].includes(a.kind),row=sinking?a.row:Infinity;
 const cracking=a?.kind==='shatter'?a.tile:null,crackMs=reduced?SPLIT_MS+150:ms,broken=cracking&&crackMs>=SPLIT_MS?cracking:gone?.tile;
 const stone={top:`hsl(${th.h},17%,41%)`,side:`hsl(${(th.h+36)/2},20%,24%)`,wash:'#a9855766',edge:'#e3b981'};
 const lay=near=>{for(const[x,z]of tiles){if(z>row!==near)continue;if(broken&&broken[0]===x&&broken[1]===z){effects.shatterHole(x,z);continue}specialTile(x,z,time,cracking&&cracking[0]===x&&cracking[1]===z?.05*clamp(ms/SPLIT_MS)**2:0)}};
 const pieces=(below,front)=>{if(cracking&&broken)effects.shards(...cracking,crackMs,stone,below,front)};
 lay(false);
 if(sinking){const floor=tiles.filter(([x,z])=>l.map[z][x]!=='b'||state.open);effects.underFloor(floor,broken,{width,height},()=>{pieces(true,false);if(a.kind!=='win')drawBlock(pose.v,{...pose,side:-1});pieces(true,true)});lay(true)}
 effects.drawWaves(tiles);
 if(cracking&&!broken)effects.cracks(...cracking,ms/SPLIT_MS,'#ffd9a0',{glow:clamp(ms/SPLIT_MS)});
 if(cracking&&!reduced)effects.shatterGlow(a,...cracking,ms);
 drawTip(time);
 // Soft columns of light over portals and the exit, sorted around the block.
 const blockRow=Math.max(...cells(state).map(c=>c[1])),columns=front=>{
  if(reduced||introAge<1100)return;
  for(const p of l.pads??[])if(p.type==='teleport'&&p.z>blockRow===front&&a?.kind!=='teleport')effects.portalIdle(p.x,p.z,powerColor(p),time);
  if(l.goal[1]>blockRow===front&&a?.kind!=='win')effects.exitIdle(...l.goal,`hsl(${th.a},75%,72%)`,time);
 };
 columns(false);
 if(a?.kind==='teleport'&&!reduced)effects.teleportUnder(a,t,a.color,{width,height});
 if(a?.kind==='win'&&!reduced)effects.exitUnder(a,t,`hsl(${th.a},80%,72%)`);
 if(pose){
  if(!sinking){const xs=pose.v.map(p=>p[0]),zs=pose.v.map(p=>p[2]),[x0,x1,z0,z1]=[Math.min(...xs)+.02,Math.max(...xs)-.02,Math.min(...zs)+.02,Math.max(...zs)-.02];ctx.save();ctx.globalAlpha=pose.alpha;polygon([[x0,.015,z0],[x1,.015,z0],[x1,.015,z1],[x0,.015,z1]],'#16251955');ctx.restore()}
  if(sinking)pieces(false,false);
  drawBlock(pose.v,{...pose,side:sinking?1:0});
  if(sinking)pieces(false,true);
 }
 columns(true);
 if(a?.kind==='teleport'&&!reduced)effects.teleportOver(a,t,a.color);
 if(a?.kind==='win'&&!reduced)effects.exitOver(a,t,`hsl(${th.a},80%,76%)`);
 effects.drawParticles();
}
function endAnimation(time){
 const l=currentBoard(),a=animation;animation=null;
 if(a.kind==='roll'){
  state=a.to;
  if(supported(l,state)){
   const next=activate(l,a.from,state),changed=sizeOf(next)!==sizeOf(state)||next.x!==state.x||next.z!==state.z||next.o!==state.o;
   const occupied=cells(state),touched=type=>l.pads?.find(p=>(type?p.type===type:p.type!=='teleport'&&p.type!=='bridge')&&occupied.some(([x,z])=>p.x===x&&p.z===z));
   if(next.open!==state.open){
    const pad=touched('bridge');bridgeAge=0;bridgeFrom=pad?[pad.x,pad.z]:[state.x,state.z];
    if(!reduced)effects.wave(...bridgeFrom,'#67e0ef',{life:.8,reach:6,strength:.45});
    $('status').textContent=`Bridges ${next.open?'opened':'closed'}.`;tone(300,.15);sweep(next.open?300:620,next.open?620:300,.35,{volume:.03});
   }
   const portal=l.pads?.find(p=>p.type==='teleport'&&p.x===state.x&&p.z===state.z);
   if(changed){
    const teleported=portal&&state.o==='u'&&sizeOf(state)>1,color=powerColor(teleported?portal:touched());
    animation={kind:teleported?'teleport':'morph',from:state,to:next,color,start:time,duration:reduced?50:teleported?TELEPORT_MS:300};
    $('status').textContent=teleported?`Portal ${portal.pair}: transported to the matching symbol.`:`Size ${sizeOf(next)}: ${sizeOf(next)===2?'normal restored':sizeOf(next)===3?'three-square block':'single cube'}.`;
    landOn(occupied);
    if(teleported){sweep(220,1500,.36,{volume:.045});sweep(330,2200,.34,{type:'triangle',volume:.02,delay:.04});for(const[i,f]of[784,988,1318].entries())sweep(f,f*.995,.42,{volume:.035,delay:TELEPORT_MS*.00055+i*.045})}
    else{tone(230+sizeOf(next)*100,.2);if(!reduced){effects.wave(next.x,next.z,color,{life:.55,reach:2.6,strength:.5});effects.sparks(next.x,next.z,color,12,{up:2.6,out:1.3,life:.6})}}
   }
   else if(cells(state).some(([x,z])=>l.pads?.some(p=>p.type==='teleport'&&p.x===x&&p.z===z)))$('status').textContent='Stand upright at size 2 or 3 to teleport.';
   state=next;update();
  }
  if(!animation)completeLanding(time,a.dir);
 }else if(a.kind==='morph'||a.kind==='teleport')completeLanding(time);
 else{gone=a.kind==='shatter'?{tile:a.tile}:{};finish(a.kind==='win')}
}
function frame(time){
 confetti(time);const dt=clamp(time-lastFrame,0,50);lastFrame=time;
 // Skip board work while a dialog, a story scene or another tab covers it.
 const covered=phase==='splash';
 if(document.hidden||screen!=='play'||document.querySelector('dialog[open]')||covered&&resting){requestAnimationFrame(frame);return}
 resting=covered;
 if(!covered){introAge+=dt;bridgeAge+=dt;for(const[key,age]of dips)age>420?dips.delete(key):dips.set(key,age+dt);effects.step(dt/1000)}
 drawBoard(time);
 if(animation&&time-animation.start>=animation.duration)endAnimation(time);
 if(tutorialDemoPending&&time>=tutorialDemoAt&&!animation&&phase==='playing'){tutorialDemoPending=false;tutorialDemoRunning=true;$('tutorial-hand').classList.add('demo-playing');move(tutorialLessons[tutorialIndex].dir,false,true)}
 if(!animation&&phase==='playing'){const buffered=moveBuffer.take();if(buffered)move(buffered)}
 requestAnimationFrame(frame);
}
let tipOpenedAt=0;
function tipButtons(disabled){for(const id of ['tip-use','close-tip','tip-hide'])$(id).disabled=disabled}
async function refreshTipStore(){
 $('tip-hide').hidden=!activeTip;
 try{const info=tipWallet.status(bests,levels.length);$('tip-balance').textContent=`${info.credits} ${info.credits===1?'Tip':'Tips'} available`;$('tip-use').disabled=info.credits<1||!tipCandidate;$('tip-earning').textContent=info.untilNext?`Complete ${info.untilNext} more new level${info.untilNext===1?'':'s'} to earn your next free Tip.`:'You have earned all 33 campaign Tips.';}catch(e){$('tip-use').disabled=true;$('tip-store-status').textContent=e.message;}
}
$('tip-button').onclick=async()=>{
 if(tutorialIndex!==null||phase!=='playing'||animation)return;
 moveBuffer.clear();tipCandidate=planTip(levels[levelIndex],state);tipOpenedAt=performance.now();touch=null;
 $('tip-store-status').textContent='';$('tip-description').textContent=tipCandidate?`Reveal the next ${tipCandidate.steps.length} moves${tipCandidate.finishes?' to the exit':''}. Follow the numbered shadow trail. A different move or restart clears it. One Tip unlocks this preview.`:'There is no route to the exit from this position. Restart this level before using a Tip. No credit will be spent.';
 $('tip-dialog').showModal();await refreshTipStore();
};
$('close-tip').onclick=()=>{if(!tipBusy)$('tip-dialog').close()};
$('tip-dialog').addEventListener('cancel',e=>{if(tipBusy)e.preventDefault()});
$('tip-dialog').addEventListener('close',()=>{if(animation)animation.start+=performance.now()-tipOpenedAt});
$('tip-hide').onclick=()=>{activeTip=null;$('tip-progress').textContent='';$('tip-dialog').close()};
async function tipAction(){
 if(tipBusy||!tipCandidate)return;
 tipBusy=true;tipButtons(true);$('tip-store-status').textContent='';
 try{if(tipWallet.spend(bests,levels.length)){activeTip=tipCandidate;$('tip-progress').textContent=`${activeTip.steps.length} TIP MOVES LEFT`;$('tip-dialog').close();}else $('tip-store-status').textContent='Complete three different levels to earn a free Tip.';}
 catch(e){$('tip-store-status').textContent='Your Tip could not be saved. No Tip was spent. '+e.message;}
 finally{tipBusy=false;tipButtons(false);await refreshTipStore();}
}
$('tip-use').onclick=tipAction;
function drawTip(time){
 if(!activeTip?.steps.length)return;
 ctx.save();ctx.strokeStyle='#b4ddff';ctx.fillStyle='#d9eeff';ctx.lineWidth=2;ctx.shadowColor='#77bcff';ctx.shadowBlur=5;ctx.setLineDash([4,5]);
 const center=s=>{const occupied=cells(s);return project([occupied.reduce((n,p)=>n+p[0],0)/occupied.length,.10,occupied.reduce((n,p)=>n+p[1],0)/occupied.length])};
 ctx.beginPath();ctx.moveTo(...center(activeTip.steps[0].from));for(const hint of activeTip.steps)ctx.lineTo(...center(hint.to));ctx.stroke();ctx.setLineDash([]);
 activeTip.steps.forEach((hint,i)=>{const [x,y]=center(hint.to);ctx.globalAlpha=i===0?.8:.23;for(const [a,b] of cells(hint.to))polygon([[a-.37,.06,b-.37],[a+.37,.06,b-.37],[a+.37,.06,b+.37],[a-.37,.06,b+.37]],'#b4ddff','#d9eeff');ctx.globalAlpha=1;ctx.fillStyle='#071c2d';ctx.beginPath();ctx.arc(x,y,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9eeff';ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(i+1),x,y)});
 ctx.restore();const index=reduced?0:Math.floor(time/1000)%activeTip.steps.length;drawBlock(vertices(activeTip.steps[index].to),{alpha:.20,ghost:true});
}
document.addEventListener('visibilitychange',()=>{moveBuffer.clear();touch=null;if(document.hidden){hiddenAt=performance.now();audio?.suspend()}else{if(animation&&hiddenAt!==null&&!document.querySelector('dialog[open]'))animation.start+=performance.now()-hiddenAt;hiddenAt=null;if(sound)audio?.resume()}});
let storyPage=0,storyOpenedAt=0,storyContinuous=false;
const availableStory=()=>storyPages(bests,levels.length);
const storyFilm=createFilmPlayer($('story-film'),{reduced,onEnded:()=>{
 const pages=availableStory(),next=nextFilm(storyPage,pages.length,storyContinuous);
 if(next!==null){storyPage=next;renderStory(true)}else storyFilm.setStatus(storyPage===storyWorlds.length?'The end · Different shapes. One family.':storyContinuous?'More scenes unlock as you play.':'Scene complete · Replay or choose another scene.');
}});
function renderStory(follow=false){const pages=availableStory(),beat=pages[storyPage];$('story-position').textContent=`${storyPage+1} / ${pages.length} UNLOCKED SCENES · ${storyContinuous?'MOVIE MODE':'SINGLE CLIP'}`;$('story-heading').textContent=beat.title;$('story-previous').disabled=storyPage===0;$('story-next').disabled=storyPage===pages.length-1;storyFilm.load(storyPage,{follow})}
function openStory(page=0,continuous=false){storyOpenedAt=performance.now();storyPage=Math.max(0,Math.min(page,availableStory().length-1));storyContinuous=continuous;moveBuffer.clear();$('story-dialog').showModal();renderStory()}
$('story-recap').onclick=()=>openStory(0,true);
$('watch-ending').onclick=()=>openStory(storyWorlds.length);
$('story-watch-all').onclick=()=>{storyPage=0;storyContinuous=true;renderStory()};
$('story-previous').onclick=()=>{if(storyPage>0){storyPage--;renderStory()}};
$('story-next').onclick=()=>{if(storyPage<availableStory().length-1){storyPage++;renderStory()}};
$('close-story').onclick=$('story-done').onclick=()=>$('story-dialog').close();
$('story-dialog').addEventListener('close',()=>{storyFilm.stop();if(animation)animation.start+=performance.now()-storyOpenedAt});
$('world').addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.key==='Escape'){e.preventDefault();$('world-continue').click()}
 if(e.key==='Tab'){const buttons=[...$('world').querySelectorAll('button:not(:disabled)')],first=buttons[0],last=buttons.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
});
showLevels();
try{if(Object.keys(bests).length===0&&!localStorage.getItem('block-block-tutorial'))$('tutorial-offer').showModal()}catch{}
requestAnimationFrame(frame);





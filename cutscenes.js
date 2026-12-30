// The story, shot by shot. Positions are feet on an 800 x 450 stage and bodies
// stay rigid while they walk or hop. Every shot has one short, attributed
// subtitle and a clear visible action.
//
// Clips are written to run into each other: a narrator opens each one where the
// last one ended, and a `bridge` line covers any jump in time or place.
const B=(x,mood='happy',gesture='rest',extra={})=>({x,mood,gesture,...extra});
const T=B;
const F=(shape,x,gesture='rest',extra={})=>({shape,x,mood:'happy',gesture,...extra});
const shot=(speaker,text,cast={})=>({speaker,text,b:null,t:null,friends:[],prop:'',...cast,duration:Math.max(5200,text.length*65+1600)});
const tell=(text,cast)=>shot('Narrator',text,cast);
export const films=[
 {place:'home',shots:[
  tell('Block and Triangle did everything together. Every roll. Every hop.',{b:B(330,'happy','wave'),t:T(452,'happy','hop')}),
  shot('Block','Ready for another adventure, little one?',{b:B(330,'happy','reach'),t:T(470,'happy','wave'),prop:'heart'}),
  shot('Triangle thinks','Dad has four corners. I only have three. Do I belong?',{b:B(300,'happy','rest'),t:T(500,'sad','think'),thought:'corners'}),
  shot('Triangle writes','“I love you, Dad. I just need to find my place.”',{t:T(420,'sad','write'),light:'night',bridge:'That night…'}),
  shot('Triangle thinks','Maybe somewhere out there, I’ll fit.',{t:T(900,'sad','walk'),light:'night',prop:'note'}),
  shot('Block','Triangle? Where did you go?',{b:B(300,'worried','look',{from:150}),light:'dawn',prop:'note',bridge:'The next morning…'})
 ]},
 {place:'home',light:'dawn',shots:[
  tell('By the front door, Block found a little note.',{b:B(330,'worried','look',{from:240}),prop:'note'}),
  shot('Block reads','“I just need to find my place.” Oh, little one…',{b:B(340,'worried','read')}),
  shot('Block','Your place is with me. I’m coming to find you.',{b:B(560,'determined','walk')}),
  shot('Neighbor','I saw him heading for the ocean. Follow the little footprints!',{b:B(300,'hopeful','listen',{from:120}),friends:[F('circle',560,'wave')],place:'shore',light:'day',prop:'footprints',bridge:'Down the road…'}),
  shot('Block','Thank you! Triangle, I’m on my way.',{b:B(890,'determined','walk'),friends:[F('circle',560,'wave')],place:'shore',light:'day',prop:'footprints'})
 ]},
 {place:'shore',shots:[
  tell('Far ahead, Triangle had reached the sea.',{t:T(330,'curious','look',{from:60})}),
  shot('Triangle thinks','Maybe the sea knows a place for a triangle.',{t:T(330,'sad','draw'),prop:'drawing'}),
  shot('Triangle thinks','I miss Dad already.',{t:T(890,'sad','walk'),prop:'drawing',thought:'dad'}),
  shot('Block','That’s his drawing! I’ll put mine right beside it.',{b:B(330,'hopeful','draw',{from:150}),prop:'family-drawing',bridge:'A little later…'}),
  shot('Block','Different shapes. Same family.',{b:B(300,'happy','reach'),prop:'family-heart'})
 ]},
 {place:'garden',shots:[
  tell('The footprints led inland, to a garden full of flowers.',{t:T(300,'curious','look',{from:40})}),
  shot('Triangle','Tall flowers, tiny flowers… and they all fit together.',{t:T(380,'curious','reach')}),
  shot('Triangle thinks','Could I fit in too, just as I am?',{t:T(890,'hopeful','walk'),thought:'place'}),
  shot('Block','Big or small, every flower belongs in this garden.',{b:B(300,'happy','look',{from:60}),bridge:'Not far behind…'}),
  shot('Block','And big or small, you’ll always be my son.',{b:B(660,'determined','walk')})
 ]},
 {place:'bridge',shots:[
  tell('Past the garden, a wide river crossed the road.',{b:B(230,'curious','look',{from:50}),friends:[F('circle',610)]}),
  shot('Traveler','A little triangle helped me find this bridge.',{b:B(270,'curious','listen'),friends:[F('circle',610,'wave')]}),
  shot('Block','That sounds like my son. He has such a kind heart.',{b:B(320,'happy','reach'),friends:[F('circle',610)],prop:'heart'}),
  shot('Traveler','He crossed this morning. You’re getting closer!',{b:B(360,'hopeful','listen'),friends:[F('circle',610,'wave')]}),
  shot('Block','Then I’ll cross too. Thank you!',{b:B(890,'determined','walk'),friends:[F('circle',610,'wave')]})
 ]},
 {place:'bridge',light:'dusk',shots:[
  tell('On the far side, Triangle stopped to write again.',{t:T(320,'sad','rest',{from:150})}),
  shot('Triangle writes','“I wish I could be more like you, Dad.”',{t:T(320,'sad','write')}),
  shot('Triangle thinks','Maybe then I would fit.',{t:T(890,'sad','walk'),prop:'note',thought:'corners'}),
  shot('Block reads','“I wish I could be more like you, Dad.”',{b:B(330,'worried','read'),bridge:'By sunset…'}),
  shot('Block','You never need to change for me, little one.',{b:B(620,'hopeful','walk'),prop:'heart'})
 ]},
 {place:'hills',shots:[
  tell('The trail climbed into the hills, and then it faded.',{b:B(230,'worried','look',{from:40}),friends:[F('circle',640),F('square',545)]}),
  shot('Block','Have you seen a little golden triangle?',{b:B(300,'worried','reach'),friends:[F('circle',640,'listen'),F('square',545,'listen')],thought:'triangle'}),
  shot('Friends','Yes! He followed the shining path.',{b:B(320,'hopeful','listen'),friends:[F('circle',640,'wave'),F('square',545,'wave')]}),
  shot('Block','Thank you for helping me find my way.',{b:B(340,'happy','wave'),friends:[F('circle',640),F('square',545)]}),
  shot('Block','So many shapes. There’s room here for everyone.',{b:B(890,'determined','walk'),friends:[F('circle',640,'wave'),F('square',545,'wave')],prop:'footprints'})
 ]},
 {place:'portal',shots:[
  tell('The shining path ended at a doorway made of light.',{t:T(330,'curious','look',{from:80})}),
  shot('Triangle','It’s so bright! I wonder where it leads.',{t:T(460,'curious','reach')}),
  shot('Triangle thinks','One more place to look…',{t:T(675,'hopeful','portal')}),
  shot('Block','He went through! I’ll leave a message, just in case.',{b:B(360,'hopeful','write',{from:120}),bridge:'Moments later…'}),
  shot('Block','I love your three corners. I love your big ideas. I love you.',{b:B(675,'happy','portal'),prop:'heart'})
 ]},
 {place:'stepping',shots:[
  tell('On the other side, stepping stones crossed a quiet lake.',{b:B(180,'curious','look',{from:40})}),
  shot('Block','These little stones remind me of something…',{b:B(260,'curious','think'),thought:'triangle'}),
  shot('Block remembers','Your very first hop! I was so proud.',{b:B(290,'happy','wave'),t:T(450,'happy','hop'),prop:'memory',bridge:'Long ago…'}),
  shot('Block remembers','Your steps were different from mine. They were wonderful.',{b:B(320,'happy','reach'),t:T(540,'happy','hop'),prop:'memory'}),
  shot('Block','One careful step at a time. I’m coming, little one.',{b:B(720,'determined','walk',{from:260})})
 ]},
 {place:'picnic',shots:[
  tell('By afternoon Block was tired, and some friends waved him over.',{b:B(230,'worried','rest',{from:40}),friends:[F('circle',610,'wave'),F('square',510,'wave')]}),
  shot('Friends','Come rest with us, Block!',{b:B(300,'hopeful','listen'),friends:[F('circle',610,'wave'),F('square',510,'wave')]}),
  shot('Block','You’re all different shapes, and you look so happy together.',{b:B(340,'curious','look'),friends:[F('circle',610),F('square',510)]}),
  shot('Friends','Belonging means being welcomed. There’s a place for you too!',{b:B(360,'happy','listen'),friends:[F('circle',610,'wave'),F('square',510,'reach')],prop:'heart'}),
  shot('Block','Then I can’t wait to welcome my son home.',{b:B(890,'determined','walk'),friends:[F('circle',610,'wave'),F('square',510,'wave')],thought:'home'})
 ]},
 {place:'hills',light:'dusk',shots:[
  tell('On a quiet hill, Triangle drew what he missed most.',{t:T(320,'sad','draw'),prop:'home-drawing'}),
  shot('Triangle','Our house. Dad. Me…',{t:T(320,'sad','rest'),prop:'home-drawing',thought:'family'}),
  shot('Triangle thinks','Do I still fit here?',{t:T(890,'sad','walk'),prop:'home-drawing'}),
  shot('Block','He drew our home! And he asks if he still fits.',{b:B(330,'hopeful','look',{from:120}),prop:'home-drawing',bridge:'Before the stars came out…'}),
  shot('Block','Always. Our home has room for you, exactly as you are.',{b:B(300,'happy','reach'),prop:'home-heart'})
 ]},
 {place:'sunset',light:'dusk',shots:[
  tell('The sun sank low, but Block kept going.',{b:B(230,'determined','walk',{from:20}),prop:'footprints'}),
  shot('Block','When I find him, I’ll say it just like this.',{b:B(320,'hopeful','think'),thought:'triangle'}),
  shot('Block','You are loved.',{b:B(400,'hopeful','reach'),prop:'heart'}),
  shot('Block','You belong.',{b:B(480,'happy','reach'),prop:'heart'}),
  shot('Block','And I am here. I’ll always come looking for you.',{b:B(740,'determined','walk'),prop:'heart'})
 ]},
 {place:'moon',light:'night',shots:[
  tell('Under the stars, Block stopped to rest and remember.',{b:B(280,'curious','rest',{from:120})}),
  shot('Block','What makes us a family?',{b:B(300,'curious','think'),thought:'family'}),
  shot('Block remembers','Our silly songs…',{b:B(320,'happy','sing'),t:T(465,'happy','sing'),prop:'memory-music',place:'den',light:'fire',bridge:'He remembered…'}),
  shot('Block remembers','Our bedtime stories. Our warm hugs.',{b:B(355,'happy','hug'),t:T(425,'happy','hug'),prop:'memory',place:'den',light:'fire'}),
  shot('Block','None of those things need matching corners.',{b:B(660,'hopeful','walk',{from:300}),prop:'heart'})
 ]},
 {place:'music',light:'dawn',shots:[
  tell('Just before dawn, Triangle hummed to keep himself company.',{t:T(420,'sad','rest',{from:300})}),
  shot('Triangle hums','Hmm hmm hmm… our little bedtime song.',{t:T(420,'hopeful','sing'),prop:'music',hum:'triangle'}),
  shot('Triangle thinks','I wish Dad were here to sing his part.',{t:T(440,'sad','think'),prop:'music',thought:'dad'}),
  shot('Block','I know that song!',{b:B(260,'hopeful','look',{from:120}),prop:'music',bridge:'Across the valley…'}),
  shot('Block hums','Hmm hmm hmm… I’m right here, little one.',{b:B(600,'happy','sing'),prop:'music',hum:'block'})
 ]},
 {place:'ribbon',shots:[
  tell('The wind carried a second voice back.',{t:T(300,'curious','look'),prop:'music'}),
  shot('Triangle','That sounds like Dad!',{t:T(320,'hopeful','hop'),prop:'music'}),
  shot('Triangle thinks','Did he really come all this way for me?',{t:T(440,'curious','think'),thought:'dad'}),
  shot('Triangle','I’ll leave our kite ribbon so he can find me.',{t:T(890,'happy','walk'),prop:'ribbon'}),
  shot('Block','Our bright ribbon! I’m getting closer.',{b:B(440,'happy','reach',{from:120}),prop:'ribbon',bridge:'Minutes later…'})
 ]},
 {place:'garden',shots:[
  tell('Where the ribbon led, Block met someone who knew Triangle.',{b:B(230,'curious','walk',{from:40}),friends:[F('circle',600)]}),
  shot('Friend','He thinks he needs four corners to make you proud.',{b:B(290,'worried','listen'),friends:[F('circle',600,'reach')]}),
  shot('Block','Oh, no. I’m already proud of him!',{b:B(330,'determined','reach'),friends:[F('circle',600)]}),
  shot('Block','Three corners, a kind heart, and his very own ideas.',{b:B(360,'happy','wave'),friends:[F('circle',600)],prop:'heart',thought:'triangle'}),
  shot('Friend','I’ll run ahead and tell him. Wait until he hears!',{b:B(380,'hopeful','wave'),friends:[F('circle',900,'hop')]})
 ]},
 {place:'garden',shots:[
  tell('The friend ran all the way without stopping.',{t:T(470,'sad','rest'),friends:[F('circle',180,'hop',{from:-80})]}),
  shot('Friend','Triangle! Your dad sent you a message.',{t:T(470,'curious','listen'),friends:[F('circle',270,'wave')]}),
  shot('Triangle reads','“You are my son. I love you just as you are.”',{t:T(450,'hopeful','read'),friends:[F('circle',270)]}),
  shot('Triangle','Just as I am? Three corners and everything?',{t:T(450,'happy','reach'),friends:[F('circle',270,'wave')],prop:'heart'}),
  shot('Triangle','Maybe home was my place all along.',{t:T(500,'happy','hop'),friends:[F('circle',270)],thought:'home'})
 ]},
 {place:'garden',shots:[
  tell('This time, Triangle knew exactly what to write.',{t:T(450,'happy','think'),friends:[F('circle',270)]}),
  shot('Triangle writes','“I’m by the garden. Can we go home together?”',{t:T(450,'hopeful','write'),friends:[F('circle',270)]}),
  shot('Friend','I’ll take it to him right now!',{t:T(480,'happy','wave'),friends:[F('circle',-100,'hop')]}),
  shot('Block reads','“Can we go home together?” Of course we can!',{b:B(330,'happy','read'),friends:[F('circle',540)],place:'hills',bridge:'Just over the hill…'}),
  shot('Block','I’m nearly there!',{b:B(890,'happy','walk'),friends:[F('circle',540,'wave')],place:'hills'})
 ]},
 {place:'garden',shots:[
  tell('And then, across the garden, two shapes saw each other.',{b:B(110,'hopeful','walk',{from:-90}),t:T(670,'curious','look')}),
  shot('Triangle','Dad! I can see you!',{b:B(150,'happy','wave'),t:T(660,'happy','wave')}),
  shot('Triangle','Will you still love me if I always look different?',{b:B(180,'hopeful','listen'),t:T(640,'worried','think'),thought:'corners'}),
  shot('Block','Every single day.',{b:B(230,'happy','reach'),t:T(640,'hopeful','rest'),prop:'heart'}),
  shot('Block','You never have to be a block to belong with me.',{b:B(250,'happy','reach'),t:T(620,'happy','reach'),prop:'heart'})
 ]},
 {place:'garden',shots:[
  tell('Only a few small paths lay between them now.',{b:B(250,'happy','rest'),t:T(620,'happy','rest')}),
  shot('Triangle','I’ll wait right here by the flowers.',{b:B(250,'happy','listen'),t:T(630,'happy','hop')}),
  shot('Block','Just a few little paths left!',{b:B(330,'determined','walk'),t:T(630,'happy','wave')}),
  shot('Triangle hums','Hmm hmm hmm… our song sounds better together.',{b:B(350,'happy','sing'),t:T(600,'happy','sing'),prop:'music',hum:'both'}),
  shot('Block','You are my family. You are loved. Let’s go home.',{b:B(390,'happy','reach'),t:T(580,'happy','reach'),prop:'heart'})
 ]},
 {place:'garden',shots:[
  tell('No more notes. No more bridges. Just the two of them.',{b:B(400,'happy','reach'),t:T(560,'hopeful','rest',{from:600})}),
  shot('Triangle','Dad! I thought I didn’t belong.',{b:B(420,'hopeful','listen'),t:T(545,'sad','rest')}),
  shot('Block','You always belong with me. I love you exactly as you are.',{b:B(440,'happy','hug'),t:T(510,'happy','hug'),prop:'heart'}),
  shot('Triangle','Let’s go home together.',{b:B(610,'happy','walk'),t:T(740,'happy','hop')}),
  shot('Block','Your favorite snack, and then a bedtime story?',{b:B(350,'happy','read'),t:T(465,'happy','listen'),prop:'book',place:'den',light:'fire',bridge:'That evening…'}),
  shot('Triangle','Yes, Dad. There’s no place I’d rather be.',{b:B(365,'happy','hug'),t:T(435,'happy','hug'),prop:'heart',place:'den',light:'fire'}),
  shot('Together','Different shapes. One happy family.',{b:B(385,'happy','hug'),t:T(455,'happy','hug'),prop:'heart',place:'home',light:'night',endcard:'The end'})
 ]}
];

export const filmDuration=film=>film.shots.reduce((total,s)=>total+s.duration,0);
export function sampleFilm(film,time){
 const duration=filmDuration(film),clamped=Math.max(0,Math.min(time,duration));let start=0;
 for(let i=0;i<film.shots.length;i++){
  const shot=film.shots[i];
  if(clamped<start+shot.duration||i===film.shots.length-1)return {shot,previous:film.shots[Math.max(0,i-1)],index:i,progress:Math.min(1,(clamped-start)/shot.duration),local:clamped-start,time:clamped,done:clamped===duration};
  start+=shot.duration;
 }
}
export function nextFilm(index,unlockedCount,continuous){return continuous&&index+1<unlockedCount?index+1:null;}

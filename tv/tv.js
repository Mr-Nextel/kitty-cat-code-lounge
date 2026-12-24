// Just Watch: the page at #live-tv. A retro TV with a remote and five groups: old raves, festival tapes, every show's videos (lineups.json), new trailers (tv-list.js) and live streams.
// Each live channel is a company's
// OFFICIAL stream home; pressing Watch opens it in a new tab (this app can't play other sites inside it).
// Channels and dates from Echo's research (Lab #700-701, checked #702) and release calendar (#633-635).
// We never restream or record. The LIVE light shows only while today (Pacific) is inside a show's dates.
{
const C=[
 {id:'insomniac',name:'Insomniac',where:'YouTube',watch:'https://www.youtube.com/insomniac',
  shows:[['EDC Las Vegas: Dusk','2027-05-14','2027-05-16'],['EDC Las Vegas: Dawn','2027-05-21','2027-05-23']],
  src:'https://press.insomniac.com/blog/insomniac-announces-12-days-of-edc-2027-dusk-till-dawn-in-las-vegas-may-13-24',
  sets:'https://lasvegas.edc.com/lineup/set-times',note:'EDC Las Vegas streams live on YouTube, six feeds a day. Audio on Insomniac Radio.'},
 {id:'tomorrowland',name:'Tomorrowland',where:'YouTube',watch:'https://www.youtube.com/@tomorrowland',
  shows:[['Tomorrowland Belgium, weekend 1','2027-07-16','2027-07-18'],['Tomorrowland Belgium, weekend 2','2027-07-23','2027-07-25']],
  src:'https://djmag.com/news/tomorrowland-2027-dates-and-ticket-details-announced',
  sets:'https://belgium.tomorrowland.com/',note:'Streams on YouTube and in the Tomorrowland app. Audio on One World Radio.'},
 {id:'ultra',name:'Ultra',where:'YouTube',watch:'https://www.youtube.com/@UMFTV',
  shows:[['Ultra Miami','2027-03-26','2027-03-28']],
  src:'https://weraveyou.com/2026/04/ultra-miami-2027-dates-tickets/',
  sets:'https://ultramusicfestival.com/',note:'Ultra streams its stages on UMF TV. Set times go out on Instagram and in the Ultra app.'},
 {id:'coachella',name:'Coachella',where:'YouTube',watch:'https://www.youtube.com/coachella',
  shows:[['Coachella, weekend 1','2027-04-09','2027-04-11'],['Coachella, weekend 2','2027-04-16','2027-04-18']],
  src:'https://www.nme.com/news/music/coachella-announce-dates-for-2027-and-how-to-get-tickets-3941844',
  sets:'https://www.coachella.com/youtube-livestream',note:'Coachella streams only on YouTube. Set times are in the Coachella Livestream app.'},
 {id:'qdance',name:'Q-dance',where:'YouTube',watch:'https://www.youtube.com/c/qdance',
  shows:[['Defqon.1','2027-06-24','2027-06-27']],src:'https://weraveyou.com/2026/07/defqon-1-2027-dates-holy-grounds/',
  sets:'https://www.q-dance.com/',note:'Defqon.1 streams its RED stage on Q-dance\'s YouTube. Set times are in the Defqon.1 app.'},
 {id:'creamfields',name:'Creamfields',where:'Twitch',watch:'https://www.creamfields.com/live',
  shows:[['Creamfields','2027-08-26','2027-08-29']],src:'https://www.nme.com/news/music/creamfields-announces-the-prodigy-as-first-2027-headliner-buy-tickets-3968176',
  sets:'https://www.creamfields.com/live',note:'Creamfields streams by stage on Beatport\'s Twitch channels, from its own Live page.'}];
const SOON=['Live DJs','Podcast','Guest Takeover'];
const NONE='HARD, Beyond Wonderland, Nocturnal, Escape, Countdown, Electric Forest, Lightning in a Bottle and most others';
const e=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Today in Pacific, as YYYY-MM-DD (the app shows and computes dates in Pacific).
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date());
const md=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const span=(a,b)=>md(a)+(a===b?'':' to '+md(b))+', '+b.slice(0,4);
function nowOrNext(c){const t=today();const on=c.shows.find(([,a,b])=>t>=a&&t<=b);if(on)return{on:true,s:on};const nx=c.shows.find(([,a])=>a>t);return{on:false,s:nx||null}}
const BIGTV='https://mr-nextel.github.io/kitty-cat-code-lounge/tv/'; // #v=<YouTube id> puts that video on its screen
const IN=!!window.tvInside; // the TV page outside Claude: YouTube's own player sits in the glass there
const SENT=IN&&/^#v=/.test(location.hash); // opened from the app: show the way back
let g=0,i=0; // which group, and which stop in it
// Old tapes: every film on a show page (clips in lineups.json, handed over by index.html), in next-bills.js and in tv-list.js, oldest first.
let shown=[],vids=[];
const year=c=>+c.n.match(/\d{4}$/)?.[0]||9999;
const tapes=()=>[...shown,...Object.entries(window.nextBills||{}).filter(([,b])=>b.clip).map(([n,b])=>({...b.clip,n,h:'#your-music'})),...window.tvMore.tapes].sort((a,b)=>year(a)-year(b));
const groups=()=>[['Before the festivals','Old rave videos. Most open on YouTube, where people shared their own tapes. We go by what they wrote about them.',window.tvMore.raves],
 ['Festival tapes','Promo films from the festivals’ old websites. Pick one and it plays in the TV.',tapes()],
 ['Festival videos','Aftermovies, trailers, wristband unboxings, maps and campsites, one festival at a time. They open on YouTube.',vids],
 ['New trailers','The newest official video we found for each show coming up. They open on YouTube.',window.tvMore.fresh],
 ['Live streams','Each company’s own official stream.',C]].filter(x=>x[2].length).map(([n,a,l])=>[n,IN?a.replace(/(Most|They) open on YouTube/,'They play right here, from YouTube'):a.replace('open on YouTube','play on the big TV, from YouTube'),l]);
const label=c=>c.n?c.n+(c.t?': '+c.t:''):c.name;
const film=c=>`<video controls playsinline preload="metadata" src="${e(c.src)}" aria-label="${e(label(c))}"></video><button class="watch play" data-play>▶ Play</button>`;
const card=c=>inn(c)?`<div class="scr"><div><b>${e(c.n)}</b><span>${e(c.note||line(c))}</span><button class="watch" data-play>▶ Play</button></div></div>`:`<div class="scr"><div><b>${e(c.n)}</b><span>${e(c.note||line(c))}</span><a class="watch" href="${IN?'https://www.youtube.com/watch?v=':BIGTV+'#v='}${e(c.y)}" target="_blank" rel="noopener">▶ Play on ${IN?'YouTube':'the big TV'}</a></div></div>`;
function screen(c){const{on,s}=nowOrNext(c);
 return `<div class="scr ${on?'on':''}">${on?'<span class="live"><i></i>LIVE</span>':''}<div><b>${e(c.name)}</b><span>${on?'is live now: '+e(s[0]):s?'Next: '+e(s[0])+', '+e(span(s[1],s[2])):'No show on the calendar yet'}</span>
  <a class="watch" href="${e(c.watch)}" target="_blank" rel="noopener">${on?'Watch live':'Open the channel'} on ${e(c.where)}</a></div></div>`}
function guide(c){const t=today();
 return `<h3>${e(c.name)}</h3><p>${e(c.note)}</p><ul>${c.shows.map(([n,a,b])=>`<li><b>${e(span(a,b))}</b><span>${e(n)}${t>=a&&t<=b?' <em>on now</em>':''}</span></li>`).join('')}</ul>
 <p class="links"><a href="${e(c.sets)}" target="_blank" rel="noopener">Set times</a>${c.src?` · <a href="${e(c.src)}" target="_blank" rel="noopener">Where these dates come from</a>`:''}</p>`}
const from=c=>`<p class="links">${[!IN&&c.h&&`<a href="${e(c.h)}">Go to ${e(c.n)}</a>`,c.url&&`<a href="${e(c.url)}" target="_blank" rel="noopener">Saved by the Wayback Machine</a>`].filter(Boolean).join(' · ')}</p>`;
const line=c=>c.name?'On '+c.where+(nowOrNext(c).on?'. Live now':''):[c.t&&c.t+'.',c.note,c.by&&(c.fan?'Posted by ':'Official, from ')+c.by+'.'].filter(Boolean).join(' ');
// YouTube's player. It loads only once somebody presses Play, stays the same player from video to video, and moves on by itself at the end.
let yt=null,api=null;
const playing=()=>yt?.getPlayerState?.()===1||yt?.getPlayerState?.()===3;
function tube(c){const gl=document.querySelector('#page .tv .glass');
 if(yt?.loadVideoById&&gl.querySelector('iframe')){yt.loadVideoById(c.y);return}
 gl.classList.add('yt');gl.innerHTML='<div data-tube></div>';yt=null;
 api||=new Promise(ok=>{window.onYouTubeIframeAPIReady=ok;const t=document.createElement('script');t.src='https://www.youtube.com/iframe_api';document.head.append(t)});
 api.then(()=>{const at=gl.querySelector('[data-tube]');if(!at||yt)return;yt=new YT.Player(at,{host:'https://www.youtube-nocookie.com',videoId:cur().y,playerVars:{autoplay:1,playsinline:1,rel:0},
  events:{onReady:()=>{if(hush)yt.mute();yt.playVideo();remote()},onStateChange:x=>{if(x.data===0){const L=groups()[g][2];let n=i;do n=(n+1)%L.length;while(n!==i&&!inn(L[n]));go(g,n,'[data-rem="next"]')}else remote()},onError:()=>{const c=cur();off();gl.innerHTML=`<div class="scr"><div><b>${e(c.n)}</b><span>YouTube won’t play this one here.</span><a class="watch" href="https://www.youtube.com/watch?v=${e(c.y)}" target="_blank" rel="noopener">▶ Play on YouTube</a></div></div>`;remote()}}})})}
function off(){yt?.destroy?.();yt=null;document.querySelector('#page .tv .glass').classList.remove('yt')}
const inn=c=>IN&&c.y&&!window.tvAway?.includes(c.y); // plays in the glass: not one whose owner allows YouTube only
const cur=()=>{const L=groups()[g][2];return L[i]||L[0]};
// Full screen: the picture fills the screen with a slim remote under it. Where the browser has no full screen (iPhone), it fills the window.
const BIG=document.fullscreenEnabled||document.webkitFullscreenEnabled?'⛶ Full screen':'⛶ Expand TV';
function full(on){const t=document.querySelector('#page .tv'),b=t?.querySelector('[data-big]');if(!t)return;t.classList.toggle('full',on);b.setAttribute('aria-pressed',on);b.textContent=on?'✕ Close':BIG;document.documentElement.style.overflow=on?'hidden':''}
function big(){const t=document.querySelector('#page .tv'),on=!t.classList.contains('full');full(on);
 if(on)(t.requestFullscreen||t.webkitRequestFullscreen)?.call(t)?.catch?.(()=>{});else if(document.fullscreenElement||document.webkitFullscreenElement)(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
for(const x of['fullscreenchange','webkitfullscreenchange'])document.addEventListener(x,()=>{if(!document.fullscreenElement&&!document.webkitFullscreenElement)full(false)});
addEventListener('keydown',x=>{if(x.key==='Escape')full(false)});addEventListener('hashchange',()=>{document.documentElement.style.overflow=''});
// The knob clicks round one notch (30 degrees) for each channel, forward or back; a long jump is one full turn at most.
let turn=0,at=[0,0];
function knob(n){let d=i-at[1];if(g!==at[0])d=g>at[0]?3:-3;else if(n>2&&Math.abs(d)===n-1)d=-Math.sign(d);at=[g,i];turn+=30*Math.max(-12,Math.min(12,d));const k=document.querySelector('#page .tv .knob i');k.getBoundingClientRect();k.style.transform=`rotate(${turn}deg)`}
function draw(){const G=groups(),[name,about,L]=G[g],c=L[i]||L[0],p=document.querySelector('#page .tv');if(!p)return;
 const old=p.querySelector('video');if(old){old.pause();old.removeAttribute('src');old.load()} // a film left behind would keep downloading
 p.querySelector('[data-sets]').innerHTML=G.map(([n,,l],k)=>`<button data-group="${k}" aria-pressed="${k===g}"><b>${e(n)}</b><span>${l===C?C.some(c=>nowOrNext(c).on)?'Live now':l.length+' channels':l.length+' videos'}</span></button>`).join('');
 if(inn(c)&&yt)tube(c);else{if(yt)off();p.querySelector('[data-screen]').classList.remove('on');p.querySelector('[data-screen]').innerHTML=c.name?screen(c):c.y?card(c):film(c)}
 // The dial: a knob that turns one stop at a time through the group, and a pull-down that jumps anywhere.
 p.querySelector('[data-bar]').innerHTML=`<button class="knob" data-knob aria-label="Next channel"><i style="transform:rotate(${turn}deg)"></i></button><label class="pick"><span>Channel ${i+1} of ${L.length}</span><select data-pick>${G.map(([n,,l],a)=>`<optgroup label="${e(n)}">${l.map((c,b)=>`<option value="${a},${b}"${a===g&&b===i?' selected':''}>${e(label(c)+(c.name&&nowOrNext(c).on?' (live now)':''))}</option>`).join('')}</optgroup>`).join('')}
 <optgroup label="Coming soon">${SOON.map(s=>`<option disabled>${e(s)}</option>`).join('')}</optgroup></select></label>`;knob(L.length);
 p.querySelector('[data-guide]').innerHTML=`<h2>${e(name)}</h2><p>${e(about)}</p>${c.url||c.h?from(c):''}${c.f?`<label class="pick fests"><span>Festival</span><select data-fest>${[...new Set(L.map(v=>v.f))].map(f=>`<option value="${L.findIndex(v=>v.f===f)}"${f===c.f?' selected':''}>${e(f)} (${L.filter(v=>v.f===f).length})</option>`).join('')}</select></label>`:''}<div class="tps">${L.map((v,k)=>v.f!==c.f?'':(c=>`<button data-go="${k}" aria-pressed="${k===i}"><b>${e(c.n||c.name)}</b><span>${e(line(c))}</span></button>`)(v)).join('')}</div>${c.name?guide(c)+`<p>No official stream: ${e(NONE)}. Their set times still go on each festival’s own site.</p>`:''}`}
// Turn to a stop, keep the focus on whatever was used, and start a film if it is one.
function go(a,b,focus){g=a;i=b;draw();const p=document.querySelector('#page .tv');p.querySelector(focus)?.focus({preventScroll:true});const v=p.querySelector('video');if(v){v.muted=hush;v.play().catch(()=>{})}else if(inn(cur()))tube(cur());remote()}
// The banner: every live stream still to come, soonest first, from the same dates as the channels. Pressing one turns to its channel.
const days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
function banner(){const t=today(),up=C.flatMap((c,k)=>c.shows.map(([n,a,b])=>({n,a,b,k,w:c.where}))).filter(s=>s.b>=t).sort((x,y)=>x.a<y.a?-1:x.a>y.a?1:0);
 return up.length?`<h2 id="upH">Coming up on live stream</h2><div class="up" role="group" aria-labelledby="upH" tabindex="0">${up.map(s=>{const d=days(t,s.a);return `<button data-up="${s.k}" title="${e(span(s.a,s.b))}, on ${e(s.w)}"${d<=0?' class="now"':''}><b>${e(s.n)}</b> <em>${d<=0?'LIVE NOW':d===1?'Tomorrow':'In '+d+' days'}</em></button>`}).join('')}</div>`:''}
// Find a video: every word typed must be in its name, title, note or uploader. Eight show until Show all is pressed; Enter takes the first.
let every=false;
const flat=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'');
function find(){const box=document.querySelector('#tvFind'),out=document.querySelector('#page .tv [data-hits]'),w=flat(box.value).split(/\s+/).filter(Boolean);
 if(!w.length){out.innerHTML='';return}
 const L=groups().flatMap(([n,,l],a)=>l.map((c,b)=>({a,b,c,n,t:flat(label(c)+' '+line(c)+' '+n)}))).filter(x=>w.every(k=>x.t.includes(k)));
 out.innerHTML=(L.length?`<p>${L.length} ${L.length===1?'match':'matches'}${L.length>8&&!every?`, first 8<button data-all>Show all ${L.length}</button>`:''}</p>`:'<p>Nothing by that name. Try a festival or a year.</p>')+L.slice(0,every?L.length:8).map(x=>`<button data-hit="${x.a},${x.b}"><b>${e(label(x.c))}</b><span>${e(x.n)}</span></button>`).join('')}
function pick(v){const box=document.querySelector('#tvFind');box.value='';every=false;find();go(...v.split(',').map(Number),'[data-rem="play"]');document.querySelector('#page .tv .stage').scrollIntoView({block:'center'})}
// The remote: back, play, next, sound and a surprise. It works the same channels as the knob.
let hush=false;
const REMOTE=`<div class="rem" role="group" aria-label="Remote"><button data-rem="luck" class="luck"><i aria-hidden="true">🎲</i>Surprise me</button><button data-rem="prev"><i aria-hidden="true">◀</i>Back</button><button data-rem="play" class="big"><i aria-hidden="true">▶</i><span>Play</span></button><button data-rem="next"><i aria-hidden="true">▶▶</i>Next</button><button data-rem="mute" aria-pressed="false"><i aria-hidden="true">🔊</i><span>Sound on</span></button><button data-big class="bigs" aria-pressed="false">${BIG}</button><b class="logo" aria-hidden="true">Wristbands</b></div>`;
// What the play and sound buttons say: sound only works on films that play right here.
function remote(){const p=document.querySelector('#page .tv'),v=p?.querySelector('video'),q=k=>p.querySelector(`[data-rem="${k}"]`);if(!p)return;const on=v?!v.paused:playing(),here=v||inn(cur());
 q('play').innerHTML=`<i aria-hidden="true">${on?'❚❚':'▶'}</i><span>${on?'Pause':here||cur().y?'Play':'Open'}</span>`;
 q('mute').disabled=!here;q('mute').setAttribute('aria-pressed',hush);q('mute').innerHTML=`<i aria-hidden="true">${hush?'🔇':'🔊'}</i><span>${hush?'Sound off':'Sound on'}</span>`}
function press(k){const G=groups(),L=G[g][2],v=document.querySelector('#page .tv video'),at=`[data-rem="${k}"]`;
 if(k==='prev'||k==='next')go(g,(i+(k==='next'?1:L.length-1))%L.length,at);
 else if(k==='luck'){const all=G.flatMap(([,,l],a)=>l===C?[]:l.map((_,b)=>[a,b])).filter(([a,b])=>a!==g||b!==i);go(...all[Math.floor(Math.random()*all.length)],at)}
 else if(k==='mute'){hush=!hush;if(v)v.muted=hush;yt?.[hush?'mute':'unMute']?.()}
 else if(inn(cur())){if(!yt)tube(cur());else playing()?yt.pauseVideo():yt.playVideo()}
 else if(!v)document.querySelector('#page .tv .glass a.watch')?.click();
 else if(v.paused)v.play().catch(()=>{});else v.pause();
 remote()}
window.tvPage={html:`<div class="tv"><div class="hero"><div class="in">${IN?SENT?"<button data-shut>✕ Back to Wristbands</button>":"":"<button data-home>Back to the archive</button>"}<h1>Just Watch</h1><p>${IN?"Old raves and festival videos, straight from YouTube.":"Old tapes play right here. Videos play on the big TV, live streams on their own official page."}</p><div class="find"><label for="tvFind">Find a video</label><input id="tvFind" type="search" placeholder="Try ultra 2024" autocomplete="off" enterkeyhint="search"><div data-hits aria-live="polite"></div></div></div></div>
 <section class="set"><div class="in"><div class="stage"><div class="spk" aria-hidden="true"><i></i><i></i><i></i></div>
 <div class="box"><div class="cab"><div class="glass" data-screen></div><div class="chbar" data-bar role="group" aria-label="Channels"></div></div><div class="legs"><i></i><i></i></div></div>
 <div class="spk" aria-hidden="true"><i></i><i></i><i></i></div></div>
 ${REMOTE}
 <div class="sets" data-sets role="group" aria-label="What to watch"></div><div data-banner></div>
 <div class="guide" data-guide></div></div></section></div>`,
 start(list,videos=[]){shown=list;vids=videos;if(IN)i=Math.max(0,groups()[0][2].findIndex(inn));draw();remote();document.querySelector('#page .tv [data-banner]').innerHTML=banner();const p=document.querySelector('#page .tv');
 p.querySelector('[data-shut]')?.addEventListener('click',ev=>{const b=ev.currentTarget;window.close();setTimeout(()=>{b.textContent='Close this tab to go back'},400)}); // the app is still open behind this tab
 const y=IN&&location.hash.match(/^#v=([\w-]{11})$/)?.[1];if(y)groups().some(([,,l],a)=>{const b=l.findIndex(c=>c.y===y);if(b<0)return false;go(a,b,'[data-rem="play"]');p.querySelector('.stage').scrollIntoView({block:'center'});return true}); // sent here from the app with a video
 p.addEventListener('click',ev=>{const b=ev.target.closest('[data-hit],[data-all],[data-big],[data-group],[data-knob],[data-go],[data-play],[data-rem],[data-up]');if(!b)return;const d=b.dataset;if(d.rem)press(d.rem);else if(d.hit)pick(d.hit);else if('all'in d){every=true;find();p.querySelectorAll('[data-hit]')[8]?.focus()}else if('big'in d)big();else if(d.up){go(groups().findIndex(x=>x[2]===C),+d.up,`[data-up="${d.up}"]`);p.querySelector('.stage').scrollIntoView({block:'center'})}else if('play'in d){if(inn(cur())){tube(cur());return}const v=p.querySelector('video');v.focus({preventScroll:true});v.play().catch(()=>{})}else if(d.group){go(+d.group,0,`[data-group="${d.group}"]`);p.querySelector('.stage').scrollIntoView({block:'nearest'})}else if('knob'in d)go(g,(i+1)%groups()[g][2].length,'[data-knob]');else{go(g,+d.go,`[data-go="${d.go}"]`);p.querySelector('.stage').scrollIntoView({block:'center'})}});
 // The big Play button shows whenever the film is stopped.
 for(const[k,on]of[['play',true],['pause',false]])p.addEventListener(k,ev=>{if(ev.target.isConnected)p.querySelector('.glass').classList.toggle('on',on);remote()},true);
 p.addEventListener('input',ev=>{if(ev.target.id==='tvFind'){every=false;find()}});p.addEventListener('focusin',ev=>{if(ev.target.id==='tvFind')find();else if(!ev.target.closest('.find'))p.querySelector('[data-hits]').innerHTML=''});p.addEventListener('pointerdown',ev=>{if(!ev.target.closest('.find'))p.querySelector('[data-hits]').innerHTML=''});p.addEventListener('keydown',ev=>{if(ev.target.id!=='tvFind')return;if(ev.key==='Enter'){ev.preventDefault();const b=p.querySelector('[data-hit]');if(b)pick(b.dataset.hit)}else if(ev.key==='Escape'){ev.target.value='';find()}});
 if(IN)addEventListener('keydown',ev=>{if(ev.target.closest('select,input,button,a')&&[' ','Enter'].includes(ev.key)||ev.target.closest('select,input'))return;const k={ArrowRight:'next',ArrowLeft:'prev',' ':'play',m:'mute'}[ev.key];if(k){ev.preventDefault();press(k)}else if(ev.key==='f')big()});
 p.addEventListener('change',ev=>{if('pick'in ev.target.dataset)go(...ev.target.value.split(',').map(Number),'[data-pick]');else if('fest'in ev.target.dataset)go(g,+ev.target.value,'[data-fest]')})}};
}

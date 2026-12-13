// EMBERLINE entry point: input, keyboard, and a bot that plays real turns
// through the same action functions for screenshots (?shot=1..4).
import { newRun, startField, heroMove, heroAct, endPlayerTurn, takeUpgrade,
  chooseNode, damagePreview, moveTiles, targetsOf, dist, MAP_NODES, mapOptions } from './engine.js';
import { draw, BX, BY, TILE, helpText } from './render.js';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let s = newRun(); startField(s,0);
let bannerUntil = Date.now()+2600;
function frame(){
  if (Date.now()>bannerUntil) s.banner='';
  s.fx = s.fx.filter(e=>++e.t<70);
  draw(ctx,s); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
function tileFromEvent(e){
  const r=canvas.getBoundingClientRect();
  const x=(e.clientX-r.left)*1280/r.width, y=(e.clientY-r.top)*720/r.height;
  return { x, y, tx:Math.floor((x-BX)/TILE), ty:Math.floor((y-BY)/TILE) };
}
canvas.addEventListener('click', e=>{
  const {x,y,tx,ty}=tileFromEvent(e);
  if (s.screen==='draft'){
    const i=Math.floor((x-190)/310);
    if (i>=0&&i<3&&y>250&&y<550) takeUpgrade(s,s.draft[i]);
    return;
  }
  if (s.screen==='map'){
    for (const i of mapOptions(s)){ const n=MAP_NODES[i];
      if (Math.hypot(x-(n.x+90),y-(n.y-10))<62) chooseNode(s,i); }
    bannerUntil=Date.now()+2600; return;
  }
  if (s.screen!=='battle') return;
  if (y>558&&y<606&&x>712){ // panel buttons
    if (x<880) s.mode='strike'; else if (x<1042) s.mode='shove';
    else { endPlayerTurn(s); bannerUntil=Date.now()+2600; }
    refreshForecast(); return;
  }
  const hero=s.heroes.find(h=>h.alive&&h.x===tx&&h.y===ty);
  if (hero){ s.sel=hero; refreshForecast(); return; }
  if (!s.sel) return;
  const foe=s.foes.find(f=>f.alive&&f.x===tx&&f.y===ty);
  if (foe && targetsOf(s,s.sel).includes(foe)){
    if (s.forecast && s.forecast.foe===foe){ heroAct(s,s.sel,foe); }
    else s.forecast={ foe, ...damagePreview(s,s.sel,foe,s.mode) };
    return;
  }
  if (heroMove(s,s.sel,tx,ty)) refreshForecast();
});
function refreshForecast(){
  if (!s.sel || s.sel.acted){ s.forecast=null; return; }
  const t=targetsOf(s,s.sel)[0];
  s.forecast = t ? { foe:t, ...damagePreview(s,s.sel,t,s.mode) } : null;
}
addEventListener('keydown', e=>{
  const k=e.key.toLowerCase();
  if (k==='r'){ s=newRun(); startField(s,0); bannerUntil=Date.now()+2600; return; }
  if (k==='h'){ alert(helpText()); return; }
  if (s.screen==='draft' && ['1','2','3'].includes(k)){ takeUpgrade(s,s.draft[+k-1]); return; }
  if (s.screen!=='battle') return;
  if (k==='1'){ s.mode='strike'; refreshForecast(); }
  if (k==='2'){ s.mode='shove'; refreshForecast(); }
  if (k==='enter'||k===' '){ endPlayerTurn(s); bannerUntil=Date.now()+2600; }
  if (k==='tab'){ e.preventDefault();
    const ready=s.heroes.filter(h=>h.alive&&!h.acted);
    if(ready.length){ s.sel=ready[(ready.indexOf(s.sel)+1)%ready.length]; refreshForecast(); } }
});
// --- Bot: plays genuine turns with the public action API. ---
function botHeroTurn(h, saveFoes=false){
  if (!h.alive || h.acted) return;
  s.sel=h;
  const foes=s.foes.filter(f=>f.alive);
  if(!foes.length) return;
  // 1) Hunt a lava shove: try every reachable tile as the shove origin.
  const origins=[{x:h.x,y:h.y,cost:0},...moveTiles(s,h)];
  let plan=null;
  for(const o of origins){
    const ox=h.x, oy=h.y; h.x=o.x; h.y=o.y; s.mode='shove';
    for(const f of targetsOf(s,h)){
      const p=damagePreview(s,h,f,'shove');
      if(saveFoes && p.kills && !p.intoLava) continue; // save foes for the lava
      const score=(p.intoLava?100:0)+(p.endY-f.y)*10+p.dmg-o.cost;
      if(!plan || score>plan.score) plan={o,f,p,score};
    }
    h.x=ox; h.y=oy;
  }
  if(plan && (plan.p.intoLava || plan.p.endY>=plan.f.y)){
    if(plan.o.cost>0) heroMove(s,h,plan.o.x,plan.o.y);
    s.mode='shove'; heroAct(s,h,plan.f); return;
  }
  // 2) Move to stand above the nearest foe, setting up a downward shove.
  const near=foes.slice().sort((a,b)=>dist(h,a)-dist(h,b))[0];
  const tiles=moveTiles(s,h).sort((a,b)=>{
    const da=Math.abs(a.x-near.x)+Math.abs(a.y-(near.y-1));
    const db=Math.abs(b.x-near.x)+Math.abs(b.y-(near.y-1));
    return da-db; });
  const dest=tiles.find(t=>t.y<s.lavaRow-1) || tiles[0];
  if (dest) heroMove(s,h,dest.x,dest.y);
  // 3) Shove down if possible now, else strike the weakest in range.
  s.mode='shove';
  let t=targetsOf(s,h).filter(f=>{ const p=damagePreview(s,h,f,'shove');
      return !saveFoes || p.intoLava || !p.kills; })
    .sort((a,b)=>
    damagePreview(s,h,b,'shove').endY-damagePreview(s,h,a,'shove').endY)[0];
  if (t && damagePreview(s,h,t,'shove').endY>=t.y){ heroAct(s,h,t); return; }
  s.mode='strike';
  t=targetsOf(s,h).filter(f=>!saveFoes || f.hp>damagePreview(s,h,f,'strike').dmg)
    .sort((a,b)=>a.hp-b.hp)[0];
  if (t) heroAct(s,h,t);
}
function botPlayField(maxRounds){
  let guard=0;
  while(s.screen==='battle' && guard++<maxRounds){
    for(const h of s.heroes) botHeroTurn(h);
    if(s.screen!=='battle') break;
    endPlayerTurn(s);
  }
}
const shot=new URLSearchParams(location.search).get('shot');
if (shot){
  s.banner='';
  if (shot==='1'){ // opening: Mira advances into bow range, forecast live
    const mira=s.heroes[1]; s.sel=mira; s.mode='strike';
    let best=null;
    for(const t of moveTiles(s,mira)){
      const ox=mira.x, oy=mira.y; mira.x=t.x; mira.y=t.y;
      for(const f of targetsOf(s,mira)){
        const p=damagePreview(s,mira,f,'strike');
        const score=p.dmg*10-t.cost+(s.terrain[t.y][t.x]==='V'?5:0);
        if(!best || score>best.score) best={t,f,score};
      }
      mira.x=ox; mira.y=oy;
    }
    if(best){ heroMove(s,mira,best.t.x,best.t.y);
      s.forecast={ foe:best.f, ...damagePreview(s,mira,best.f,'strike') }; }
    else refreshForecast();
  } else if (shot==='2'){ // campaign: win field 1, rest, Ventworks, lava kill
    botPlayField(30);
    if(s.screen==='draft') takeUpgrade(s,s.draft[1]);
    if(s.screen==='map'){ chooseNode(s,2); chooseNode(s,4); }
    let guard=0;
    while(s.screen==='battle' && s.lavaKills<1 && guard++<12){
      for(const h of s.heroes) botHeroTurn(h,true);
      if(s.screen!=='battle' || s.lavaKills>=1) break;
      endPlayerTurn(s);
    }
    if(s.screen==='battle'){ s.sel=s.heroes[1]; s.mode='strike'; refreshForecast();
      if(!s.forecast){ s.sel=s.heroes[0]; refreshForecast(); } }
  } else if (shot==='3'){ // bot wins field 1 -> draft screen
    botPlayField(30);
  } else if (shot==='4'){ // draft taken -> branching map
    botPlayField(30);
    if(s.screen==='draft') takeUpgrade(s,s.draft[0]);
  }
  s.banner=''; s.fx=[];
  draw(ctx,s);
  document.title='shot-ready';
}

// Sound: tiny WebAudio ticks, created on first user gesture only.
let audio=null;
canvas.addEventListener('pointerdown', ()=>{
  if(!audio){ try{ audio=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} }
  if(audio){ const o=audio.createOscillator(), g=audio.createGain();
    o.frequency.value= s.mode==='shove'?180:320; g.gain.value=0.04;
    o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime+0.07); }
});

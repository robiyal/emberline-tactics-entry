// EMBERLINE entry point: mouse and keyboard input (click hero, blue tile
// moves, click foe for forecast then again to confirm; 1 strike, 2 shove,
// Enter end turn, Tab next hero, R restart, H help), the screenshot bot
// staging frames via ?shot=1..4, and tiny WebAudio ticks on first gesture.
// Systems live in src/systems/: heroes, foes, boss-warlord, terrain-fields,
// lava-clock, shove-physics, forecast, intent-telegraph, combat,
// draft-upgrades (96), relics + relic-catalog (48), foe-variants (36),
// battlefield-generator (144 Ember Trials), campaign-map, field-setup,
// run-state. Press T on the map for a generated trial battlefield.
import { newRun, moveTiles } from './systems/run-state.js';
import { startField, startTrial } from './systems/field-setup.js';
import { heroMove, heroAct } from './systems/combat.js';
import { endPlayerTurn } from './systems/lava-clock.js';
import { takeUpgrade } from './systems/draft-upgrades.js';
import { chooseNode, MAP_NODES, mapOptions } from './systems/campaign-map.js';
import { targetsOf, damagePreview } from './systems/forecast.js';
import { draw, BX, BY, TILE, helpText } from './render.js';
import { botHeroTurn, botPlayField } from './screenshot-bot.js';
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
  if (k==='t' && (s.screen==='map' || s.screen==='over')){
    startTrial(s, s.trialsCleared + s.kills); bannerUntil=Date.now()+2600; return; }
  if (s.screen==='draft' && ['1','2','3'].includes(k)){ takeUpgrade(s,s.draft[+k-1]); return; }
  if (s.screen!=='battle') return;
  if (k==='1'){ s.mode='strike'; refreshForecast(); }
  if (k==='2'){ s.mode='shove'; refreshForecast(); }
  if (k==='enter'||k===' '){ endPlayerTurn(s); bannerUntil=Date.now()+2600; }
  if (k==='tab'){ e.preventDefault();
    const ready=s.heroes.filter(h=>h.alive&&!h.acted);
    if(ready.length){ s.sel=ready[(ready.indexOf(s.sel)+1)%ready.length]; refreshForecast(); } }
});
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
    botPlayField(s,30);
    if(s.screen==='draft') takeUpgrade(s,s.draft[1]);
    if(s.screen==='map'){ chooseNode(s,2); chooseNode(s,4); }
    let guard=0;
    while(s.screen==='battle' && s.lavaKills<1 && guard++<12){
      for(const h of s.heroes) botHeroTurn(s,h,true);
      if(s.screen!=='battle' || s.lavaKills>=1) break;
      endPlayerTurn(s);
    }
    if(s.screen==='battle'){ s.sel=s.heroes[1]; s.mode='strike'; refreshForecast();
      if(!s.forecast){ s.sel=s.heroes[0]; refreshForecast(); } }
  } else if (shot==='3'){ // bot wins field 1 -> draft screen
    botPlayField(s,30);
  } else if (shot==='4'){ // draft taken -> branching map
    botPlayField(s,30);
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

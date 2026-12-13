// Screenshot bot system: plays genuine turns through the same public action
// API a human uses (heroMove, heroAct, endPlayerTurn, takeUpgrade,
// chooseNode) to stage the four dossier frames — opening forecast, a real
// lava kill in the Ventworks, the 1-of-3 draft, the branching map. Its
// tactics: hunt lava shoves from every reachable tile, stand above the
// nearest foe to shove downhill, optionally save foes for the lava.
import { moveTiles, dist } from './systems/run-state.js';
import { targetsOf, damagePreview } from './systems/forecast.js';
import { heroMove, heroAct } from './systems/combat.js';
import { endPlayerTurn } from './systems/lava-clock.js';
export function botHeroTurn(s,h, saveFoes=false){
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
export function botPlayField(s,maxRounds){
  let guard=0;
  while(s.screen==='battle' && guard++<maxRounds){
    for(const h of s.heroes) botHeroTurn(s,h);
    if(s.screen!=='battle') break;
    endPlayerTurn(s);
  }
}

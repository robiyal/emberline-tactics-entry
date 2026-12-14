// Lava clock system: the turn timer that defines EMBERLINE. After the foe
// phase, every 2 rounds (every round on elite and boss fields) the lava
// climbs one row from below the 9x7 board; the next row is dashed and
// labelled NEXT, units caught in molten rows take 8 damage, and ground
// only ever shrinks — shove the enemy in before it takes your ground.
// The foe phase itself: each foe advances on the nearest hero and strikes
// for its telegraphed forecast damage if in range.
import { FIELDS } from './terrain-fields.js';
import { log, moveTiles, dist } from './run-state.js';
import { damagePreview } from './forecast.js';
import { applyDamage, checkFieldEnd } from './combat.js';
import { computeIntents } from './intent-telegraph.js';
import { relicPower } from './relic-catalog.js';
function lavaDamage(s,u){
  return u.side==='hero' ? Math.max(1, 8 - relicPower(s,'lavaguard')) : 8;
}
export function endPlayerTurn(s){
  if (s.screen!=='battle' || s.over) return;
  s.phase='foe'; s.sel=null; s.forecast=null;
  for (const f of s.foes){
    if (!f.alive) continue;
    const heroes = s.heroes.filter(h=>h.alive); if(!heroes.length) break;
    let target = heroes.slice().sort((a,b)=>dist(f,a)-dist(f,b))[0];
    if (dist(f,target) > f.range){
      const tiles = moveTiles(s,f).sort((a,b)=>
        (Math.abs(a.x-target.x)+Math.abs(a.y-target.y)) - (Math.abs(b.x-target.x)+Math.abs(b.y-target.y)));
      const best = tiles.find(t=>Math.abs(t.x-target.x)+Math.abs(t.y-target.y) <= f.range) || tiles[0];
      if (best){ f.x=best.x; f.y=best.y; }
    }
    target = s.heroes.filter(h=>h.alive).sort((a,b)=>dist(f,a)-dist(f,b))[0];
    if (target && dist(f,target)<=f.range){
      const dmg = damagePreview(s,f,target,'strike').dmg;
      log(s, f.name + ' hits ' + target.name + ' for ' + dmg + '.');
      applyDamage(s,target,dmg,'foe');
    } else log(s, f.name + ' advances.');
    if (f.y >= s.lavaRow) applyDamage(s,f,8,'lava');
  }
  if (checkFieldEnd(s)) return;
  s.round++; s.phase='player';
  const every = (s.fieldDef || FIELDS[s.fieldIndex]).lavaEvery;
  if (s.round>1 && (s.round-1)%every===0 && s.lavaRow>1){
    s.lavaRow--;
    s.banner='THE LAVA CLIMBS'; s.bannerSub='Row ' + (s.lavaRow+1) + ' is molten. Next rise in ' + every + (every===1?' round.':' rounds.');
    log(s,'Lava climbs to row ' + (s.lavaRow+1) + '.');
    for (const u of [...s.heroes,...s.foes]) if (u.alive && u.y>=s.lavaRow) applyDamage(s,u,lavaDamage(s,u),'lava');
  }
  for (const h of s.heroes){ h.moved=false; h.acted=false; }
  if (checkFieldEnd(s)) return;
  computeIntents(s);
}

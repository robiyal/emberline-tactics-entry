// Forecast system: every strike and shove is previewed before it is
// confirmed — exact damage after terrain (high ground +1, Mira +1 more,
// High Lens +2; cover -2, Ash Ward -2 more), whether the foe dies, shove
// landing tile, collision +3, and lava kill. Targets are range-checked
// (shove range 1, strike range per hero: Blade 1, Pyre 3, Bow 4), so the
// player plans the whole round against the intent telegraphs.
import { tileAt, dist } from './run-state.js';
import { shoveDistance, shovePath } from './shove-physics.js';
import { relicPower } from './relic-catalog.js';
export function targetsOf(s,u){
  const pool = u.side==='hero' ? s.foes : s.heroes;
  const rng = s.mode==='shove' && u.side==='hero' ? 1 : u.range;
  return pool.filter(t=>t.alive && dist(u,t)<=rng && dist(u,t)>=1);
}
export function damagePreview(s, atk, def, mode){
  let dmg = atk.dmg;
  if (atk.side==='hero') dmg += relicPower(s,'dmg');
  if (tileAt(s,atk.x,atk.y)==='^') dmg += 1 + (s.upgradesTaken.includes('lens')?2:0) + (atk.id==='mira'?1:0)
    + (atk.side==='hero' ? relicPower(s,'high') : 0);
  if (tileAt(s,def.x,def.y)==='C') dmg -= 2 + (s.upgradesTaken.includes('ward')?2:0)
    + (def.side==='hero' ? relicPower(s,'cover') : 0);
  dmg = Math.max(1, dmg);
  if (mode==='shove'){
    const push = shoveDistance(s,atk);
    const path = shovePath(s,atk,def,push);
    const intoLava = path.endY >= s.lavaRow;
    const collision = path.blocked ? 3 : 0;
    return { dmg: intoLava ? def.hp : 1 + collision, push, intoLava, collision,
      kills: intoLava || def.hp <= 1+collision, endX:path.endX, endY:path.endY };
  }
  return { dmg, kills: def.hp<=dmg, intoLava:false, push:0, collision:0 };
}

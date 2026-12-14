// Shove physics system: the signature weapon. A shove pushes a foe 1-2
// tiles (Kael 2, others 1; +1 from an ember vent, +1 from Ram Mantle).
// Slamming into basalt or another unit adds +3 collision damage; pushing
// a foe past the lava line kills it outright whatever its HP — a 17 HP
// Basalt Brute dies to one good shove. Path, landing tile and blockage
// are computed before the player confirms (see forecast.js).
import { COLS, ROWS } from './terrain-fields.js';
import { tileAt, unitAt } from './run-state.js';
import { relicPower } from './relic-catalog.js';
export function shoveDistance(s,u){
  return u.shove + (s.upgradesTaken.includes('ram')?1:0)
    + relicPower(s,'shove')
    + (tileAt(s,u.x,u.y)==='V' ? 1 + relicPower(s,'vent') : 0);
}
export function shovePath(s,atk,def,push){
  const dx = Math.sign(def.x-atk.x), dy = Math.sign(def.y-atk.y);
  let x=def.x, y=def.y, blocked=false;
  for(let i=0;i<push;i++){ const nx=x+dx, ny=y+dy;
    if (ny>=s.lavaRow && ny<ROWS+2){ x=nx; y=ny; break; }
    if (tileAt(s,nx,ny)==='#' || unitAt(s,nx,ny) || nx<0||nx>=COLS||ny<0){ blocked=true; break; }
    x=nx; y=ny; }
  return { endX:x, endY:y, blocked };
}

// Field setup system: deploys a battle — terrain grid from the field map,
// heroes at column B rows 2/4/6, foes at their declared tiles with full HP
// and intent telegraphs computed, lava below row 7, round 1, banner naming
// the field and its lava clock ("Lava climbs every 2 rounds — shove them
// in", every round on elite and boss fields).
import { ROWS, FIELDS } from './terrain-fields.js';
import { FOE_DEFS } from './foes.js';
import { log } from './run-state.js';
import { computeIntents } from './intent-telegraph.js';
let uid = 1000;
export function startField(s, idx){
  const f = FIELDS[idx]; s.fieldIndex = idx; s.round = 1; s.phase='player';
  s.terrain = f.map.map(r=>r.split('')); s.lavaRow = ROWS; s.sel=null; s.forecast=null;
  s.heroes.forEach((h,i)=>{ h.x=1; h.y=1+i*2; h.moved=false; h.acted=false; h.alive=h.hp>0; });
  s.foes = f.foes.map(([kind,x,y])=>{ const d=FOE_DEFS[kind];
    return { ...d, kind, uid:uid++, side:'foe', x, y, maxHp:d.hp, alive:true, intent:null }; });
  s.screen='battle'; s.over=false;
  s.banner = f.name; s.bannerSub = 'Lava climbs every ' + f.lavaEvery + (f.lavaEvery===1?' round':' rounds') + ' — shove them in.';
  log(s, f.name + '. The lava waits below row 7.');
  computeIntents(s);
}

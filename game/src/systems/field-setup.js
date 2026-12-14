// Field setup system: deploys a battle — terrain grid from the field map,
// heroes at column B rows 2/4/6, foes at their declared tiles with full HP
// and intent telegraphs computed, lava below row 7, round 1, banner naming
// the field and its lava clock. Two doors: startField deploys one of the
// 5 hand-built campaign fields (Ashen foe originals); startTrial deploys
// one of the 144 generated battlefields with its seeded foe variants
// (36 kinds x affixes). Both write s.fieldDef, the single field record
// the header, lava clock and field-end checks read.
import { ROWS, FIELDS } from './terrain-fields.js';
import { variantDef } from './foe-variants.js';
import { generateBattlefield, BATTLEFIELD_COUNT } from './battlefield-generator.js';
import { log } from './run-state.js';
import { computeIntents } from './intent-telegraph.js';
let uid = 1000;
function deploy(s, f){
  s.fieldDef = f; s.round = 1; s.phase = 'player';
  s.terrain = f.map.map(r => r.split('')); s.lavaRow = ROWS;
  s.sel = null; s.forecast = null;
  s.heroes.forEach((h, i) => {
    h.x = 1; h.y = 1 + i * 2; h.moved = false; h.acted = false;
    h.alive = h.hp > 0;
  });
  s.foes = f.foes.map(([kind, x, y, affix]) => {
    const d = variantDef(kind, affix || 0);
    return { ...d, kind, uid:uid++, side:'foe', x, y,
      maxHp:d.hp, alive:true, intent:null };
  });
  s.screen = 'battle'; s.over = false;
  s.banner = f.name;
  s.bannerSub = 'Lava climbs every ' + f.lavaEvery +
    (f.lavaEvery === 1 ? ' round' : ' rounds') + ' — shove them in.';
  log(s, f.name + '. The lava waits below row 7.');
  computeIntents(s);
}
export function startField(s, idx){
  s.fieldIndex = idx; s.inTrial = false;
  deploy(s, FIELDS[idx]);
}
export function startTrial(s, trialNumber){
  s.trial = ((trialNumber % BATTLEFIELD_COUNT) + BATTLEFIELD_COUNT) % BATTLEFIELD_COUNT;
  s.inTrial = true;
  deploy(s, generateBattlefield(s.trial));
}

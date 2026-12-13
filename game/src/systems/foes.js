// Foe roster system: 4 enemy kinds with distinct moves, ranges and damage.
// Cinder Imp HP8 MOVE3 RANGE1 DMG3 (fast melee), Ash Spitter HP9 MOVE2
// RANGE3 DMG3 (ranged), Basalt Brute HP17 MOVE2 RANGE1 DMG5 (tank best
// shoved into lava), Magma Warlord HP32 (boss, see boss-warlord.js).
// Every foe telegraphs its intent before it acts (intent-telegraph.js).
import { WARLORD_DEF } from './boss-warlord.js';
export const FOE_DEFS = {
  imp:     { name:'Cinder Imp', hp:8,  move:3, range:1, dmg:3 },
  spitter: { name:'Ash Spitter', hp:9, move:2, range:3, dmg:3 },
  brute:   { name:'Basalt Brute', hp:17, move:2, range:1, dmg:5 },
  warlord: WARLORD_DEF,
};

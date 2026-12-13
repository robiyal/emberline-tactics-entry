// Campaign map system: a branching road of 6 nodes with a real choice at
// every fork — Elite Crucible (lava every round, Crucible Sigil relic) or
// Rest at the Ember Spring (heal party 8 HP), then Obsidian Court or
// Ventworks, then the Boss: Magma Warlord, 32 HP, lava every round.
// Node risks are written on the map before the player commits; party HP,
// kills, lava kills and relics carry across the whole campaign.
import { log } from './run-state.js';
import { startField } from './field-setup.js';
export const MAP_NODES = [
  { kind:'battle', field:0, label:'ASHEN STEPS', x:120, y:430 },
  { kind:'elite', field:2, label:'ELITE · CRUCIBLE', x:330, y:300, risk:'Lava every round · relic' },
  { kind:'rest', field:-1, label:'REST · EMBER SPRING', x:330, y:520, risk:'Heal party 8 HP' },
  { kind:'battle', field:3, label:'OBSIDIAN COURT', x:560, y:410 },
  { kind:'battle', field:1, label:'VENTWORKS', x:560, y:560 },
  { kind:'boss', field:4, label:'BOSS · MAGMA WARLORD', x:820, y:430, risk:'Lava every round · 32 HP' },
];
export const MAP_EDGES = [[0,1],[0,2],[1,3],[2,3],[2,4],[3,5],[4,5]];
export function mapOptions(s){
  return MAP_EDGES.filter(([a])=>a===s.node).map(([,b])=>b);
}
export function chooseNode(s, idx){
  if (!mapOptions(s).includes(idx)) return false;
  const n = MAP_NODES[idx]; s.node = idx;
  if (n.kind==='rest'){ s.heroes.forEach(h=>{ if(h.alive) h.hp=Math.min(h.maxHp,h.hp+8); });
    log(s,'The party rests at the Ember Spring (+8 HP each).'); s.screen='map'; return true; }
  startField(s, n.field); return true;
}

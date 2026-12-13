// Draft upgrade system: winning a field offers 1-of-3 upgrades from a pool
// of 6, each with a numeric stat line — Cinder Boots (all heroes MOVE +1),
// Obsidian Edge (DMG +1), Ram Mantle (shove distance +1), Ember Heart
// (heal 6, max HP +4), High Lens (high ground DMG +2), Ash Ward (cover
// defence +2). Choices rotate by field and kills; taken upgrades stack
// into the forecast maths for the rest of the campaign.
import { log } from './run-state.js';
export const UPGRADES = [
  { id:'boots', name:'Cinder Boots', icon:'»»', text:'Every hero gains +1 move.', stat:'All heroes MOVE +1' },
  { id:'edge', name:'Obsidian Edge', icon:'†', text:'Every hero deals +1 damage.', stat:'All heroes DMG +1' },
  { id:'ram', name:'Ram Mantle', icon:'⇒', text:'Shoves push +1 tile further.', stat:'Shove distance +1' },
  { id:'heart', name:'Ember Heart', icon:'♥', text:'Heal 6 HP and +4 max HP each.', stat:'Party heal 6 · max HP +4' },
  { id:'lens', name:'High Lens', icon:'◎', text:'High ground grants +2 more damage.', stat:'High ground DMG +2' },
  { id:'ward', name:'Ash Ward', icon:'⛨', text:'Cover protects for 2 more.', stat:'Cover defence +2' },
];
export function draftChoices(s){
  const pool = UPGRADES.filter(u=>!s.upgradesTaken.includes(u.id) || u.id==='heart');
  const start = (s.fieldIndex*2 + s.kills) % pool.length;
  return [0,1,2].map(i=>pool[(start+i)%pool.length]);
}
export function takeUpgrade(s, up){
  s.upgradesTaken.push(up.id);
  if (up.id==='boots') s.heroes.forEach(h=>h.move++);
  if (up.id==='edge') s.heroes.forEach(h=>h.dmg++);
  if (up.id==='heart') s.heroes.forEach(h=>{ if(h.alive){ h.maxHp+=4; h.hp=Math.min(h.maxHp,h.hp+6); } });
  log(s,'Upgrade taken: ' + up.name + ' — ' + up.stat + '.');
  s.screen='map';
}

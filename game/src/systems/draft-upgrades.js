// Draft upgrade system: 96 upgrades — 6 bases crossed with 16 modifiers.
// Bases: Cinder Boots (all heroes MOVE +1), Obsidian Edge (DMG +1),
// Ram Mantle (shove distance +1), Ember Heart (heal 6, max HP +4),
// High Lens (high ground DMG +2), Ash Ward (cover defence +2).
// Each modifier adds one written numeric bonus on top of its base:
// heal 4, max HP +2, Kael DMG +1, Mira DMG +1, Pyra DMG +1, party
// heal 3, shove +1 for Kael, MOVE +1 for Mira, and eight more below.
// Winning a field drafts 1 of 3 from the 96 (three different bases);
// taken bases stack into the forecast maths for the rest of the run.
import { log } from './run-state.js';
export const UPGRADE_BASES = [
  { id:'boots', name:'Cinder Boots', icon:'»»', text:'Every hero gains +1 move.', stat:'All heroes MOVE +1' },
  { id:'edge', name:'Obsidian Edge', icon:'†', text:'Every hero deals +1 damage.', stat:'All heroes DMG +1' },
  { id:'ram', name:'Ram Mantle', icon:'⇒', text:'Shoves push +1 tile further.', stat:'Shove distance +1' },
  { id:'heart', name:'Ember Heart', icon:'♥', text:'Heal 6 HP and +4 max HP each.', stat:'Party heal 6 · max HP +4' },
  { id:'lens', name:'High Lens', icon:'◎', text:'High ground grants +2 more damage.', stat:'High ground DMG +2' },
  { id:'ward', name:'Ash Ward', icon:'⛨', text:'Cover protects for 2 more.', stat:'Cover defence +2' },
];
export const UPGRADE_MODIFIERS = [
  { id:'plain',    suffix:'',              bonus:'none',     stat:'' },
  { id:'embers',   suffix:'of Embers',     bonus:'heal4',    stat:'+ heal 4' },
  { id:'basalt',   suffix:'of Basalt',     bonus:'maxhp2',   stat:'+ max HP 2' },
  { id:'blade',    suffix:'of the Blade',  bonus:'kael1',    stat:'+ Kael DMG 1' },
  { id:'bow',      suffix:'of the Bow',    bonus:'mira1',    stat:'+ Mira DMG 1' },
  { id:'pyre',     suffix:'of the Pyre',   bonus:'pyra1',    stat:'+ Pyra DMG 1' },
  { id:'spring',   suffix:'of the Spring', bonus:'party3',   stat:'+ party heal 3' },
  { id:'ram2',     suffix:'of the Ram',    bonus:'kaelshove',stat:'+ Kael shove 1' },
  { id:'swift',    suffix:'of Swiftness',  bonus:'miramove', stat:'+ Mira MOVE 1' },
  { id:'stride',   suffix:'of Striding',   bonus:'pyramove', stat:'+ Pyra MOVE 1' },
  { id:'ward2',    suffix:'of Warding',    bonus:'heal6',    stat:'+ heal 6' },
  { id:'inferno',  suffix:'of the Inferno',bonus:'party5',   stat:'+ party heal 5' },
  { id:'court',    suffix:'of the Court',  bonus:'maxhp4',   stat:'+ max HP 4' },
  { id:'crucible', suffix:'of the Crucible',bonus:'kaelhp',  stat:'+ Kael max HP 6' },
  { id:'lens2',    suffix:'of Far Sight',  bonus:'mirahp',   stat:'+ Mira max HP 5' },
  { id:'halo',     suffix:'of the Halo',   bonus:'pyrahp',   stat:'+ Pyra max HP 5' },
];
export const UPGRADE_COUNT = UPGRADE_BASES.length * UPGRADE_MODIFIERS.length; // 96
export const UPGRADE_CATALOG = UPGRADE_BASES.flatMap(base =>
  UPGRADE_MODIFIERS.map(m => ({
    id: base.id + '-' + m.id, base: base.id, icon: base.icon,
    name: base.name + (m.suffix ? ' ' + m.suffix : ''),
    text: base.text, bonus: m.bonus,
    stat: base.stat + (m.stat ? ' ' + m.stat : ''),
  })));
export const UPGRADES = UPGRADE_CATALOG;
export function draftChoices(s){
  const taken = new Set(s.upgradesTaken);
  const bases = UPGRADE_BASES.filter(b => !taken.has(b.id) || b.id === 'heart');
  const start = (s.fieldIndex * 2 + s.kills + (s.trial || 0)) % bases.length;
  return [0, 1, 2].map(i => {
    const base = bases[(start + i) % bases.length];
    const mi = (s.kills * 5 + s.fieldIndex * 3 + i * 7 + (s.trial || 0)) % UPGRADE_MODIFIERS.length;
    return UPGRADE_CATALOG.find(u => u.base === base.id &&
      u.id === base.id + '-' + UPGRADE_MODIFIERS[mi].id);
  });
}
function applyBonus(s, bonus){
  const hero = id => s.heroes.find(h => h.id === id);
  const healAll = n => s.heroes.forEach(h => {
    if (h.alive) h.hp = Math.min(h.maxHp, h.hp + n); });
  const maxHp = (h, n) => { if (h && h.alive){ h.maxHp += n; h.hp += n; } };
  if (bonus === 'heal4') healAll(4);
  else if (bonus === 'heal6') healAll(6);
  else if (bonus === 'party3') healAll(3);
  else if (bonus === 'party5') healAll(5);
  else if (bonus === 'maxhp2') s.heroes.forEach(h => maxHp(h, 2));
  else if (bonus === 'maxhp4') s.heroes.forEach(h => maxHp(h, 4));
  else if (bonus === 'kael1') hero('kael').dmg++;
  else if (bonus === 'mira1') hero('mira').dmg++;
  else if (bonus === 'pyra1') hero('pyra').dmg++;
  else if (bonus === 'kaelshove') hero('kael').shove++;
  else if (bonus === 'miramove') hero('mira').move++;
  else if (bonus === 'pyramove') hero('pyra').move++;
  else if (bonus === 'kaelhp') maxHp(hero('kael'), 6);
  else if (bonus === 'mirahp') maxHp(hero('mira'), 5);
  else if (bonus === 'pyrahp') maxHp(hero('pyra'), 5);
}
export function takeUpgrade(s, up){
  s.upgradesTaken.push(up.base || up.id);
  if (up.base === 'boots') s.heroes.forEach(h => h.move++);
  if (up.base === 'edge') s.heroes.forEach(h => h.dmg++);
  if (up.base === 'heart') s.heroes.forEach(h => {
    if (h.alive){ h.maxHp += 4; h.hp = Math.min(h.maxHp, h.hp + 6); } });
  applyBonus(s, up.bonus);
  log(s, 'Upgrade taken: ' + up.name + ' — ' + up.stat + '.');
  s.screen = 'map';
}

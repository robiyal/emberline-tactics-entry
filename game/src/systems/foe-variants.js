// Foe variant system: 36 foe variants — 4 kinds (Cinder Imp, Ash Spitter,
// Basalt Brute, Magma Warlord) crossed with 9 affixes, each affix a written
// numeric modifier the forecast and intent telegraph already include:
// Swift +1 MOVE, Bulwark +4 HP, Emberfang +1 DMG, Longarm +1 RANGE,
// Cinderhide +7 HP -1 MOVE, Frenzied +2 DMG -2 HP, Warden +3 HP +1 DMG,
// Ashen plain (the campaign original), Warlord's Own +5 HP +1 DMG +1 MOVE.
// Generated Ember Trial fields field these variants by seed; the campaign
// road fields the Ashen originals, so its balance never moves.
import { FOE_DEFS } from './foes.js';
export const FOE_AFFIXES = [
  { id:'ashen',    prefix:'',           hp:0,  move:0,  range:0, dmg:0 },
  { id:'swift',    prefix:'Swift',      hp:0,  move:1,  range:0, dmg:0 },
  { id:'bulwark',  prefix:'Bulwark',    hp:4,  move:0,  range:0, dmg:0 },
  { id:'emberfang',prefix:'Emberfang',  hp:0,  move:0,  range:0, dmg:1 },
  { id:'longarm',  prefix:'Longarm',    hp:-1, move:0,  range:1, dmg:0 },
  { id:'cinderhide',prefix:'Cinderhide',hp:7,  move:-1, range:0, dmg:0 },
  { id:'frenzied', prefix:'Frenzied',   hp:-2, move:1,  range:0, dmg:2 },
  { id:'warden',   prefix:'Warden',     hp:3,  move:0,  range:0, dmg:1 },
  { id:'warlords', prefix:"Warlord's",  hp:5,  move:1,  range:0, dmg:1 },
];
export const FOE_KINDS = ['imp','spitter','brute','warlord'];
export const FOE_VARIANT_COUNT = FOE_KINDS.length * FOE_AFFIXES.length; // 36
export const FOE_VARIANTS = FOE_KINDS.flatMap(kind =>
  FOE_AFFIXES.map((a, ai) => variantDef(kind, ai)));
export function variantDef(kind, affixIndex){
  const base = FOE_DEFS[kind], a = FOE_AFFIXES[affixIndex % FOE_AFFIXES.length];
  return {
    kind, affix:a.id,
    name:(a.prefix ? a.prefix + ' ' : '') + base.name,
    hp:Math.max(3, base.hp + a.hp),
    move:Math.max(1, base.move + a.move),
    range:base.range + a.range,
    dmg:base.dmg + a.dmg,
  };
}
export function affixText(a){
  const parts = [];
  if (a.hp) parts.push((a.hp>0?'+':'') + a.hp + ' HP');
  if (a.move) parts.push((a.move>0?'+':'') + a.move + ' MOVE');
  if (a.range) parts.push('+' + a.range + ' RANGE');
  if (a.dmg) parts.push('+' + a.dmg + ' DMG');
  return parts.length ? parts.join(' · ') : 'campaign original';
}

// Relic catalog system: 48 relics — 12 cores crossed with 4 tiers
// (Ember, Flame, Pyre, Inferno), every tier a written numeric effect.
// Crucible Sigil: lava kills refund the shover a second action (tier adds
// +1 shove distance at Pyre and above). Court Lens: forecast shows the
// enemy reply (tier adds +1 hero DMG at Flame and above). The other ten
// cores feed the same forecast maths: hero DMG, cover defence, shove
// distance, heal on kill, party max HP, high-ground DMG, vent shove,
// splash damage, move, and lava-row damage taken. Ember Trials award a
// catalog relic per cleared field; the campaign road awards Crucible
// Sigil (elite) and Court Lens (court) at Ember tier.
export const RELIC_TIERS = ['Ember','Flame','Pyre','Inferno'];
export const RELIC_CORES = [
  { id:'crucible', name:'Crucible Sigil', kind:'refund',
    text:'Lava kills refund the shover a second action.' },
  { id:'court', name:'Court Lens', kind:'reply',
    text:'Forecast also shows the enemy reply damage.' },
  { id:'edge', name:'Obsidian Fang', kind:'dmg',
    text:'Every hero deals +N damage.' },
  { id:'ward', name:'Ashen Aegis', kind:'cover',
    text:'Cover protects heroes for N more.' },
  { id:'ram', name:'Ramheart Charm', kind:'shove',
    text:'Shoves push N tile(s) further.' },
  { id:'blood', name:'Bloodember Cup', kind:'healkill',
    text:'The killer heals N HP on every kill.' },
  { id:'heart', name:'Magma Heart', kind:'maxhp',
    text:'Party max HP +N, healed on pickup.' },
  { id:'lens', name:'High Lens Relic', kind:'high',
    text:'High ground grants +N more damage.' },
  { id:'vent', name:'Ventcrown', kind:'vent',
    text:'Shoving from an ember vent pushes +N more.' },
  { id:'splash', name:'Cinder Halo', kind:'splash',
    text:'Pyra splash burns neighbours for +N more.' },
  { id:'boots', name:'Ashrunner Greaves', kind:'move',
    text:'Every hero gains +N move.' },
  { id:'skin', name:'Basalt Skin', kind:'lavaguard',
    text:'Lava rows deal N less damage to heroes.' },
];
export const RELIC_COUNT = RELIC_CORES.length * RELIC_TIERS.length; // 48
export const RELIC_CATALOG = RELIC_CORES.flatMap(core =>
  RELIC_TIERS.map((tier, ti) => ({
    id: core.id + '-' + (ti + 1), core: core.id, tier: ti + 1,
    name: core.name + ' (' + tier + ')', kind: core.kind,
    power: ti + 1,
    text: core.text.replace('N', String(ti + 1)),
  })));
export function relicById(id){
  return RELIC_CATALOG.find(r => r.id === id) || null;
}
export function ownedRelics(s){
  return s.relics.map(relicById).filter(Boolean);
}
export function hasRelicCore(s, core){
  return ownedRelics(s).some(r => r.core === core);
}
export function relicPower(s, kind){
  return ownedRelics(s).filter(r => r.kind === kind)
    .reduce((sum, r) => sum + r.power, 0);
}
export function trialRelic(trialNumber){
  // Deterministic award: walks the catalog, skipping the two campaign cores.
  const pool = RELIC_CATALOG.filter(r => r.core !== 'crucible' && r.core !== 'court');
  return pool[(trialNumber * 7 + 3) % pool.length];
}

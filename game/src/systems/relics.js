// Relic system: 48 relics in the catalog (12 cores x 4 tiers, see
// relic-catalog.js). The campaign road awards two by name: Crucible Sigil
// (elite Crucible, lava kills refund the shover a second action) and
// Court Lens (Obsidian Court, forecast shows the enemy reply). Ember
// Trials award the other cores; every owned relic's written effect feeds
// the forecast, shove, splash and lava maths from this one lookup.
import { RELIC_CATALOG, relicById } from './relic-catalog.js';
export const RELICS = Object.fromEntries(
  RELIC_CATALOG.map(r => [r.id, r]));
export function relicName(id){
  const r = relicById(id);
  return r ? r.name : id;
}
export function relicLine(s){
  if (!s.relics.length) return 'Relics: none yet · 48 in the catalog';
  const names = s.relics.map(relicName);
  const shown = names.length > 2
    ? names.slice(0, 2).join(' · ') + ' +' + (names.length - 2) + ' more'
    : names.join(' · ');
  return 'Relics (' + s.relics.length + '/48): ' + shown;
}

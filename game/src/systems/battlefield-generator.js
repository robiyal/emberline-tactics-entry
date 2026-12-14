// Battlefield generator system: 144 battlefields — 12 terrain themes
// crossed with 12 seeded layouts each. A theme fixes the terrain recipe
// (counts of high ground ^, cover C, basalt wall #, ember vent V), the
// lava clock (every 1 or 2 rounds) and the foe budget; the layout seed
// places every tile and foe deterministically, so battlefield #N is the
// same field on every run and every machine. The 5 hand-built campaign
// fields open the Ember Road; the 144 generated fields are the Ember
// Trials (press T on the map), each clearing into a draft and a relic.
// Foes are drawn from the 36 variants in foe-variants.js by the same seed.
import { COLS, ROWS } from './terrain-fields.js';
import { FOE_AFFIXES } from './foe-variants.js';
export const BATTLEFIELD_THEMES = [
  { name:'Ashen Steps',   high:3, cover:3, wall:2, vent:2, lavaEvery:2, foes:3 },
  { name:'Ventworks',     high:3, cover:2, wall:2, vent:4, lavaEvery:2, foes:4 },
  { name:'The Crucible',  high:2, cover:4, wall:2, vent:2, lavaEvery:1, foes:4 },
  { name:'Obsidian Court',high:4, cover:4, wall:3, vent:2, lavaEvery:2, foes:5 },
  { name:'Cinder Terraces',high:6,cover:2, wall:1, vent:2, lavaEvery:2, foes:4 },
  { name:'Basalt Maze',   high:2, cover:2, wall:6, vent:1, lavaEvery:2, foes:4 },
  { name:'Ember Vents',   high:2, cover:2, wall:1, vent:6, lavaEvery:1, foes:4 },
  { name:'Ashen Bulwark', high:2, cover:6, wall:2, vent:1, lavaEvery:2, foes:5 },
  { name:'Pyre Heights',  high:5, cover:3, wall:2, vent:3, lavaEvery:1, foes:5 },
  { name:'Slag Channels', high:3, cover:3, wall:4, vent:3, lavaEvery:2, foes:5 },
  { name:'Warlord Approach',high:3,cover:3,wall:3, vent:2, lavaEvery:1, foes:5 },
  { name:'Throne of Coals',high:4,cover:4, wall:1, vent:4, lavaEvery:1, foes:6 },
];
export const LAYOUTS_PER_THEME = 12;
export const BATTLEFIELD_COUNT = BATTLEFIELD_THEMES.length * LAYOUTS_PER_THEME; // 144
function seeded(seed){
  let a = (seed * 2654435761) >>> 0;
  return function(){
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function generateBattlefield(index){
  const n = ((index % BATTLEFIELD_COUNT) + BATTLEFIELD_COUNT) % BATTLEFIELD_COUNT;
  const theme = BATTLEFIELD_THEMES[Math.floor(n / LAYOUTS_PER_THEME)];
  const layout = n % LAYOUTS_PER_THEME;
  const rnd = seeded(n + 1);
  const grid = Array.from({ length:ROWS }, () => Array(COLS).fill('.'));
  const free = [];
  for (let y = 0; y < ROWS - 1; y++)
    for (let x = 3; x < COLS; x++) free.push([x, y]);
  const place = (ch, count) => {
    for (let i = 0; i < count && free.length; i++){
      const j = Math.floor(rnd() * free.length);
      const [x, y] = free.splice(j, 1)[0];
      grid[y][x] = ch;
    }
  };
  place('^', theme.high); place('C', theme.cover);
  place('#', theme.wall); place('V', theme.vent);
  const kinds = ['imp','imp','spitter','spitter','brute'];
  // Affix strength ramps with trial number: early trials field Ashen,
  // Swift and Bulwark variants; Warlord's Own only appears late.
  const affixPool = Math.min(FOE_AFFIXES.length, 3 + Math.floor(n / 18));
  const foes = [];
  const foeTiles = [];
  for (let y = 0; y < ROWS - 1; y++)
    for (let x = 6; x < COLS; x++)
      if (grid[y][x] !== '#') foeTiles.push([x, y]);
  for (let i = 0; i < theme.foes && foeTiles.length; i++){
    const j = Math.floor(rnd() * foeTiles.length);
    const [x, y] = foeTiles.splice(j, 1)[0];
    const kind = kinds[Math.floor(rnd() * kinds.length)];
    const affix = Math.floor(rnd() * affixPool);
    foes.push([kind, x, y, affix]);
  }
  if (theme.name === 'Throne of Coals' && layout % 3 === 0)
    foes.push(['warlord', 7, 3, layout % FOE_AFFIXES.length]);
  return {
    name:'Trial ' + (n + 1) + ' · ' + theme.name + ' ' + (layout + 1),
    lavaEvery: theme.lavaEvery,
    map: grid.map(r => r.join('')),
    foes, trial: n,
  };
}
export const BATTLEFIELD_CATALOG = Array.from(
  { length:BATTLEFIELD_COUNT }, (_, i) => generateBattlefield(i));

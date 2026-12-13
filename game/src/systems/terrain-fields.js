// Terrain and fields system: 9x7 board, 5 hand-built fields. Terrain
// changes the plan every turn: ^ high ground +1 damage dealt, C cover
// -2 damage taken, # basalt wall blocks movement and adds +3 collision
// damage to shoves, V ember vent +1 shove distance. Fields: Ashen Steps,
// Ventworks, Elite Crucible (lava every round), Obsidian Court, and the
// boss Throne of Coals. Foe placements are declared per field below.
import { BOSS_FIELD } from './boss-warlord.js';
export const COLS = 9, ROWS = 7;
export const FIELDS = [
  { name:'Field 1 · Ashen Steps', lavaEvery:2, map:[
      '....^....',
      '.C..#..C.',
      '...V.V...',
      '.^..#..^.',
      '....C....',
      '.V.....V.',
      '.........'],
    foes:[['imp',6,1],['imp',7,3],['spitter',8,0]] },
  { name:'Field 2 · Ventworks', lavaEvery:2, map:[
      '..^...^..',
      '.#..C..#.',
      '..V...V..',
      '.C..#..C.',
      '...V.V...',
      '.^.....^.',
      '.........'],
    foes:[['imp',6,0],['brute',7,2],['spitter',8,1],['imp',7,4]] },
  { name:'Elite · The Crucible', lavaEvery:1, map:[
      '....^....',
      '.C.....C.',
      '..#...#..',
      '.V..^..V.',
      '..#...#..',
      '.C.....C.',
      '.........'],
    foes:[['brute',6,1],['brute',6,4],['spitter',8,2],['imp',7,5]] },
  { name:'Field 3 · Obsidian Court', lavaEvery:2, map:[
      '.^.....^.',
      '...#.#...',
      '.C..V..C.',
      '....^....',
      '.C..V..C.',
      '...#.#...',
      '.........'],
    foes:[['spitter',8,0],['imp',6,2],['brute',7,3],['imp',6,5],['spitter',8,6]] },
  BOSS_FIELD,
];

// Boss system: the Magma Warlord, 32 HP, MOVE2 RANGE1 DMG6, enthroned on
// the Throne of Coals where the lava climbs EVERY round (lavaEvery 1, twice
// the normal clock) alongside 2 Cinder Imps and an Ash Spitter. Killing the
// Warlord's field wins the campaign; the boss node is telegraphed on the
// campaign map with its 32 HP and lava rule before the player commits.
export const WARLORD_DEF = { name:'Magma Warlord', hp:32, move:2, range:1, dmg:6 };
export const BOSS_FIELD = { name:'Boss · Throne of Coals', lavaEvery:1, map:[
      '....^....',
      '.C..#..C.',
      '..V...V..',
      '.^..^..^.',
      '..V...V..',
      '.C.....C.',
      '.........'],
    foes:[['warlord',7,3],['imp',6,1],['imp',6,5],['spitter',8,3]] };

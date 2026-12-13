// Hero roster system: 3 heroes, each moves once and strikes or shoves once
// per round. Kael Blade HP18 MOVE3 RANGE1 DMG6 SHOVE2 (two-tile shove,
// walls add collision), Mira Bow HP13 MOVE3 RANGE4 DMG4 SHOVE1 (+2 damage
// from high ground, weak up close), Pyra Pyre HP12 MOVE2 RANGE3 DMG5 SHOVE1
// (hits splash 2 onto neighbours of the target). Abilities combine with
// terrain: high ground, cover, and ember vents change every hero's plan.
export const HERO_DEFS = [
  { id:'kael', name:'Kael', cls:'Blade', hp:18, move:3, range:1, dmg:6, shove:2,
    blurb:'Greatsword. Shoves two tiles; walls add collision damage.' },
  { id:'mira', name:'Mira', cls:'Bow', hp:13, move:3, range:4, dmg:4, shove:1,
    blurb:'Longbow. +2 damage from high ground, weak up close.' },
  { id:'pyra', name:'Pyra', cls:'Pyre', hp:12, move:2, range:3, dmg:5, shove:1,
    blurb:'Ember staff. Hits splash 2 onto neighbours of the target.' },
];

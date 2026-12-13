// EMBERLINE engine: grid tactics where the lava climbs one row every two
// rounds and shoving enemies into it is the strongest weapon on the board.
export const COLS = 9, ROWS = 7;
export const HERO_DEFS = [
  { id:'kael', name:'Kael', cls:'Blade', hp:18, move:3, range:1, dmg:6, shove:2,
    blurb:'Greatsword. Shoves two tiles; walls add collision damage.' },
  { id:'mira', name:'Mira', cls:'Bow', hp:13, move:3, range:4, dmg:4, shove:1,
    blurb:'Longbow. +2 damage from high ground, weak up close.' },
  { id:'pyra', name:'Pyra', cls:'Pyre', hp:12, move:2, range:3, dmg:5, shove:1,
    blurb:'Ember staff. Hits splash 2 onto neighbours of the target.' },
];
export const FOE_DEFS = {
  imp:     { name:'Cinder Imp', hp:8,  move:3, range:1, dmg:3 },
  spitter: { name:'Ash Spitter', hp:9, move:2, range:3, dmg:3 },
  brute:   { name:'Basalt Brute', hp:17, move:2, range:1, dmg:5 },
  warlord: { name:'Magma Warlord', hp:32, move:2, range:1, dmg:6 },
};
// Terrain legend: . plain  ^ high ground (+1 dmg dealt)  C cover (-2 taken)
// # basalt wall (blocks, collision)  V ember vent (+1 shove distance)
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
  { name:'Boss · Throne of Coals', lavaEvery:1, map:[
      '....^....',
      '.C..#..C.',
      '..V...V..',
      '.^..^..^.',
      '..V...V..',
      '.C.....C.',
      '.........'],
    foes:[['warlord',7,3],['imp',6,1],['imp',6,5],['spitter',8,3]] },
];
export const UPGRADES = [
  { id:'boots', name:'Cinder Boots', icon:'»»', text:'Every hero gains +1 move.', stat:'All heroes MOVE +1' },
  { id:'edge', name:'Obsidian Edge', icon:'†', text:'Every hero deals +1 damage.', stat:'All heroes DMG +1' },
  { id:'ram', name:'Ram Mantle', icon:'⇒', text:'Shoves push +1 tile further.', stat:'Shove distance +1' },
  { id:'heart', name:'Ember Heart', icon:'♥', text:'Heal 6 HP and +4 max HP each.', stat:'Party heal 6 · max HP +4' },
  { id:'lens', name:'High Lens', icon:'◎', text:'High ground grants +2 more damage.', stat:'High ground DMG +2' },
  { id:'ward', name:'Ash Ward', icon:'⛨', text:'Cover protects for 2 more.', stat:'Cover defence +2' },
];
export const RELICS = {
  crucible:{ name:'Crucible Sigil', text:'Lava kills refund the shover a second action.' },
  court:{ name:'Court Lens', text:'Forecast also shows the enemy reply damage.' },
};
let uid = 1;
export function newRun() {
  return {
    screen:'battle', fieldIndex:0, node:0, round:1, phase:'player',
    heroes: HERO_DEFS.map((d,i)=>({ ...d, uid:uid++, side:'hero', x:1, y:1+i*2,
      maxHp:d.hp, moved:false, acted:false, alive:true })),
    foes:[], terrain:[], lavaRow:ROWS, sel:null, mode:'strike', hover:null,
    log:[], kills:0, lavaKills:0, relics:[], draft:[], mapChoice:null,
    upgradesTaken:[], banner:'', bannerSub:'', forecast:null, over:false, won:false,
    fx:[], seed:1,
  };
}
export function tileAt(s,x,y){ return (x<0||y<0||x>=COLS||y>=ROWS) ? '#' : s.terrain[y][x]; }
export function unitAt(s,x,y){
  return [...s.heroes,...s.foes].find(u=>u.alive && u.x===x && u.y===y) || null;
}
export function dist(a,b){ return Math.abs(a.x-b.x)+Math.abs(a.y-b.y); }
export function startField(s, idx){
  const f = FIELDS[idx]; s.fieldIndex = idx; s.round = 1; s.phase='player';
  s.terrain = f.map.map(r=>r.split('')); s.lavaRow = ROWS; s.sel=null; s.forecast=null;
  s.heroes.forEach((h,i)=>{ h.x=1; h.y=1+i*2; h.moved=false; h.acted=false; h.alive=h.hp>0; });
  s.foes = f.foes.map(([kind,x,y])=>{ const d=FOE_DEFS[kind];
    return { ...d, kind, uid:uid++, side:'foe', x, y, maxHp:d.hp, alive:true, intent:null }; });
  s.screen='battle'; s.over=false;
  s.banner = f.name; s.bannerSub = 'Lava climbs every ' + f.lavaEvery + (f.lavaEvery===1?' round':' rounds') + ' — shove them in.';
  log(s, f.name + '. The lava waits below row 7.');
  computeIntents(s);
}
export function log(s,msg){ s.log.push(msg); if (s.log.length>6) s.log.shift(); }
export function moveTiles(s,u){
  const seen = new Map([[u.x+','+u.y,0]]); const q=[[u.x,u.y,0]]; const out=[];
  while(q.length){ const [x,y,d]=q.shift(); if(d>0) out.push({x,y,cost:d});
    if(d===u.move) continue;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nx=x+dx, ny=y+dy, k=nx+','+ny;
      if(seen.has(k)) continue; const t=tileAt(s,nx,ny);
      if(t==='#' || ny>=s.lavaRow || unitAt(s,nx,ny)) continue;
      seen.set(k,d+1); q.push([nx,ny,d+1]); } }
  return out;
}
export function targetsOf(s,u){
  const pool = u.side==='hero' ? s.foes : s.heroes;
  const rng = s.mode==='shove' && u.side==='hero' ? 1 : u.range;
  return pool.filter(t=>t.alive && dist(u,t)<=rng && dist(u,t)>=1);
}
export function damagePreview(s, atk, def, mode){
  let dmg = atk.dmg;
  if (tileAt(s,atk.x,atk.y)==='^') dmg += 1 + (s.upgradesTaken.includes('lens')?2:0) + (atk.id==='mira'?1:0);
  if (tileAt(s,def.x,def.y)==='C') dmg -= 2 + (s.upgradesTaken.includes('ward')?2:0);
  dmg = Math.max(1, dmg);
  if (mode==='shove'){
    const push = shoveDistance(s,atk);
    const path = shovePath(s,atk,def,push);
    const intoLava = path.endY >= s.lavaRow;
    const collision = path.blocked ? 3 : 0;
    return { dmg: intoLava ? def.hp : 1 + collision, push, intoLava, collision,
      kills: intoLava || def.hp <= 1+collision, endX:path.endX, endY:path.endY };
  }
  return { dmg, kills: def.hp<=dmg, intoLava:false, push:0, collision:0 };
}
export function shoveDistance(s,u){
  return u.shove + (s.upgradesTaken.includes('ram')?1:0) + (tileAt(s,u.x,u.y)==='V'?1:0);
}
export function shovePath(s,atk,def,push){
  const dx = Math.sign(def.x-atk.x), dy = Math.sign(def.y-atk.y);
  let x=def.x, y=def.y, blocked=false;
  for(let i=0;i<push;i++){ const nx=x+dx, ny=y+dy;
    if (ny>=s.lavaRow && ny<ROWS+2){ x=nx; y=ny; break; }
    if (tileAt(s,nx,ny)==='#' || unitAt(s,nx,ny) || nx<0||nx>=COLS||ny<0){ blocked=true; break; }
    x=nx; y=ny; }
  return { endX:x, endY:y, blocked };
}

export function applyDamage(s, def, dmg, source){
  def.hp -= dmg;
  s.fx.push({ x:def.x, y:def.y, text:'-'+dmg, color:'#ffd9a0', t:0 });
  if (def.hp<=0 && def.alive){ def.alive=false; def.hp=0;
    if (def.side==='foe'){ s.kills++; if(source==='lava') s.lavaKills++; }
    log(s, def.name + ' falls' + (source==='lava' ? ' into the lava.' : '.'));
    s.fx.push({ x:def.x, y:def.y, text: source==='lava'?'LAVA KILL':'KILL', color:'#ff9a3c', t:0 });
  }
}
export function heroMove(s,h,x,y){
  if (h.moved || h.acted) return false;
  if (!moveTiles(s,h).some(t=>t.x===x&&t.y===y)) return false;
  h.x=x; h.y=y; h.moved=true; s.forecast=null;
  log(s, h.name + ' moves to ' + String.fromCharCode(65+x) + (y+1) + '.');
  return true;
}
export function heroAct(s,h,foe){
  if (h.acted) return false;
  const p = damagePreview(s,h,foe,s.mode);
  h.acted=true; h.moved=true;
  if (s.mode==='shove'){
    const path = shovePath(s,h,foe,p.push);
    foe.x=path.endX; foe.y=Math.min(path.endY, ROWS-1);
    s.fx.push({ x:foe.x, y:foe.y, text:'SHOVE '+p.push, color:'#ffe9b0', t:0 });
    log(s, h.name + ' shoves ' + foe.name + ' ' + p.push + ' tiles' + (p.intoLava?' into the lava!':p.collision?' into basalt (+3).':'.'));
    applyDamage(s, foe, p.dmg, p.intoLava?'lava':'shove');
    if (p.intoLava && s.relics.includes('crucible') && foe.alive===false){ h.acted=false; h.moved=false;
      log(s,'Crucible Sigil: ' + h.name + ' acts again.'); }
  } else {
    log(s, h.name + ' strikes ' + foe.name + ' for ' + p.dmg + '.');
    applyDamage(s, foe, p.dmg, 'strike');
    if (h.id==='pyra') for (const n of s.foes)
      if (n.alive && n!==foe && dist(n,foe)===1){ log(s,'Ember splash burns ' + n.name + ' for 2.'); applyDamage(s,n,2,'splash'); }
  }
  s.forecast=null; checkFieldEnd(s); computeIntents(s);
  return true;
}
export function computeIntents(s){
  for (const f of s.foes){ if(!f.alive){ f.intent=null; continue; }
    const heroes = s.heroes.filter(h=>h.alive);
    if(!heroes.length){ f.intent=null; continue; }
    const near = heroes.slice().sort((a,b)=>dist(f,a)-dist(f,b))[0];
    const reachable = dist(f,near) <= f.move + f.range;
    f.intent = reachable ? { target:near.name, dmg:damagePreview(s,f,near,'strike').dmg } : { target:'advance', dmg:0 };
  }
}
export function endPlayerTurn(s){
  if (s.screen!=='battle' || s.over) return;
  s.phase='foe'; s.sel=null; s.forecast=null;
  for (const f of s.foes){
    if (!f.alive) continue;
    const heroes = s.heroes.filter(h=>h.alive); if(!heroes.length) break;
    let target = heroes.slice().sort((a,b)=>dist(f,a)-dist(f,b))[0];
    if (dist(f,target) > f.range){
      const tiles = moveTiles(s,f).sort((a,b)=>
        (Math.abs(a.x-target.x)+Math.abs(a.y-target.y)) - (Math.abs(b.x-target.x)+Math.abs(b.y-target.y)));
      const best = tiles.find(t=>Math.abs(t.x-target.x)+Math.abs(t.y-target.y) <= f.range) || tiles[0];
      if (best){ f.x=best.x; f.y=best.y; }
    }
    target = s.heroes.filter(h=>h.alive).sort((a,b)=>dist(f,a)-dist(f,b))[0];
    if (target && dist(f,target)<=f.range){
      const dmg = damagePreview(s,f,target,'strike').dmg;
      log(s, f.name + ' hits ' + target.name + ' for ' + dmg + '.');
      applyDamage(s,target,dmg,'foe');
    } else log(s, f.name + ' advances.');
    if (f.y >= s.lavaRow) applyDamage(s,f,8,'lava');
  }
  if (checkFieldEnd(s)) return;
  s.round++; s.phase='player';
  const every = FIELDS[s.fieldIndex].lavaEvery;
  if (s.round>1 && (s.round-1)%every===0 && s.lavaRow>1){
    s.lavaRow--;
    s.banner='THE LAVA CLIMBS'; s.bannerSub='Row ' + (s.lavaRow+1) + ' is molten. Next rise in ' + every + (every===1?' round.':' rounds.');
    log(s,'Lava climbs to row ' + (s.lavaRow+1) + '.');
    for (const u of [...s.heroes,...s.foes]) if (u.alive && u.y>=s.lavaRow) applyDamage(s,u,8,'lava');
  }
  for (const h of s.heroes){ h.moved=false; h.acted=false; }
  if (checkFieldEnd(s)) return;
  computeIntents(s);
}
export function checkFieldEnd(s){
  if (s.over) return true;
  if (!s.heroes.some(h=>h.alive)){ s.over=true; s.won=false; s.screen='over';
    s.banner='THE EMBER DIES'; s.bannerSub='All heroes fell on ' + FIELDS[s.fieldIndex].name + '. Press R to retry.'; return true; }
  if (!s.foes.some(f=>f.alive)){
    if (s.fieldIndex===4){ s.over=true; s.won=true; s.screen='over';
      s.banner='EMBERLINE HELD'; s.bannerSub='The Warlord is ash. Kills ' + s.kills + ' · lava kills ' + s.lavaKills + '. Press R to play again.'; return true; }
    if (s.fieldIndex===2 && !s.relics.includes('crucible')) s.relics.push('crucible');
    if (s.fieldIndex===3 && !s.relics.includes('court')) s.relics.push('court');
    s.draft = draftChoices(s); s.screen='draft'; s.sel=null; s.forecast=null;
    log(s, FIELDS[s.fieldIndex].name + ' cleared.');
    return true;
  }
  return false;
}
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

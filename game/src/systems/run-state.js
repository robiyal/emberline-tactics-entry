// Run state system: one state object holds the whole campaign — screen,
// field, round, party HP, kills, lava kills, relics, upgrades, draft and
// forecast — so every number on screen reads from a single source and the
// HUD, party list, footer and log can never disagree. Also grid queries:
// tileAt (out of bounds is basalt), unitAt, Manhattan distance, moveTiles
// (BFS with per-tile cost shown on the board, blocked by walls, lava, units).
import { HERO_DEFS } from './heroes.js';
import { COLS, ROWS } from './terrain-fields.js';
let uid = 1;
export function newRun() {
  return {
    screen:'battle', fieldIndex:0, fieldDef:null, inTrial:false, trial:0,
    trialsCleared:0, node:0, round:1, phase:'player',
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

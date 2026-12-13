// Board renderer: the 9x7 obsidian arena — cracked-stone texture with ember
// specks, labelled terrain (HIGH +1, COVER -2, WALL, VENT+), molten lava
// rows marked LAVA 8 with the next row dashed NEXT, blue move tiles with
// their costs, red target frames, the dashed forecast aim line with
// DIES/LAVA markers, unit silhouettes distinct per class (sword+shield,
// bow, flame staff, horns, sac, brute shoulders, warlord crown), HP bars,
// and foe intent bubbles naming target and damage.
import { COLS, ROWS } from './systems/terrain-fields.js';
import { moveTiles, tileAt } from './systems/run-state.js';
import { targetsOf } from './systems/forecast.js';
import { BX, BY, TILE, C, txt, box, tileXY } from './render-kit.js';
export function drawBoard(ctx,s){
  const sel=s.sel;
  const moves = sel && !sel.moved && !sel.acted ? moveTiles(s,sel) : [];
  const targets = sel && !sel.acted ? targetsOf(s,sel) : [];
  for(let y=0;y<ROWS;y++) for(let x=0;x<COLS;x++){
    const [px,py]=tileXY(x,y), t=tileAt(s,x,y);
    const lava = y>=s.lavaRow, nextLava = y===s.lavaRow-1;
    ctx.fillStyle = lava ? '#a62b00' : (x+y)%2 ? '#3d2a1c' : '#4a3421';
    ctx.fillRect(px,py,TILE,TILE);
    if(!lava){ // obsidian texture: cracks, ember specks, stone shards
      const hsh=(x*37+y*61)%97;
      ctx.strokeStyle='rgba(20,12,8,0.55)'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.moveTo(px+8+hsh%20,py+10);
      ctx.lineTo(px+26+hsh%24,py+30+hsh%14); ctx.lineTo(px+16+hsh%30,py+58); ctx.stroke();
      ctx.fillStyle='rgba(255,150,60,0.5)';
      for(let i=0;i<3;i++){ ctx.beginPath();
        ctx.arc(px+12+((hsh*(i+3))%48), py+14+((hsh*(i+5))%44), 2, 0, 7); ctx.fill(); }
      if(hsh%3===0){ ctx.fillStyle='rgba(120,90,60,0.65)';
        ctx.beginPath(); ctx.moveTo(px+50,py+58); ctx.lineTo(px+60,py+38);
        ctx.lineTo(px+66,py+58); ctx.closePath(); ctx.fill(); }
      if(y===s.lavaRow-2){ ctx.fillStyle='rgba(255,90,20,0.13)';
        ctx.fillRect(px,py,TILE,TILE); }
    }
    if(lava){ ctx.fillStyle='#ff7a26';
      for(let i=0;i<4;i++){ ctx.beginPath();
        ctx.arc(px+14+i*16, py+20+((x*7+i*13)%30), 5+((x+i)%3)*2, 0, 7); ctx.fill(); }
      txt(ctx,'LAVA 8',px+TILE/2,py+TILE-12,13,'#ffe9b0','center'); }
    if(nextLava && s.screen==='battle'){ ctx.strokeStyle=C.lava; ctx.lineWidth=3;
      ctx.setLineDash([8,6]); ctx.strokeRect(px+3,py+3,TILE-6,TILE-6); ctx.setLineDash([]);
      if(x===0) txt(ctx,'NEXT',px+24,py+13,12,C.ember,'center'); }
    ctx.strokeStyle='#4a3423'; ctx.lineWidth=1; ctx.strokeRect(px,py,TILE,TILE);
    if(t==='^'){ ctx.fillStyle='#57402a'; ctx.beginPath();
      ctx.moveTo(px+10,py+56); ctx.lineTo(px+36,py+16); ctx.lineTo(px+62,py+56); ctx.closePath(); ctx.fill();
      txt(ctx,'▲ HIGH +1',px+36,py+64,11,C.gold,'center'); }
    if(t==='C'){ ctx.fillStyle='#5a4020'; ctx.fillRect(px+16,py+18,40,36);
      ctx.strokeStyle=C.gold; ctx.strokeRect(px+16,py+18,40,36);
      txt(ctx,'COVER −2',px+36,py+64,11,C.gold,'center'); }
    if(t==='#'){ ctx.fillStyle='#120c09'; ctx.fillRect(px+8,py+8,56,56);
      ctx.strokeStyle='#6a4a30'; ctx.strokeRect(px+8,py+8,56,56);
      txt(ctx,'WALL',px+36,py+36,13,C.dim,'center'); }
    if(t==='V'){ ctx.fillStyle=C.ember; ctx.beginPath();
      ctx.arc(px+36,py+34,11,0,7); ctx.fill();
      txt(ctx,'VENT+',px+36,py+62,11,C.ember,'center'); }
  }
  for(const m of moves){ const [px,py]=tileXY(m.x,m.y);
    ctx.fillStyle='rgba(90,170,230,0.35)'; ctx.fillRect(px+3,py+3,TILE-6,TILE-6);
    txt(ctx,String(m.cost),px+TILE-11,py+12,14,C.bone,'center'); }
  for(const t of targets){ const [px,py]=tileXY(t.x,t.y);
    ctx.strokeStyle=C.lava; ctx.lineWidth=4; ctx.strokeRect(px+4,py+4,TILE-8,TILE-8); }
  if(s.forecast && sel){ const f=s.forecast, [px,py]=tileXY(f.endX??f.foe.x, Math.min(f.endY??f.foe.y,ROWS-1));
    ctx.strokeStyle=C.gold; ctx.lineWidth=3; ctx.setLineDash([6,5]);
    ctx.beginPath(); ctx.moveTo(BX+sel.x*TILE+36,BY+sel.y*TILE+36);
    ctx.lineTo(px+36,py+36); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeRect(px+8,py+8,TILE-16,TILE-16);
    if(f.kills){ box(ctx,px+10,py+2,52,20,'#6a1d0c',C.lava);
      txt(ctx,f.intoLava?'LAVA ☠':'DIES ☠',px+36,py+13,13,'#ffd9a0','center'); } }
  for(const u of [...s.foes,...s.heroes]) if(u.alive) drawUnit(ctx,s,u);
  for(const e of s.fx){ const [px,py]=tileXY(e.x,e.y);
    txt(ctx,e.text,px+36,py+8-e.t*0.4,17,e.color,'center'); }
  if(s.banner && s.screen==='battle'){
    box(ctx,150,300,560,86,'rgba(20,11,8,0.88)',C.ember);
    txt(ctx,s.banner,430,330,27,C.bone,'center');
    txt(ctx,s.bannerSub,430,362,16,C.gold,'center','normal'); }
}
function drawUnit(ctx,s,u){
  const [px,py]=tileXY(u.x,u.y), cx=px+36, cy=py+34;
  const spent = u.side==='hero' && u.acted;
  ctx.beginPath(); ctx.arc(cx,cy+8,30,0,7);
  ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx,cy,31,0,7);
  ctx.fillStyle=u.side==='hero'?'#1d4a66':'#66241a'; ctx.fill();
  ctx.strokeStyle=s.sel===u?C.gold:u.side==='hero'?C.hero:C.foe;
  ctx.lineWidth=s.sel===u?5:4; ctx.stroke();
  ctx.save(); ctx.translate(cx,cy); ctx.scale(1.3,1.3); ctx.globalAlpha=spent?0.45:1;
  ctx.fillStyle=u.side==='hero'?C.bone:'#ffb09a'; ctx.strokeStyle=ctx.fillStyle; ctx.lineWidth=4;
  const kind=u.id||u.kind;
  if(kind==='kael'){ // blade knight: sword + shield
    ctx.beginPath(); ctx.moveTo(-12,14); ctx.lineTo(12,-16); ctx.lineTo(16,-10); ctx.lineTo(-6,16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-16,-6); ctx.lineTo(-4,-10); ctx.lineTo(-4,8); ctx.lineTo(-16,14); ctx.closePath(); ctx.fill(); }
  else if(kind==='mira'){ // bow ranger: arc + arrow
    ctx.beginPath(); ctx.arc(-4,0,17,-1.2,1.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-12,-14); ctx.lineTo(16,0); ctx.lineTo(-12,14); ctx.stroke(); }
  else if(kind==='pyra'){ // pyre mage: staff + flame
    ctx.beginPath(); ctx.moveTo(-6,17); ctx.lineTo(6,-8); ctx.stroke();
    ctx.fillStyle=C.ember; ctx.beginPath(); ctx.arc(9,-13,8,0,7); ctx.fill(); }
  else if(kind==='imp'){ // horns
    ctx.beginPath(); ctx.moveTo(-14,12); ctx.lineTo(-16,-14); ctx.lineTo(-4,-2); ctx.lineTo(4,-2);
    ctx.lineTo(16,-14); ctx.lineTo(14,12); ctx.closePath(); ctx.fill(); }
  else if(kind==='spitter'){ // bulbous sac
    ctx.beginPath(); ctx.arc(0,4,14,0,7); ctx.fill();
    ctx.beginPath(); ctx.arc(8,-12,7,0,7); ctx.fill(); }
  else if(kind==='brute'){ // broad shoulders
    ctx.fillRect(-18,-8,36,24); ctx.beginPath(); ctx.arc(0,-14,9,0,7); ctx.fill(); }
  else { // warlord crown
    ctx.beginPath(); ctx.moveTo(-17,14); ctx.lineTo(-17,-8); ctx.lineTo(-8,2); ctx.lineTo(0,-16);
    ctx.lineTo(8,2); ctx.lineTo(17,-8); ctx.lineTo(17,14); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle='rgba(10,6,4,0.78)';
  ctx.fillRect(cx-30,py+TILE-24,60,15);
  txt(ctx,u.name.split(' ').pop(),cx,py+TILE-16,13,C.bone,'center');
  // hp bar
  ctx.fillStyle='#000'; ctx.fillRect(px+8,py+TILE-11,56,7);
  ctx.fillStyle=u.hp/u.maxHp>0.4?C.good:'#ff5544';
  ctx.fillRect(px+9,py+TILE-10,54*Math.max(0,u.hp/u.maxHp),5);
  txt(ctx,u.hp+'/'+u.maxHp,cx,py+9,12,C.bone,'center');
  if(u.side==='foe' && u.intent && s.screen==='battle'){
    const label=u.intent.dmg? '⚔'+u.intent.dmg+' → '+u.intent.target : '→ advance';
    const w=ctx.measureText(label).width+34;
    box(ctx,cx-w/2,Math.max(104,py-24),w,20,'rgba(90,20,10,0.92)',C.foe);
    txt(ctx,label,cx,Math.max(115,py-13),13,'#ffd9c9','center'); }
}

// EMBERLINE renderer: obsidian board, ember lava, bone-white type.
// Every number on screen reads from the single engine state.
import { COLS, ROWS, FIELDS, RELICS, MAP_NODES, MAP_EDGES, mapOptions,
  moveTiles, targetsOf, tileAt, dist } from './engine.js';
export const BX=36, BY=118, TILE=72;
const C = { bg:'#17100c', panel:'#211712', line:'#8a5a33', bone:'#f3e6cf',
  dim:'#c8a97e', ember:'#ff7a26', lava:'#ff4d00', gold:'#ffcf7a',
  hero:'#7fd4ff', foe:'#ff6a55', good:'#9fe870', blue:'#2c5f7c' };
export function draw(ctx,s){
  ctx.fillStyle=C.bg; ctx.fillRect(0,0,1280,720);
  drawHeader(ctx,s);
  if (s.screen==='map') drawMap(ctx,s);
  else { drawBoard(ctx,s); drawPanel(ctx,s);
    if (s.screen==='draft') drawDraft(ctx,s);
    if (s.screen==='over') drawOver(ctx,s); }
  drawFooter(ctx,s);
}
function txt(ctx,t,x,y,size,color,align='left',weight='bold'){
  ctx.fillStyle=color; ctx.font=weight+' '+size+'px Georgia, serif';
  ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(t,x,y);
}
function box(ctx,x,y,w,h,fill,stroke){
  ctx.fillStyle=fill; ctx.fillRect(x,y,w,h);
  ctx.strokeStyle=stroke; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h);
}
function drawHeader(ctx,s){
  txt(ctx,'EMBERLINE',36,34,34,C.bone);
  txt(ctx,'The lava climbs. Shove them in.',36,66,16,C.dim,'left','normal');
  const f=FIELDS[s.fieldIndex];
  const right = s.screen==='map' ? 'Campaign road · choose your route'
    : f.name+' · Round '+s.round;
  txt(ctx,right,1244,30,20,C.bone,'right');
  const relicText = s.relics.length ? 'Relics: '+s.relics.map(r=>RELICS[r].name).join(' · ') : 'Relics: none yet';
  txt(ctx,relicText,1244,58,15,C.dim,'right','normal');
  // turn order strip: heroes then foes, dead greyed
  txt(ctx,'TURN ORDER',470,24,13,C.dim,'center');
  const order=[...s.heroes,...s.foes];
  order.forEach((u,i)=>{ const x=400+i*44, y=56;
    ctx.beginPath(); ctx.arc(x,y,17,0,7);
    ctx.fillStyle=!u.alive?'#3a2c22':u.side==='hero'?C.blue:'#7c2c22'; ctx.fill();
    ctx.strokeStyle=s.sel===u?C.gold:C.line; ctx.lineWidth=s.sel===u?3:2; ctx.stroke();
    txt(ctx,u.name[0],x,y+1,16,u.alive?C.bone:'#776655','center'); });
  const lavaIn = s.screen==='battle' ? 'LAVA ROW '+(s.lavaRow>=ROWS?'below board':s.lavaRow+1)+' · rises every '+f.lavaEvery+(f.lavaEvery===1?' round':' rounds') : '';
  if(lavaIn) txt(ctx,lavaIn,470,88,15,C.ember,'center');
  ctx.strokeStyle=C.line; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0,100); ctx.lineTo(1280,100); ctx.stroke();
}
function tileXY(x,y){ return [BX+x*TILE, BY+y*TILE]; }
function drawBoard(ctx,s){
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

function drawPanel(ctx,s){
  const x=712,y=118,w=532,h=504;
  box(ctx,x,y,w,h,C.panel,C.line);
  const sel=s.sel;
  if(sel){
    txt(ctx,sel.name+' — '+sel.cls,x+22,y+30,27,C.bone);
    txt(ctx,s.mode==='shove'?'SHOVE MODE':'STRIKE MODE',x+w-22,y+30,17,C.ember,'right');
    txt(ctx,sel.blurb,x+22,y+58,15,C.dim,'left','normal');
    txt(ctx,'HP '+sel.hp+'/'+sel.maxHp+'   MOVE '+sel.move+'   RANGE '+sel.range+'   DMG '+sel.dmg+'   SHOVE '+sel.shove,
      x+22,y+86,19,C.gold);
  } else {
    txt(ctx,'Choose a hero',x+22,y+30,27,C.bone);
    txt(ctx,'Blue tiles move (cost shown). Red frames are targets.',x+22,y+58,15,C.dim,'left','normal');
    txt(ctx,'Shove foes downhill — lava kills outright.',x+22,y+82,15,C.ember,'left','normal');
  }
  // party rows, always from state
  s.heroes.forEach((h,i)=>{ const ry=y+112+i*40;
    box(ctx,x+18,ry,w-36,34, s.sel===h?'#3a2a16':'#1a120d', s.sel===h?C.gold:C.line);
    txt(ctx,(h.alive?'':'✝ ')+h.name+' '+h.cls+(h.acted?' · done':h.moved?' · moved':''),x+32,ry+18,17,C.bone);
    txt(ctx,h.hp+'/'+h.maxHp+' HP',x+w-32,ry+18,17,h.hp>0?C.good:'#ff5544','right'); });
  let cy=y+244;
  if(s.forecast && sel){
    const f=s.forecast, after=Math.max(0,f.foe.hp-f.dmg);
    const foesLeft=s.foes.filter(u=>u.alive).length;
    const tileName=(tx,ty)=>'ABCDEFGHJ'[tx]+(ty+1);
    const ground={'^':'high ground','C':'cover','V':'ember vent','#':'basalt'}[s.terrain[f.endY]?.[f.endX]]||'open ground';
    box(ctx,x+18,cy,w-36,118,'#2e1a0c',C.ember);
    txt(ctx,'FORECAST — '+sel.name+(s.mode==='shove'?' shoves ':' strikes ')+f.foe.name,x+32,cy+24,19,C.gold);
    txt(ctx,'DMG '+f.dmg+(f.collision?' (1 + 3 collision)':'')+'  →  '+f.foe.name+' HP '+f.foe.hp+' → '+after+(f.kills?'  ·  DIES':''),
      x+32,cy+52,18,f.kills?'#ff9a3c':C.bone);
    const outcome = f.intoLava
      ? 'Pushed '+f.push+' tiles into LAVA → lava kills '+s.lavaKills+' → '+(s.lavaKills+1)+' · foes '+foesLeft+' → '+(foesLeft-1)
      : s.mode==='shove'
        ? 'Pushed '+f.push+' tiles → lands '+tileName(f.endX,f.endY)+' ('+ground+')'+(f.kills?' · foes '+foesLeft+' → '+(foesLeft-1):' · survives at '+after+' HP')
        : f.kills ? 'KILL → foes left '+foesLeft+' → '+(foesLeft-1)+' · kills '+s.kills+' → '+(s.kills+1)
          : 'Survives at '+after+' HP'+(f.foe.intent&&f.foe.intent.dmg?' · intent ⚔'+f.foe.intent.dmg+' → '+f.foe.intent.target+' stands':'');
    txt(ctx,outcome,x+32,cy+80,16,C.bone,'left','normal');
    const reply = s.relics.includes('court') && f.foe.intent && f.foe.intent.dmg
      ? 'Court Lens: reply would deal '+f.foe.intent.dmg+' to '+f.foe.intent.target+'. Click foe to confirm.'
      : 'Click the foe again to confirm. Terrain already counted.';
    txt(ctx,reply,x+32,cy+104,14,C.dim,'left','normal');
    cy+=132;
    s.log.slice(-1).forEach((m)=>txt(ctx,m,x+22,cy+8,15,C.bone,'left','normal'));
    cy+=30;
  } else {
    txt(ctx,'LOG',x+22,cy+8,14,C.dim);
    s.log.slice(-4).forEach((m,i)=>txt(ctx,m,x+22,cy+34+i*24,15,C.bone,'left','normal'));
    cy+=140;
  }
  if(s.relics.length){ txt(ctx,s.relics.map(r=>RELICS[r].name+': '+RELICS[r].text).join('  '),
    x+22,cy+6,13,C.gold,'left','normal'); cy+=26; }
  // action buttons
  const by=y+h-64;
  box(ctx,x+18,by,150,48,s.mode==='strike'?'#7c3c14':'#241812',C.ember);
  txt(ctx,'STRIKE (1)',x+93,by+25,17,C.bone,'center');
  box(ctx,x+180,by,150,48,s.mode==='shove'?'#7c3c14':'#241812',C.ember);
  txt(ctx,'SHOVE (2)',x+255,by+25,17,C.bone,'center');
  box(ctx,x+342,by,172,48,'#5a3410',C.gold);
  txt(ctx,'END TURN ⏎',x+428,by+25,18,C.bone,'center');
}
function drawDraft(ctx,s){
  ctx.fillStyle='rgba(12,7,5,0.94)'; ctx.fillRect(0,100,1280,560);
  txt(ctx,'FIELD WON — CHOOSE ONE UPGRADE',640,170,38,C.bone,'center');
  txt(ctx,'It shapes the rest of the run. The lava keeps climbing.',640,206,17,C.dim,'center','normal');
  s.draft.forEach((u,i)=>{ const x=190+i*310,y=250;
    box(ctx,x,y,280,300,'#241812',C.gold);
    ctx.fillStyle='#7c4a16'; ctx.fillRect(x,y,280,64);
    txt(ctx,u.name,x+140,y+33,24,C.bone,'center');
    txt(ctx,u.icon,x+140,y+118,44,C.ember,'center');
    txt(ctx,u.text,x+140,y+172,17,C.bone,'center','normal');
    box(ctx,x+24,y+206,232,40,'#17301c',C.good);
    txt(ctx,u.stat,x+140,y+227,16,C.good,'center');
    txt(ctx,'Press '+(i+1)+' or click',x+140,y+272,15,C.dim,'center','normal'); });
  txt(ctx,'Party: '+s.heroes.map(h=>h.name+' '+h.hp+'/'+h.maxHp).join(' · ')+
    '   Kills '+s.kills+' · lava kills '+s.lavaKills,640,592,18,C.gold,'center');
}
function drawMap(ctx,s){
  ctx.fillStyle='rgba(12,7,5,0.55)'; ctx.fillRect(0,100,1280,560);
  txt(ctx,'THE EMBER ROAD',640,152,40,C.bone,'center');
  txt(ctx,'Two roads at every fork: elite relics or rest, court or ventworks. The Warlord waits.',
    640,188,17,C.dim,'center','normal');
  const opts=mapOptions(s);
  for(const [a,b] of MAP_EDGES){ const A=MAP_NODES[a],B=MAP_NODES[b];
    ctx.strokeStyle=opts.includes(b)&&a===s.node?C.gold:'#6a4a30';
    ctx.lineWidth=opts.includes(b)&&a===s.node?5:3; ctx.setLineDash([10,8]);
    ctx.beginPath(); ctx.moveTo(A.x+90,A.y-10); ctx.lineTo(B.x+90,B.y-10); ctx.stroke(); ctx.setLineDash([]); }
  MAP_NODES.forEach((n,i)=>{ const cx=n.x+90, cy=n.y-10;
    const done=i<s.node|| (i===0&&s.node>0), here=i===s.node, open=opts.includes(i);
    ctx.beginPath(); ctx.arc(cx,cy,here||open?56:48,0,7);
    ctx.fillStyle=n.kind==='boss'?'#6a1d0c':n.kind==='rest'?'#5a4a16':n.kind==='elite'?'#4d2c5a':'#2c3a4d';
    ctx.fill(); ctx.strokeStyle=open?C.gold:here?C.bone:C.line; ctx.lineWidth=open?5:3; ctx.stroke();
    txt(ctx,n.kind==='boss'?'♛':n.kind==='rest'?'+':n.kind==='elite'?'★':'⚔',cx,cy-12,34,C.bone,'center');
    txt(ctx,n.label,cx,cy+24,10,C.bone,'center');
    if(done) txt(ctx,'✓',cx+44,cy-44,26,C.good,'center');
    if(open) txt(ctx,'CLICK TO MARCH',cx,cy+76,15,C.gold,'center');
    if(n.risk) txt(ctx,n.risk,cx,cy+96,14,C.dim,'center','normal'); });
  txt(ctx,'Party: '+s.heroes.map(h=>h.name+' '+h.hp+'/'+h.maxHp).join(' · ')+
    '   Kills '+s.kills+' · lava kills '+s.lavaKills+
    (s.relics.length?'   Relics: '+s.relics.map(r=>RELICS[r].name).join(' · '):''),
    640,664,18,C.gold,'center');
}
function drawOver(ctx,s){
  ctx.fillStyle='rgba(12,7,5,0.85)'; ctx.fillRect(0,100,1280,560);
  txt(ctx,s.banner,640,300,48,s.won?C.gold:'#ff6a55','center');
  txt(ctx,s.bannerSub,640,356,19,C.bone,'center','normal');
  txt(ctx,'Party: '+s.heroes.map(h=>h.name+' '+h.hp+'/'+h.maxHp).join(' · '),640,410,18,C.dim,'center','normal');
}
function drawFooter(ctx,s){
  const foes=s.foes.filter(f=>f.alive).length;
  txt(ctx,'Click hero → blue tile moves → click foe (forecast first) · 1 strike · 2 shove · Enter end turn · R restart · H help',
    36,690,15,C.dim,'left','normal');
  txt(ctx,'Foes left: '+foes+' · Kills: '+s.kills+' · Lava kills: '+s.lavaKills,1244,690,16,C.gold,'right');
}
export function helpText(){
  return 'EMBERLINE: move each hero once and strike or shove once per round. '+
  'Lava climbs on a clock and kills outright. High ground +1 damage, cover -2 taken, '+
  'vents extend shoves. Enemy intent bubbles show who gets hit next. Win fields, draft upgrades, '+
  'choose your road, kill the Magma Warlord.';
}

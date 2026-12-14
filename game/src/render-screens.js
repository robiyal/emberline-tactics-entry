// Campaign screens renderer: the 1-of-3 upgrade draft (name, icon, effect
// text and numeric stat line per card, party HP and kill counters below),
// the branching Ember Road map (6 nodes, dashed routes, open forks marked
// CLICK TO MARCH with written risks — elite relic, rest heal 8, boss 32 HP
// lava every round), and the win/lose screen with final kill tallies.
import { RELICS, relicLine } from './systems/relics.js';
import { UPGRADE_COUNT } from './systems/draft-upgrades.js';
import { BATTLEFIELD_COUNT } from './systems/battlefield-generator.js';
import { MAP_NODES, MAP_EDGES, mapOptions } from './systems/campaign-map.js';
import { C, txt, box } from './render-kit.js';
export function drawDraft(ctx,s){
  ctx.fillStyle='rgba(12,7,5,0.94)'; ctx.fillRect(0,100,1280,560);
  txt(ctx,'FIELD WON — CHOOSE ONE UPGRADE',640,170,38,C.bone,'center');
  txt(ctx,'Draft 1 of 3 from '+UPGRADE_COUNT+' upgrades (6 bases x 16 modifiers). The lava keeps climbing.',640,206,17,C.dim,'center','normal');
  s.draft.forEach((u,i)=>{ const x=190+i*310,y=250;
    box(ctx,x,y,280,300,'#241812',C.gold);
    ctx.fillStyle='#7c4a16'; ctx.fillRect(x,y,280,64);
    txt(ctx,u.name,x+140,y+33,u.name.length>22?18:24,C.bone,'center');
    txt(ctx,u.icon,x+140,y+118,44,C.ember,'center');
    txt(ctx,u.text,x+140,y+172,17,C.bone,'center','normal');
    box(ctx,x+12,y+206,256,40,'#17301c',C.good);
    txt(ctx,u.stat,x+140,y+227,u.stat.length>30?13:16,C.good,'center');
    txt(ctx,'Press '+(i+1)+' or click',x+140,y+272,15,C.dim,'center','normal'); });
  txt(ctx,'Party: '+s.heroes.map(h=>h.name+' '+h.hp+'/'+h.maxHp).join(' · ')+
    '   Kills '+s.kills+' · lava kills '+s.lavaKills,640,592,18,C.gold,'center');
}
export function drawMap(ctx,s){
  ctx.fillStyle='rgba(12,7,5,0.55)'; ctx.fillRect(0,100,1280,560);
  txt(ctx,'THE EMBER ROAD',640,152,40,C.bone,'center');
  txt(ctx,'Two roads at every fork: elite relics or rest, court or ventworks. The Warlord waits.',
    640,184,17,C.dim,'center','normal');
  txt(ctx,'Press T: Ember Trials — '+BATTLEFIELD_COUNT+' generated battlefields, a relic per clear ('+
    s.trialsCleared+' cleared).',640,210,16,C.gold,'center');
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
    '   '+relicLine(s),
    640,664,18,C.gold,'center');
}
export function drawOver(ctx,s){
  ctx.fillStyle='rgba(12,7,5,0.85)'; ctx.fillRect(0,100,1280,560);
  txt(ctx,s.banner,640,300,48,s.won?C.gold:'#ff6a55','center');
  txt(ctx,s.bannerSub,640,356,19,C.bone,'center','normal');
  txt(ctx,'Party: '+s.heroes.map(h=>h.name+' '+h.hp+'/'+h.maxHp).join(' · '),640,410,18,C.dim,'center','normal');
}

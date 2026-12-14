// Side panel renderer: selected hero with class, blurb and stat line
// (HP, MOVE, RANGE, DMG, SHOVE), party rows with live HP and done/moved
// state, the explicit FORECAST box (damage, foe HP before→after, DIES,
// shove landing tile and terrain, lava-kill and foes-left counters before
// →after, Court Lens reply damage), the battle log, owned relic effects
// in writing, and STRIKE (1) / SHOVE (2) / END TURN buttons.
import { RELICS } from './systems/relics.js';
import { hasRelicCore } from './systems/relic-catalog.js';
import { C, txt, box } from './render-kit.js';
export function drawPanel(ctx,s){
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
    const reply = hasRelicCore(s,'court') && f.foe.intent && f.foe.intent.dmg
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

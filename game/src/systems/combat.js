// Combat system: resolving hero moves, strikes and shoves. A hero moves
// once and acts once per round; striking applies forecast damage (Pyra
// splashes 2 onto neighbours), shoving applies shove physics (collision
// +3, lava kills outright, Crucible Sigil refunds the action on a lava
// kill). Kills and lava kills are counted separately in the footer.
// Field end checks: party wipe loses, clearing the boss field wins,
// clearing elite/court fields awards their relics, else draft 1-of-3.
import { ROWS, FIELDS } from './terrain-fields.js';
import { log, moveTiles } from './run-state.js';
import { damagePreview } from './forecast.js';
import { shovePath } from './shove-physics.js';
import { computeIntents } from './intent-telegraph.js';
import { draftChoices } from './draft-upgrades.js';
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
      if (n.alive && n!==foe && Math.abs(n.x-foe.x)+Math.abs(n.y-foe.y)===1){ log(s,'Ember splash burns ' + n.name + ' for 2.'); applyDamage(s,n,2,'splash'); }
  }
  s.forecast=null; checkFieldEnd(s); computeIntents(s);
  return true;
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

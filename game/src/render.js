// Frame renderer: composes header (title, field and round, relics owned,
// turn-order strip with dead greyed, lava row and clock), board, side
// panel, draft/map/game-over screens, and footer (controls, foes left,
// kills, lava kills). Obsidian board, ember lava, bone-white type; every
// number on screen reads from the single run state.
import { ROWS, FIELDS } from './systems/terrain-fields.js';
import { relicLine } from './systems/relics.js';
import { BATTLEFIELD_COUNT } from './systems/battlefield-generator.js';
import { UPGRADE_COUNT } from './systems/draft-upgrades.js';
import { RELIC_COUNT } from './systems/relic-catalog.js';
import { FOE_VARIANT_COUNT } from './systems/foe-variants.js';
import { C, txt } from './render-kit.js';
import { drawBoard } from './render-board.js';
import { drawPanel } from './render-panel.js';
import { drawDraft, drawMap, drawOver } from './render-screens.js';
export { BX, BY, TILE } from './render-kit.js';
export function draw(ctx,s){
  ctx.fillStyle=C.bg; ctx.fillRect(0,0,1280,720);
  drawHeader(ctx,s);
  if (s.screen==='map') drawMap(ctx,s);
  else { drawBoard(ctx,s); drawPanel(ctx,s);
    if (s.screen==='draft') drawDraft(ctx,s);
    if (s.screen==='over') drawOver(ctx,s); }
  drawFooter(ctx,s);
}
function drawHeader(ctx,s){
  txt(ctx,'EMBERLINE',36,34,34,C.bone);
  txt(ctx,'The lava climbs. Shove them in.',36,62,16,C.dim,'left','normal');
  txt(ctx,BATTLEFIELD_COUNT+' BATTLEFIELDS · '+UPGRADE_COUNT+' UPGRADES · '+
    RELIC_COUNT+' RELICS · '+FOE_VARIANT_COUNT+' FOES',
    36,86,13,C.gold);
  const f=s.fieldDef || FIELDS[s.fieldIndex];
  const right = s.screen==='map' ? 'Campaign road · choose your route'
    : f.name+' · Round '+s.round;
  txt(ctx,right,1244,30,20,C.bone,'right');
  txt(ctx,relicLine(s),1244,58,15,C.dim,'right','normal');
  // turn order strip: heroes then foes, dead greyed
  txt(ctx,'TURN ORDER',470,24,13,C.dim,'center');
  const order=[...s.heroes,...s.foes];
  order.forEach((u,i)=>{ const x=400+i*44, y=56;
    ctx.beginPath(); ctx.arc(x,y,17,0,7);
    ctx.fillStyle=!u.alive?'#3a2c22':u.side==='hero'?C.blue:'#7c2c22'; ctx.fill();
    ctx.strokeStyle=s.sel===u?C.gold:C.line; ctx.lineWidth=s.sel===u?3:2; ctx.stroke();
    txt(ctx,u.name[0],x,y+1,16,u.alive?C.bone:'#776655','center'); });
  const lavaIn = s.screen==='battle' ? 'LAVA ROW '+(s.lavaRow>=ROWS?'below board':s.lavaRow+1)+' · rises every '+f.lavaEvery+(f.lavaEvery===1?' round':' rounds') : '';
  if(lavaIn) txt(ctx,lavaIn,1244,86,15,C.ember,'right');
  ctx.strokeStyle=C.line; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(0,100); ctx.lineTo(1280,100); ctx.stroke();
}
function drawFooter(ctx,s){
  const foes=s.foes.filter(f=>f.alive).length;
  txt(ctx,'Click hero → blue tile moves → click foe (forecast first) · 1 strike · 2 shove · Enter end turn · T Ember Trial · R restart · H help',
    36,690,15,C.dim,'left','normal');
  txt(ctx,'Foes left: '+foes+' · Kills: '+s.kills+' · Lava kills: '+s.lavaKills,1244,690,16,C.gold,'right');
}
export function helpText(){
  return 'EMBERLINE: move each hero once and strike or shove once per round. '+
  'Lava climbs on a clock and kills outright. High ground +1 damage, cover -2 taken, '+
  'vents extend shoves. Enemy intent bubbles show who gets hit next. Win fields, draft 1 of 96 upgrades, '+
  'choose your road, kill the Magma Warlord. Press T for the 144 Ember Trial battlefields '+
  '(36 foe variants, 48 relics).';
}

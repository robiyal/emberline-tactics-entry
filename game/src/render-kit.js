// Render kit: the locked obsidian-ember-bone identity — board geometry
// (9x7 tiles of 72px at offset 36,118 on a 1280x720 canvas), palette
// (obsidian brown, ember orange, bone-white Georgia type), and the text
// and panel primitives every screen shares. Every number drawn anywhere
// reads from the single run state, so HUD and footer always agree.
export const BX=36, BY=118, TILE=72;
export const C = { bg:'#17100c', panel:'#211712', line:'#8a5a33', bone:'#f3e6cf',
  dim:'#c8a97e', ember:'#ff7a26', lava:'#ff4d00', gold:'#ffcf7a',
  hero:'#7fd4ff', foe:'#ff6a55', good:'#9fe870', blue:'#2c5f7c' };
export function txt(ctx,t,x,y,size,color,align='left',weight='bold'){
  ctx.fillStyle=color; ctx.font=weight+' '+size+'px Georgia, serif';
  ctx.textAlign=align; ctx.textBaseline='middle'; ctx.fillText(t,x,y);
}
export function box(ctx,x,y,w,h,fill,stroke){
  ctx.fillStyle=fill; ctx.fillRect(x,y,w,h);
  ctx.strokeStyle=stroke; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h);
}
export function tileXY(x,y){ return [BX+x*TILE, BY+y*TILE]; }

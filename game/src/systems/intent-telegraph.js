// Intent telegraph system: before the foe phase, every living foe declares
// exactly what it will do — target hero by name and forecast damage after
// terrain (e.g. "⚔3 → Kael"), or "advance" when no hero is within
// move+range. Intents recompute after every hero action, so shoving a foe
// out of reach visibly cancels its attack. No hidden enemy turns.
import { dist } from './run-state.js';
import { damagePreview } from './forecast.js';
export function computeIntents(s){
  for (const f of s.foes){ if(!f.alive){ f.intent=null; continue; }
    const heroes = s.heroes.filter(h=>h.alive);
    if(!heroes.length){ f.intent=null; continue; }
    const near = heroes.slice().sort((a,b)=>dist(f,a)-dist(f,b))[0];
    const reachable = dist(f,near) <= f.move + f.range;
    f.intent = reachable ? { target:near.name, dmg:damagePreview(s,f,near,'strike').dmg } : { target:'advance', dmg:0 };
  }
}

export const W = 40, H = 22, STEP = 0.05, BOT_R = 0.9;

function collide(x, y, level, bots){
  if(level.ground !== false && y <= 1) return {type:'ground'};
  for(const r of level.rects) if(x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h) return {type:'obstacle'};
  for(const c of level.circles) if(Math.hypot(x-c.x, y-c.y) <= c.r) return {type:'obstacle'};
  for(const b of bots) if(b.alive && Math.hypot(x-b.x, y-b.y) <= BOT_R) return {type:'bot', bot:b};
  return null;
}

const safe = (fn, x) => { try { return fn(x); } catch { return NaN; } };

// fn takes x relative to the cannon and returns height relative to the cannon.
// Points flagged jump:true are real discontinuities (steps, asymptotes): the shot teleports, so no line joins them.
export function simulate(fn, level, bots){
  const pts = []; let hit = null, prev = null;
  for(let lx = 0; level.cannon.x + lx <= W; lx += STEP){
    const ly = safe(fn, lx);
    if(!Number.isFinite(ly)){ pts.push(null); prev = null; continue; } // undefined: a gap
    const x = level.cannon.x + lx, y = level.cannon.y + ly, pt = {x, y};
    if(prev !== null && Math.abs(ly - prev) > 0.3){
      const mid = safe(fn, lx - STEP/2); // a smooth steep curve passes near the average; a jump does not
      if(!Number.isFinite(mid) || Math.abs(mid - (ly + prev)/2) > 0.25*Math.abs(ly - prev)) pt.jump = true;
    }
    prev = ly; pts.push(pt);
    if(lx < 0.6) continue; // grace zone around the cannon
    hit = collide(x, y, level, bots);
    if(hit){ hit.x = x; hit.y = y; break; }
  }
  return {pts, hit};
}

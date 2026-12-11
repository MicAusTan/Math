export const W = 40, H = 22, STEP = 0.05, BOT_R = 0.9;

function collide(x, y, level, bots){
  if(y <= 1) return {type:'ground'};
  for(const r of level.rects) if(x>=r.x && x<=r.x+r.w && y>=r.y && y<=r.y+r.h) return {type:'obstacle'};
  for(const c of level.circles) if(Math.hypot(x-c.x, y-c.y) <= c.r) return {type:'obstacle'};
  for(const b of bots) if(b.alive && Math.hypot(x-b.x, y-b.y) <= BOT_R) return {type:'bot', bot:b};
  return null;
}

// fn takes x relative to the cannon and returns height relative to the cannon.
export function simulate(fn, level, bots){
  const pts = []; let hit = null;
  for(let lx = 0; level.cannon.x + lx <= W; lx += STEP){
    let ly; try { ly = fn(lx); } catch { ly = NaN; }
    if(!Number.isFinite(ly)){ pts.push(null); continue; } // undefined here: shot passes through the gap
    const x = level.cannon.x + lx, y = level.cannon.y + ly;
    pts.push({x, y});
    if(lx < 0.6) continue; // grace zone around the cannon
    hit = collide(x, y, level, bots);
    if(hit){ hit.x = x; hit.y = y; break; }
  }
  return {pts, hit};
}

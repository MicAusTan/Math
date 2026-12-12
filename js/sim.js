export const W = 40, H = 22, STEP = 0.05, BOT_R = 0.9;

// Swept collision: tests the whole line segment a->b (not just its end point), so fast, steep shots can't skip over things.
function rectT(a, dx, dy, r){
  let t0 = 0, t1 = 1;
  for(const [p, d, lo, hi] of [[a.x, dx, r.x, r.x+r.w], [a.y, dy, r.y, r.y+r.h]]){
    if(Math.abs(d) < 1e-12){ if(p < lo || p > hi) return null; }
    else { let u = (lo-p)/d, v = (hi-p)/d; if(u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if(t0 > t1) return null; }
  }
  return t0;
}
function circT(a, dx, dy, cx, cy, r){
  const fx = a.x-cx, fy = a.y-cy, c = fx*fx + fy*fy - r*r;
  if(c <= 0) return 0;
  const A = dx*dx + dy*dy; if(A < 1e-12) return null;
  const B = fx*dx + fy*dy, D = B*B - A*c; if(D < 0) return null;
  const t = (-B - Math.sqrt(D))/A; return t >= 0 && t <= 1 ? t : null;
}
function segHit(a, b, level, bots){
  const dx = b.x-a.x, dy = b.y-a.y; let best = null;
  const take = (t, info) => { if(t !== null && t >= 0 && t <= 1 && (!best || t < best.t)) best = {t, ...info}; };
  if(level.ground !== false){ if(a.y <= 1) take(0, {type:'ground'}); else if(b.y <= 1) take((a.y-1)/(a.y-b.y), {type:'ground'}); }
  for(const r of level.rects) take(rectT(a, dx, dy, r), {type:'obstacle'});
  for(const c of level.circles) take(circT(a, dx, dy, c.x, c.y, c.r), {type:'obstacle'});
  for(const bt of bots) if(bt.alive) take(circT(a, dx, dy, bt.x, bt.y, BOT_R), {type:'bot', bot:bt});
  return best && {...best, x:a.x + best.t*dx, y:a.y + best.t*dy};
}

const safe = (fn, x) => { try { return fn(x); } catch { return NaN; } };

// fn takes x relative to the cannon and returns height relative to the cannon.
// Points flagged jump:true are real discontinuities (steps, asymptotes): the shot teleports, so no line joins them.
export function simulate(fn, level, bots){
  const pts = []; let hit = null, prev = null;
  for(let lx = 0; level.cannon.x + lx <= W; lx += STEP){
    const ly = safe(fn, lx);
    if(!Number.isFinite(ly)){ pts.push(null); prev = null; continue; } // undefined: a gap
    const pt = {x:level.cannon.x + lx, y:level.cannon.y + ly};
    if(prev && Math.abs(ly - prev.ly) > 0.3){
      const mid = safe(fn, lx - STEP/2); // a smooth steep curve passes near the average; a jump does not
      if(!Number.isFinite(mid) || Math.abs(mid - (ly + prev.ly)/2) > 0.25*Math.abs(ly - prev.ly)) pt.jump = true;
    }
    const from = prev && !pt.jump ? prev.pt : pt;
    prev = {ly, pt}; pts.push(pt);
    if(lx < 0.6) continue; // grace zone around the cannon
    hit = segHit(from, pt, level, bots);
    if(hit){ pt.x = hit.x; pt.y = hit.y; break; } // the path ends exactly where it hit
  }
  return {pts, hit};
}

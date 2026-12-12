import {W, H, BOT_R} from './sim.js';
const C = {bg:'#0b161d',minor:'#13262f',major:'#1f3b49',txt:'#5d7f8c',solid:'#2a4452',edge:'#8fb3c4',
  amber:'#ffb347',mint:'#6df0c2',coral:'#ff6f61',chalk:'#e8f1f2'};

export function createRenderer(canvas){
  const ctx = canvas.getContext('2d'); let s = 1;
  const X = x => x*s, Y = y => canvas.height - y*s;
  function resize(){
    const d = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth*d); canvas.height = Math.round(canvas.clientHeight*d); s = canvas.width/W;
  }
  window.addEventListener('resize', resize); resize();

  const cl = v => Math.max(-500, Math.min(500, v)); // keep huge values from breaking the canvas
  function path(pts, end = pts.length, dash = []){
    ctx.setLineDash(dash.map(v => v*s/20)); ctx.beginPath(); let prev = null; const ends = [];
    for(let i = 0; i < end; i++){
      const p = pts[i];
      if(!p){ prev = null; continue; }
      if(prev && !p.jump) ctx.lineTo(X(p.x), Y(cl(p.y)));
      else { if(prev) ends.push(prev, p); ctx.moveTo(X(p.x), Y(cl(p.y))); }
      prev = p;
    }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 2; // open rings mark both ends of a jump
    for(const e of ends){ if(e.y < -1 || e.y > H+1) continue; ctx.beginPath(); ctx.arc(X(e.x), Y(e.y), s*0.17, 0, 7); ctx.stroke(); }
  }

  function draw(st){
    const {level, bots, preview, trail, anim} = st;
    ctx.fillStyle = C.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${Math.round(s*0.42)}px "IBM Plex Mono", monospace`; ctx.fillStyle = C.txt;
    for(let x = 0; x <= W; x++){ ctx.strokeStyle = x%5 ? C.minor : C.major; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), canvas.height); ctx.stroke();
      if(x%5 === 0 && x) ctx.fillText(x, X(x)+3, canvas.height-4); }
    for(let y = 0; y <= H; y++){ ctx.strokeStyle = y%5 ? C.minor : C.major;
      ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(canvas.width, Y(y)); ctx.stroke();
      if(y%5 === 0 && y) ctx.fillText(y, 4, Y(y)-3); }

    ctx.fillStyle = C.solid; ctx.strokeStyle = C.edge; ctx.lineWidth = 2;
    const solid = (fn) => { ctx.beginPath(); fn(); ctx.fill(); ctx.stroke(); };
    if(level.ground !== false) solid(() => ctx.rect(0, Y(1), canvas.width, 1*s));
    level.rects.forEach(r => solid(() => ctx.rect(X(r.x), Y(r.y+r.h), r.w*s, r.h*s)));
    level.circles.forEach(c => solid(() => ctx.arc(X(c.x), Y(c.y), c.r*s, 0, 7)));

    if(preview && st.turn === 'player'){
      ctx.strokeStyle = C.mint; ctx.lineWidth = Math.max(2, s*0.07); path(preview.pts, preview.pts.length, [8, 6]);
      if(preview.hit){ const h = preview.hit, r = s*0.35; ctx.strokeStyle = C.mint; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(X(h.x)-r, Y(h.y)-r); ctx.lineTo(X(h.x)+r, Y(h.y)+r);
        ctx.moveTo(X(h.x)+r, Y(h.y)-r); ctx.lineTo(X(h.x)-r, Y(h.y)+r); ctx.stroke(); }
    }
    if(st.probe){ const q = st.probe;
      ctx.strokeStyle = C.mint+'55'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(X(q.x), 0); ctx.lineTo(X(q.x), canvas.height); ctx.stroke();
      ctx.strokeStyle = C.mint; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(q.x), Y(cl(q.y)), s*0.2, 0, 7); ctx.stroke(); }
    if(trail){ ctx.strokeStyle = C.amber+'66'; ctx.lineWidth = Math.max(2, s*0.07); path(trail); }
    if(anim){ ctx.strokeStyle = C.amber; ctx.lineWidth = Math.max(2, s*0.1); path(anim.pts, anim.i);
      const p = anim.pts[Math.min(anim.i, anim.pts.length)-1];
      if(p){ ctx.fillStyle = C.chalk; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), s*0.25, 0, 7); ctx.fill(); } }

    bots.forEach((b, i) => { if(!b.alive) return;
      ctx.fillStyle = C.coral; ctx.beginPath(); ctx.arc(X(b.x), Y(b.y), BOT_R*s, 0, 7); ctx.fill();
      ctx.fillStyle = C.bg; ctx.fillRect(X(b.x)-s*0.5, Y(b.y)-s*0.15, s*0.3, s*0.3); ctx.fillRect(X(b.x)+s*0.2, Y(b.y)-s*0.15, s*0.3, s*0.3); });

    st.bursts.forEach(b => { ctx.globalAlpha = 1 - b.t/30; ctx.strokeStyle = b.bot ? C.coral : C.amber; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(X(b.x), Y(b.y), s*(0.3 + b.t*0.08), 0, 7); ctx.stroke(); ctx.globalAlpha = 1; });

    const c = level.cannon; let ang = 0.3;
    const p = preview?.pts; if(p && p[8] && p[0]) ang = Math.atan2(p[8].y-p[0].y, p[8].x-p[0].x);
    ctx.strokeStyle = C.chalk; ctx.lineWidth = s*0.35; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X(c.x), Y(c.y)); ctx.lineTo(X(c.x)+Math.cos(ang)*s*1.3, Y(c.y)-Math.sin(ang)*s*1.3); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = C.amber; ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), s*0.6, 0, 7); ctx.fill();
  }
  return {draw, resize};
}

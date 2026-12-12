import {compile} from './parser.js';
import {LEVELS} from './maps.js';
import {simulate, W, H} from './sim.js';
import {createRenderer} from './render.js';
import {GUIDE_HTML} from './guide.js';
import {load, save} from './storage.js';

const $ = id => document.getElementById(id);
const input = $('fn'), info = $('info'), fireBtn = $('fire'), logEl = $('log');
const renderer = createRenderer($('game'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const saved = load();
const hist = []; let hi = -1, draft = '';

const st = {levelIdx:0, level:LEVELS[0], bots:[], turn:'player', shots:0, preview:null, trail:null, anim:null, fn:null, probe:null, bursts:[]};

function log(msg){ const li = document.createElement('li'); li.textContent = msg; logEl.prepend(li); }

function refreshSelect(){
  const sel = $('levelSelect'); sel.innerHTML = '';
  LEVELS.forEach((l, i) => sel.add(new Option(`${saved.best[i] ? '✓ ' : ''}${i+1}. ${l.name}`, i)));
  sel.value = st.levelIdx;
}

function loadLevel(i){
  st.levelIdx = i; st.level = LEVELS[i];
  st.bots = st.level.bots.map((b, n) => ({...b, alive:true, id:n+1}));
  st.shots = 0; st.trail = null; st.anim = null; st.bursts = []; st.turn = 'player';
  $('levelName').textContent = `Level ${i+1}: ${st.level.name}`;
  $('levelHint').textContent = st.level.hint;
  $('winBox').hidden = true; logEl.innerHTML = '';
  saved.last = i; save(saved); refreshSelect(); updatePreview();
}

function updateHud(){
  $('shots').textContent = st.shots; $('alive').textContent = st.bots.filter(b => b.alive).length;
  $('best').textContent = saved.best[st.levelIdx] ?? '–';
  fireBtn.disabled = st.turn !== 'player' || !st.fn;
  const c = st.level.cannon, n = v => +v.toFixed(1);
  $('targets').innerHTML = st.bots.filter(b => b.alive).map(b =>
    `<li>Bot ${b.id}: ${n(b.x-c.x)} across, ${n(b.y-c.y)} up</li>`).join('');
}

function showMath(tex){
  const el = $('math');
  if(!tex){ el.className = 'math empty'; el.textContent = 'Your equation will appear here in maths notation.'; return; }
  el.className = 'math';
  if(window.katex) katex.render('y = ' + tex, el, {throwOnError:false});
  else el.textContent = 'y = ' + input.value;
}

function updatePreview(){
  st.fn = null; st.preview = null; info.className = 'info err';
  let fn = null;
  try {
    fn = compile(input.value); showMath(fn.tex);
    const v = fn(0);
    if(!Number.isFinite(v)) throw new Error('The path is undefined at x = 0, so it cannot start at the cannon.');
    if(Math.abs(v) > 0.05) throw new Error(`The shot must start at the cannon, so the path must give 0 when x = 0. Yours gives ${v.toFixed(2)}. Remove any number added on the end, or see the Guide.`);
    st.fn = fn; st.preview = simulate(fn, st.level, st.bots);
    const h = st.preview.hit; info.className = 'info';
    info.textContent = !h ? 'This shot leaves the map without hitting anything.'
      : h.type === 'bot' ? `On target: hits Bot ${h.bot.id}.`
      : `Stops at the ${h.type} near (${h.x.toFixed(1)}, ${h.y.toFixed(1)}).`;
  } catch(e){ if(!fn) showMath(null); info.textContent = e.message; }
  updateHud();
}

function renderRecent(){
  const box = $('recent'); box.innerHTML = '';
  hist.slice(0, 5).forEach(h => {
    const b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.textContent = h;
    b.onclick = () => { input.value = h; updatePreview(); input.focus(); }; box.append(b);
  });
  $('recentLabel').hidden = !hist.length;
}

function fire(){
  if(st.turn !== 'player' || !st.fn) return;
  const t = input.value.trim(); if(hist[0] !== t){ hist.unshift(t); hist.length = Math.min(hist.length, 20); } hi = -1; renderRecent();
  const res = simulate(st.fn, st.level, st.bots);
  st.turn = 'shot'; st.shots++; st.trail = null; st.anim = {pts:res.pts, i:0, hit:res.hit}; updateHud();
}

async function finishShot(){
  const {hit, pts} = st.anim; st.trail = pts; st.anim = null;
  if(hit && !reduceMotion) st.bursts.push({x:hit.x, y:hit.y, t:0, bot:hit.type === 'bot'});
  if(hit?.type === 'bot'){ hit.bot.alive = false; log(`Hit! Bot ${hit.bot.id} destroyed.`); }
  else log(hit ? `Blocked by the ${hit.type}.` : 'Missed everything.');
  updateHud();
  if(st.bots.every(b => !b.alive)) return win();
  st.turn = 'bots'; updateHud();
  for(const b of st.bots.filter(b => b.alive)){ await sleep(450); log(`Bot ${b.id} skips its turn.`); }
  await sleep(300); st.turn = 'player'; updatePreview();
}

function win(){
  st.turn = 'won'; const last = st.levelIdx === LEVELS.length-1, prev = saved.best[st.levelIdx];
  const isBest = !prev || st.shots < prev;
  if(isBest){ saved.best[st.levelIdx] = st.shots; save(saved); }
  refreshSelect(); updateHud();
  $('winTitle').textContent = last ? 'All levels cleared' : 'Level cleared';
  $('winText').textContent = `${st.shots} shot${st.shots === 1 ? '' : 's'}. ` +
    (isBest ? (prev ? 'New personal best!' : 'First clear!') : `Your best is ${prev}.`);
  $('nextBtn').hidden = last; $('winBox').hidden = false;
}

function frame(){
  if(st.anim){ st.anim.i += 4; if(st.anim.i >= st.anim.pts.length){ st.anim.i = st.anim.pts.length; finishShot(); } }
  st.bursts.forEach(b => b.t++); st.bursts = st.bursts.filter(b => b.t < 30);
  renderer.draw(st); requestAnimationFrame(frame);
}

function insert(t){ input.setRangeText(t, input.selectionStart, input.selectionEnd, 'end'); input.focus(); updatePreview(); }
['x','pi','^','*','/','(',')','abs(','sin(','cos(','sqrt(','floor(','exp('].forEach(t => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'key'; b.textContent = t; b.onclick = () => insert(t); $('keys').append(b);
});

$('levelSelect').onchange = e => loadLevel(+e.target.value);
input.addEventListener('input', () => { hi = -1; updatePreview(); });
input.addEventListener('keydown', e => {
  if(e.key === 'Enter') fire();
  if((e.key === 'ArrowUp' || e.key === 'ArrowDown') && hist.length){
    e.preventDefault(); if(hi === -1) draft = input.value;
    hi = Math.max(-1, Math.min(hist.length-1, hi + (e.key === 'ArrowUp' ? 1 : -1)));
    input.value = hi < 0 ? draft : hist[hi]; updatePreview();
  }
});
fireBtn.onclick = fire;
$('starter').onclick = () => {
  const b = st.bots.find(b => b.alive); if(!b) return;
  const c = st.level.cannon, X = +(b.x-c.x).toFixed(1), Y = +(b.y-c.y).toFixed(1);
  if(X <= 0) return log('That bot is behind the cannon. Shots only travel right.');
  input.value = `${+(Y/X).toFixed(2)}*x+0.05*x*(${X}-x)`; updatePreview(); input.focus();
  log(`Starting point for Bot ${b.id}: a straight line plus a bow. Change the 0.05 to bend it.`);
};
$('nextBtn').onclick = () => loadLevel(st.levelIdx+1);
$('retryBtn').onclick = () => loadLevel(st.levelIdx);
$('guideBody').innerHTML = GUIDE_HTML;
$('guideBtn').onclick = () => $('guide').showModal();
$('guideClose').onclick = () => $('guide').close();
$('guideBody').addEventListener('click', e => {
  const f = e.target.dataset?.fn; if(!f) return;
  input.value = f; updatePreview(); $('guide').close(); input.focus();
});

$('game').addEventListener('pointermove', e => {
  const r = e.target.getBoundingClientRect(), c = st.level.cannon;
  const wx = (e.clientX-r.left)/r.width*W, wy = H - (e.clientY-r.top)/r.height*H;
  let t = `From the cannon: x = ${(wx-c.x).toFixed(1)}, y = ${(wy-c.y).toFixed(1)}`; st.probe = null;
  if(st.fn && wx >= c.x){
    let v; try { v = st.fn(wx-c.x); } catch {}
    if(Number.isFinite(v)){ st.probe = {x:wx, y:c.y+v}; t += `  |  your path here: y = ${v.toFixed(1)}`; }
  }
  $('cursor').textContent = t;
});
$('game').addEventListener('pointerleave', () => { st.probe = null; });

loadLevel(saved.last < LEVELS.length ? saved.last : 0); frame();
let seen = false; try { seen = localStorage.getItem('fa-seen'); localStorage.setItem('fa-seen', 1); } catch {}
if(!seen) $('guide').showModal();

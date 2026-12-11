import {compile} from './parser.js';
import {LEVELS} from './maps.js';
import {simulate} from './sim.js';
import {createRenderer} from './render.js';
import {GUIDE_HTML} from './guide.js';

const $ = id => document.getElementById(id);
const input = $('fn'), info = $('info'), fireBtn = $('fire'), logEl = $('log');
const renderer = createRenderer($('game'));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const st = {levelIdx:0, level:LEVELS[0], bots:[], turn:'player', shots:0, preview:null, trail:null, anim:null, fn:null};

function log(msg){ const li = document.createElement('li'); li.textContent = msg; logEl.prepend(li); }

function loadLevel(i){
  st.levelIdx = i; st.level = LEVELS[i];
  st.bots = st.level.bots.map((b, n) => ({...b, alive:true, id:n+1}));
  st.shots = 0; st.trail = null; st.anim = null; st.turn = 'player';
  $('levelName').textContent = `Level ${i+1}: ${st.level.name}`;
  $('levelHint').textContent = st.level.hint;
  $('levelSelect').value = i; $('winBox').hidden = true; logEl.innerHTML = '';
  updateHud(); updatePreview();
}

function updateHud(){
  $('shots').textContent = st.shots; $('alive').textContent = st.bots.filter(b => b.alive).length;
  fireBtn.disabled = st.turn !== 'player' || !st.fn;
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

function fire(){
  if(st.turn !== 'player' || !st.fn) return;
  const res = simulate(st.fn, st.level, st.bots);
  st.turn = 'shot'; st.shots++; st.trail = null; st.anim = {pts:res.pts, i:0, hit:res.hit}; updateHud();
}

async function finishShot(){
  const {hit, pts} = st.anim; st.trail = pts; st.anim = null;
  if(hit?.type === 'bot'){ hit.bot.alive = false; log(`Hit! Bot ${hit.bot.id} destroyed.`); }
  else log(hit ? `Blocked by the ${hit.type}.` : 'Missed everything.');
  updateHud();
  if(st.bots.every(b => !b.alive)) return win();
  st.turn = 'bots'; updateHud();
  for(const b of st.bots.filter(b => b.alive)){ await sleep(450); log(`Bot ${b.id} skips its turn.`); }
  await sleep(300); st.turn = 'player'; updatePreview();
}

function win(){
  st.turn = 'won'; const last = st.levelIdx === LEVELS.length-1;
  $('winTitle').textContent = last ? 'All levels cleared' : 'Level cleared';
  $('winText').textContent = `${st.shots} shot${st.shots === 1 ? '' : 's'}. ${last ? 'Pick any level to try for fewer shots.' : ''}`;
  $('nextBtn').hidden = last; $('winBox').hidden = false;
}

function frame(){
  if(st.anim){ st.anim.i += 4; if(st.anim.i >= st.anim.pts.length){ st.anim.i = st.anim.pts.length; finishShot(); } }
  renderer.draw(st); requestAnimationFrame(frame);
}

LEVELS.forEach((l, i) => $('levelSelect').add(new Option(`${i+1}. ${l.name}`, i)));
$('levelSelect').onchange = e => loadLevel(+e.target.value);
input.addEventListener('input', updatePreview);
input.addEventListener('keydown', e => { if(e.key === 'Enter') fire(); });
fireBtn.onclick = fire;
$('nextBtn').onclick = () => loadLevel(st.levelIdx+1);
$('retryBtn').onclick = () => loadLevel(st.levelIdx);
$('guideBody').innerHTML = GUIDE_HTML;
$('guideBtn').onclick = () => $('guide').showModal();
$('guideClose').onclick = () => $('guide').close();
$('guideBody').addEventListener('click', e => {
  const f = e.target.dataset?.fn; if(!f) return;
  input.value = f; updatePreview(); $('guide').close(); input.focus();
});

loadLevel(0); frame();
if(!localStorage.getItem('fa-seen')){ try{ localStorage.setItem('fa-seen', 1); }catch{} $('guide').showModal(); }

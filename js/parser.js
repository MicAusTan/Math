// Safe math parser: text -> syntax tree -> (1) a JS function and (2) LaTeX for display. No eval().
const FUNCS = {sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,
  sqrt:Math.sqrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp,floor:Math.floor,ceil:Math.ceil,
  sign:Math.sign,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh};
const CONST = {pi:Math.PI, e:Math.E};
const NAMES = [...Object.keys(FUNCS), ...Object.keys(CONST), 'x'].sort((a,b)=>b.length-a.length);
const TEXF = {sin:'\\sin',cos:'\\cos',tan:'\\tan',asin:'\\arcsin',acos:'\\arccos',atan:'\\arctan',
  sinh:'\\sinh',cosh:'\\cosh',tanh:'\\tanh',ln:'\\ln',log:'\\log'};

function tokenize(src){
  const s = src.toLowerCase().replace(/\s+/g,'').replace(/^(y|f\(x\))=/,'').replace(/\*\*/g,'^');
  const out = []; let i = 0;
  while(i < s.length){
    const rest = s.slice(i); let m;
    if((m = /^(\d+\.?\d*|\.\d+)/.exec(rest))){ out.push({t:'n',v:+m[0]}); i += m[0].length; }
    else if(/^[a-z]/.test(rest)){
      const name = NAMES.find(n => rest.startsWith(n));
      if(!name) throw new Error(`Unknown name "${/^[a-z]+/.exec(rest)[0]}". Use x, pi, e, or a function like sin().`);
      out.push({t:'id',v:name}); i += name.length;
    }
    else if('+-*/^()'.includes(s[i])){ out.push({t:s[i]}); i++; }
    else throw new Error(`Unexpected "${s[i]}"`);
  }
  return out;
}

function parse(src){
  const raw = tokenize(src);
  if(!raw.length) throw new Error('Type a function of x, like 0.3*x');
  const T = [];
  for(const k of raw){ // implicit multiplication: 2x, 3(x+1), x(x-2)
    const p = T[T.length-1];
    const pv = p && (p.t==='n' || p.t===')' || (p.t==='id' && !FUNCS[p.v]));
    if(pv && (k.t==='id' || k.t==='(' || (k.t==='n' && p.t!=='n'))) T.push({t:'*'});
    T.push(k);
  }
  let i = 0;
  const peek = () => T[i]?.t, next = () => T[i++];
  const expect = c => { if(next()?.t !== c) throw new Error(`Missing "${c}"`); };

  function expr(){
    let l = term();
    while(peek()==='+' || peek()==='-'){ const op = next().t; l = {k:op==='+'?'add':'sub', a:l, b:term()}; }
    return l;
  }
  function term(){
    if(peek()==='-'){ next(); return {k:'neg', a:term()}; } // -2*x means -(2*x)
    let l = unary();
    while(peek()==='*' || peek()==='/'){ const op = next().t; l = {k:op==='*'?'mul':'div', a:l, b:unary()}; }
    return l;
  }
  function unary(){
    if(peek()==='-'){ next(); return {k:'neg', a:unary()}; }
    if(peek()==='+'){ next(); return unary(); }
    return pow();
  }
  function pow(){
    const b = atom();
    if(peek()==='^'){ next(); return {k:'pow', a:b, b:unary()}; }
    return b;
  }
  function atom(){
    const k = next();
    if(!k) throw new Error('The expression ends too early');
    if(k.t==='n') return {k:'n', v:k.v};
    if(k.t==='(') { const e = expr(); expect(')'); return e; }
    if(k.t==='id'){
      if(k.v==='x') return {k:'x'};
      if(k.v in CONST) return {k:'c', name:k.v};
      let a;
      if(peek()==='('){ next(); a = expr(); expect(')'); } else a = pow();
      return {k:'f', name:k.v, a};
    }
    throw new Error(`Unexpected "${k.t}"`);
  }
  const ast = expr();
  if(i < T.length) throw new Error('Something is out of place near "' + T[i].t + (T[i].v ?? '') + '"');
  return ast;
}

function build(n){
  const A = n.a && build(n.a), B = n.b && build(n.b);
  switch(n.k){
    case 'n': return () => n.v;
    case 'x': return x => x;
    case 'c': return () => CONST[n.name];
    case 'neg': return x => -A(x);
    case 'add': return x => A(x)+B(x);
    case 'sub': return x => A(x)-B(x);
    case 'mul': return x => A(x)*B(x);
    case 'div': return x => A(x)/B(x);
    case 'pow': return x => Math.pow(A(x), B(x));
    case 'f': { const f = FUNCS[n.name]; return x => f(A(x)); }
  }
}

const wrap = s => `\\left(${s}\\right)`;
const isSum = n => n.k==='add' || n.k==='sub' || n.k==='neg';
function tex(n){
  const p = m => isSum(m) ? wrap(tex(m)) : tex(m);
  switch(n.k){
    case 'n': return String(n.v);
    case 'x': return 'x';
    case 'c': return n.name==='pi' ? '\\pi' : 'e';
    case 'neg': return '-' + p(n.a);
    case 'add': return tex(n.a) + ' + ' + (n.b.k==='neg' ? wrap(tex(n.b)) : tex(n.b));
    case 'sub': return tex(n.a) + ' - ' + p(n.b);
    case 'mul': { const R = p(n.b); return p(n.a) + (/^\d/.test(R) ? ' \\cdot ' : ' ') + R; }
    case 'div': return `\\frac{${tex(n.a)}}{${tex(n.b)}}`;
    case 'pow': {
      const e = `^{${tex(n.b)}}`;
      if(n.a.k==='f' && TEXF[n.a.name]) return TEXF[n.a.name] + e + wrap(tex(n.a.a)); // sin^2(x)
      return (['n','x','c'].includes(n.a.k) ? tex(n.a) : wrap(tex(n.a))) + e;
    }
    case 'f': {
      const a = tex(n.a), N = n.name;
      if(N==='sqrt') return `\\sqrt{${a}}`;
      if(N==='abs') return `\\left|${a}\\right|`;
      if(N==='exp') return `e^{${a}}`;
      if(N==='floor') return `\\left\\lfloor ${a}\\right\\rfloor`;
      if(N==='ceil') return `\\left\\lceil ${a}\\right\\rceil`;
      if(N==='sign') return `\\operatorname{sign}${wrap(a)}`;
      return TEXF[N] + wrap(a);
    }
  }
}

// Returns a function f(x). f.tex holds the LaTeX version of what was typed.
export function compile(src){
  const ast = parse(src), f = build(ast);
  f.tex = tex(ast);
  return f;
}

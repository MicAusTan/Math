// Safe math parser: turns "sin(x)+0.5x" into a JS function. No eval().
const FUNCS = {sin:Math.sin,cos:Math.cos,tan:Math.tan,asin:Math.asin,acos:Math.acos,atan:Math.atan,
  sqrt:Math.sqrt,abs:Math.abs,ln:Math.log,log:Math.log10,exp:Math.exp,floor:Math.floor,ceil:Math.ceil,
  sign:Math.sign,sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh};
const CONST = {pi:Math.PI, e:Math.E};
const NAMES = [...Object.keys(FUNCS), ...Object.keys(CONST), 'x'].sort((a,b)=>b.length-a.length);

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

export function compile(src){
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
    while(peek()==='+' || peek()==='-'){
      const add = next().t==='+', a = l, r = term();
      l = add ? x=>a(x)+r(x) : x=>a(x)-r(x);
    }
    return l;
  }
  function term(){
    let l = unary();
    while(peek()==='*' || peek()==='/'){
      const mul = next().t==='*', a = l, r = unary();
      l = mul ? x=>a(x)*r(x) : x=>a(x)/r(x);
    }
    return l;
  }
  function unary(){
    if(peek()==='-'){ next(); const a = unary(); return x=>-a(x); }
    if(peek()==='+'){ next(); return unary(); }
    return pow();
  }
  function pow(){
    const b = atom();
    if(peek()==='^'){ next(); const e = unary(); return x=>Math.pow(b(x), e(x)); }
    return b;
  }
  function atom(){
    const k = next();
    if(!k) throw new Error('The expression ends too early');
    if(k.t==='n') return () => k.v;
    if(k.t==='(') { const e = expr(); expect(')'); return e; }
    if(k.t==='id'){
      if(k.v==='x') return x=>x;
      if(k.v in CONST) return () => CONST[k.v];
      const f = FUNCS[k.v]; let a;
      if(peek()==='('){ next(); a = expr(); expect(')'); } else a = pow();
      return x=>f(a(x));
    }
    throw new Error(`Unexpected "${k.t}"`);
  }
  const f = expr();
  if(i < T.length) throw new Error('Something is out of place near "' + T[i].t + (T[i].v ?? '') + '"');
  return f;
}

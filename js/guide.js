const chip = f => `<button class="chip" data-fn="${f}">${f}</button>`;
export const GUIDE_HTML = `
<h2>How to play</h2>
<p>You don't aim. You write the path your shot follows as <code>y = f(x)</code>. Hit every bot to clear the level.</p>

<h3>Your cannon is the origin</h3>
<p>Inside your equation, <code>x = 0</code> is your cannon and <code>y = 0</code> is the cannon's height. The shot travels right as <code>x</code> grows. So <code>y = 0</code> is a flat shot, and <code>y = 2</code> means "2 units above the cannon".</p>

<h3>Preview</h3>
<p>The dashed mint line shows exactly where your shot will go, and the X marks where it stops. It updates as you type.</p>

<h3>The basics</h3>
<p><b>Lines:</b> <code>m*x + b</code>. The slope <code>m</code> tilts the shot, <code>b</code> shifts it up or down. ${chip('0.5*x')}${chip('0.5*x+3')}</p>
<p><b>Parabolas:</b> <code>a*x^2</code> curves it. A negative <code>a</code> arcs it down like gravity. ${chip('-0.05*x^2+2*x')}${chip('0.04*x^2-x')}</p>
<p><b>Waves:</b> <code>sin(x)</code> wiggles. Multiply for height, change the inside for speed. ${chip('2*sin(x)')}${chip('3*sin(0.5*x)+0.3*x')}</p>
<p><b>Absolute value:</b> <code>abs(x)</code> makes a V-shape, good for sharp turns. ${chip('-abs(x-10)+8')}</p>
<p><b>Steps and gaps:</b> <code>floor(x)</code> makes stairs. <code>1/(x-5)</code> is undefined at x = 5 and the shot jumps through the gap. ${chip('floor(x/3)')}${chip('tan(0.2*x)')}</p>

<h3>Tips</h3>
<p>Shift a curve right with <code>(x-h)</code>, up with <code>+k</code>. The peak of <code>-0.1*(x-8)^2+6</code> is at x = 8, height 6. Obstacles and bots are drawn in world coordinates, so subtract the cannon's position to work out where they are in your equation.</p>

<h3>Allowed</h3>
<p><code>+ - * / ^</code>, parentheses, <code>x</code>, <code>pi</code>, <code>e</code>, and <code>sin cos tan asin acos atan sinh cosh tanh sqrt abs ln log exp floor ceil sign</code>. Writing <code>2x</code> works too.</p>
`;

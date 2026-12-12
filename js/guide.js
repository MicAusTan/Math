const chip = f => `<button class="chip" data-fn="${f}">${f}</button>`;
const tbl = (head, ...rows) => `<table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const sec = (title, body, open = false) => `<details${open ? ' open' : ''}><summary>${title}</summary>${body}</details>`;

export const GUIDE_HTML = `
<h2>Guide</h2>
<p>Click any <span class="chip-demo">green example</span> to try it. The dashed line shows where it goes. You don't need to read everything at once.</p>

${sec('Start here: your first shot', `
<p>A <b>function</b> is a machine. You put in how far the shot has travelled (<code>x</code>) and it tells you how high the shot is (<code>y</code>). The path is all those answers joined up. For <code>0.5*x</code>, the answer is always half the distance:</p>
${tbl(['x (across)', '0', '2', '4', '10'], ['y (up)', '0', '1', '2', '5'])}
<p><b>Step 1. Find the bot.</b> The panel on the right lists each bot as "across" and "up" from your cannon, like "27 across, 6 up". Hovering the map shows the same kind of numbers for any spot.</p>
<p><b>Step 2. Draw a line to it.</b> Slope is up ÷ across, so 6 ÷ 27 ≈ 0.22. Type <code>0.22*x</code> in level 1. ${chip('0.22*x')}</p>
<p><b>Step 3. Something in the way? Use the bow trick.</b> <code>x*(27-x)</code> equals 0 at x = 0 and also at x = 27. It starts at your cannon and lands at 27 across, whatever you multiply it by. Multiply by a small number <code>a</code> to choose how high it arcs: bigger is higher, negative bows downward. In level 2 the bot is 27 across and level with you:</p>
<p>${chip('0.08*x*(27-x)')}</p>
<p>If the bot is also up or down by Y, add the line from step 2. The pattern is <code>(Y/X)*x + a*x*(X-x)</code>, where X is the "across" number and Y the "up" number. Level 1 with a bow:</p>
<p>${chip('0.22*x+0.05*x*(27-x)')}</p>
<p>Then you only tune one number, <code>a</code>. The arc peaks about <code>a * (X/2)²</code> above the line.</p>
<p><b>Step 4. Read the preview.</b> The X shows where the shot stops. Change one number at a time and watch how the dashed line moves. That is the fastest way to learn what each part does.</p>
<p><b>No floor levels (6 to 9).</b> Nothing stops you diving. Negative numbers send the shot down.</p>`, true)}

${sec('The one rule: start at the cannon', `
<p>Your equation is the path of your shot, <code>y = f(x)</code>. <code>x</code> is how far right of the cannon you are, and <code>y</code> is how far above it.</p>
<p>The shot has to leave the cannon, so at <code>x = 0</code> your answer must be <code>0</code>. That means you can't just add a number on the end to lift the whole path up or down. <code>0.5*x + 3</code> gives 3 at x = 0, so the game refuses it.</p>
<p>You can still shape the path freely. Shapes just have to be built so they pass through the start. This guide shows how.</p>
<p>${chip('0.5*x')}${chip('-0.2*x')}</p>
<p>The shapes you type are shown in normal maths notation under the input box, so you can check it reads the way you meant.</p>
<p>Typing shortcuts: <code>*</code> multiplies, <code>/</code> divides, <code>^</code> is a power, <code>2x</code> means <code>2*x</code>, and <code>pi</code> is π.</p>`)}

${sec('Lines and curves', `
<p><b>Lines:</b> <code>m*x</code>. A bigger <code>m</code> is steeper, and a negative <code>m</code> points downward.</p>
<p><b>Parabolas:</b> <code>a*x^2 + b*x</code>. The <code>b*x</code> part launches it, and a negative <code>a</code> pulls it back down like gravity.</p>
<p>${chip('-0.05*x^2+2*x')}${chip('0.04*x^2-x')}</p>
<p><b>Waves:</b> <code>A*sin(w*x)</code>. <code>A</code> is how tall the waves are, and <code>w</code> is how fast they wiggle.</p>
<p>${chip('2*sin(x)')}${chip('3*sin(0.5*x)')}</p>`)}

${sec('Absolute value: sharp corners', `
<p><code>abs()</code> removes minus signs: <code>abs(3) = 3</code> and <code>abs(-3) = 3</code>. Anything that would go negative gets flipped upward instead, which creates a sharp V-shaped corner.</p>
<p>Your shot only ever travels to the right (x ≥ 0), so <code>abs(x)</code> on its own is just a line. The useful form is <code>abs(x - h)</code>. It is zero at <code>x = h</code>, so the corner sits at <code>h</code>.</p>
<p>Try <code>abs(x-6)</code> by hand:</p>
${tbl(['x', '0', '3', '6', '9', '12'], ['x − 6', '−6', '−3', '0', '3', '6'], ['abs(x − 6)', '6', '3', '0', '3', '6'])}
<p>It falls to 0 and climbs again, but it starts at 6, which breaks the cannon rule. Subtract 6 and it starts at 0: <code>abs(x-6)-6</code> dives down to −6 at x = 6, then climbs back.</p>
<p>Flip it with a minus to get a roof, a sharp peak: <code>6-abs(x-6)</code> rises to height 6 at x = 6, then falls the same way. It starts at 0 as well.</p>
<p>${chip('abs(x-6)-6')}${chip('6-abs(x-6)')}${chip('2*(6-abs(x-6))')}</p>
<p>Multiply the whole thing to make the corner steeper (the last chip). Wrap a wave to make it bounce like a ball: ${chip('3*abs(sin(0.4*x))')}</p>`)}

${sec('Steps: floor()', `
<p><code>floor()</code> rounds down to a whole number: <code>floor(2.9) = 2</code>, <code>floor(3) = 3</code>, <code>floor(−0.5) = −1</code>.</p>
${tbl(['x', '0', '2.9', '3', '5.9', '6'], ['x / 3', '0', '0.97', '1', '1.97', '2'], ['floor(x / 3)', '0', '0', '1', '1', '2'])}
<p>The answer stays flat, then jumps up by 1 every 3 units. That is a staircase. The shot teleports straight up at each jump, which is great for getting over walls.</p>
<p>${chip('floor(x/3)')}${chip('2*floor(x/3)')}</p>
<p><b>Change the stair size:</b> the number inside sets how wide each step is, and the number in front sets how tall.</p>
<p><b>Sawtooth trick:</b> <code>x - 3*floor(x/3)</code> is x minus the stair, so it climbs for 3 units, resets to 0, and repeats. ${chip('x-3*floor(x/3)')}</p>
<p><b>Slope plus steps:</b> ${chip('0.5*x+floor(x/4)')}</p>`)}

${sec('Gaps: where the path disappears', `
<p>Some maths has no answer. You can't take the square root of a negative number, divide by zero, or take the ln of zero or less. The game calls that spot <b>undefined</b>. The shot vanishes there and comes back where the maths works again. While it's invisible it can't hit anything, so it passes straight through walls.</p>
<p>Example: <code>0.1*x*sqrt((x-4)*(x-8))</code>. For x between 4 and 8, <code>(x-4)*(x-8)</code> is negative, so the square root fails and there's a gap.</p>
${tbl(['x', '2', '4', '6', '8', '10'], ['(x−4)(x−8)', '12', '0', '−4', '0', '12'], ['sqrt(…)', 'ok', 'ok', 'gap', 'ok', 'ok'])}
<p>${chip('0.1*x*sqrt((x-4)*(x-8))')}</p>
<p>A second kind of gap: <code>tan(x)</code> shoots up to infinity and returns from below. The path flies off the top of the screen and lands back from the bottom. ${chip('tan(0.2*x)')}</p>`)}

${sec('Combining shapes', `
<p>Real shots mix ideas. Build them in <b>layers</b>: start with a base path, then add one extra piece for each thing you want to happen. Every layer must be about 0 at x = 0, so the cannon rule keeps holding.</p>

<p><b>1. Add layers.</b> A rising line plus a wiggle gives a path that climbs while it oscillates.</p>
<p>${chip('0.3*x+sin(x)')}${chip('0.5*x+2*sin(x)')}</p>

<p><b>2. Multiply to scale.</b> Multiplying a wave by <code>x</code> makes the waves grow as you travel.</p>
<p>${chip('0.1*x*sin(x)')}</p>

<p><b>3. A dip (or bump) at a chosen distance.</b> The tool is <code>exp(-((x-h)/w)^2)</code>. It is a smooth hill that equals 1 at x = h and is about 0 far away. <code>h</code> is where it happens and <code>w</code> is how wide. For h = 10 and w = 2:</p>
${tbl(['x', '6', '8', '10', '12', '14'], ['((x−10)/2)²', '4', '1', '0', '1', '4'], ['hill', '0.02', '0.37', '1', '0.37', '0.02'])}
<p>Multiply the hill by a negative number to make a dip, or a positive one for a bump, then add it to your base path. A straight line that dips by 5 around x = 10:</p>
<p><code>0.4*x - 5*exp(-((x-10)/2)^2)</code></p>
<p>${chip('0.4*x-5*exp(-((x-10)/2)^2)')}${chip('0.4*x-5*exp(-((x-10)/1)^2)')}</p>
<p>The first number (5) is the depth, <code>10</code> is the distance, and the <code>2</code> is the width. A smaller width makes a narrower dip. For a sharp V-shaped dip instead of a smooth one, use <code>exp(-abs(x-h))</code> (add a bigger number in front of <code>abs</code> to narrow it): ${chip('0.4*x-5*exp(-abs(x-10))')} Keep h at least about 3 times w away from the cannon, otherwise the dip reaches back to x = 0 and the game rejects the path.</p>

<p><b>4. Switch something on at a distance.</b> <code>floor(x/24)</code> is 0 until x reaches 24, then 1. So <code>4*floor(x/24)</code> is a flat 0 and then a step up of 4 at x = 24. To keep a wiggle to one region, multiply it by a hill (a "window"). This one only wiggles near x = 15:</p>
<p>${chip('0.3*x+4*floor(x/24)')}${chip('3*sin(2*x)*exp(-((x-15)/4)^2)')}</p>

<p><b>5. A big one, layer by layer.</b> Plan the shot as a story along x, then add one layer for each event:</p>
${tbl(['Layer', 'What it does', 'Where'],
  ['<code>0.3*x</code>', 'gentle climb', 'everywhere'],
  ['<code>1.5*sin(0.8*x)</code>', 'wobble', 'everywhere'],
  ['<code>-6*exp(-((x-12)/1.5)^2)</code>', 'smooth dive', 'around 12'],
  ['<code>5*exp(-2*abs(x-20))</code>', 'sharp pop up', 'at 20'],
  ['<code>4*floor(x/24)</code>', 'step up', 'from 24 on'])}
<p>Add them one at a time and watch the preview change after each:</p>
<p>${chip('0.3*x+1.5*sin(0.8*x)')}</p>
<p>${chip('0.3*x+1.5*sin(0.8*x)-6*exp(-((x-12)/1.5)^2)')}</p>
<p>${chip('0.3*x+1.5*sin(0.8*x)-6*exp(-((x-12)/1.5)^2)+5*exp(-2*abs(x-20))')}</p>
<p>${chip('0.3*x+1.5*sin(0.8*x)-6*exp(-((x-12)/1.5)^2)+5*exp(-2*abs(x-20))+4*floor(x/24)')}</p>
<p>To build your own, write down what should happen at which distance, make one layer per event, and add them one at a time. If a layer makes things worse, delete just that layer.</p>`)}

${sec('Handy tools', `
<p><b>Hover the map:</b> a mint dot shows where your current path is at that spot, and the readout under the map gives its height. Use it to read off numbers.</p>
<p><b>Starting point button:</b> fills in a line to the first bot plus a bow, ready to tweak.</p>
<p><b>Symbol buttons:</b> tap them to type <code>^</code>, <code>abs(</code>, <code>sin(</code> and so on, which is handy on a phone.</p>
<p><b>Recent shots:</b> press ↑ or ↓ in the box to bring back earlier equations. The last few also appear as buttons.</p>
<p><b>Progress:</b> your fewest shots per level are saved in this browser, and cleared levels get a ✓. Try to beat your best.</p>`)}

${sec('Everything you can type', `
<p><code>+ - * / ^</code>, parentheses, <code>x</code>, <code>pi</code>, <code>e</code>, and <code>sin cos tan asin acos atan sinh cosh tanh sqrt abs ln log exp floor ceil sign</code>.</p>`)}
`;

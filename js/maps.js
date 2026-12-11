// World is 40 wide x 22 tall, y points up, ground top is y = 1.
// rects: {x,y,w,h} (x,y = bottom-left)   circles: {x,y,r}   bots: {x,y}
export const LEVELS = [
  { name:'Warm-up', hint:'A straight line is a function too. Try a slope.',
    cannon:{x:3,y:3}, rects:[], circles:[], bots:[{x:30,y:9}] },
  { name:'The wall', hint:'Lines hit the wall. Bend your path: try a negative x² term.',
    cannon:{x:3,y:3}, rects:[{x:16,y:1,w:2,h:11}], circles:[], bots:[{x:30,y:3}] },
  { name:'Low ceiling', hint:'Too high and you hit the roof, too low and you hit the pillar.',
    cannon:{x:3,y:3}, rects:[{x:12,y:1,w:2,h:6},{x:9,y:15,w:20,h:7}], circles:[], bots:[{x:32,y:4}] },
  { name:'Slalom', hint:'Weave between the rocks. Waves like sin(x) are your friend.',
    cannon:{x:2,y:11}, rects:[], circles:[{x:12,y:15,r:2.5},{x:20,y:7,r:2.5},{x:28,y:15,r:2.5}], bots:[{x:36,y:11}] },
  { name:'The vault', hint:'Two bots hide in a sealed box with one slot on top. Try abs() or a steep drop.',
    cannon:{x:3,y:3}, rects:[{x:24,y:1,w:1,h:8},{x:33,y:1,w:1,h:8},{x:24,y:9,w:3,h:1},{x:31,y:9,w:3,h:1},{x:15,y:1,w:2,h:14}],
    circles:[], bots:[{x:28,y:2.2},{x:31.5,y:2.2}] },
];

// Right-wrist keyframes in the presenter's local space. A hand shape, timing and
// movement path are independent of the sentence being shown.
const anchors = {
  a: [-.50, 1.45, .19],
  b: [-.34, 1.46, .29],
  c: [-.17, 1.445, .27],
  d: [-.52, 1.30, .19],
  e: [-.34, 1.31, .32],
  f: [-.17, 1.30, .28],
  g: [-.475, 1.166, .20],
  h: [-.335, 1.16, .30],
  i: [-.15, 1.16, .28],
  j: [-.37, 1.049, .22],
  k: [-.22, 1.065, .23],
  l: [-.17, 1.38, .39],
  m: [-.315, 1.34, .414],
  n: [-.44, 1.27, .32],
  o: [-.23, 1.22, .389],
  p: [-.13, 1.48, .199],
  q: [-.142, 1.367, .186],
  r: [-.295, 1.18, .17],
  s: [-.50, 1.39, .253],
  t: [-.39, 1.52, .196],
  u: [-.252, 1.497, .243],
  v: [-.43, 1.395, .27],
  w: [-.25, 1.405, .34],
  x: [-.32, 1.24, .318],
  y: [-.468, 1.215, .255],
  z: [-.21, 1.26, .229]
};
const scripts = `axis-x|Trace the horizontal axis|index|ifedg
axis-y|Trace the vertical axis|index|hxbet
origin|Pin the origin|precision|ehxxi
diagonal|Draw a diagonal|index|gebc
slope|Compare two slopes|edge|gvcie
parabola|Sketch a parabola|index|avhxwc
arch|Follow an arch|index|gdbwi
valley|Mark a minimum|index|sxxlc
maximum|Mark a maximum|precision|ybtwf
plateau|Level off|level|yhwwws
scatter|Indicate samples|precision|ybxvf
brackets|Enclose a range|edge|agdci
loopback|Return to the start|gather|gdcig
merge|Merge two paths|gather|dexfex
fan|Fan out choices|open|zbgnd
fork|Point to alternatives|index|xvxcx
stair|Draw a staircase|index|gyxewc
scan|Scan two rows|level|avcfd
tick|Check a result|index|nywb
square|Draw a square|index|sgics
triangle|Trace a triangle|index|gbig
infinity|Trace a figure eight|index|evdxeicwe
orbit|Describe an orbit|open|xnvbcoh
spiral|Narrow a search|index|adibvxe
vector|Sweep forward|edge|rqwm
sample|Pick a sample|precision|rhmbq
lift|Lift an example|offer|jhbww
lower|Lower a threshold|level|blxhk
stack|Stack two values|offer|ghxevv
queue|Push into a queue|edge|fnmd
pop|Remove the top|gather|exbtl
spread|Spread a set|open|irevd
fold|Fold a set|gather|dnhz
window|Slide a window|level|ecwvex
pivot|Turn a page|gather|hxvbf
settle|Settle a question|level|errhj
caveat|Flag a caveat|caution|rfbve
focus|Bring into focus|precision|chmml
pause|Hold for a moment|caution|xeerr
proof|Complete a proof|edge|vwlxr
intuition|Offer intuition|offer|qfmsd
detail-near|Inspect closely|precision|hpupz
remember|Recall an example|reflect|rpuwc
think|Think it through|reflect|zppq
weigh|Estimate a cost|offer|gegyb
question|Ask a question|open|kxmlc
clarify|Clarify a premise|precision|zcwmw
reframe|Reframe the problem|gather|ebcth
assent|Nod in agreement|rest|krrk
thanks|Hand over heart|gather|rqqz
confident|Emphasize confidence|fist|hrfbb
challenge|Pose a challenge|fist|qmvx
success|Celebrate a result|fist|rbtbr
count-one|Count one|index|ecub
count-two|Count two|peace|ebuc
distinction|Separate two cases|peace|bvle
recap|Summarise the points|gather|vdgxf
handoff|Pass the floor|offer|zxdss
audience|Address the audience|open|qlmnh
contrast|Contrast outcomes|edge|wbihd
small|Pinch a small gap|precision|rbwwe
wait|Wait for feedback|rest|hxxr
connection|Connect two points|index|pcms
zoom-in|Magnify a detail|open|qecml
zoom-out|Pull back a view|gather|mweh
return|Return to the notes|rest|eyhzr
finish|End a section|level|wexij`;
export const studio = {};
for (const row of scripts.split('\n')) {
  const [id, label, hand, trace] = row.split('|');
  const path = [...trace].map(k => anchors[k]);
  const d = path.slice(1).reduce((sum, p, i) => sum + Math.hypot(...p.map((x, j) => x - path[i][j])), 0);
  studio[id] = {
    label,
    hand,
    seconds: 3.3 + Math.min(2.8, d * 1.25),
    beats: path.map((p, i) => [.195 + .595 * i / (trace.length - 1), ...p]),
    body: [
      .54 * (path[0][0] + .224),
      .76 * (path.at(-1)[0] - path[0][0]),
      id === 'assent' ? .325 : id === 'thanks' ? .27 : 1.37 - path[Math.floor(path.length / 2)][1],
      (path[0][1] - 1.258) * .43
    ]
  };
}

export const experiments = {
  'lab-trace': ['Probe a logic trace', [-.38, -.33, -.31, -.27, -.35]],
  'lab-bus': ['Inspect the address bus', [-.21, -.27, -.33, -.38, -.21]],
  'lab-timing': ['Measure clock timing', [-.4, -.29, -.39, -.29, -.34]],
  'lab-io': ['Toggle input pins', [-.18, -.21, -.24, -.27, -.3]],
  'lab-cache': ['Compare cache hits', [-.35, -.24, -.34, -.26, -.22]],
  'lab-sample': ['Sample the signal', [-.29, -.27, -.29, -.27, -.28]],
};
for (const [id, [label, xs]] of Object.entries(experiments)) {
  const beats = [];
  xs.forEach((x, i) => {
    const time = .205 + i * .145;
    beats.push([time, x, 1.112, .312], [time + .046, x, 1.071, .318])
    });
  studio[id] = { label: 'Lab · ' + label, seconds: 6.8, hand: 'probe', beats, body: [-.07, .13, .37, -.05] };
}

// Longer academic demonstrations remain available to the same shuffle bag.
for (const [id, label, variant] of [['paper', 'Draft a paper', 0], ['review', 'Annotate a manuscript', 1]]) {
  studio[id] = {
    label: 'Writing · ' + label,
    seconds: 10.8,
    hand: 'pen',
    beats: Array.from({ length: 72 }, (_, i) => {
      const u = i / 71, q = (i % 18) / 17, phase = Math.sin(i * 2.2);
      return [.195 + .61 * u, -.191 + .148 * (variant ? 1 - q : q), 1.193 + .006 * phase + .010 * (q > .94),
        .307 + .057 * (1 - u) + .008 * Math.cos(i * 2.2)]
      }),
    body: [0, 0, .36, 0]
  };
}
for (const [id, label, hand, path] of [
  [
    'lecture-graph',
    'Explain a graph',
    'index',
    [[-.54, 1.52, .035], [-.625, 1.33, .018], [-.439, 1.188, .05], [-.53, 1.44, .045], [-.35, 1.385, .295]]
  ],
  [
    'lecture-memory',
    'Compare cache levels',
    'open',
    [[-.35, 1.22, .19], [-.50, 1.58, .012], [-.59, 1.35, .052], [-.56, 1.143, .088], [-.46, 1.369, .205]]
  ],
  [
    'lecture-tree',
    'Traverse a tree',
    'index',
    [[-.51, 1.577, .025], [-.597, 1.345, .012], [-.54, 1.15, .053], [-.362, 1.266, .134], [-.266, 1.419, .291]]
  ]
  ]) {
  studio[id] = { label: 'Lecture · ' + label, seconds: 8.8, hand, beats: path.map((v, i) => [.196 + i * .15,
    ...v]), body: [-.135, .23, .11, .063] };
}

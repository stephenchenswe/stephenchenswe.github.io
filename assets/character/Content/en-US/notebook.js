// The line and its gesture travel together, including in the manual action menu.
const line = (gesture, text) =>
  Object.freeze({
    gesture,
    text
  });
export const notes = {
  storage: [
    line(
      'sequence',
      'I started VoltStore with a question. What survives if a write stops halfway through?'
    ),
    line('emphasize', 'I keep coming back to the instant just before a write succeeds.'),
    line('compare', 'If the log and the index disagree, which one would you trust?'),
    line('premise', 'One of my favorite questions is what a successful PUT really promises.'),
    line('timeline', 'I like following one key through a write, a crash, and a restart.'),
    line('example', 'Imagine deleting a key. What keeps it gone after a restart?'),
    line('invite', 'I’d love to hear which failure you’d try on VoltStore first.'),
    line('layers', 'I built a small store so I could follow a write all the way down.'),
    line('read', 'Which step makes it safe to tell a client that a write succeeded?'),
    line('detail', 'A half-written record makes a surprisingly good research question.')
  ],
  recovery: [
    line('condition', 'I like to pause a design at the worst possible moment.'),
    line('read', 'How little of a log could I read and still recover correctly?'),
    line('revise', 'I want to know what survives if recovery itself gets interrupted.'),
    line('invite', 'Suppose the last byte never arrives. What would you keep?'),
    line('boundary', 'Once a checkpoint is visible, when is it safe to discard the log?'),
    line('trend', 'How much restart time would a shorter log save?'),
    line('compare', 'Can two different histories leave the very same state?'),
    line('timeline', 'I’d try the crash just after the log write, then just before it.'),
    line('cycle', 'My favorite recovery test starts with a second crash.'),
    line('listen', 'Where would you draw the line between repair and guesswork?')
  ],
  circuits: [
    line('layers', 'I wanted to see how an idea on paper turns into a running process.'),
    line('invite', 'Pick one instruction. I’d love to follow it through the machine.'),
    line('insight', 'I like the moment a truth table starts looking like a circuit.'),
    line('cycle', 'What has to go right for a single function call to return?'),
    line('outline', 'I find it easier to reason about a stack if I draw it.'),
    line('evidence', 'I’m curious how much of a program I can explain from one trace.'),
    line('boundary', 'Where does an algorithm end and the machine begin?'),
    line('premise', 'CircuitToKernel is my way of asking what’s under the next layer.'),
    line('timeline', 'I’d happily spend an afternoon tracing one system call.'),
    line('sequence', 'I like to imagine the path from a bit to a branch.')
  ],
  memory: [
    line('sequence', 'I like asking who owns a value at each step of a call.'),
    line('revise', 'If I change the representation, which parts of my proof survive?'),
    line('example', 'I’d try the empty input first. Then just one more element.'),
    line('outline', 'Sometimes I draw the pointers before I choose their names.'),
    line('compare', 'How much can we learn from two threads and a single shared word?'),
    line('read', 'I’m curious what a change in memory layout would do to this loop.'),
    line('detail', 'What’s the smallest input that forces the slow path?'),
    line('boundary', 'What happens at the first index outside the array?'),
    line('timeline', 'I like following an object from allocation to its last use.'),
    line('reflect', 'I’d like to build better intuition for what fits in a cache.')
  ],
  ledger: [
    line(
      'sequence',
      'One confirmed redemption led to two deductions. A retry explained the difference.'
    ),
    line('compare', 'I traced a duplicate redemption back to a retry after a timeout.'),
    line('reflect', 'A missing reply made me wonder what the system had already done.'),
    line('invite', 'Which field would you use to recognize the same request twice?'),
    line('timeline', 'I like to tell the reconciliation story one event at a time.'),
    line('condition', 'If a reply gets lost, what can the caller safely do next?'),
    line('cycle', 'I want the second run of a repair to be uneventful.'),
    line('read', 'I’d trace the confirmation before I tried to correct the balance.'),
    line('evidence', 'The balance was wrong. The order of events explained why.'),
    line('listen', 'What evidence would convince you a repair was complete?')
  ],
  analysis: [
    line('compare', 'In my fund project, the first hard question was what to compare.'),
    line('baseline', 'I wanted to know how a fund did against a fair benchmark.'),
    line('read', 'I like checking which data I could actually have seen that day.'),
    line('trend', 'What would the same ranking look like a month earlier?'),
    line('emphasize', 'I’m interested in the warnings that arrive early enough to matter.'),
    line('premise', 'I’d start a risk discussion by asking what a missed signal costs.'),
    line('invite', 'What would make an alert worth interrupting someone for?'),
    line('cycle', 'I like to test what happens as a busy day leaves a rolling window.'),
    line('revise', 'I’d look twice at a result that changes with the cutoff date.'),
    line('timeline', 'My route into systems started with financial software and data.')
  ],
  systems: [
    line('breadth', 'I’d like to study how a local guarantee survives a network failure.'),
    line('listen', 'I hope to build systems alongside people who question my assumptions.'),
    line('compare', 'I’m drawn to the gap between a proof and a running system.'),
    line('premise', 'What should a service promise while one replica is catching up?'),
    line('layers', 'I want more hands-on experience with distributed systems.'),
    line('reflect', 'I’d love to study what a slow reader can safely observe.'),
    line('revise', 'Which assumptions would change if we added another machine?'),
    line('boundary', 'I want to understand how a system behaves at the edge of its capacity.'),
    line('invite', 'How would you measure the cost of a stronger guarantee?'),
    line('timeline', 'I’d like to explore how one delayed message changes a whole run.')
  ],
  inquiry: [
    line('insight', 'I’m always interested in the example that breaks a neat explanation.'),
    line('revise', 'If I had one more experiment, I’d try to disprove my favorite idea.'),
    line('listen', 'What would you want to see before trusting this result?'),
    line('detail', 'I like a question that gets sharper as the example gets smaller.'),
    line('invite', 'I’d be curious to hear your simplest alternative.'),
    line('resolve', 'I want to get better at asking questions that a small test can settle.'),
    line('listen', 'I’d love to know which part of the argument you’d challenge.'),
    line('condition', 'If we removed one assumption, where would the reasoning fail?'),
    line('read', 'A good counterexample is something I’d happily keep in my notes.'),
    line('compare', 'I like finding the one observation that separates two plausible stories.')
  ],
  code: [
    line('evidence', 'I enjoy the stretch between a failing test and the first useful clue.'),
    line('detail', 'My favorite kind of bug fits in a few lines once I understand it.'),
    line('example', 'I like turning a tricky edge case into a test with a good name.'),
    line('compare', 'What would a trace show if our explanation were correct?'),
    line('revise', 'Sometimes I rewrite a comment and discover a gap in the code.'),
    line('reflect', 'I like to predict the next line of output before I run a program.'),
    line('detail', 'I enjoy making a tiny version of a large problem.'),
    line('premise', 'A blank editor and a precise question make a good afternoon.'),
    line('read', 'I like reading the tests first. What does the author care about?'),
    line('invite', 'What’s the one variable you’d watch in the debugger?')
  ],
  swimming: [
    line('premise', 'Away from my keyboard, I love a quiet swim.'),
    line('reflect', 'I enjoy the little pause just before pushing off the wall.'),
    line('sequence', 'I like the steady rhythm of counting strokes.'),
    line('conclude', 'A few quiet laps give me time to think.'),
    line('compare', 'Some days, I’d trade one more pass through the code for a few laps.'),
    line('detail', 'I’m fascinated by how small changes in a stroke can feel so different.'),
    line('insight', 'I love the way pool light moves across the tiles.'),
    line('reflect', 'There’s a particular kind of quiet just below the water.'),
    line('listen', 'I’m fond of problems I can carry into the pool and think through slowly.'),
    line('example', 'If I could photograph one moment in a swim, I’d pick the turn.')
  ],
  photography: [
    line('boundary', 'I enjoy photography, especially the choice of what to leave out.'),
    line('sequence', 'I’d love to photograph the same campus window in all four seasons.'),
    line('compare', 'I like the way a familiar street changes after a little rain.'),
    line('detail', 'Give me a camera and I’ll probably look for a reflection first.'),
    line('timeline', 'I’d take a second frame just to see what the light does next.'),
    line('insight', 'I love photographs that make me look twice at an ordinary place.'),
    line('outline', 'I’d try framing a whole courtyard through one arch.'),
    line('layers', 'I like the quiet geometry of a long library aisle.'),
    line('invite', 'What would you keep in the frame if you had just one exposure?'),
    line('reflect', 'Sometimes the shadows are the part I most want to photograph.')
  ],
  welcome: [
    line('acknowledge', 'I’m glad you’re here. I hope you find a question worth taking along.'),
    line('acknowledge', 'Thanks for spending a little time with my work.'),
    line('conclude', 'I hope you have a wonderful day, wherever you’re reading from.'),
    line('example', 'If you’re short on time, I’d start with the VoltStore recovery story.'),
    line('read', 'The Library Engine can take you straight to a design decision.'),
    line('premise', 'I’m happy to share the thinking behind any of these projects.'),
    line('listen', 'I’d love to learn what caught your attention.'),
    line('acknowledge', 'Thank you for reading. I hope your own work goes well today.'),
    line('invite', 'If you like a small mystery, try the reconciliation case.'),
    line('resolve', 'I’m hoping graduate study gives me time to follow these questions further.')
  ],
  future: [
    line('conclude', 'I’d like to build a store that can explain which writes survived a crash.'),
    line('invite', 'If a server crashes after saying “saved,” what would you expect to find?'),
    line('evidence', 'I’d like to publish experiments other researchers can run and extend.'),
    line('compare', 'I’d like to compare what a service records with what a client actually sees.'),
    line('insight', 'I’d like to understand when replicas can agree with fewer messages.'),
    line('premise', 'I hope to pursue a PhD in computer systems. Recovery is where I’d start.'),
    line('branch', 'Which would you test first, a lost reply or a crash during a retry?'),
    line('read', 'I’d love to work in a lab where we read proofs and run each other’s code.'),
    line('branch', 'I’m curious when two writes can proceed independently and when they have to wait.'),
    line('resolve', 'My favorite outcome would be a new idea someone else can build on.')
  ]
};
const personal = ['swimming', 'photography', 'future'];
const allNotes = Object.values(notes).flat();

function topicsFor(route) {
  if (/voltstore|replay|wal|snapshot/.test(route)) return ['storage', 'recovery'];
  if (/circuit|kernel|memory/.test(route)) return ['circuits', 'memory'];
  if (/transaction|reconcil/.test(route)) return ['ledger', 'systems'];
  if (/redemption|fund-performance|impact/.test(route)) return ['analysis', 'ledger'];
  if (/research|systems/.test(route)) return ['systems', 'inquiry', 'future'];
  return ['code', 'systems', 'inquiry', 'welcome', 'future'];
}

// If the final unused lines share a movement, use a related delivery for
// the second one. A greeting is never substituted for an explanation.
const alternative = {
  outline: 'premise',
  compare: 'branch',
  read: 'evidence',
  invite: 'listen',
  acknowledge: 'conclude',
  insight: 'emphasize',
  premise: 'example',
  sequence: 'timeline',
  boundary: 'condition',
  timeline: 'sequence',
  layers: 'outline',
  detail: 'emphasize',
  resolve: 'conclude',
  condition: 'revise',
  emphasize: 'detail',
  reflect: 'listen',
  evidence: 'read',
  trend: 'outline',
  branch: 'compare',
  cycle: 'outline',
  baseline: 'boundary',
  breadth: 'premise',
  listen: 'reflect',
  example: 'premise',
  revise: 'reflect',
  conclude: 'resolve'
};

export function createDeck(random = Math.random) {
  const seen = new Set();
  const recent = [];
  const pick = items => items[Math.floor(random() * items.length)];
  const unused = note => !seen.has(note);
  let lastTopic = '';
  let turn = 0;

  function take(note, automatic = false) {
    seen.add(note);
    if (automatic && recent[recent.length - 1] === note.gesture) {
      note = line(alternative[note.gesture], note.text);
    }
    recent.push(note.gesture);
    if (recent.length > 6) recent.shift();
    return note;
  }

  function forGesture(gesture) {
    const items = allNotes.filter(note => note.gesture === gesture);
    const fresh = items.filter(unused);
    return take(pick(fresh.length ? fresh : items));
  }

  function next(route = location.pathname + location.hash) {
    if (seen.size === allNotes.length) seen.clear();
    turn++;
    const preferred =
      turn % 5 === 0
        ? personal
        : turn % 3 === 0
          ? ['inquiry', 'welcome', 'code', 'future']
          : topicsFor(route);

    // Select the words together with their assigned gesture. Search other
    // topics before repeating an action, even if the same page stays open.
    const available = Object.keys(notes).filter(topic => notes[topic].some(unused));
    for (let skip = recent.length; skip >= 0; skip--) {
      const excluded = recent.slice(recent.length - skip);
      const eligible = note => unused(note) && !excluded.includes(note.gesture);
      const options = available.filter(topic => notes[topic].some(eligible));
      if (!options.length) continue;
      const fresh = options.filter(topic => topic !== lastTopic);
      const pool = fresh.length ? fresh : options;
      const relevant = pool.filter(topic => preferred.includes(topic));
      lastTopic = pick(relevant.length ? relevant : pool);
      return take(pick(notes[lastTopic].filter(eligible)), true);
    }
  }

  return { next, forGesture };
}

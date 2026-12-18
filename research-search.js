// The index stays in memory. Documents, typed queries and follow-ups never
// need to leave the page. A record may add aliases, terms and topic keywords.
(() => {
  const library = window.PORTFOLIO_KNOWLEDGE;
  const words = value =>
    String(value || '')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\bph\.?\s?d\.?\b/g, 'phd')
      .replace(/\bc\+\+/g, 'cpp')
      .replace(
        /\b(?:(?:volt|vault|vol|bolt)[\s_-]*(?:store|storage|stead)|voltstor[eay]?|voltstea?d|volst[oa]re)\b/g,
        'voltstore'
      )
      .replace(/\bcircuit[s]?[\s_-]*(?:to|2)[\s_-]*kernel\b/g, 'circuittokernel')
      .replace(/\bw[.\s]a[.\s]l\b|\bwrite[ -]ahead (?:logs?|logging|journal)\b/g, 'wal')
      .replace(/\bbreadth[ -]first(?: search)?\b/g, 'bfs')
      .replace(/\bdepth[ -]first(?: search)?\b/g, 'dfs')
      .replace(/\btime[ -]outs?\b/g, 'timeout')
      .replace(
        /\b(?:loss of power|power (?:went out|cut|failure|outage|loss|fails?|dies|goes out))\b|\bpull(?:ed)? the plug\b/g,
        'powerloss crash'
      )
      .replace(
        /\b(?:start(?:s|ed|ing)? (?:up|again|over)|(?:comes?|came|gets?|got) back (?:up|online)|bring .*?back online)\b/g,
        'restart'
      )
      .replace(/\b(?:goes?|went) down\b|\bshut(?:s|ting)? down unexpectedly\b/g, 'crash')
      .replace(/\bpost[ -]crash\b/g, 'crash recovery')
      .replace(
        /\b(?:a second time|double[ -]count(?:ing|ed)?|double[ -]charg(?:e|ed|ing)|twice)\b/g,
        'duplicate'
      )
      .replace(/\b(?:early[ -]warning|warnings?)\b/g, 'alert')
      .replace(/\b(?:twenty|five|ten|four)\b/g, x => ({ twenty: 20, five: 5, ten: 10, four: 4 })[x])
      .replace(/(\d),(?=\d{3}\b)/g, '$1')
      .replace(/[’']/g, "'")
      .replace(
        /\b(?:hard[ -]reset|unexpected shutdown|machine (?:dies|died)|keels? over|fell over|power (?:dies|died)|crapped out|went offline|falls? over|goes? offline|process (?:exits|exited) unexpectedly)\b/g,
        'crash'
      )
      .replace(
        /\b(?:restore|put|bring|get)(?:ting)? (?:it |the (?:database |store |engine ))?back (?:up|online)\b/g,
        'restart'
      )
      .replace(/\b(?:key[ -]value|k[\s/-]v) store\b/g, 'database')
      .replace(/\b(?:log[ -]tail|end of the log)\b/g, 'log tail')
      .replace(/\b(?:bit[ -]?rot|bit flip|flipped bit)\b/g, 'corrupt')
      .replace(/\b(?:wall[ -]clock|running time)\b/g, 'time')
      .replace(/\b(?:once more|more than once|two times)\b/g, 'duplicate')
      .replace(
        /\b(?:wait a second|walk me through|do me a favor|out of curiosity|in plain english|in your own words|could you shed some light on)\b/g,
        ' '
      )
      .replace(/'s\b/g, '')
      .replace(/n't\b/g, ' not')
      .match(/[a-z0-9]+/g) || [];

  const stop = new Set(
    'a an the some of to on in is are with your you yours i me our us it its that this at about if for from how what where when who do did does doing and or can could as between into at so any have has had am be may might would will should my im m ve d s ll re was were he she they there here his her think tell show explain discussing discuss question ask wondering please thank thanks hey hi hello stephen chen good morning afternoon evening help through answer really actually exactly perhaps just like want understand know say learn much more looking curious could give detail details briefly'.split(
      ' '
    )
  );
  const synonyms = new Map();
  const families = [
    'database db kv keyvalue',
    'batch batches',
    'truncate truncates truncating truncatedlogs',
    'publish publishes publishing',
    'update updates updating updated',
    'checkpoint checkpoints checkpointing savepoint savepoints',
    'unreadable inaccessible',
    'corrupt corruption malformed invalid damaged broken corrupted mangled garbled',
    'runtime runtimes',
    'report reporting reports',
    'layer layers',
    'middle midway halfway',
    'ensure ensuring sure guarantee',
    'transaction transactions trade trades',
    'distribute distribution distributed',
    'compute computing computation',
    'recover recovers recovery recovering recoveries recovered reconstruct reconstructs reconstruction reconstructing restore restored restores restoring rebuild rebuilding rebuilds rebuilt recoverable',
    'restart restarts restarted restarting startup reopen reopening reopened reboot reboots boot booting reloading',
    'crash crashes crashing crashed dies died killed killedoff abrupt unexpectedly interrupted interruptions interruption abruptly stopped sudden suddenly',
    'fail fails failing failed failure failures',
    'persist persists persistence persistent survive surviving survives retained preserved remains',
    'write writes writing written wrote',
    'read reads reading',
    'log logs logging logged journal journals',
    'replay replays replaying replayed',
    'save saved saving',
    'durable durability',
    'ack acknowledgment acknowledgments acknowledgement acknowledged acknowledge acknowledges acknowledgement acked',
    'incomplete torn partial partially truncated unfinished half cut',
    'snapshot snapshots snapshotting',
    'expire expires expiration expiry expired expiring',
    'delete deletes deleting deleted deletion remove removed',
    'index indexes indices indexing',
    'caching cache caches cached',
    'append appends appended appending',
    'synchronization synchronize synchronization synchronisation synced synchronize synchronized syncing sync',
    'concurrency concurrent concurrently parallel simultaneous simultaneously',
    'prevent prevents preventing prevented avoid avoiding avoids stop stops safeguard safeguards',
    'leak leakage leaking leaks leaked lookahead',
    'deduction deduct deducted deductions deducting charge charges charging double',
    'retry retries retried retrying resend resends resent resubmitted',
    'duplicate duplicates duplicated duplication repeated repeat repeating reprocessed',
    'idempotent idempotency dedup deduplication deduplicate idempotence deduplicating',
    'redeem redemption redemptions redeemed redeeming',
    'reconcile reconciliation reconciled reconciling recon',
    'difference discrepancy discrepancies mismatch mismatches',
    'notify notification notifications notifying',
    'alert alerts alerting warnings warning',
    'predict prediction predictive predicts predictions forecasting forecast predictor',
    'fund funds',
    'benchmark benchmarks benchmarking',
    'return returns returning',
    'risk risks',
    'drawdown mdd drawdowns',
    'measure measures measured measuring measurements measurement',
    'improve improvement improvements improved improving',
    'result results outcomes outcome impact',
    'evaluate evaluation evaluated assessing assessing evaluated evaluate',
    'validation validate validating validated verify verification verified',
    'performance perform performs',
    'cost costs expensive',
    'complexity asymptotic',
    'test tests testing tested experiment experimental experiments',
    'build builds built building develop developed created made',
    'choice choose chooses chose choices choosing selected select picking picked decide decided decision',
    'motivate motivation motivates motivated inspired inspires inspiration',
    'contribute contribution contributions contributed role responsibilities',
    'approach approaches methodology methods',
    'compare comparing compares compared comparison versus vs differ differs differences',
    'photo photos photography photograph photographs photographic camera takingpictures',
    'swim swims swimming pool',
    'hobby hobbies leisure pastime pastimes',
    'strength strengths',
    'interest interests interested interesting fascinates fascinating excite excites excited',
    'goal goals ambition ambitions aspirations plans plan planning',
    'dream dreams',
    'advisor adviser mentor mentors mentorship mentoring',
    'lab laboratory laboratories labs',
    'collaborate collaboration collaborating teamwork teammates',
    'study studies studied studying',
    'graduate graduation graduating',
    'direction directions areas fields topics',
    'pub paper papers article articles publications preprint preprints published',
    'project projects',
    'algorithm algorithms algorithmic',
    'system systems',
    'distributed distribution',
    'shortest shortestpath',
    'vertices vertex nodes node',
    'weight weights weighted',
    'queue queues',
    'thread threads threading',
    'lock locks locking mutex mutexes',
    'worker workers',
    'scan scanning scans',
    'sort sorting sorted sorts',
    'bound bounds bounded',
    'version versions versioning',
    'implementation implement implemented implementing implementations',
    'design designs designed designing',
    'reason reasoning reasons',
    'operation operations',
    'record records entry entries',
    'key keys',
    'value values',
    'file files',
    'command commands',
    'message messages',
    'assumption assumptions',
    'guarantee guarantees promises promise',
    'consistent consistency',
    'reliable reliability dependable dependability',
    'limit limits limitations limitation'
  ];
  for (const family of families) {
    const [root, ...others] = family.split(' ');
    for (const term of [root, ...others]) synonyms.set(term, root);
  }
  const tokens = phrase =>
    words(phrase)
      .filter(t => !stop.has(t))
      .map(t => synonyms.get(t) || t);
  const unique = seq => [...new Set(seq)];
  const bag = seq => unique(seq).sort().join(' ');
  const projects = new Map([
    ['voltstore', 'VoltStore'],
    ['circuittokernel', 'CircuitToKernel']
  ]);
  const weak = new Set(
    'work used use using design example compare performance test method data system way approach code happened happen happens change problem after before also only experience project technical other something question reason much very make kind result main first next well time right different simple say process people possible new type still'.split(
      ' '
    )
  );
  const topicFor = new Map();
  const inverted = new Map();
  const vocabulary = new Map();
  const keys = new Map();
  const docs = [];
  let meanLength = 0;

  function register(map, key, value) {
    if (!key) return;
    if (!map.has(key)) map.set(key, new Set());
    map.get(key).add(value);
  }

  function prepare() {
    if (docs.length) return;
    for (const item of [...library.questions, ...library.personal]) {
      const id = docs.length;
      if (item.topic && !item.publication) topicFor.set(item.topic, item);
      const titles = [item.title, ...(item.variants || [])];
      const terms = [item.terms, ...(item.keywords || [])].join(' ');
      const main = unique(tokens(item.title));
      const aliases = titles.map(t => unique(tokens(t)));
      const fields = [
        tokens(item.body),
        tokens(item.project),
        tokens(terms),
        unique(aliases.flat()),
        main
      ];
      const weights = [0.4, 1.5, 3.2, 4, 6];
      const tf = new Map();
      for (let f = 0; f < fields.length; f++) {
        for (const token of fields[f]) {
          tf.set(token, (tf.get(token) || 0) + weights[f]);
          register(inverted, token, id);
        }
      }
      // An order-independent set of content words is a high-confidence signal.
      // Keep collisions. Similar wording can legitimately refer to two projects.
      for (const alias of aliases) register(keys, bag(alias), id);
      const length = fields[0].length + main.length;
      meanLength += length;
      docs.push({
        item,
        id,
        tf,
        length,
        aliases,
        main: new Set(main),
        tags: new Set(fields[2]),
        intent: new Set(words(item.title))
      });
    }
    makePrefixes();
    meanLength /= Math.max(1, docs.length);
    for (const term of new Set([...synonyms.keys(), ...inverted.keys()])) {
      if (term.length >= 4 && !/\d/.test(term)) register(vocabulary, term.length, term);
    }
  }

  // Damerau edit distance with adjacent transpositions. A weak or tied
  // correction cannot, by itself, authorize a direct answer.
  function distance(a, b, limit) {
    if (Math.abs(a.length - b.length) > limit) return limit + 1;
    let older,
      prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const row = [i];
      let low = i;
      for (let j = 1; j <= b.length; j++) {
        row[j] = Math.min(row[j - 1] + 1, prev[j] + 1, prev[j - 1] + Number(a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
          row[j] = Math.min(row[j], older[j - 2] + 1);
        low = Math.min(low, row[j]);
      }
      if (low > limit) return limit + 1;
      older = prev;
      prev = row;
    }
    return prev[b.length];
  }
  const fixes = new Map();
  function spell(term) {
    if (inverted.has(term) || term.length < 4 || term.length > 24 || /\d/.test(term)) return term;
    if (fixes.has(term)) return fixes.get(term);
    const max = term.length >= 8 ? 2 : 1;
    let best = max + 1,
      candidate = term;
    for (let n = term.length - max; n <= term.length + max; n++)
      for (const target of vocabulary.get(n) || []) {
        if (target[0] !== term[0] && term.slice(1, 3) !== target.slice(1, 3)) continue;
        const d = distance(term, target, Math.min(max, best));
        const main = synonyms.get(target) || target;
        if (!inverted.has(main)) continue;
        if (d < best) {
          best = d;
          candidate = main;
        } else if (d === best && main !== candidate) candidate = term;
      }
    if (fixes.size > 768) fixes.clear();
    fixes.set(term, candidate);
    return candidate;
  }

  const idf = t =>
    Math.log(
      1 + (docs.length - (inverted.get(t)?.size || 0) + 0.5) / ((inverted.get(t)?.size || 0) + 0.5)
    );
  const topic = name => topicFor.get(name);
  function guided(list, reason = 'choices') {
    const answers = unique(list.filter(Boolean)).slice(0, 3);
    return { answers, direct: false, reason };
  }
  const general = () => guided([topic('store'), topic('kernel'), topic('research')], 'explore');

  function one(query, confirmed = false, excluded = [], prior = null, partial = false) {
    prepare();
    const phrase = String(query || '').slice(0, 320);
    const raw = words(phrase);
    const t = unique(tokens(phrase));
    const fixed = t.map(spell);
    const corrected = fixed.some((v, i) => v !== t[i]);
    const set = new Set(fixed);
    const has = (...terms) => terms.some(x => set.has(x));
    const visible = ids => [...(ids || [])].filter(id => !excluded.includes(id));
    const direct = item => ({ answers: [item], direct: true, reason: 'matched' });
    const byKey = visible(keys.get(bag(fixed)));
    const domains = unique(fixed.filter(x => projects.has(x)).map(x => projects.get(x)));
    const publications = library.questions.filter(x => x.publication);
    const asksForPapers =
      (has('pub', 'publish') &&
        !has(
          'snapshot',
          'checkpoint',
          'wal',
          'index',
          'log',
          'cache',
          'caching',
          'alert',
          'publication',
          'state',
          'mutation',
          'reader'
        )) ||
      (has('publication') &&
        !has(
          'index',
          'snapshot',
          'log',
          'caching',
          'atomic',
          'alert',
          'checkpoint',
          'wal',
          'concurrency',
          'fail',
          'visibility',
          'after',
          'before',
          'state',
          'protocol',
          'assessment',
          'engine',
          'mutation',
          'pointer',
          'append',
          'replacement',
          'successful',
          'file',
          'reader',
          'data',
          'group'
        ));
    if (asksForPapers && !publications.length && !byKey.length) {
      return guided([topic('research'), topic('store'), topic('kernel')], 'publications');
    }

    // Preserve the few informative grammatical cues in very short questions.
    // In particular, "research methodology" and "approach this research"
    // have the same normalized content words but ask different questions.
    const clue = (...w) => w.some(x => raw.includes(x));
    if (!t.length) {
      if (clue('good') && clue('at')) return direct(topic('strength'));
      if (clue('curious', 'question')) return direct(topic('next'));
      if (clue('who', 'know', 'yourself') && clue('stephen', 'chen', 'you', 'yourself'))
        return direct(topic('about'));
      if (clue('want') && clue('be', 'do')) return direct(topic('career'));
      if (clue('like') && clue('do')) return direct(topic('interests'));
    }
    if (
      t.length === 1 &&
      domains.length &&
      !clue('what', 'introduce', 'about', 'explain', 'describe', 'overview')
    ) {
      return domains[0] === 'VoltStore'
        ? guided([topic('store'), topic('restart'), topic('wal')])
        : guided([topic('kernel'), topic('traversal'), topic('kernel-tests')]);
    }
    if (t.length === 1 && has('research')) {
      if (clue('your', 'about')) return direct(topic('method'));
      if (clue('want')) return direct(topic('direction'));
      return guided([topic('research'), topic('method'), topic('next')]);
    }
    if (byKey.length > 1 && has('research') && has('approach')) {
      return direct(topic(clue('this', 'proposed') ? 'proposed' : 'method'));
    }
    if (byKey.length === 1 && (!corrected || t.length > 1)) return direct(docs[byKey[0]].item);
    const contextual =
      !domains.length &&
      prior &&
      (raw.some(x => ['it', 'its', 'that', 'those', 'they', 'there'].includes(x)) ||
        (t.length <= 4 && raw.some(x => ['then', 'and', 'why', 'about', 'also'].includes(x))));
    const project = domains[0] || (contextual ? prior.project : null);
    if (contextual && prior.topic === 'restart') {
      if (has('test', 'validation', 'sigkill')) return direct(topic('process'));
      if (has('time', 'fast', 'cost', 'long', 'speed')) return direct(topic('replay-cost'));
      if (has('corrupt', 'incomplete', 'tail', 'checksum')) return direct(topic('integrity'));
    }
    if (
      domains.length === 1 &&
      has('problem', 'goal', 'purpose', 'tackle', 'overview', 'description') &&
      !has(
        'recover',
        'crash',
        'log',
        'index',
        'snapshot',
        'protocol',
        'tcp',
        'graph',
        'wal',
        'caching',
        'test',
        'failure',
        'fail',
        'race',
        'concurrency'
      )
    ) {
      return direct(topic(domains[0] === 'VoltStore' ? 'store' : 'kernel'));
    }
    if (raw.length === 1 && raw[0].length >= 4 && 'voltstore'.startsWith(raw[0]))
      return guided([topic('store'), topic('restart'), topic('wal')]);
    const substantive = fixed.filter(x => !projects.has(x) && !weak.has(x) && inverted.has(x));
    const store = project === 'VoltStore';
    const node = project === 'CircuitToKernel';
    const storage =
      !node &&
      !has(
        'fund',
        'batch',
        'reconcile',
        'redeem',
        'distributed',
        'replica',
        'tcp',
        'udp',
        'filesystem',
        'group',
        'research',
        'replayable',
        'alert',
        'increment',
        'thread',
        'worker'
      );
    if (domains.length > 1)
      return has('compare', 'relationship', 'connect', 'common')
        ? direct(topic('connection'))
        : guided([topic('store'), topic('kernel'), topic('connection')]);
    if (
      asksForPapers &&
      publications.length &&
      !byKey.length &&
      t.every(x => ['pub', 'research', 'your', 'list', 'available', 'publish'].includes(x))
    )
      return guided(publications);
    if (
      !byKey.length &&
      has('old', 'age', 'name', 'copyright', 'salary', 'speed', 'email', 'address', 'cost') &&
      !project
    ) {
      if ((has('old', 'age', 'salary') && clue('you')) || (has('speed') && has('light')))
        return general();
      if (has('name') && clue('your', 'first')) return direct(topic('about'));
    }
    if (has('restart') && has('fail') && !has('wal', 'snapshot', 'log', 'index', 'corrupt') && !store)
      return guided([topic('restart'), topic('unreadable'), topic('invalid-checkpoint')]);
    if (!asksForPapers && has('research') && has('next') && has('project', 'study', 'direction', 'goal'))
      return direct(topic('next'));
    if (has('start', 'started', 'began') && has('compute', 'career', 'engineering'))
      return direct(topic('background'));
    if (has('report') && has('fast', 'faster', 'speed', 'improve', 'save', 'time', 'minutes', 'quicker'))
      return direct(topic('reporting'));
    if (has('fund') && clue('many') && !has('accuracy', 'predict', 'test', 'observations'))
      return guided([topic('reporting'), topic('accuracy')]);
    if (
      has('distributed', 'replicas', 'replication') &&
      has('recover', 'crash') &&
      has('compare', 'difference', 'local', 'voltstore')
    )
      return direct(topic('research'));
    if (
      node &&
      has('layer', 'module', 'modules', 'structure', 'organized', 'organization', 'stack') &&
      !has('stack', 'test', 'socket')
    )
      return direct(topic('layers'));
    if (node && has('test', 'validation', 'result') && substantive.length <= 2)
      return direct(topic('kernel-tests'));
    if (
      store &&
      has('performance', 'throughput', 'benchmark', 'latency') &&
      !has('group', 'caching', 'replay', 'restart', 'time')
    )
      return direct(topic('throughput'));
    if (
      store &&
      has('test', 'validation') &&
      !has(
        'crash',
        'recover',
        'restart',
        'injection',
        'wal',
        'corrupt',
        'thread',
        'snapshot',
        'queue',
        'caching',
        'log',
        'thread',
        'short',
        'write'
      )
    )
      return direct(topic('verified'));
    if (store && has('concurrency') && !has('caching', 'stale', 'thread', 'worker'))
      return direct(topic('concurrent'));
    if (project === 'Transaction reconciliation' && has('retry', 'duplicate', 'idempotent'))
      return direct(topic('effects'));
    if (
      has('retry', 'duplicate') &&
      has('transaction', 'deduction', 'redeem', 'retry') &&
      has('prevent', 'ensure', 'guarantee', 'idempotent', 'safe', 'safely', 'keep', 'stop') &&
      !has('alert', 'notification', 'replay')
    )
      return direct(topic('effects'));
    if (has('duplicate') && has('redeem') && has('sql'))
      return guided([topic('effects'), topic('duplicate'), topic('stable')]);
    if (
      has('prevent', 'keep') &&
      has('requests', 'request', 'reader', 'read') &&
      has('write') &&
      !has('duplicate', 'retry', 'alert')
    )
      return guided([topic('concurrent'), topic('stale'), topic('visibility')]);
    if (has('prefix') && has('scan') && has('runtime', 'cost', 'complexity', 'space', 'time'))
      return direct(topic('scan'));
    if (has('wal', 'log') && has('snapshot', 'checkpoint') && has('compare', 'difference'))
      return guided([topic('snapshots'), topic('truncation'), topic('wal')]);
    if (
      has('wal', 'log') &&
      has('snapshot', 'checkpoint') &&
      clue('why', 'bother', 'need') &&
      !has(
        'truncate',
        'truncation',
        'order',
        'synchronize',
        'fsync',
        'retire',
        'publish',
        'before',
        'after',
        'delete'
      )
    )
      return direct(topic('snapshots'));
    if (
      has('wal') &&
      !substantive.some(
        x =>
          ![
            'wal',
            'storage',
            'engine',
            'database',
            'work',
            'purpose',
            'role',
            'use',
            'voltstore',
            'mean',
            'does',
            'function',
            'used'
          ].includes(x)
      )
    )
      return direct(topic('wal'));
    if (
      has('put') &&
      has('worked', 'success', 'successful', 'ack', 'promise', 'durable', 'guarantee') &&
      !has('corrupt', 'incomplete', 'before', 'fail', 'recover', 'expire', 'format', 'validate')
    )
      return direct(topic('durability'));
    if (
      has('index') &&
      has('append', 'wal', 'log') &&
      (has('not', 'fail', 'failed', 'unsuccessful') || clue('not', 'failed')) &&
      !has('test', 'ordering', 'corrupt', 'incomplete', 'why')
    )
      return direct(topic('publication-failure'));
    if (
      has('crash', 'incomplete') &&
      has('append', 'record', 'update') &&
      has('middle', 'incomplete') &&
      !has('index')
    )
      return direct(topic('integrity'));
    if (has('powerloss') && !has('test', 'recover', 'restart', 'compare', 'sigkill'))
      return direct(topic('durability'));
    if (store && has('work', 'operate', 'function') && substantive.length === 0 && clue('how'))
      return direct(topic('store'));
    if (
      store &&
      !has('crash', 'recover', 'restart') &&
      (!substantive.length || substantive.every(x => x === 'storage'))
    ) {
      if (
        raw.some(x => ['what', 'describe', 'introduce', 'about', 'overview', 'explain'].includes(x)) &&
        t.every(x => inverted.has(x)) &&
        !corrected
      )
        return direct(topic('store'));
      return guided([topic('store'), topic('restart'), topic('wal')]);
    }
    if (node && !substantive.length)
      return guided([
        topic('kernel'),
        ...docs.filter(d => d.item.project === project && d.main.has('test')).map(d => d.item)
      ]);
    if (!t.length || (!substantive.length && !project && !byKey.length && !partial)) return general();
    const topicMatches = new Set();
    const add = name => topicMatches.add(topic(name));
    // Recovery is an intent. Distinguish recovery itself from corruption,
    // time, durability, recovery tests and failures after an append.
    const restart =
      has('crash', 'restart', 'recover') &&
      storage &&
      (store || has('wal', 'key', 'index', 'recover', 'replay', 'restart', 'database', 'persist'));
    const specific = has(
      'corrupt',
      'incomplete',
      'tail',
      'checksum',
      'crc32',
      'fsync',
      'powerloss',
      'expire',
      'ttl',
      'ack',
      'durable',
      'cost',
      'complexity',
      'duration',
      'long',
      'benchmark',
      'test',
      'sigkill',
      'truncate',
      'truncation',
      'step',
      'fail',
      'required',
      'append',
      'increment',
      'publication',
      'compare',
      'performance',
      'before',
      'unreadable',
      'speed',
      'fast',
      'slow',
      'time',
      'measure',
      'injection',
      'file',
      'aries',
      'cache',
      'caching',
      'concurrency',
      'difference'
    );
    const unsupported =
      has(
        'price',
        'pricing',
        'costs',
        'tuition',
        'color',
        'salary',
        'restaurant',
        'age',
        'address',
        'income',
        'religion',
        'raft',
        'paxos',
        'license',
        'download',
        'install',
        'buy',
        'favorite',
        'school'
      ) && !byKey.length;
    if (
      unsupported &&
      !has('research', 'study', 'mentor', 'photograph', 'photo', 'swim', 'replication')
    ) {
      if (store) return guided([topic('store'), topic('restart'), topic('wal')]);
      if (!node) return general();
    }
    if (
      has('publication', 'publish', 'index') &&
      has('append', 'wal', 'log') &&
      has('fail', 'crash', 'before') &&
      !has('test', 'why', 'order', 'first', 'checksum', 'incomplete')
    )
      add('publication-failure');
    else if (has('snapshot', 'checkpoint') && has('corrupt', 'incomplete') && !has('wal', 'log'))
      add('invalid-checkpoint');
    else if (
      has('incomplete', 'corrupt', 'tail', 'checksum') &&
      has('wal', 'log', 'record', 'tail', 'voltstore') &&
      !has('snapshot', 'checkpoint', 'test', 'crc32', 'format', 'header')
    )
      add('integrity');
    else if (has('unreadable') && has('wal', 'log')) add('unreadable');
    else if (has('expire', 'ttl') && has('recover', 'restart', 'crash', 'replay', 'cleanup'))
      add('expiry');
    else if (
      has('fsync', 'ack', 'durable', 'powerloss', 'persist', 'guarantee', 'lose', 'lost') &&
      has('crash', 'put', 'powerloss', 'save', 'write') &&
      storage &&
      !has('test', 'sigkill', 'compare', 'recover', 'restart', 'benchmark', 'group')
    )
      add('durability');
    else if (
      restart &&
      has('cost', 'complexity', 'duration', 'long', 'fast', 'time', 'speed', 'slow') &&
      !has('test', 'expire', 'ttl')
    )
      add('replay-cost');
    else if (restart && has('test', 'sigkill') && !has('injection', 'checksum', 'corrupt', 'incomplete'))
      add('process');
    else if (
      has('snapshot', 'checkpoint') &&
      has('truncate', 'truncation', 'discard', 'remove', 'order') &&
      has('wal', 'log')
    )
      add('truncation');
    else if (has('snapshot') && substantive.length === 1) add('snapshots');
    else if (restart && !specific) add('restart');
    if (has('923320', '820000') && !has('duplicate', 'retry', 'investigation', 'prevent')) add('amount');
    if (
      (has('duplicate') || (has('deduction') && has('retry'))) &&
      has('redeem', 'reconcile', 'transaction', 'deduction', 'effect', 'payment') &&
      !has('alert', 'notification', 'idempotent')
    ) {
      if (has('prevent', 'safely', 'keep', 'guard', 'stop', 'ensure', 'safeguards')) add('effects');
      else if (has('37', '18400')) add('repeats');
      else if (!has('example', 'sql', 'concurrency', 'conflict', 'legitimate')) add('duplicate');
    }
    if (has('leak') && has('fund', 'predict', 'data', 'model', 'future') && !has('alert', 'redeem'))
      add('leakage');
    if (has('bfs') && has('dfs')) add('traversal');
    if (has('fund') && has('accuracy', 'result') && !has('count', 'additional')) add('accuracy');
    if (
      has('batch') &&
      has('resume', 'recover', 'restart', 'checkpoint') &&
      !has('test', 'worker', 'result', 'two')
    )
      add('resume');
    if (has('caching') && has('stale', 'race') && !has('test', 'deterministically', 'reproduce'))
      add('stale');
    if (has('lost') && has('update', 'updates') && !has('reproduce')) add('lost');
    if (has('group') && has('commit')) add('group');
    if (has('retry', 'duplicate') && has('idempotent', 'business') && has('prevent', 'deduction'))
      add('effects');
    if (
      restart &&
      has('powerloss') &&
      has('recover', 'restart') &&
      !has('ack', 'durable', 'test', 'fsync', 'guarantee')
    )
      add('restart');
    if (has('drawdown') && !has('slide', 'sliding', 'oracle', 'test', 'validation', 'feature', 'window'))
      add('drawdown');
    if (has('idempotent') && !store && !has('replay', 'increment', 'alert', 'ack')) add('effects');
    if (
      has('research') &&
      has('interest', 'questions', 'question', 'direction') &&
      !has(
        'lab',
        'next',
        'study',
        'test',
        'motivate',
        'goal',
        'future',
        'mentor',
        'compare',
        'group',
        'supervisor',
        'pub'
      ) &&
      !project
    )
      add('research');
    if (
      has('hobby', 'fun', 'pastime', 'weekend', 'weekends', 'unwind', 'relax') &&
      !has('photo', 'swim', 'study', 'skill')
    )
      add('interests');
    if (
      has('wal') &&
      !store &&
      !has('write', 'recover', 'append', 'checkpoint', 'snapshot', 'fail') &&
      substantive.length === 1
    )
      add('wal');
    if (
      has('precision', 'recall', 'f1') &&
      has('alert', 'redeem') &&
      !has('calculate', 'harmonic', 'matrix')
    )
      add('alerts');
    const candidates = new Set();
    const queryTerms = fixed.filter(t => inverted.has(t));
    for (const term of queryTerms) for (const id of inverted.get(term)) candidates.add(id);
    if (partial) {
      const prefix = raw.at(-1) || '';
      if (prefix.length >= 3 && !inverted.has(prefix)) {
        for (const [key, ids] of inverted)
          if (key.startsWith(prefix)) {
            queryTerms.push(key);
            for (const id of ids) candidates.add(id);
            if (queryTerms.length > fixed.length + 5) break;
          }
      }
    }
    for (const doc of docs) if (topicMatches.has(doc.item)) candidates.add(doc.id);
    const weighted = unique(queryTerms).map(term => [term, idf(term) * (weak.has(term) ? 0.34 : 1)]);
    const total = weighted.reduce((sum, [, weight]) => sum + weight, 0);
    const scores = [];
    for (const id of candidates) {
      if (excluded.includes(id)) continue;
      const doc = docs[id];
      const { item, tf, length, main, tags } = doc;
      if (
        domains.length === 1 &&
        item.project !== project &&
        !item.publication &&
        !(has('compare', 'both', 'common') && item.project === 'Design journey')
      )
        continue;
      if (!byKey.length && !asksForPapers && item.publication) continue;
      if (asksForPapers && publications.length && !byKey.length && !item.publication) continue;
      // BM25 term saturation and inverse document frequency, plus field
      // coverage. Repetition inside an answer must not beat a precise title.
      let score = 0,
        matched = 0,
        evidence = 0,
        topical = 0;
      const norm = 1.2 * (0.25 + (0.75 * length) / meanLength);
      for (const [term, weight] of weighted) {
        const freq = tf.get(term);
        if (!freq) continue;
        matched += weight;
        score +=
          weight *
          ((2.2 * freq) / (freq + norm) + (main.has(term) ? 1.25 : 0) + (tags.has(term) ? 1.06 : 0));
        if (!projects.has(term) && !weak.has(term)) {
          evidence++;
          if (main.has(term) || tags.has(term) || freq >= 3) topical++;
        }
      }
      const coverage = matched / (total || 1);
      score *= 0.34 + 0.66 * coverage;
      let fit = 0;
      for (const alias of doc.aliases) {
        const shared = alias.filter(term => set.has(term)).length;
        if (shared) fit = Math.max(fit, (2 * shared) / (alias.length + fixed.length));
      }
      // Reward local co-occurrence in the title, in either word order.
      const positions = [...main].map((x, i) => (set.has(x) ? i : -1)).filter(i => i >= 0);
      const width = positions.at(-1) - positions[0] + 1;
      if (positions.length >= 2) score += (2.7 * positions.length) / width;
      score += fit * 9;
      if (doc.intent.has(raw[0]) && ['why', 'what', 'when', 'how', 'which'].includes(raw[0]))
        score += 1.1;
      if (contextual && item.project === project) score += 6;
      if (byKey.includes(id)) score += 50;
      if (topicMatches.has(item)) score += 35;
      scores.push({ item, score, coverage, evidence, topical, fit });
    }
    scores.sort((a, b) => b.score - a.score);
    const [first, second] = scores;
    if (!first || (!first.evidence && !topicMatches.size && !byKey.length && !partial)) return general();
    const gap = first.score - (second?.score || 0);
    const clear = topicMatches.size === 1 && topicMatches.has(first.item);
    const unknown = t.filter((x, i) => !inverted.has(fixed[i]) && !weak.has(x)).length;
    const paired = has('compare') && domains.length === 2 && first.item.project !== 'Design journey';
    const reliable =
      first.coverage >= 0.68 &&
      first.topical >= 1 &&
      ((first.evidence >= 2 && gap >= 2.4) ||
        (first.fit >= 0.69 && gap >= 1.85) ||
        (first.evidence >= 3 && gap >= 1.4));
    if (
      !partial &&
      !paired &&
      !byKey.slice(1).length &&
      ((clear && unknown <= 3 && gap > 2) ||
        (reliable && unknown <= Math.max(1, first.evidence) && !(corrected && t.length === 1)))
    )
      return direct(first.item);
    let suggestions = scores.filter(x => x.score >= first.score * 0.29 && x.topical).map(x => x.item);
    if (!suggestions.length && project) suggestions = scores.slice(0, 3).map(x => x.item);
    if (!suggestions.length && node)
      return guided([topic('kernel'), topic('layers'), topic('kernel-tests')]);
    if (!suggestions.length && store) return guided([topic('store'), topic('restart'), topic('wal')]);
    if (!suggestions.length) return general();
    if (suggestions.length === 1 && scores.length > 1) {
      suggestions.push(
        ...scores
          .filter(x => x !== first && x.evidence > 0 && x.score >= first.score * 0.16)
          .slice(0, 2)
          .map(x => x.item)
      );
    }
    return guided(suggestions);
  }

  // Match complementary term groups. A lone project or a vague pronoun is
  // insufficient evidence for any of these more specific explanations.
  const rules = [
    ['aries', ['aries', 'voltstore recover restart compare'], ''],
    [
      'truncation',
      ['wal log', 'snapshot checkpoint', 'truncate truncation discard retire trim prune shrink clear'],
      'resources reading'
    ],
    [
      'resources',
      [
        'snapshot checkpoint',
        'publication publish',
        'reading literature resources materials references sources'
      ],
      ''
    ],
    [
      'snapshots',
      ['snapshot checkpoint', 'why purpose bother need replace use alternatives'],
      'truncate truncation temporary publication rename atomically fail test corrupt publish cost'
    ],
    [
      'snapshot-create',
      ['snapshot checkpoint', 'create creation', 'fail failure temporary'],
      'corrupt invalid'
    ],
    [
      'invalid-checkpoint',
      ['snapshot checkpoint', 'corrupt incomplete inconsistent unreadable bad'],
      'wal log'
    ],
    [
      'snapshot-publish',
      [
        'snapshot checkpoint',
        'publication publish published atomic atomically rename replacement safely replace'
      ],
      'wal log truncate truncation fail resources'
    ],
    [
      'checkpoint-format',
      ['snapshot checkpoint', 'format representation layout disk'],
      'temporary rename publication'
    ],
    ['corruption-tests', ['wal log', 'corrupt checksum', 'test validation inject'], ''],
    ['crc', ['crc32 crc', 'purpose why header payload checksum'], 'incomplete'],
    ['unreadable', ['wal log', 'unreadable inaccessible missing'], 'snapshot'],
    [
      'integrity',
      ['wal log record', 'incomplete corrupt checksum garbled cut mangled'],
      'snapshot test crc32'
    ],
    [
      'publication-failure',
      ['wal append log', 'index publication publish visibility', 'fail crash unsuccessful'],
      'test ordering why corrupt'
    ],
    [
      'wal-order',
      ['wal log', 'publish index publication', 'before ordering order first why'],
      'fail crash corrupt'
    ],
    ['expiry', ['ttl expire', 'replay restart recover crash cleanup return'], 'absolute'],
    ['absolute-ttl', ['ttl expire', 'absolute relative remaining deadline'], ''],
    ['cache-tests', ['stale race', 'caching lru', 'test reproduce deterministically'], ''],
    ['stale', ['caching lru', 'stale outdated obsolete race'], 'test reproduce'],
    ['cache-miss', ['caching lru', 'miss misses absent'], ''],
    ['lru', ['caching lru', 'purpose memory need why role'], 'worth test stale publication'],
    ['increments', ['replay recover', 'increment increments counter'], ''],
    ['group', ['group', 'commit'], ''],
    ['scan', ['prefix scan', 'cost bound complexity runtime'], 'sort escape output'],
    ['workers', ['worker thread', 'pool queue', 'bound fixed size why'], 'initialization fail creation'],
    [
      'concurrent',
      ['read reader readers', 'write writer writers', 'concurrency block together lock'],
      'caching stale'
    ],
    ['single-node', ['single standalone', 'node vertices instance', 'choice why architecture'], 'graph'],
    ['framing-tests', ['tcp', 'framing boundaries', 'test validation'], ''],
    ['framing', ['tcp', 'framing boundaries delimit'], 'test voltstore'],
    ['dijkstra', ['dijkstra', 'negative nonnegative weight'], 'test unreachable'],
    ['traversal', ['bfs', 'dfs'], ''],
    ['kmp', ['kmp', 'table prefix'], 'fallback'],
    ['process-thread', ['process', 'thread', 'compare difference distinct'], 'pool'],
    ['raii', ['raii', 'cpp resource ownership'], 'references'],
    ['reconcile-cost', ['reconcile', 'complexity runtime linear algorithm'], 'prediction'],
    ['reconcile-results', ['reconcile', 'result improve time impact faster'], 'algorithm'],
    ['amount', ['923320 820000', 'valuation amount difference compute calculate figure'], 'repeat'],
    [
      'effects',
      [
        'retry duplicate resend',
        'deduction redeem transaction effect payment idempotent',
        'prevent safe safely ensure guarantee keep once'
      ],
      'alert notify sql'
    ],
    [
      'resume',
      ['batch batches', 'restart recover interrupted resume checkpoint crash'],
      'worker test experiment'
    ],
    [
      'alert-dedup',
      ['alert notification', 'duplicate stale repeated deduplication'],
      'recall precision'
    ],
    ['alert-leakage', ['alert', 'leak lookahead future'], ''],
    ['alerts', ['alert redeem', 'precision recall f1'], 'formula calculate matrix'],
    ['intensity', ['redeem', 'intensity ratio', '5 five defined definition'], 'denominator rolling'],
    ['leakage', ['fund predict model training', 'leak future lookahead peeking hindsight'], 'alert'],
    ['extra-correct', ['fund predict', 'additional extra more', 'correct classifications'], ''],
    ['accuracy', ['fund predict', 'accuracy hit gain perform performance result'], 'extra additional'],
    ['reporting', ['report', 'minutes faster time save speed reduction'], ''],
    [
      'drawdown',
      ['drawdown', 'cost runtime algorithm complexity calculate peak'],
      'sliding oracle test window'
    ],
    [
      'layers',
      ['circuittokernel', 'layer stack organize organization architecture structure modules'],
      'test socket'
    ],
    [
      'kernel-tests',
      ['circuittokernel', 'test validation verification result'],
      'tcp graph dijkstra sorting'
    ]
  ].map(([topic, groups, except]) => ({
    topic,
    groups: groups.map(g => g.split(' ')),
    except: except.split(' ')
  }));

  const answer = item => ({ direct: true, answers: [item], reason: 'matched' });
  const publicationTerms = new Set(
    'paper papers article articles publications preprint preprints journal journals conference proceedings doi author authors coauthors coauthor academic manuscript'.split(
      ' '
    )
  );
  function references(input, raw, prior, excluded) {
    const storage = raw.some(x =>
      /^(?:snapshots?|checkpoints?|indexes?|wal|mutations?|cache|truncation|visibility|atomically|rename|publishing)$/.test(
        x
      )
    );
    const post = raw.some(x => /^(?:posts?|blog|newsletter|social)$/.test(x));
    const paper =
      raw.some(x => publicationTerms.has(x)) ||
      (!storage && raw.some(x => ['publication', 'published', 'publish', 'publishing'].includes(x)));
    const doi = input
      .match(/\b10\.\d{4,9}\/[-._;()/:a-z0-9]+/i)?.[0]
      .replace(/[.,;]+$/, '')
      .toLowerCase();
    if (!paper && !post && !doi) return null;
    const pool = docs.filter(
      d =>
        d.item.publication &&
        !excluded.includes(d.id) &&
        ((post && paper) || (d.item.kind || 'paper') === (post ? 'post' : 'paper'))
    );
    const empty = () => guided([topic('research'), topic('store'), topic('kernel')], 'publications');
    if (!pool.length) return empty();
    if (doi) {
      const exact = pool.find(d => d.item.doi?.toLowerCase() === doi);
      return exact
        ? answer(exact.item)
        : guided(
            pool.map(d => d.item),
            'related'
          );
    }
    const requestYear = raw.find(x => /^(19|20)\d{2}$/.test(x));
    const parameters = unique(
      tokens(input)
        .filter(
          x =>
            !publicationTerms.has(x) &&
            ![
              'pub',
              'publication',
              'publish',
              'published',
              'written',
              'year',
              'post',
              'posts',
              'author',
              'research',
              'list',
              'latest',
              'recent',
              'newest',
              'find',
              'read',
              'wrote',
              'write',
              'related',
              'link',
              'available',
              'work',
              'blog',
              'newsletter',
              'social',
              'by',
              'coauthored',
              'get',
              'access',
              'named',
              'called',
              'all',
              'out',
              'there',
              'most',
              'first',
              'last',
              'venue',
              'anywhere',
              'something',
              'ones',
              'yet',
              'them'
            ].includes(x)
        )
        .map(spell)
    );
    const latest = raw.some(x => ['latest', 'recent', 'newest'].includes(x));
    if (
      prior?.publication &&
      pool.some(d => d.item === prior) &&
      raw.some(x => ['it', 'that', 'its', 'this'].includes(x)) &&
      !parameters.length
    )
      return answer(prior);
    const hits = pool
      .map(d => {
        const weights = parameters.map(x => idf(x));
        const total = weights.reduce((a, b) => a + b, 0) || 1;
        let matched = 0,
          score = 0;
        parameters.forEach((x, i) => {
          if (d.tf.has(x)) {
            matched += weights[i];
            score += weights[i] * (d.main.has(x) ? 4 : d.tags.has(x) ? 3 : 1);
          }
        });
        return { item: d.item, score, coverage: matched / total };
      })
      .filter(hit => !requestYear || String(hit.item.year) === requestYear)
      .sort(
        (a, b) =>
          b.coverage - a.coverage ||
          b.score - a.score ||
          Number(b.item.year || 0) - Number(a.item.year || 0)
      );
    const [a, b] = hits;
    if (!a || (parameters.length && !a.score))
      return guided(
        pool.map(d => d.item),
        'related'
      );
    if (
      (!parameters.length && (hits.length === 1 || (latest && a.item.year > b.item.year))) ||
      (a.coverage > 0.74 && (!b || a.score > b.score * 1.25))
    )
      return answer(a.item);
    return guided(
      hits.map(x => x.item),
      'related'
    );
  }

  // Use prefixes for every unfinished content word, including project names.
  // A rare phrase cannot outvote a second, independent, missing term.
  const prefixIndex = new Map();
  function makePrefixes() {
    for (const key of new Set([...inverted.keys(), ...synonyms.keys()])) {
      const root = synonyms.get(key) || key;
      if (!inverted.has(root)) continue;
      for (let size = 3; size <= Math.min(20, key.length); size++)
        register(prefixIndex, key.slice(0, size), root);
    }
  }
  function complete(text, prior) {
    const terms = unique(tokens(text));
    const groups = terms.map(t => {
      if (inverted.has(t)) return [t];
      const expanded = prefixIndex.get(t);
      return expanded ? [...expanded] : [spell(t)];
    });
    const project = groups.flat().find(t => projects.has(t));
    const clean = groups.map(x => (x.length === 1 ? x[0] : null)).filter(Boolean);
    if (project === 'voltstore' && clean.includes('recover'))
      return [topic('restart'), topic('process'), topic('replay-cost')];
    if (project === 'circuittokernel' && clean.includes('test'))
      return [topic('kernel-tests'), topic('layers'), topic('kernel')];
    const guess = clean.length ? one(clean.join(' '), false, [], prior, true) : null;
    const found = new Map();
    for (const group of groups) {
      const best = new Map();
      for (const key of group)
        for (const id of inverted.get(key) || []) {
          const d = docs[id];
          if (project && d.item.project !== projects.get(project) && !d.item.publication) continue;
          const score =
            (d.main.has(key) ? 5 : d.tags.has(key) ? 4 : d.tf.get(key) >= 3 ? 2.2 : 0.5) *
            Math.min(5, idf(key));
          best.set(id, Math.max(score, best.get(id) || 0));
        }
      for (const [id, score] of best) found.set(id, (found.get(id) || 0) + 40 + score);
    }
    const ranked = [...found].sort((a, b) => b[1] - a[1]).map(([id]) => docs[id].item);
    return unique([
      ...(guess?.reason !== 'explore' && guess?.direct ? [guess.answers[0]] : []),
      ...ranked
    ]).slice(0, 3);
  }

  function resolve(input, prior, excluded, partial) {
    const raw = words(input);
    if (!raw.length) return general();
    const values = tokens(input);
    const known = keys.get(bag(values));
    if (known?.size && !raw.includes('not'))
      return one(input, false, excluded, Array.isArray(prior) ? null : prior, partial);
    if (
      !partial &&
      !known &&
      values.some(
        t =>
          !inverted.has(t) &&
          t.length >= 4 &&
          ['voltstore', 'circuittokernel'].some(k => k.startsWith(t))
      )
    )
      return guided(complete(input, prior));
    const record = references(input, raw, prior, excluded);
    if (record) return record;
    const fixed = unique(values.map(spell));
    const set = new Set([...fixed, ...raw]);
    const has = (...xs) => xs.some(t => set.has(t));
    const blocked = has(
      'paxos',
      'raft',
      'pricing',
      'salary',
      'religion',
      'tuition',
      'address',
      'license',
      'bitcoin',
      'kubernetes',
      'docker',
      'mysql',
      'redis',
      'school',
      'birthday',
      'age',
      'price',
      'download',
      'buy',
      'favorite'
    );
    const project = fixed.filter(t => projects.has(t));
    const storage = has(
      'voltstore',
      'wal',
      'snapshot',
      'checkpoint',
      'replay',
      'index',
      'lru',
      'log',
      'ttl',
      'database'
    );
    if (blocked)
      return has('voltstore') ? guided([topic('store'), topic('restart'), topic('wal')]) : general();
    if (project.length > 1) return one(input, false, excluded, prior, partial);
    const priorTopics = Array.isArray(prior) ? prior : prior ? [prior] : [];
    const pointsBack = has(
      'it',
      'its',
      'those',
      'this',
      'that',
      'they',
      'them',
      'these',
      'there',
      'one'
    );
    if (!project.length && priorTopics.length > 1 && pointsBack && !storage && fixed.length <= 6) {
      const options = unique(
        priorTopics.map(p => {
          if (has('test', 'validation'))
            return (
              topic(
                p.topic === 'restart'
                  ? 'process'
                  : p.project === 'VoltStore'
                    ? 'verified'
                    : p.project === 'CircuitToKernel'
                      ? 'kernel-tests'
                      : p.topic
              ) || p
            );
          return p;
        })
      );
      return options.length === 1 ? answer(options[0]) : guided(options);
    }
    const last = priorTopics.at(-1);
    if (
      !priorTopics.length &&
      pointsBack &&
      !storage &&
      !project.length &&
      fixed.every(
        t => weak.has(t) || ['long', 'take', 'fast', 'validation', 'built', 'build', 'work'].includes(t)
      )
    )
      return general();
    const usable =
      last &&
      !project.length &&
      (pointsBack || has('then', 'and', 'about', 'also') || fixed.length <= 3);
    if (
      usable &&
      ['restart', 'process'].includes(last.topic) &&
      !has('fund', 'redeem', 'alert', 'kernel', 'caching', 'graph', 'batch')
    ) {
      if (has('test', 'validation', 'sigkill', 'prove', 'verified') && !has('corrupt'))
        return answer(topic('process'));
      if (has('time', 'take', 'duration', 'fast', 'cost', 'long', 'speed', 'slow', 'complexity'))
        return answer(topic('replay-cost'));
      if (has('incomplete', 'corrupt', 'tail', 'checksum')) return answer(topic('integrity'));
      if (has('expire', 'ttl')) return answer(topic('expiry'));
    }
    if (
      usable &&
      last.project === 'CircuitToKernel' &&
      has('test', 'validation') &&
      !storage &&
      fixed.length <= 3
    )
      return answer(topic('kernel-tests'));
    if (
      usable &&
      last.project === 'Fund prediction' &&
      has('accuracy', 'results', 'improve') &&
      !storage
    )
      return answer(topic('accuracy'));
    if (
      usable &&
      last.project === 'Transaction reconciliation' &&
      has('retry', 'again', 'twice', 'duplicate') &&
      !has('alert')
    )
      return answer(topic('effects'));
    const unknown = fixed.filter(k => !inverted.has(k) && !weak.has(k) && k.length > 3);
    if (
      has('voltstore') &&
      has('recover', 'crash', 'restart') &&
      has('how', 'what', 'can', 'does', 'is') &&
      has('os', 'operating') &&
      has('power', 'powerloss') &&
      has('test', 'sigkill')
    )
      return answer(topic('process'));
    if (unknown.length <= 3) {
      for (const rule of rules) {
        if (!rule.groups.every(g => g.some(k => set.has(k))) || rule.except.some(k => set.has(k)))
          continue;
        const hit = topic(rule.topic);
        if (
          !hit ||
          (project.length && projects.get(project[0]) !== hit.project) ||
          (excluded.length && excluded.includes(docs.find(d => d.item === hit).id))
        )
          continue;
        return answer(hit);
      }
    }
    if (
      has('snapshot', 'checkpoint') &&
      has('wal', 'log') &&
      has('replace', 'alternative', 'substitute')
    )
      return answer(topic('snapshots'));
    if (
      !has(
        'circuittokernel',
        'batch',
        'reconcile',
        'distributed',
        'research',
        'fund',
        'alert',
        'replication',
        'aries',
        'replica'
      ) &&
      (storage || (has('recover', 'recovery') && has('crash', 'restart', 'cross'))) &&
      has(
        'recover',
        'restart',
        'crash',
        'reboot',
        'powerloss',
        'sigkill',
        'outage',
        'replay',
        'shutdown',
        'back'
      ) &&
      !has(
        'append',
        'corrupt',
        'incomplete',
        'bad',
        'checksum',
        'expire',
        'ttl',
        'increment',
        'truncate',
        'truncation',
        'lock',
        'test',
        'fsync',
        'fail',
        'before',
        'indexing',
        'comparison',
        'compare',
        'cache',
        'caching',
        'read',
        'file',
        'fault',
        'powerloss',
        'ack',
        'durable',
        'worker',
        'validation',
        'replicate',
        'publish',
        'publication',
        'visibility',
        'short',
        'middle',
        'group',
        'crashsafe',
        'unreadable'
      ) &&
      unknown.length <= 3
    ) {
      if (
        has(
          'duration',
          'howlong',
          'long',
          'fast',
          'cost',
          'slow',
          'time',
          'complexity',
          'latency',
          'speed'
        )
      )
        return answer(topic('replay-cost'));
      if (
        has('recover', 'crash', 'restart', 'reboot', 'outage', 'sigkill', 'shutdown') &&
        !has('delete', 'survive', 'persist', 'lost', 'lose', 'test', 'power')
      )
        return answer(topic('restart'));
    }
    const match = one(input, false, excluded, usable ? last : null, partial);
    if (match.direct && unknown.length > 3) return guided([match.answers[0], ...complete(input, last)]);
    return match;
  }

  function search(query, confirmed = false, excluded = [], prior = null, partial = false) {
    prepare();
    let input = String(query || '')
      .trim()
      .slice(0, 640);
    const known = keys.get(bag(tokens(input)));
    if (known?.size && !/\bnot\b/i.test(input))
      return one(input, confirmed, excluded, Array.isArray(prior) ? null : prior, partial);
    // Exclude a contrast explicitly named by the questioner. Never strip
    // the negation in a technical condition such as "the index did not update".
    input = input
      .replace(/^.*?\bnot\s+[^,?]+?(?:,\s*|\s+but\s+)(?:rather\s+)?(?=\S)/i, '')
      .replace(/,?\s+(?:rather than|instead of|as opposed to)\s+.+$/i, '')
      .replace(/,\s*not\s+(?:the\s+)?(?:volt\s*store|circuit\s*to\s*kernel|fund prediction)\??$/i, '');
    const parts = input
      .split(
        /(?:[?;!]\s*|\s+(?:and|also|plus|then)\s+(?:also\s+)?(?=(?:how|why|where|when|what|which|who|could|can|does|did|is|are|will|would|explain|describe)\b)|,\s+(?=(?:how|why|what|which|where|when)\b))/i
      )
      .map(s => s.trim())
      .filter(s => tokens(s).length || words(s).length > 1);
    if (parts.length < 2) return resolve(input, prior, excluded, partial);
    const answers = [],
      choices = [];
    let context = prior;
    for (const clause of parts.slice(0, 4)) {
      const found = resolve(clause, context, excluded, partial);
      if (found.direct) {
        answers.push(...found.answers);
        context = found.answers.at(-1);
      } else choices.push(...found.answers);
    }
    if (!answers.length) return guided(choices);
    const distinct = unique(answers);
    return {
      direct: true,
      reason: 'multiple',
      answers: distinct,
      choices: unique(choices)
        .filter(c => !distinct.includes(c))
        .slice(0, 3)
    };
  }

  function suggest(input, prior) {
    prepare();
    const text =
      String(input || '')
        .slice(0, 640)
        .split(/[?;!]/)
        .filter(x => x.trim())
        .at(-1) || '';
    const parts = words(text);
    if ((parts.at(-1) || '').length < 3 && parts.length < 2) return [];
    if (parts.length === 1) {
      const hit = ['voltstore', 'circuittokernel'].find(p => p.startsWith(parts[0]));
      if (hit) return one(hit).answers;
    }
    const result = search(text, false, [], prior, true);
    if (result.reason === 'publications' || result.reason === 'related') return result.answers;
    const prefix = complete(text, Array.isArray(prior) ? null : prior);
    return unique([
      ...(result.direct ? result.answers : []),
      ...prefix,
      ...(result.reason === 'explore' ? [] : result.answers)
    ]).slice(0, 3);
  }
  window.PortfolioResearch = { search, suggest, prepare, meta: library.meta };
})();

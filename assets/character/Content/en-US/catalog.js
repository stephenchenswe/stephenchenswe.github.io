const { research } = (() => {
const research = {
  meta: {
    questions: 384,
    distinctQuestionWording: 1364,
    questionVariants: 1364,
    privatePassages: 0
  },
  questions: [
    {
      project: 'VoltStore',
      title: 'What problem were you trying to solve with VoltStore?',
      body: 'VoltStore is a single-node key–value store I built to study what a write promises. Suppose a PUT reaches the log and the process stops before a reader can see the new value. What should the reader find after a restart? That question determined how I order log writes, publish changes to the index, and recover from a checkpoint.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp'
      ],
      variants: [
        'What problem were you trying to solve with VoltStore?',
        'What is VoltStore?',
        'Tell me about VoltStore',
        'What did you build in VoltStore?',
        'Could you answer this question: What problem were you trying to solve with VoltStore?',
        'I would like to discuss this question: What problem were you trying to solve with VoltStore?'
      ],
      keywords: [
        'description',
        'purpose',
        'overview',
        'design',
        'introduce',
        'storage',
        'key',
        'value',
        'database',
        'introduction'
      ],
      topic: 'store'
    },
    {
      project: 'VoltStore',
      topic: 'single-node',
      title: 'Why did you choose a single-node architecture?',
      body: 'I wanted to isolate a question about one machine. If a process stops in the middle of a write, which changes can its successor reconstruct? With one owner of the data directory, I can follow that question through the log, the index, and a checkpoint. Replication would also require an agreement about which machine may accept a write and in what order.',
      terms: '',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/data_directory_lock.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_recovery.cpp'
      ],
      variants: [
        'Why did you choose a single-node architecture?',
        'Could you answer this question: Why did you choose a single-node architecture?',
        'I would like to discuss this question: Why did you choose a single-node architecture?',
        'Could you explain why you choose a single-node architecture?'
      ],
      keywords: [
        'single',
        'node',
        'one',
        'machine',
        'local',
        'choice',
        'architecture',
        'distributed',
        'standalone'
      ]
    },
    {
      project: 'VoltStore',
      title: "Why is C++20 appropriate for the engine's execution model?",
      body: 'I chose C++20 for the ownership and concurrency mechanisms I needed. RAII gives file descriptors and locks a well-defined lifetime through normal returns and exceptions. Standard containers provide the primary index, while shared and exclusive locks express the access pattern directly. The CMake builds and sanitizer runs let me examine the compiled implementation.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/adr/ADR-001-why-cpp.md',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/storage_engine.h',
        'https://github.com/stepheneon/voltstore/blob/main/CMakeLists.txt'
      ],
      variants: [
        "Why is C++20 appropriate for the engine's execution model?",
        "Could you answer this question: Why is C++20 appropriate for the engine's execution model?",
        "I would like to discuss this question: Why is C++20 appropriate for the engine's execution model?"
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why split the engine, WAL, snapshot, protocol, and thread pool?',
      body: 'Each component owns a decision that I can test separately. The protocol recognizes a complete request, the worker pool schedules it, and the engine decides when its effect becomes visible. The log records mutations in order and the snapshot supplies a starting point for replay. I can interrupt the handoff between any two stages and check the state left behind.',
      terms: 'storage architecture|component boundaries|engine WAL snapshot protocol thread pool',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/protocol.cpp'
      ],
      variants: [
        'Why split the engine, WAL, snapshot, protocol, and thread pool?',
        'Could you answer this question: Why split the engine, WAL, snapshot, protocol, and thread pool?',
        'I would like to discuss this question: Why split the engine, WAL, snapshot, protocol, and thread pool?'
      ],
      keywords: ['modules', 'responsibilities', 'split', 'architecture', 'structure', 'layers']
    },
    {
      project: 'VoltStore',
      title: 'What are the principal state invariants?',
      body: 'Writers append mutations in a single order and publish them under the data lock. A cache hit must agree with the visible index, and restart must be able to reconstruct the index from a valid checkpoint and log. If a completed append cannot be published, the instance stops serving requests until recovery restores that agreement.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/wal.h',
        'https://github.com/stepheneon/voltstore/blob/main/docs/recovery-model.md'
      ],
      variants: [
        'What are the principal state invariants?',
        'Could you answer this question: What are the principal state invariants?',
        'I would like to discuss this question: What are the principal state invariants?'
      ],
      keywords: ['invariants', 'properties', 'rules', 'consistency']
    },
    {
      project: 'VoltStore',
      title: 'Why choose `std::unordered_map` as the primary index?',
      body: 'I chose std::unordered_map because point lookups dominate the workload. Expected constant-time lookup is useful here, and a hash index keeps the core implementation small. Prefix searches still require a scan, so I retain only the requested number of matching results rather than sorting the entire key space. If ordered range queries became the primary workload, I would reconsider the index structure.',
      terms: '',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/adr/ADR-004-index.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'
      ],
      variants: [
        'Why choose `std::unordered_map` as the primary index?',
        'Could you answer this question: Why choose `std::unordered_map` as the primary index?',
        'I would like to discuss this question: Why choose `std::unordered_map` as the primary index?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How are prefix scans bounded without sorting the full key space?',
      body: 'A limit of ten results lets me retain only ten matches as I scan the hash index. It bounds how much output I keep, although I may still have to inspect every key. If finding the first matching key were the expensive part of a frequent query, I’d consider an ordered index.',
      terms: 'Prefix scan',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/storage_engine.h'
      ],
      variants: [
        'How are prefix scans bounded without sorting the full key space?',
        'Could you answer this question: How are prefix scans bounded without sorting the full key space?',
        'I would like to discuss this question: How are prefix scans bounded without sorting the full key space?'
      ],
      keywords: ['limit', 'prefix', 'bounded', 'sort', 'scan']
    },
    {
      project: 'VoltStore',
      topic: 'absolute-ttl',
      title: 'Why store absolute expiration times rather than remaining TTL?',
      body: 'Suppose a key has ten seconds left to live and the server is down for a minute. Restoring a ten-second countdown would bring the key back. VoltStore stores the absolute deadline in milliseconds, so replay and subsequent reads can check that same deadline against the current time.',
      terms: '',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/common.h',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/docs/storage-format.md'
      ],
      variants: [
        'Why store absolute expiration times rather than remaining TTL?',
        'Could you answer this question: Why store absolute expiration times rather than remaining TTL?',
        'I would like to discuss this question: Why store absolute expiration times rather than remaining TTL?'
      ],
      keywords: ['absolute', 'deadline', 'TTL', 'expiration', 'restart', 'downtime']
    },
    {
      project: 'VoltStore',
      topic: 'lru',
      title: 'What purpose does the LRU cache serve when the index is already in memory?',
      body: 'I use the cache to keep a bounded set of recently accessed entries. A hash lookup finds an entry and a linked list records its recency. The index is already in memory, so a hit has to save enough work to pay for maintaining that list and synchronizing access. I’d compare the same workload with caching enabled and disabled.',
      terms: 'LRU cache|cache recency|bounded cache',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/lru_cache.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_concurrency.cpp'
      ],
      variants: [
        'What purpose does the LRU cache serve when the index is already in memory?',
        'Could you answer this question: What purpose does the LRU cache serve when the index is already in memory?',
        'I would like to discuss this question: What purpose does the LRU cache serve when the index is already in memory?'
      ],
      keywords: ['LRU', 'cache', 'purpose', 'memory']
    },
    {
      project: 'VoltStore',
      title: 'How does the design prevent stale cache values during concurrent access?',
      body: 'I serialize writers so their changes enter the log in one order. Readers share the data lock, while a writer holds it exclusively to publish a change. The subtle case is a cache miss. If a reader could refill the cache after a writer had invalidated it, the old value could reappear. I keep the read lock through the refill and test that interleaving directly.',
      terms: 'Stale cache|cache consistency',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/lru_cache.cpp'
      ],
      variants: [
        'How does the design prevent stale cache values during concurrent access?',
        'Concurrency',
        'Concurrent access',
        'How do you handle concurrency?',
        'How does your storage engine handle concurrency?',
        'How do you prevent race conditions in the storage engine?',
        'Could you answer this question: How does the design prevent stale cache values during concurrent access?',
        'I would like to discuss this question: How does the design prevent stale cache values during concurrent access?'
      ],
      keywords: [
        'stale',
        'cache',
        'race',
        'concurrency',
        'cache',
        'update',
        'reader',
        'writer',
        'old',
        'value'
      ],
      topic: 'stale'
    },
    {
      project: 'VoltStore',
      title: 'Why did you choose write-ahead logging?',
      body: 'A restart erases the in-memory index. The write-ahead log (WAL) records each PUT and DELETE in order so a new process can reconstruct the index. The critical case is an interrupted append. Recovery must be able to tell where the last complete record ends.',
      terms: 'Wal|write ahead log|write ahead logging',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/adr/ADR-003-wal.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'
      ],
      variants: [
        'Why did you choose write-ahead logging?',
        'WAL',
        'Why did you choose WAL?',
        'Why did you use WAL?',
        'What is the purpose of WAL?',
        'How does your write-ahead log work?',
        'Could you answer this question: Why did you choose write-ahead logging?',
        'I would like to discuss this question: Why did you choose write-ahead logging?',
        'Could you explain why you choose write-ahead logging?'
      ],
      keywords: ['why', 'WAL', 'logging', 'log', 'purpose', 'write', 'ahead'],
      topic: 'wal'
    },
    {
      project: 'VoltStore',
      topic: 'wal-order',
      title: 'Why append the WAL before publishing the in-memory mutation?',
      body: 'I append the WAL before publishing a mutation because otherwise a reader could observe a value that restart cannot reconstruct. I serialize mutations, append the record, and publish the index update under the exclusive data lock. If publication fails after the append, I mark the engine recovery-required and rebuild it from persistent state on reopening.',
      terms: 'wal before index|wal|logging before publication',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/docs/adr/ADR-003-wal.md'
      ],
      variants: [
        'Why append the WAL before publishing the in-memory mutation?',
        'Could you answer this question: Why append the WAL before publishing the in-memory mutation?',
        'I would like to discuss this question: Why append the WAL before publishing the in-memory mutation?'
      ],
      keywords: ['log', 'ordering', 'index', 'visibility', 'append', 'first']
    },
    {
      project: 'VoltStore',
      title: 'What does a successful `PUT` acknowledgment establish?',
      body: 'A successful PUT means the append and the live index update completed. With sync_writes enabled, VoltStore also waits for fsync to succeed before publishing the update. With it disabled, an acknowledgment can arrive while the bytes are still buffered. That difference matters if the machine loses power.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/storage_engine.h',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/server.cpp'
      ],
      variants: [
        'What does a successful `PUT` acknowledgment establish?',
        'Could you answer this question: What does a successful `PUT` acknowledgment establish?',
        'I would like to discuss this question: What does a successful `PUT` acknowledgment establish?'
      ],
      keywords: [
        'acknowledgment',
        'success',
        'durable',
        'durability',
        'guarantee',
        'fsync',
        'buffered',
        'power',
        'loss',
        'write',
        'saved',
        'means',
        'promise'
      ],
      topic: 'durability'
    },
    {
      project: 'VoltStore',
      title: 'Why does the on-disk record format carry a header and checksum?',
      body: 'I use the VLT1 header to let recovery recognize the format and operation before interpreting variable-length data. The record includes bounded lengths, expiration, payload bytes and CRC32. The checksum helps detect accidental corruption, while the header lets the parser validate sizes before allocation. Authentication would require a different mechanism.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/storage-format.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/crc32.cpp'
      ],
      variants: [
        'Why does the on-disk record format carry a header and checksum?',
        'Could you answer this question: Why does the on-disk record format carry a header and checksum?',
        'I would like to discuss this question: Why does the on-disk record format carry a header and checksum?'
      ],
      keywords: ['log', 'record', 'header', 'format', 'checksum', 'VLT1']
    },
    {
      project: 'VoltStore',
      title: 'How are short writes and interrupted system calls handled?',
      body: 'I advance the write offset by exactly the number of bytes the call transferred. If an interruption occurs before any progress, I retry the call. An unrecoverable error stops further appends so that a partial record can occur only at the end of the log.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/wal.h'
      ],
      variants: [
        'How are short writes and interrupted system calls handled?',
        'Could you answer this question: How are short writes and interrupted system calls handled?',
        'I would like to discuss this question: How are short writes and interrupted system calls handled?'
      ],
      keywords: ['partial', 'short', 'write', 'interrupted', 'syscall', 'EINTR'],
      topic: 'short-write'
    },
    {
      project: 'VoltStore',
      title: 'What happens if the WAL append succeeds but index publication fails?',
      body: 'I treat this as a divergence between two representations of the same operation. The WAL contains the mutation, but the live index may still show the old state. I put the engine into a recovery-required state and reject normal operations until reopening reconstructs the index from the snapshot and WAL. The post-append test hook lets me force this transition for both PUT and DELETE and examine what the restarted process recovers.',
      terms: 'Wal append succeeds|index publication fails|recovery required',
      role: 'failure',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_recovery.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_concurrency.cpp'
      ],
      variants: [
        'What happens if the WAL append succeeds but index publication fails?',
        'What if a write fails after logging?',
        'What if the log succeeds but the index fails?',
        'Could you answer this question: What happens if the WAL append succeeds but index publication fails?',
        'I would like to discuss this question: What happens if the WAL append succeeds but index publication fails?'
      ],
      keywords: [
        'log',
        'append',
        'succeeded',
        'index',
        'failed',
        'publication',
        'blocked',
        'divergence',
        'failure',
        'crash',
        'after',
        'log',
        'before',
        'index'
      ],
      topic: 'publication-failure'
    },
    {
      project: 'VoltStore',
      title: 'How are WAL I/O errors different from post-WAL index errors?',
      body: 'A failed append may leave a partial record, so VoltStore stops appending. A failed index update after a successful append poses a different problem. The log already describes a change that a live reader may miss. I block normal operations until reopening the store reconstructs the index.',
      terms: 'Partial failure|recovery required',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'
      ],
      variants: [
        'How are WAL I/O errors different from post-WAL index errors?',
        'Could you answer this question: How are WAL I/O errors different from post-WAL index errors?',
        'I would like to discuss this question: How are WAL I/O errors different from post-WAL index errors?'
      ],
      keywords: ['WAL', 'IO', 'failure', 'difference', 'error', 'index']
    },
    {
      project: 'VoltStore',
      title: 'Why introduce snapshots if WAL can replay every mutation?',
      body: 'A snapshot stores a validated image of the key–value state at a checkpoint. Without one, startup would have to replay the entire history of writes. Once VoltStore has synchronized the replacement snapshot and its directory entry, it can retire the earlier log and shorten the next replay.',
      terms: 'Snapshot|checkpointing',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/snapshot.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/docs/storage-format.md'
      ],
      variants: [
        'Why introduce snapshots if WAL can replay every mutation?',
        'Could you answer this question: Why introduce snapshots if WAL can replay every mutation?',
        'I would like to discuss this question: Why introduce snapshots if WAL can replay every mutation?'
      ],
      keywords: ['purpose', 'checkpoint', 'snapshot', 'reduce', 'restart', 'cost'],
      topic: 'snapshots'
    },
    {
      project: 'VoltStore',
      topic: 'snapshot-publish',
      title: 'Why write a temporary snapshot and rename it atomically?',
      body: 'I write a replacement snapshot under a temporary name, synchronize its contents, rename it into place, then synchronize the containing directory. That preserves the existing snapshot while the replacement is being constructed. I test failure during temporary-file creation to examine whether the previous recoverable state remains available.',
      terms: '',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/snapshot.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_recovery.cpp'
      ],
      variants: [
        'Why write a temporary snapshot and rename it atomically?',
        'Could you answer this question: Why write a temporary snapshot and rename it atomically?',
        'I would like to discuss this question: Why write a temporary snapshot and rename it atomically?'
      ],
      keywords: ['atomic', 'rename', 'snapshot', 'temporary', 'file', 'fsync', 'directory']
    },
    {
      project: 'VoltStore',
      title: 'Why must WAL truncation follow successful snapshot publication?',
      body: 'I publish the new snapshot before truncating the WAL. Otherwise an interruption could remove operations missing from the old snapshot. If interruption occurs after publication but before truncation, replay may repeat records already represented in the checkpoint. PUT and DELETE set a key to a value or absence, which is compatible with this replay model. An increment would need different semantics.',
      terms: '',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/snapshot.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp'
      ],
      variants: [
        'Why must WAL truncation follow successful snapshot publication?',
        'Could you answer this question: Why must WAL truncation follow successful snapshot publication?',
        'I would like to discuss this question: Why must WAL truncation follow successful snapshot publication?'
      ],
      keywords: [
        'truncate',
        'WAL',
        'order',
        'snapshot',
        'published',
        'crash',
        'before',
        'after',
        'checkpoint'
      ],
      topic: 'truncation'
    },
    {
      project: 'VoltStore',
      title: 'How does restart reconstruct the visible index?',
      body: 'VoltStore rebuilds its in-memory index from the last valid snapshot and the write-ahead log (WAL). It replays complete PUT and DELETE records in order and removes keys whose expiration times have passed. If a crash cut the last record short, recovery keeps the valid prefix. If a complete record fails its checksum, recovery stops because skipping it could change the result.',
      terms: 'Crash recovery|recover after crash|restart recovery',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/wal.h'
      ],
      variants: [
        'How does restart reconstruct the visible index?',
        'Crash recovery',
        'Recovery',
        'How does recovery work?',
        'How do you recover after a crash?',
        'Could you answer this question: How does restart reconstruct the visible index?',
        'I would like to discuss this question: How does restart reconstruct the visible index?'
      ],
      keywords: [
        'crash',
        'recovery',
        'restart',
        'recover',
        'power',
        'outage',
        'sudden',
        'shutdown',
        'fail',
        'reboot',
        'start',
        'reconstruct',
        'index',
        'keys',
        'recover',
        'state',
        'survive',
        'restore',
        'data',
        'snapshot',
        'logs',
        'replay',
        'reconstruct',
        'reboot',
        'rebuild',
        'persistent',
        'startup',
        'interrupted',
        'reconstruction',
        'recoverable'
      ],
      topic: 'restart'
    },
    {
      project: 'VoltStore',
      title: 'Why treat an incomplete log tail differently from a complete corrupt record?',
      body: 'A short final record can result from a crash during an append. The end of the preceding record gives me a precise place to trim the log. A complete record with a bad checksum could represent a change to any affected key. Ignoring it would silently select a different history, so VoltStore rejects it.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/wal.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_recovery.cpp'
      ],
      variants: [
        'Why treat an incomplete log tail differently from a complete corrupt record?',
        'Could you answer this question: Why treat an incomplete log tail differently from a complete corrupt record?',
        'I would like to discuss this question: Why treat an incomplete log tail differently from a complete corrupt record?'
      ],
      keywords: [
        'WAL',
        'log',
        'truncated',
        'incomplete',
        'partial',
        'torn',
        'tail',
        'vs',
        'complete',
        'checksum',
        'corrupt',
        'record',
        'cut',
        'short'
      ],
      topic: 'integrity'
    },
    {
      project: 'VoltStore',
      title: 'How are malformed or inconsistent snapshots handled?',
      body: 'I validate the checkpoint before using it as the new index. The loader checks the structure, entry bounds, checksums and expected layout. A malformed snapshot is rejected instead of being partially installed. I use damaged and truncated files to exercise those checks.',
      terms: 'Snapshot|checkpointing',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/snapshot.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_recovery.cpp'
      ],
      variants: [
        'How are malformed or inconsistent snapshots handled?',
        'Could you answer this question: How are malformed or inconsistent snapshots handled?',
        'I would like to discuss this question: How are malformed or inconsistent snapshots handled?'
      ],
      keywords: ['corrupt', 'truncated', 'invalid', 'snapshot', 'recovery'],
      topic: 'invalid-checkpoint'
    },
    {
      project: 'VoltStore',
      topic: 'replayed-operations',
      title: 'Why are replayed PUT and DELETE operations useful for recovery reasoning?',
      body: 'I chose PUT and DELETE because their state-setting semantics simplify replay when a snapshot and an untruncated log overlap. Reapplying one of these operations produces the same value or absence. I still preserve log order, since successive mutations on a key can differ. An increment or append operation would require an additional identity or replay rule.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/docs/wal-recovery.md'
      ],
      variants: [
        'Why are replayed PUT and DELETE operations useful for recovery reasoning?',
        'Could you answer this question: Why are replayed PUT and DELETE operations useful for recovery reasoning?',
        'I would like to discuss this question: Why are replayed PUT and DELETE operations useful for recovery reasoning?'
      ],
      keywords: [
        'replay',
        'idempotent',
        'put',
        'delete',
        'overlap',
        'log',
        'snapshot',
        'repeated',
        'twice'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why use a fixed-size thread pool with a bounded queue?',
      body: 'I use a fixed worker count and a bounded queue to make resource consumption predictable. A thread per connection would let incoming clients determine the number of threads. With a bounded pool, overload becomes an explicit condition and I can reason about queueing latency, worker occupancy and timeouts.',
      terms: 'Bounded queue|worker pool|backpressure',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/adr/ADR-002-thread-pool.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/thread_pool.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_concurrency.cpp'
      ],
      variants: [
        'Why use a fixed-size thread pool with a bounded queue?',
        'Could you answer this question: Why use a fixed-size thread pool with a bounded queue?',
        'I would like to discuss this question: Why use a fixed-size thread pool with a bounded queue?'
      ],
      keywords: ['workers', 'thread', 'pool', 'bounded', 'queue', 'overload'],
      topic: 'workers'
    },
    {
      project: 'VoltStore',
      topic: 'locks',
      title: "How do the engine's locks divide responsibility?",
      body: 'The mutation lock gives writers one order in the log. The data lock lets readers share a consistent index and gives a writer exclusive access while publishing a change. The cache also protects its own structures. A reader keeps the shared data lock while filling the cache so a writer cannot invalidate an entry and then have the reader put the old value back.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/storage_engine.h',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/lru_cache.cpp'
      ],
      variants: [
        "How do the engine's locks divide responsibility?",
        "Could you answer this question: How do the engine's locks divide responsibility?",
        "I would like to discuss this question: How do the engine's locks divide responsibility?"
      ],
      keywords: ['mutex', 'locks', 'order', 'shared', 'exclusive', 'lock', 'concurrency']
    },
    {
      project: 'VoltStore',
      title: 'Why lock the data directory as well as the in-process index?',
      body: 'I use a data-directory lock because an in-process mutex cannot coordinate two independent programs opening the same files. The lock is held for the engine lifetime, so a second owner is rejected. I examine the lock-file path, concurrent ownership attempts and reopening after release in the tests.',
      terms: '',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/data_directory_lock.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'
      ],
      variants: [
        'Why lock the data directory as well as the in-process index?',
        'Could you answer this question: Why lock the data directory as well as the in-process index?',
        'I would like to discuss this question: Why lock the data directory as well as the in-process index?'
      ],
      keywords: ['directory', 'lock', 'ownership', 'second', 'process']
    },
    {
      project: 'VoltStore',
      title: 'What is the role of exception safety in the cache and index path?',
      body: 'I handle exceptions according to the state that the affected component owns. If index publication fails after a log append, the engine enters recovery-required state because the two representations may disagree. If a cache allocation fails, I can discard the optional cache and retain the authoritative index. The LRU insertion also removes its new list node if inserting the lookup entry fails.',
      terms: 'Stale cache|cache consistency',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/lru_cache.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_recovery.cpp'
      ],
      variants: [
        'What is the role of exception safety in the cache and index path?',
        'Could you answer this question: What is the role of exception safety in the cache and index path?',
        'I would like to discuss this question: What is the role of exception safety in the cache and index path?'
      ],
      keywords: ['exception', 'safety', 'allocation', 'cache', 'failure']
    },
    {
      project: 'VoltStore',
      topic: 'tcp-boundaries',
      title: 'How are TCP message boundaries and request sizes handled?',
      body: 'TCP delivers bytes. A single read can end halfway through a command or contain several commands. I keep the unfinished suffix and parse each complete line separately. A 64 KiB limit applies even before the newline arrives, so the pending command cannot grow indefinitely.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/server.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/src/protocol.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_protocol.cpp'
      ],
      variants: [
        'How are TCP message boundaries and request sizes handled?',
        'Could you answer this question: How are TCP message boundaries and request sizes handled?',
        'I would like to discuss this question: How are TCP message boundaries and request sizes handled?'
      ],
      keywords: ['line', 'limit', 'command', 'protocol', 'TCP', 'request', 'size', 'newline']
    },
    {
      project: 'VoltStore',
      title: 'Why does SCAN escape output values while GET reports a byte count?',
      body: 'I use two different response formats because GET returns one value while SCAN returns multiple key-value entries. GET includes the exact byte length of the value. For SCAN I separate keys from values with a tab and escape embedded tabs, backslashes and control characters so the parser can recover the original value without confusing it with a separator.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/src/server.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/docs/protocol.md',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_protocol.cpp'
      ],
      variants: [
        'Why does SCAN escape output values while GET reports a byte count?',
        'Could you answer this question: Why does SCAN escape output values while GET reports a byte count?',
        'I would like to discuss this question: Why does SCAN escape output values while GET reports a byte count?'
      ]
    },
    {
      project: 'VoltStore',
      title: "What controls the server's operational scope and connection lifecycle?",
      body: 'I bind the service to loopback by default and bound its request sizes, queue and socket timeouts. Descriptor ownership gives each connection a defined cleanup path. These choices let me reason about stalled clients, busy workers and shutdown. An Internet-facing deployment would also need an authentication and access-control design.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/server.h',
        'https://github.com/stepheneon/voltstore/blob/main/src/server.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/docs/protocol.md'
      ],
      variants: [
        "What controls the server's operational scope and connection lifecycle?",
        "Could you answer this question: What controls the server's operational scope and connection lifecycle?",
        "I would like to discuss this question: What controls the server's operational scope and connection lifecycle?"
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why are fault-injection tests especially informative for this engine?',
      body: 'I use fault injection to examine the intermediate states that ordinary success tests skip. In the engine I can force an exception after the WAL append and before index publication. I then check that the current instance rejects further operations and that restart reconstructs the recorded state. A controlled failure makes the ordering between the two representations observable.',
      terms: 'Fault injection',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/include/voltstore/storage_engine.h',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_recovery.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/tests/test_concurrency.cpp'
      ],
      variants: [
        'Why are fault-injection tests especially informative for this engine?',
        'Could you answer this question: Why are fault-injection tests especially informative for this engine?',
        'I would like to discuss this question: Why are fault-injection tests especially informative for this engine?'
      ],
      keywords: ['fault', 'injection', 'storage', 'test', 'failure'],
      topic: 'faults'
    },
    {
      project: 'VoltStore',
      title: 'How do process-level crash tests complement component tests?',
      body: 'In the process test I write through the server, terminate it with SIGKILL, and reopen the same directory in a new process. That removes the entire in-memory index while leaving the operating system running. Record-level tests let me control the exact bytes that survive. A power failure would also affect the operating system and storage device.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/tests/crash_recovery.py',
        'https://github.com/stepheneon/voltstore/blob/main/tests/integration_server.py',
        'https://github.com/stepheneon/voltstore/blob/main/docs/recovery-model.md'
      ],
      variants: [
        'How do process-level crash tests complement component tests?',
        'How do you test recovery?',
        'How did you test crash recovery?',
        'How did you test recovery?',
        'How did you verify recovery?',
        'How do you test a crash?',
        'Could you answer this question: How do process-level crash tests complement component tests?',
        'I would like to discuss this question: How do process-level crash tests complement component tests?'
      ],
      keywords: ['process', 'crash', 'test', 'SIGKILL', 'power', 'loss', 'difference'],
      topic: 'process'
    },
    {
      project: 'VoltStore',
      title: 'What does each verification method contribute?',
      body: 'Debug and Release builds exercise the same behavior under different build settings. I use ASan for memory errors, UBSan for undefined behavior, and TSan for data races. To find out what survives a failed write, I inject the failure and inspect the state after restart.',
      terms: '',
      role: 'validation',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/verification-results.md',
        'https://github.com/stepheneon/voltstore/blob/main/CMakeLists.txt'
      ],
      variants: [
        'What does each verification method contribute?',
        'How do you verify your code?',
        'How did you verify the system?',
        'How do you test your software?',
        'How did you test your software?',
        'Could you answer this question: What does each verification method contribute?',
        'I would like to discuss this question: What does each verification method contribute?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How should throughput be evaluated without conflating different guarantees?',
      body: 'I compare performance under the same operation and synchronization policy. The engine benchmark varies operation count, threads and synchronization, while the TCP benchmark includes protocol and scheduling costs. I record the workload and completion policy alongside throughput and latency so that the measurements refer to the same work.',
      terms: 'Benchmark|performance',
      role: 'results',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/benchmarks/engine_benchmark.cpp',
        'https://github.com/stepheneon/voltstore/blob/main/benchmarks/tcp_benchmark.py'
      ],
      variants: [
        'How should throughput be evaluated without conflating different guarantees?',
        'Could you answer this question: How should throughput be evaluated without conflating different guarantees?',
        'I would like to discuss this question: How should throughput be evaluated without conflating different guarantees?'
      ],
      keywords: ['performance', 'benchmark', 'throughput', 'latency', 'measurements'],
      topic: 'throughput'
    },
    {
      project: 'VoltStore',
      title: 'What technical questions does this architecture invite next?',
      body: 'I’d start with an increment. A crash after checkpoint publication can leave the same change in both the checkpoint and the log. Replaying an increment twice would change the answer. I’d compare ways to identify the last operation already reflected in the checkpoint, then interrupt publication at each step.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/voltstore/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/recovery-model.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/concurrency-model.md',
        'https://github.com/stepheneon/voltstore/blob/main/docs/benchmark-methodology.md'
      ],
      variants: [
        'What technical questions does this architecture invite next?',
        'Could you answer this question: What technical questions does this architecture invite next?',
        'I would like to discuss this question: What technical questions does this architecture invite next?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why did you build CircuitToKernel?',
      body: 'I built CircuitToKernel to connect algorithmic correctness with the mechanics of program execution. I began with preconditions and data structures, then worked through representation, resource ownership, native execution, processes, threads and network interfaces. Each layer introduces a different way for a program to fail even when a particular output looks correct.',
      terms: '',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/architecture.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/algorithms.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/structures.py'
      ],
      variants: [
        'Why did you build CircuitToKernel?',
        'What is CircuitToKernel?',
        'Tell me about CircuitToKernel',
        'What did you build in CircuitToKernel?',
        'Could you answer this question: Why did you build CircuitToKernel?',
        'I would like to discuss this question: Why did you build CircuitToKernel?',
        'Could you explain why you build CircuitToKernel?'
      ],
      keywords: [
        'CircuitToKernel',
        'project',
        'overview',
        'description',
        'introduction',
        'motivation',
        'goal',
        'purpose',
        'why',
        'build'
      ],
      topic: 'kernel'
    },
    {
      project: 'CircuitToKernel',
      title: 'Why separate implementations by computing layer rather than language alone?',
      body: 'I grouped the examples by the question each one introduces. Binary search depends on an ordering assumption. A container adds a representation to maintain, a native function adds resource lifetimes, and a socket adds partial transfers. Grouping by language would hide the connection between those failures.',
      terms: '',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/architecture.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/CMakeLists.txt'
      ],
      variants: [
        'Why separate implementations by computing layer rather than language alone?',
        'Could you answer this question: Why separate implementations by computing layer rather than language alone?',
        'I would like to discuss this question: Why separate implementations by computing layer rather than language alone?'
      ],
      topic: 'layers'
    },
    {
      project: 'CircuitToKernel',
      title: "How is 'correct result' distinguished from 'correct behavior'?",
      body: 'I distinguish an observable result from the state that produced it. For example, a heap can return the correct minimum even after a failed comparison has damaged its representation. I check both the returned values and the structural invariant, including the state that remains after an exception.',
      terms: '',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/test_algorithm_oracles.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/test_structures_contracts.py'
      ],
      variants: [
        "How is 'correct result' distinguished from 'correct behavior'?",
        "Could you answer this question: How is 'correct result' distinguished from 'correct behavior'?",
        "I would like to discuss this question: How is 'correct result' distinguished from 'correct behavior'?"
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How are assumptions made visible to callers?',
      body: 'I state what the caller must supply and what happens if an input is rejected. Binary search assumes ordered input. My Dijkstra implementation checks every edge weight before it starts. A native buffer interface also specifies who owns the storage and how long it remains valid.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/searching.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/weighted_graphs.py'
      ],
      variants: [
        'How are assumptions made visible to callers?',
        'Could you answer this question: How are assumptions made visible to callers?',
        'I would like to discuss this question: How are assumptions made visible to callers?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'binary-search',
      title: 'Why implement both linear and binary search?',
      body: 'Linear search can inspect the original sequence in order and return its first match in O(n) time. On ordered input, binary search can discard half of the remaining candidates at each comparison and finish in O(log n). Sorting an arbitrary sequence first would add work and change what an index refers to.',
      terms: 'Binary search',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/searching.py'
      ],
      variants: [
        'Why implement both linear and binary search?',
        'Could you answer this question: Why implement both linear and binary search?',
        'I would like to discuss this question: Why implement both linear and binary search?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What design trade-offs become visible when comparing sorting algorithms?',
      body: 'I compare sorting algorithms through their partitioning, movement and storage costs. Insertion sort can benefit from nearly ordered input, merge sort gives predictable O(n log n) work with extra storage, and quicksort depends on how evenly its partitions divide the input. I also consider stability and whether an algorithm mutates the original representation, because those properties affect how I can use it in a larger program.',
      terms: '',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/sorting.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/algorithms/test_merge_sort.py'
      ],
      variants: [
        'What design trade-offs become visible when comparing sorting algorithms?',
        'Could you answer this question: What design trade-offs become visible when comparing sorting algorithms?',
        'I would like to discuss this question: What design trade-offs become visible when comparing sorting algorithms?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why do BFS and DFS require different execution structures?',
      body: 'I use a FIFO queue for breadth-first search, which visits vertices in distance layers, and a stack for depth-first search, which follows a branch before returning. I mark vertices as they enter the BFS queue to avoid scheduling repeated work. In iterative DFS I push neighbors in reverse order to make the traversal predictable. The tests include cycles and absent start vertices.',
      terms: 'Bfs|dfs|breadth first search|depth first search',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/graph_traversal.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/algorithms/test_breadth_first_search.py'
      ],
      variants: [
        'Why do BFS and DFS require different execution structures?',
        'Could you answer this question: Why do BFS and DFS require different execution structures?',
        'I would like to discuss this question: Why do BFS and DFS require different execution structures?'
      ],
      keywords: ['BFS', 'DFS', 'compare', 'difference', 'queue', 'stack'],
      topic: 'traversal'
    },
    {
      project: 'CircuitToKernel',
      title: 'How is shortest-path correctness protected against unsuitable input?',
      body: 'Dijkstra’s algorithm keeps the best distance found so far for each vertex. I take the smallest tentative distance from a heap and try to improve each neighbor’s distance. The argument depends on nonnegative weights, so I validate every edge before traversal and skip obsolete heap entries. I check the results against an independent relaxation algorithm.',
      terms: 'Dijkstra|negative weights|shortest path',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/weighted_graphs.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/test_algorithm_oracles.py'
      ],
      variants: [
        'How is shortest-path correctness protected against unsuitable input?',
        'Dijkstra',
        'Explain Dijkstra',
        'How does Dijkstra work?',
        'How do you implement Dijkstra?',
        'How do you check shortest path correctness?',
        'Could you answer this question: How is shortest-path correctness protected against unsuitable input?',
        'I would like to discuss this question: How is shortest-path correctness protected against unsuitable input?'
      ],
      keywords: ['Dijkstra', 'validation', 'shortest', 'path', 'input'],
      topic: 'shortest'
    },
    {
      project: 'CircuitToKernel',
      title: "Why is Kruskal's algorithm paired with Union-Find?",
      body: 'Kruskal’s algorithm needs to know whether adding an edge would close a cycle. Union-Find answers that question by tracking connected components. I process edges by weight and merge their components only when their endpoints are still separate. On small graphs I can check the resulting weight by enumerating spanning trees.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/weighted_graphs.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/union_find.py'
      ],
      variants: [
        "Why is Kruskal's algorithm paired with Union-Find?",
        "Could you answer this question: Why is Kruskal's algorithm paired with Union-Find?",
        "I would like to discuss this question: Why is Kruskal's algorithm paired with Union-Find?"
      ],
      keywords: ['Kruskal', 'MST', 'union', 'find']
    },
    {
      project: 'CircuitToKernel',
      title: 'What makes topological ordering more than a traversal problem?',
      body: 'I treat topological order as a prerequisite problem. I calculate indegrees for every vertex, including those appearing only as targets, and repeatedly remove vertices whose incoming prerequisites have been satisfied. If some vertices remain, the input has a cycle. I test that every directed edge respects the returned ordering, since a graph can admit several correct topological orders.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/graph_traversal.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/algorithms/test_topological_sort.py'
      ],
      variants: [
        'What makes topological ordering more than a traversal problem?',
        'Could you answer this question: What makes topological ordering more than a traversal problem?',
        'I would like to discuss this question: What makes topological ordering more than a traversal problem?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What determines whether a greedy strategy is appropriate?',
      body: 'I look for a reason that a locally best choice can occur in an optimal solution. For interval scheduling, replacing the first activity with one that finishes earlier leaves room for every later activity. For coins worth 1, 3, and 4, choosing 4 first for a total of 6 takes three coins. Two 3s suffice. That counterexample is why I use dynamic programming for general coin change.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/optimization.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/algorithms/test_greedy_algorithms.py'
      ],
      variants: [
        'What determines whether a greedy strategy is appropriate?',
        'Could you answer this question: What determines whether a greedy strategy is appropriate?',
        'I would like to discuss this question: What determines whether a greedy strategy is appropriate?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'kmp',
      title: 'Why does KMP maintain a prefix-function table?',
      body: 'I use the prefix-function table in KMP to avoid repeating comparisons after a mismatch. It records the longest proper prefix that is also a suffix, allowing the search to resume at the appropriate pattern position. Preprocessing and scanning together take O(n + m) time. I compare the result with str.find for overlapping matches and boundary cases.',
      terms: 'KMP|Knuth Morris Pratt|prefix function|string matching',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/string_matching.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/algorithms/test_knuth_morris_pratt.py'
      ],
      variants: [
        'Why does KMP maintain a prefix-function table?',
        'Could you answer this question: Why does KMP maintain a prefix-function table?',
        'I would like to discuss this question: Why does KMP maintain a prefix-function table?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: "Why model a dynamic array's capacity explicitly?",
      body: 'I represent size and capacity separately because indexed access and growth have different costs. With geometric growth, an occasional O(n) copy is spread across a sequence of appends, giving O(1) amortized append cost. I use a Python list as the underlying storage for the educational implementation, prepare replacement storage before publication and check ordinary and negative indices.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/dynamic_array.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/data_structures/test_dynamic_array.py'
      ],
      variants: [
        "Why model a dynamic array's capacity explicitly?",
        "Could you answer this question: Why model a dynamic array's capacity explicitly?",
        "I would like to discuss this question: Why model a dynamic array's capacity explicitly?"
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why implement singly and doubly linked lists separately?',
      body: 'I use a singly linked list to study the costs of a one-directional representation with a head and tail. Append is constant time, but removing an arbitrary value requires a search. A doubly linked list explicitly maintains both neighbor relationships, allowing me to study how a removal changes the representation in both directions. I test the links as well as the returned elements.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/singly_linked_list.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/doubly_linked_list.py'
      ],
      variants: [
        'Why implement singly and doubly linked lists separately?',
        'Could you answer this question: Why implement singly and doubly linked lists separately?',
        'I would like to discuss this question: Why implement singly and doubly linked lists separately?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'collision',
      title: 'How does the hash table handle collisions and growth?',
      body: 'I use separate chaining to handle hash collisions and expand the bucket array when insertion would raise the load factor above 0.75. I build the replacement buckets before publishing them, since a key may raise an exception during rehashing. The tests examine both colliding keys and failed rehash operations, because I want to preserve the previous table while a replacement is being constructed.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/hash_table.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/data_structures/test_hash_table.py'
      ],
      variants: [
        'How does the hash table handle collisions and growth?',
        'Could you answer this question: How does the hash table handle collisions and growth?',
        'I would like to discuss this question: How does the hash table handle collisions and growth?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why does AVL insertion maintain heights and perform rotations?',
      body: 'I maintain subtree heights and rotate when the AVL balance condition is violated. A tree can preserve sorted order while becoming a chain, so I recompute heights from the children and check balance as well as BST ordering. That is the representation property that gives the logarithmic height bound.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/avl_tree.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/data_structures/test_avl_tree.py'
      ],
      variants: [
        'Why does AVL insertion maintain heights and perform rotations?',
        'Could you answer this question: Why does AVL insertion maintain heights and perform rotations?',
        'I would like to discuss this question: Why does AVL insertion maintain heights and perform rotations?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What is the rationale for preserving state when heap comparisons fail?',
      body: 'I treat element comparisons as operations that can fail. If I rearrange the heap while still discovering its sift path, an exception can leave its ordering inconsistent. Instead I calculate the required comparisons first and rearrange the array only after the path is known. This preserves the previous contents when a comparison raises an exception.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/min_heap.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/test_failure_state_integrity.py'
      ],
      variants: [
        'What is the rationale for preserving state when heap comparisons fail?',
        'Could you answer this question: What is the rationale for preserving state when heap comparisons fail?',
        'I would like to discuss this question: What is the rationale for preserving state when heap comparisons fail?'
      ],
      keywords: ['heap', 'comparator', 'failure', 'exception']
    },
    {
      project: 'CircuitToKernel',
      title: 'Why add a sequence number to priority-queue entries?',
      body: 'I use a monotonically increasing sequence number to order entries whose priorities compare equal. Otherwise the tuple comparison could reach the payload and require an ordering relation that the payload does not support. The sequence number gives me a deterministic tie-breaker while allowing the payload to remain an arbitrary object.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/priority_queue.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/data_structures/test_priority_queue.py'
      ],
      variants: [
        'Why add a sequence number to priority-queue entries?',
        'Could you answer this question: Why add a sequence number to priority-queue entries?',
        'I would like to discuss this question: Why add a sequence number to priority-queue entries?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What does Union-Find demonstrate about amortized reasoning?',
      body: 'A single lookup can follow several links. Path compression shortens the paths that later operations will traverse, and union by rank limits the depth introduced by a merge. Together they give O(α(n)) amortized time per operation. I check connectivity against a simple collection of sets, since several forest shapes can represent the same partition.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/union_find.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/data_structures/test_union_find.py'
      ],
      variants: [
        'What does Union-Find demonstrate about amortized reasoning?',
        'Could you answer this question: What does Union-Find demonstrate about amortized reasoning?',
        'I would like to discuss this question: What does Union-Find demonstrate about amortized reasoning?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How are representations chosen for queues, graphs, and search trees?',
      body: 'I choose a representation by asking which operation must be inexpensive. A deque removes the oldest entry without shifting the rest. Adjacency lists enumerate neighbors in O(V + E) total storage. An AVL tree spends extra work on updates to keep searches logarithmic even when insertions arrive in order.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/queue.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/graph.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/binary_search_tree.py'
      ],
      variants: [
        'How are representations chosen for queues, graphs, and search trees?',
        'Could you answer this question: How are representations chosen for queues, graphs, and search trees?',
        'I would like to discuss this question: How are representations chosen for queues, graphs, and search trees?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What changes when moving from container semantics to C memory?',
      body: 'I had to distinguish a C pointer from the object it refers to. A local variable may disappear when a function returns, and allocated storage needs a clear owner and release operation. I therefore make buffer length, allocation failure, size arithmetic and ownership explicit in the interfaces. The result depends on the lifetime of the representation as well as the calculation performed on it.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/native-interfaces.md'
      ],
      variants: [
        'What changes when moving from container semantics to C memory?',
        'Could you answer this question: What changes when moving from container semantics to C memory?',
        'I would like to discuss this question: What changes when moving from container semantics to C memory?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'raii',
      title: 'What engineering role does RAII play in the C++ modules?',
      body: 'RAII ties cleanup to the lifetime of the owning object. An ofstream owns the file handle and a unique_ptr owns a tree node. Both release their resources on a normal return or during exception unwinding. I still check whether opening and writing the file succeeded.',
      terms: 'Resource acquisition is initialization|raii',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/include/raii_resource.hpp',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/src/02_raii_resource.cpp',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/include/smart_pointer_tree.hpp'
      ],
      variants: [
        'What engineering role does RAII play in the C++ modules?',
        'Could you answer this question: What engineering role does RAII play in the C++ modules?',
        'I would like to discuss this question: What engineering role does RAII play in the C++ modules?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why distinguish parsing validity from numeric range checking?',
      body: 'I require a numeric parser to consume the complete input, so an input such as 17x cannot enter the program as a valid 17. I distinguish syntax from range errors and check arithmetic overflow separately. In the C file-processing exercise I also handle an unavailable file explicitly, giving each failure a meaningful outcome.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/include/strict_int_parser.hpp',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/src/07_exception_parse.cpp',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/c/src/05_file_cli_sum.c'
      ],
      variants: [
        'Why distinguish parsing validity from numeric range checking?',
        'Could you answer this question: Why distinguish parsing validity from numeric range checking?',
        'I would like to discuss this question: Why distinguish parsing validity from numeric range checking?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'process-thread',
      title: 'What is the distinction between a process and a thread in these examples?',
      body: 'I use fork and wait to examine separate process identity, address spaces and exit status. In the pthread examples, threads share memory, which introduces synchronization and shared-resource lifetime questions. I check system-call and join results so that the execution path itself is visible.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/fork_wait_lab.c',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/process_thread_lab.c',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/thread_mutex_lab.c'
      ],
      variants: [
        'What is the distinction between a process and a thread in these examples?',
        'Could you answer this question: What is the distinction between a process and a thread in these examples?',
        'I would like to discuss this question: What is the distinction between a process and a thread in these examples?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'lock-order',
      title: 'Why is a consistent lock order a design decision?',
      body: 'If one thread holds A while waiting for B and a second holds B while waiting for A, neither can finish. I require both threads to acquire A before B and release them in reverse order. That eliminates the circular wait in this two-lock example.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/deadlock_avoidance_lab.c',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/thread_mutex_lab.c'
      ],
      variants: [
        'Why is a consistent lock order a design decision?',
        'Could you answer this question: Why is a consistent lock order a design decision?',
        'I would like to discuss this question: Why is a consistent lock order a design decision?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What do file-descriptor examples reveal about partial operations?',
      body: 'I track the progress of each descriptor write because a single call can transfer fewer bytes than requested. I retry interrupted calls where appropriate and stop on nonrecoverable errors. In another example, I unlink a temporary pathname while its descriptor remains open to examine the distinction between a directory name and the lifetime of an open file.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/file_descriptor_lab.c',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/syscall_write_lab.c'
      ],
      variants: [
        'What do file-descriptor examples reveal about partial operations?',
        'Could you answer this question: What do file-descriptor examples reveal about partial operations?',
        'I would like to discuss this question: What do file-descriptor examples reveal about partial operations?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What does assembly contribute beyond a compiled high-level program?',
      body: 'I use the assembly exercise to examine how a high-level function actually crosses a machine-level interface. A C caller and an x86-64 assembly routine must agree on argument passing, return values and the calling convention. Looking at the compiler output connects the language-level operation with registers, memory and control flow.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/assembly/sum_x86_64.s',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/assembly/sum_driver.c',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/assembly/generate_assembly.sh'
      ],
      variants: [
        'What does assembly contribute beyond a compiled high-level program?',
        'Could you answer this question: What does assembly contribute beyond a compiled high-level program?',
        'I would like to discuss this question: What does assembly contribute beyond a compiled high-level program?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How does examining integer representation improve software reasoning?',
      body: 'I examine memory layout, signed width, endianness, alignment and overflow because values cross interfaces as bytes. C signed overflow, for example, cannot be treated as guaranteed wraparound. A serialized integer needs a defined byte order. This reasoning carries into record formats and network protocols.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/systems/endian_lab.c',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/systems/integer_overflow_lab.c',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/systems/memory_layout.c'
      ],
      variants: [
        'How does examining integer representation improve software reasoning?',
        'Could you answer this question: How does examining integer representation improve software reasoning?',
        'I would like to discuss this question: How does examining integer representation improve software reasoning?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why does TCP framing belong in an application-level design?',
      body: 'I wanted clients to receive the bytes of a request in order. TCP provides that stream, but one read may contain half a request or several complete requests. I retain the unfinished suffix until the delimiter arrives and bound its length. I test both split and combined commands.',
      terms: 'Tcp framing|partial reads|message boundaries',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/networking/tcp_framing_lab.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/networking/echo_client.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/networking/echo_server.py'
      ],
      variants: [
        'Why does TCP framing belong in an application-level design?',
        'Why use TCP?',
        'Why do you need message framing?',
        'How do you frame TCP messages?',
        'Could you answer this question: Why does TCP framing belong in an application-level design?',
        'I would like to discuss this question: Why does TCP framing belong in an application-level design?'
      ],
      keywords: ['TCP', 'receive', 'fragmented', 'stream', 'packet', 'framing'],
      topic: 'framing'
    },
    {
      project: 'CircuitToKernel',
      title: 'How are networking tests made reproducible across local machines?',
      body: 'I make networking tests self-contained by using loopback addresses and dynamically selected ports. I bound startup, communication and shutdown time, and clean up child processes after a timeout. That prevents an earlier test from leaving a listening socket that changes the outcome of the next run.',
      terms: '',
      role: 'validation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/test_networking_reliability.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/networking_integration.py'
      ],
      variants: [
        'How are networking tests made reproducible across local machines?',
        'Could you answer this question: How are networking tests made reproducible across local machines?',
        'I would like to discuss this question: How are networking tests made reproducible across local machines?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What do your project tests examine?',
      body: 'In CircuitToKernel I test algorithm outputs and container invariants in Python, ownership and error paths in C and C++, and the interfaces exposed by the Java and assembly exercises. The network tests start actual processes and split or combine commands to see whether framing changes the result.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/verification-results.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/build-and-test.md'
      ],
      variants: [
        'What do your project tests examine?',
        'Could you answer this question: What do your project tests examine?',
        'I would like to discuss this question: What do your project tests examine?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What connects these modules into one engineering approach?',
      body: 'I ask what the next operation can safely assume. After a failed comparison, can a heap still accept an insertion? After a short write, which bytes remain to be sent? Each example turns an assumption about state into a prediction that I can check.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/foundations.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/architecture.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/test_algorithm_oracles.py'
      ],
      variants: [
        'What connects these modules into one engineering approach?',
        'Could you answer this question: What connects these modules into one engineering approach?',
        'I would like to discuss this question: What connects these modules into one engineering approach?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Which questions naturally follow from this foundation?',
      body: 'I became interested in state that crosses an execution boundary. A partial update raises the question of which representation remains valid, and restarting a process raises the question of which accepted changes can be reconstructed. These questions lead naturally from individual algorithms and interfaces to the storage index, write-ahead log and recovery behavior in VoltStore.',
      terms: '',
      role: 'general',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/engineering-faq.md',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/tests/test_failure_state_integrity.py',
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/thread_mutex_lab.c'
      ],
      variants: [
        'Which questions naturally follow from this foundation?',
        'Could you answer this question: Which questions naturally follow from this foundation?',
        'I would like to discuss this question: Which questions naturally follow from this foundation?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How are writes coordinated with concurrent reads?',
      body: 'I serialize writers with mutation_mu_ and use a shared index lock for reads. WAL append precedes exclusive index publication, which coordinates the index and cache. If publication fails, I set the recovery-required flag before releasing the exclusive lock. That prevents a waiting reader from accepting stale state, and a targeted test synchronizes the writer and reader at that boundary.',
      terms: '',
      role: 'general',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'How are writes coordinated with concurrent reads?',
        'Could you answer this question: How are writes coordinated with concurrent reads?',
        'I would like to discuss this question: How are writes coordinated with concurrent reads?'
      ],
      keywords: [
        'concurrent',
        'read',
        'and',
        'write',
        'reader',
        'writer',
        'waiting',
        'shared',
        'locking'
      ],
      topic: 'concurrent'
    },
    {
      project: 'VoltStore',
      title: 'Why use a newline-delimited command protocol?',
      body: 'A newline gives the receiver a clear way to separate commands and lets me inspect requests with ordinary socket tools. The parser can preserve spaces in a PUT value and pass a complete command to the engine. The server owns the connection, while the engine decides what the operation does to stored state.',
      terms: '',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Why use a newline-delimited command protocol?',
        'Could you answer this question: Why use a newline-delimited command protocol?',
        'I would like to discuss this question: Why use a newline-delimited command protocol?'
      ]
    },
    {
      project: 'VoltStore',
      title:
        'What is the central architectural insight across indexing, logging, recovery, and concurrency?',
      body: 'A write has several observable stages. The log may contain it before the index does, and a client may lose the reply after both stages succeed. I arrange the locks, recovery rules, and response path so I can explain what each reader will see at those boundaries.',
      terms: '',
      role: 'general',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'What is the central architectural insight across indexing, logging, recovery, and concurrency?',
        'Could you answer this question: What is the central architectural insight across indexing, logging, recovery, and concurrency?',
        'I would like to discuss this question: What is the central architectural insight across indexing, logging, recovery, and concurrency?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'What problem were you trying to solve in fund prediction?',
      body: 'I started from a ranking process that emphasized trailing returns and required manual report assembly. I reframed the problem as predicting performance relative to a matched benchmark, then implemented the Python and SQL data pipeline, risk features, predictive evaluation and backend integration. The research and institutional teams used those outputs for investment interpretation.',
      terms: 'Fund performance|personal contribution|responsibility|why fund prediction',
      role: 'general',
      urls: [],
      variants: [
        'What problem were you trying to solve in fund prediction?',
        'Could you answer this question: What problem were you trying to solve in fund prediction?',
        'I would like to discuss this question: What problem were you trying to solve in fund prediction?'
      ],
      keywords: ['fund', 'prediction', 'objective', 'problem', 'goal']
    },
    {
      project: 'Fund prediction',
      topic: 'target',
      title: 'What is the prediction target and horizon?',
      body: 'I define the target as whether a fund outperforms its matched benchmark over the next 20 trading days. I assign one to outperformance and zero otherwise, and exclude observations whose future labels have not matured. The features come from historical observations available at the evaluation cutoff.',
      terms: 'Target|label|20 trading days|benchmark relative',
      role: 'general',
      urls: [],
      variants: [
        'What is the prediction target and horizon?',
        'Could you answer this question: What is the prediction target and horizon?',
        'I would like to discuss this question: What is the prediction target and horizon?'
      ],
      keywords: ['target', 'label', 'horizon', 'predict', 'next', 'twenty', 'days', 'benchmark']
    },
    {
      project: 'Fund prediction',
      title: 'How is point-in-time data leakage prevented?',
      body: 'I reconstruct the information that was available at each cutoff. For both NAV and benchmark observations, I select the latest eligible revision using the trading date and availability timestamp. I version benchmark mappings, features and model configuration. I fit preprocessing and select the decision rule before final testing, and exclude training observations whose target horizon crosses the evaluation boundary.',
      terms: 'Data leakage|look ahead bias|point in time|revision|availability timestamp',
      role: 'implementation',
      urls: [],
      variants: [
        'How is point-in-time data leakage prevented?',
        'Could you answer this question: How is point-in-time data leakage prevented?',
        'I would like to discuss this question: How is point-in-time data leakage prevented?'
      ],
      keywords: ['fund', 'prediction', 'prevent', 'leakage', 'cutoff', 'data', 'future', 'lookahead'],
      topic: 'leakage'
    },
    {
      project: 'Fund prediction',
      title: 'Why not use DISTINCT to fix duplicate SQL joins?',
      body: 'DISTINCT can remove identical rows, but it cannot decide which of two benchmark revisions a fund could have used on a given date. I select the revision available at the cutoff and the mapping then in effect before joining. In the test case, this reduced the result from two rows to the one eligible observation.',
      terms: 'Sql join|duplicate rows|cardinality|distinct',
      role: 'general',
      urls: [],
      variants: [
        'Why not use DISTINCT to fix duplicate SQL joins?',
        'Could you answer this question: Why not use DISTINCT to fix duplicate SQL joins?',
        'I would like to discuss this question: Why not use DISTINCT to fix duplicate SQL joins?'
      ],
      keywords: ['SQL', 'DISTINCT', 'duplicate', 'rows', 'join'],
      topic: 'joins'
    },
    {
      project: 'Fund prediction',
      title: 'How is maximum drawdown calculated and what is its complexity?',
      body: 'At each step I update the running peak and compute 1 − (current NAV / peak). The largest decline seen so far is the maximum drawdown. For a historical window of length k, the drawdown loop takes O(k) time and O(1) auxiliary space. I compared it with a direct reference calculation over all 1,092 positive-NAV paths of lengths one through six drawn from {1,2,3}. A rolling drawdown window requires a different treatment because the old peak can expire.',
      terms: 'Maximum drawdown|max drawdown|running peak|running maximum|complexity',
      role: 'general',
      urls: [],
      variants: [
        'How is maximum drawdown calculated and what is its complexity?',
        'How do you calculate maximum drawdown?',
        'Maximum drawdown',
        'How does the drawdown algorithm work?',
        'How do you calculate drawdown?',
        'Could you answer this question: How is maximum drawdown calculated and what is its complexity?',
        'I would like to discuss this question: How is maximum drawdown calculated and what is its complexity?'
      ],
      keywords: ['drawdown', 'calculate', 'linear', 'complexity', 'peak'],
      topic: 'drawdown'
    },
    {
      project: 'Fund prediction',
      title: 'How did you formulate the fund prediction problem?',
      body: 'I formulate the prediction as a binary classification problem. Logistic regression gives a convenient mathematical model with cross-entropy loss and L2 regularization. The input features include return, benchmark-relative return, annualized volatility and maximum drawdown. That formulation makes the relationship between risk features and a directional prediction explicit.',
      terms: 'Logistic regression|cross entropy|volatility|feature engineering',
      role: 'implementation',
      urls: [],
      variants: [
        'How did you formulate the fund prediction problem?',
        'Could you answer this question: How did you formulate the fund prediction problem?',
        'I would like to discuss this question: How did you formulate the fund prediction problem?',
        'Could you explain how you formulate the fund prediction problem?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'What were the measured fund prediction results?',
      body: 'On the same 1,200 held-out fund-date observations, directional accuracy rose from about 51% to 59%, a gain of eight percentage points. Preparing the same 30-fund report fell from about 90 minutes to 12, saving 78 minutes, or 86.7%. The first result measures prediction quality. The second measures the time the workflow took.',
      terms: '51 59|accuracy|90 12|performance improvement|results',
      role: 'general',
      urls: [],
      variants: [
        'What were the measured fund prediction results?',
        'Could you answer this question: What were the measured fund prediction results?',
        'I would like to discuss this question: What were the measured fund prediction results?'
      ],
      keywords: [
        'fund',
        'prediction',
        'results',
        'accuracy',
        'metrics',
        'improvement',
        'report',
        'speed',
        'held',
        'out'
      ],
      topic: 'accuracy'
    },
    {
      project: 'Fund prediction',
      topic: 'chronology',
      title: 'How was the fund model evaluated chronologically?',
      body: 'I group observations chronologically, use features available at each cutoff, and wait for the future labels to mature. Training examples whose target horizons cross later evaluation boundaries are excluded. I fix preprocessing, the model and the decision rule before evaluating the held-out period, and compare both approaches on the same 1,200 observations.',
      terms: 'Chronological|holdout|training validation test|time series',
      role: 'general',
      urls: [],
      variants: [
        'How was the fund model evaluated chronologically?',
        'Could you answer this question: How was the fund model evaluated chronologically?',
        'I would like to discuss this question: How was the fund model evaluated chronologically?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How did you trace the duplicate redemption?',
      body: 'Independent confirmations showed one redemption of 820,000 units. The reporting position reflected two deductions. At RMB 1.126 per unit, the extra deduction explained the entire provisional difference of RMB 923,320. I traced it to a retry after a timeout in a review of about 18,400 processing messages, 37 of which were repeats.',
      terms: 'Duplicate redemption|923320|923 320|820000|incident|timeout',
      role: 'general',
      urls: [],
      variants: [
        'How did you trace the duplicate redemption?',
        'Could you answer this question: How did you trace the duplicate redemption?',
        'I would like to discuss this question: How did you trace the duplicate redemption?',
        'Could you explain how you trace the duplicate redemption?'
      ],
      keywords: [
        'duplicate',
        'redemption',
        'investigation',
        'identify',
        'cause',
        'twice',
        'retry',
        'timeout',
        'discrepancy',
        'incident',
        '923320',
        '820000',
        'double',
        'deduction',
        'problem'
      ],
      topic: 'duplicate'
    },
    {
      project: 'Transaction reconciliation',
      title: 'How does business-effect idempotency work?',
      body: 'I give each confirmed business effect a stable identity. In one local transaction I claim that identity, apply the signed change in units, and record the confirmation. A retry with the same contents leaves the position unchanged. If the same identity arrives with conflicting contents, I reject it.',
      terms: 'Idempotency|idempotent|deduplication|exactly once|effect identity',
      role: 'implementation',
      urls: [],
      variants: [
        'How does business-effect idempotency work?',
        'Idempotency',
        'How do you handle duplicate transactions?',
        'How do you prevent duplicate transaction processing?',
        'How do you handle retries?',
        'Could you answer this question: How does business-effect idempotency work?',
        'I would like to discuss this question: How does business-effect idempotency work?'
      ],
      keywords: [
        'idempotency',
        'idempotent',
        'retries',
        'duplicate',
        'effect',
        'deduplication',
        'transactions',
        'exactly',
        'once',
        'prevent',
        'double',
        'charge'
      ],
      topic: 'effects'
    },
    {
      project: 'Transaction reconciliation',
      title: 'How do atomic SQL updates prevent lost updates?',
      body: 'I use an atomic SQL update of the form units = units + delta. If two workers read a balance of 1,000,000 and independently subtract 200,000 and 300,000, writing stale absolute balances can lose one of the deductions. Applying both deltas to the row gives 500,000 in the controlled test. For invariants spanning multiple rows, I would consider stronger isolation, explicit locking or retries.',
      terms: 'Lost update|atomic increment|sql concurrency|row lock',
      role: 'general',
      urls: [],
      variants: [
        'How do atomic SQL updates prevent lost updates?',
        'Could you answer this question: How do atomic SQL updates prevent lost updates?',
        'I would like to discuss this question: How do atomic SQL updates prevent lost updates?'
      ],
      keywords: ['lost', 'update', 'race', 'SQL', 'atomic', 'delta', 'concurrent', 'prevent'],
      topic: 'lost'
    },
    {
      project: 'Transaction reconciliation',
      title: 'How can interrupted batches resume safely?',
      body: 'I commit the checkpoint together with the corresponding data mutation. On restart, processing resumes from the next stable identifier. I serialize worker ownership or use a fenced lease to prevent competing progress, and check that the checkpoint belongs to the same input version. The validation exercised a rollback at record two and a safe rerun.',
      terms: 'Batch checkpoint|resume|recoverable processing|fenced lease',
      role: 'general',
      urls: [],
      variants: [
        'How can interrupted batches resume safely?',
        'Could you answer this question: How can interrupted batches resume safely?',
        'I would like to discuss this question: How can interrupted batches resume safely?'
      ],
      keywords: ['batch', 'restart', 'safely', 'interruption', 'checkpoint', 'resume'],
      topic: 'resume'
    },
    {
      project: 'Transaction reconciliation',
      topic: 'reconcile-cost',
      title: 'What are the reconciliation algorithm and complexity?',
      body: 'I reconstruct the expected position from authoritative confirmations using the same account, fund, cutoff and opening-position scope as the derived record. I can match M confirmations against N derived records using a hash index in expected O(M + N) time and O(N) auxiliary space. Sorting and merging is another option when the input ordering or memory budget favors it.',
      terms: 'Hash matching|sorted merge|independent reconciliation|complexity',
      role: 'general',
      urls: [],
      variants: [
        'What are the reconciliation algorithm and complexity?',
        'Could you answer this question: What are the reconciliation algorithm and complexity?',
        'I would like to discuss this question: What are the reconciliation algorithm and complexity?'
      ],
      keywords: ['matching', 'reconciliation', 'algorithm', 'complexity', 'performance']
    },
    {
      project: 'Transaction reconciliation',
      topic: 'reconcile-results',
      title: 'What were the measured reconciliation outcomes?',
      body: 'Reconciliation analysis fell from about 150 minutes to 25, a reduction of 125 minutes, or 83.3%. I also corrected a provisional RMB 923,320 difference before final reporting. The investigation covered roughly 18,400 messages, including 37 repeats.',
      terms: '150 25|83.3|18 400|18400|37 messages|results',
      role: 'results',
      urls: [],
      variants: [
        'What were the measured reconciliation outcomes?',
        'Could you answer this question: What were the measured reconciliation outcomes?',
        'I would like to discuss this question: What were the measured reconciliation outcomes?'
      ],
      keywords: ['reconciliation', 'result', 'impact', 'time', 'saving', '150', '25']
    },
    {
      project: 'Redemption warning',
      topic: 'intensity',
      title: 'How is five-day redemption intensity defined?',
      body: 'I calculate confirmed daily net outflow as redemptions minus subscriptions. I sum the last five business days and divide by the monitored position-value reference at the beginning of that window. For the motivating case, RMB 16 million divided by RMB 210 million gives about 7.6%. If the reference is missing or nonpositive, the indicator is unavailable.',
      terms: 'Redemption intensity|net outflow|five day|formula|16 million',
      role: 'general',
      urls: [],
      variants: [
        'How is five-day redemption intensity defined?',
        'Could you answer this question: How is five-day redemption intensity defined?',
        'I would like to discuss this question: How is five-day redemption intensity defined?'
      ],
      keywords: ['intensity', 'five', 'days', 'redemption', 'formula', 'calculate', 'net', 'flow']
    },
    {
      project: 'Redemption warning',
      topic: 'window',
      title: 'How does the rolling-window algorithm work?',
      body: 'I keep a queue of five business-day observations and a running total. When a new observation arrives, I add its flow and subtract the oldest one. The invariant is that the total equals the sum of the queue. After checking business-day continuity, each update takes O(1) arithmetic and uses a five-observation buffer, so a traversal of n observations takes O(n) time.',
      terms: 'Rolling window|deque|rolling sum|stream processing|complexity',
      role: 'general',
      urls: [],
      variants: [
        'How does the rolling-window algorithm work?',
        'Could you answer this question: How does the rolling-window algorithm work?',
        'I would like to discuss this question: How does the rolling-window algorithm work?'
      ],
      keywords: ['rolling', 'sliding', 'window', 'update', 'queue', 'constant', 'cost']
    },
    {
      project: 'Redemption warning',
      title: 'Why are recall and precision more meaningful than accuracy?',
      body: 'I prefer recall and precision because the events are rare and the analysts have a limited review capacity. With 20 positive observations out of 400, a rule that always predicts normal would achieve 95% accuracy and identify none of the events. At 25 alerts per approach, true positives rose from 8 to 14 and false positives fell from 17 to 11. Recall improved from 40% to 70%, precision from 32% to 56%, and F1 from 35.56% to 62.22%.',
      terms: 'Recall|precision|class imbalance|confusion matrix|rare events',
      role: 'general',
      urls: [],
      variants: [
        'Why are recall and precision more meaningful than accuracy?',
        'Could you answer this question: Why are recall and precision more meaningful than accuracy?',
        'I would like to discuss this question: Why are recall and precision more meaningful than accuracy?'
      ],
      keywords: [
        'redemption',
        'alerts',
        'recall',
        'precision',
        'accuracy',
        'warning',
        'results',
        'improvement',
        'metric'
      ],
      topic: 'alerts'
    },
    {
      project: 'Redemption warning',
      topic: 'alert-dedup',
      title: 'How are duplicate and stale alerts prevented?',
      body: 'I identify an assessment by fund, channel, cutoff, model version and data version. I persist the assessment and eligible alert intent atomically, advance the current pointer for newer revisions, and suppress superseded pending intents. Delivery retries use a stable notification identity together with receiver-side deduplication and version checks.',
      terms: 'Outbox|stale alert|duplicate alert|versioned publication|notification',
      role: 'general',
      urls: [],
      variants: [
        'How are duplicate and stale alerts prevented?',
        'Could you answer this question: How are duplicate and stale alerts prevented?',
        'I would like to discuss this question: How are duplicate and stale alerts prevented?'
      ],
      keywords: ['stale', 'duplicate', 'notifications', 'outbox', 'alerts']
    },
    {
      project: 'Redemption warning',
      title: 'Is the 10% redemption scenario a prediction?',
      body: 'No. The scenario asks how much additional outflow a 10% shock would imply. Applied to RMB 210 million, that gives RMB 21 million. It leaves the likelihood of the shock open.',
      terms: '10 percent|10%|scenario|stress test|forecast|21 million',
      role: 'general',
      urls: [],
      variants: [
        'Is the 10% redemption scenario a prediction?',
        'Could you answer this question: Is the 10% redemption scenario a prediction?',
        'I would like to discuss this question: Is the 10% redemption scenario a prediction?'
      ]
    },
    {
      project: 'Redemption warning',
      topic: 'equal-volume',
      title: 'How was equal-alert-volume evaluation conducted?',
      body: 'I gave each method 25 alerts for the same 400 held-out observations. Twenty observations were positive. At that fixed review capacity, the two methods found 8 and 14 positives, respectively. Holding the number of alerts constant makes the gain in recall meaningful to an analyst with a limited review queue.',
      terms: 'Alert budget|equal alert volume|threshold|400 observations|evaluation',
      role: 'general',
      urls: [],
      variants: [
        'How was equal-alert-volume evaluation conducted?',
        'Could you answer this question: How was equal-alert-volume evaluation conducted?',
        'I would like to discuss this question: How was equal-alert-volume evaluation conducted?'
      ]
    },
    {
      project: 'Professional cases',
      title: 'What did you contribute to the three financial software projects?',
      body: 'I developed Python and SQL workflows for fund comparison, traced an extra redemption to a repeated business effect, and built rolling indicators for redemption pressure. I also worked on backend integration and evaluation. In each case the data had to reflect what the system could have known at a particular time.',
      terms: 'Personal responsibility|contribution|financial experience|professional experience',
      role: 'general',
      urls: [],
      variants: [
        'What did you contribute to the three financial software projects?',
        'What did you do in financial software?',
        'What was your personal contribution?',
        'What did you do at work?',
        'Tell me about your professional experience',
        'What financial projects did you work on?',
        'Could you answer this question: What did you contribute to the three financial software projects?',
        'I would like to discuss this question: What did you contribute to the three financial software projects?'
      ],
      keywords: [
        'role',
        'personal',
        'contribution',
        'financial',
        'software',
        'professional',
        'experience',
        'projects',
        'work',
        'responsibilities'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you move from Python and SQL to systems engineering?',
      body: 'A timeout in a financial workflow left me with a question that the final SQL balance alone could not answer. Had the operation already taken effect? I followed that question from event identity and data structures to native execution, concurrency, and persistent storage. In VoltStore I could interrupt a write and examine exactly what a new process recovered.',
      terms: 'Learning journey|career transition|self taught|learn computer science|2023|2024|2025|2026',
      role: 'implementation',
      urls: [],
      variants: [
        'How did you move from Python and SQL to systems engineering?',
        'Tell me about your background',
        'How did you become interested in computer science?',
        'How did you get into systems engineering?',
        'Could you answer this question: How did you move from Python and SQL to systems engineering?',
        'I would like to discuss this question: How did you move from Python and SQL to systems engineering?',
        'Could you explain how you move from Python and SQL to systems engineering?'
      ],
      keywords: ['background', 'transition', 'python', 'SQL', 'journey', 'career'],
      topic: 'background'
    },
    {
      project: 'Design journey',
      title: 'How do you approach an engineering research question?',
      body: 'I begin with a behavior I can observe and ask which explanations would predict it. For a repeated deduction, the ledger might contain two legitimate events or two deliveries of one event. I look for a case where those explanations disagree, test it against independent records, and use the result to decide what the implementation must preserve.',
      terms:
        'Research methodology|research process|scientific method|independent learning|research reasoning',
      role: 'reflection',
      urls: [],
      variants: [
        'How do you approach an engineering research question?',
        'I want to know about your research',
        'What is your research methodology?',
        'How do you approach research?',
        'How did you choose a research topic?',
        'How do you identify a research problem?',
        'Tell me about your research',
        'Could you answer this question: How do you approach an engineering research question?',
        'I would like to discuss this question: How do you approach an engineering research question?',
        'How would you approach an engineering research question?'
      ],
      keywords: ['research', 'question', 'method', 'approach'],
      topic: 'method'
    },
    {
      project: 'Design journey',
      title: 'How did you use university course materials in your self-directed study?',
      body: 'I used public course materials to work through specific design problems. MIT OpenCourseWare helped me reason about algorithmic invariants, and the CMU database lectures gave me a way to compare logging and recovery designs. I then used small programs to test the assumptions behind my own implementation.',
      terms: 'Mit|cmu|education|open courseware|courses',
      role: 'general',
      urls: [],
      variants: [
        'How did you use university course materials in your self-directed study?',
        'Could you answer this question: How did you use university course materials in your self-directed study?',
        'I would like to discuss this question: How did you use university course materials in your self-directed study?',
        'Could you explain how you use university course materials in your self-directed study?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What would you investigate next in your two systems projects?',
      body: 'In CircuitToKernel I’d like to explore thread schedules systematically. In VoltStore I’d ask what happens when a second machine can take over an interrupted write. The first problem concerns the order in which local operations become visible. The second also requires the machines to agree on which writes committed.',
      terms: 'future research|distributed systems|replication|consensus|power loss|proof',
      role: 'limits',
      urls: [],
      variants: [
        'What would you investigate next in your two systems projects?',
        'Could you answer this question: What would you investigate next in your two systems projects?',
        'I would like to discuss this question: What would you investigate next in your two systems projects?'
      ],
      keywords: ['projects', 'future', 'extensions', 'plans', 'next', 'work']
    },
    {
      project: 'Design journey',
      title: 'How did you connect your learning exercises to the final implementations?',
      body: 'A small writer loop let me control how many bytes each call transferred. In VoltStore that same issue determines whether the final log record is complete. I carried the example into a recovery test by cutting a record short and checking which earlier changes survived.',
      terms: '',
      role: 'implementation',
      urls: [],
      variants: [
        'How did you connect your learning exercises to the final implementations?',
        'Could you answer this question: How did you connect your learning exercises to the final implementations?',
        'I would like to discuss this question: How did you connect your learning exercises to the final implementations?',
        'Could you explain how you connect your learning exercises to the final implementations?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you decide what to learn next?',
      body: 'I start with the first step I can’t yet explain. A duplicate redemption raised a question about event identity. That led me to ask how to record the identity atomically with a balance update and, eventually, how the update could survive a restart. Each unanswered question gave me a reason to study the next mechanism.',
      terms: 'Learning sequence|prerequisites|curriculum design|knowledge gap|self-directed learning',
      role: 'prerequisite',
      urls: [],
      variants: [
        'How did you decide what to learn next?',
        'How did you design your learning path?',
        'How did you choose what to learn?',
        'Learning journey',
        'How did you organize your studies?',
        'How did you develop your own curriculum?',
        'Could you answer this question: How did you decide what to learn next?',
        'I would like to discuss this question: How did you decide what to learn next?',
        'Could you explain how you decide what to learn next?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you choose among alternative designs?',
      body: 'I compare designs on the same workload and ask where their predictions differ. For example, a hash index suits point lookups, while an ordered index can avoid a full scan for a prefix. I chose the hash index for VoltStore because point operations were central to the workload. A change in that mix would give me a reason to revisit the choice.',
      terms:
        'Design choices|decision making|alternatives|tradeoffs|engineering judgement|why choose|how decide|thinking process|how did you think|how did you make decisions',
      role: 'choice',
      urls: [],
      variants: [
        'How did you choose among alternative designs?',
        'What was your thinking process?',
        'How did you think about your designs?',
        'How did you choose your design?',
        'How do you make engineering decisions?',
        'How do you compare alternatives?',
        'Could you answer this question: How did you choose among alternative designs?',
        'I would like to discuss this question: How did you choose among alternative designs?',
        'Could you explain how you choose among alternative designs?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you decide which research sources to trust?',
      body: 'I use the specification to establish what an interface promises and a paper to understand the assumptions behind a design. I then check whether those assumptions apply to my implementation. A small experiment can expose a mismatch between my reading and the behavior of the code.',
      terms:
        'Source selection|research sources|literature review|source hierarchy|authoritative references|papers|books|courses|research resources|select research resources|choose resources',
      role: 'research',
      urls: [],
      variants: [
        'How did you decide which research sources to trust?',
        'How did you choose your sources?',
        'How did you find papers to read?',
        'How did you decide what to read?',
        'How did you find your research materials?',
        'What did you read?',
        'Could you answer this question: How did you decide which research sources to trust?',
        'I would like to discuss this question: How did you decide which research sources to trust?',
        'Could you explain how you decide which research sources to trust?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you carry out literature research without a university instructor?',
      body: 'I turn an unanswered engineering question into a small syllabus. MIT OpenCourseWare, OSTEP, Python documentation and CMU database materials provide foundations and examples. For an interface such as write or fsync, I look for the precise contract, restate it in my own words and construct a program that makes the behavior visible. I move on when I can use that concept to reason about the next problem.',
      terms:
        'Research independently|find literature|search resources|no mentor|public courses|reading notebook',
      role: 'research',
      urls: [],
      variants: [
        'How did you carry out literature research without a university instructor?',
        'How did you learn independently?',
        'How did you study without a professor?',
        'How did you carry out literature research?',
        'How did you teach yourself computer science?',
        'Could you answer this question: How did you carry out literature research without a university instructor?',
        'I would like to discuss this question: How did you carry out literature research without a university instructor?',
        'Could you explain how you carry out literature research without a university instructor?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you turn reading into implementation?',
      body: 'I try to turn a reading question into a program. For storage, I separate write progress from synchronization, study the Linux write and fsync interfaces, and compare logging approaches. A small append-and-replay program then makes the ordering problem concrete. From there I can examine the failure between a completed append and index publication and design a test for it.',
      terms:
        'Source to code|theory to practice|apply research|research integration|implementation reasoning',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you turn reading into implementation?',
        'Could you answer this question: How do you turn reading into implementation?',
        'I would like to discuss this question: How do you turn reading into implementation?',
        'How would you turn reading into implementation?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you investigate an unexpected failure?',
      body: 'I write down two explanations that predict different intermediate states. In a ledger, a calculation could be wrong or a valid deduction could have been applied twice. Grouping the entries by confirmed event identity and tracing the balance after each update separates those cases.',
      terms: 'Debug methodology|root cause|hypothesis|failure analysis|debugging|fault investigation',
      role: 'failure',
      urls: [],
      variants: [
        'How do you investigate an unexpected failure?',
        'How do you debug?',
        'How did you formulate your hypotheses?',
        'How do you investigate a bug?',
        'How did you solve problems during development?',
        'Could you answer this question: How do you investigate an unexpected failure?',
        'I would like to discuss this question: How do you investigate an unexpected failure?',
        'How would you investigate an unexpected failure?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you know when you understand a concept well enough?',
      body: 'I know I am ready to use a concept when I can explain the invariant, derive the behavior of a small example, predict where it will fail, and implement and test the corrected version. I choose the depth of study according to the next engineering decision, so the learning process stays connected to a real problem.',
      terms: 'know enough|learning assessment|competence',
      role: 'validation',
      urls: [],
      variants: [
        'How do you know when you understand a concept well enough?',
        'Could you answer this question: How do you know when you understand a concept well enough?',
        'I would like to discuss this question: How do you know when you understand a concept well enough?',
        'How would you know when you understand a concept well enough?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What distinguishes your engineering decisions from existing knowledge?',
      body: 'The idea of write-ahead logging is well established. My design decisions concerned the information each record carries, the moment a reader can observe a mutation, and what to do if publication fails after the append. The failure test makes the consequences of those choices observable.',
      terms: 'Originality|novelty|independent contribution|existing mechanism|research contribution',
      role: 'reflection',
      urls: [],
      variants: [
        'What distinguishes your engineering decisions from existing knowledge?',
        'Could you answer this question: What distinguishes your engineering decisions from existing knowledge?',
        'I would like to discuss this question: What distinguishes your engineering decisions from existing knowledge?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you use counterexamples to test a design?',
      body: 'I begin by predicting the state after each operation. I then construct a small input or execution sequence on which competing explanations produce different results. For algorithms I compare with an independent reference. For the storage engine I inject failures or create corrupted records. The most useful test is the one that would fail if my reasoning were wrong.',
      terms: 'Falsification|counterexample|negative test|wrong implementation|independent oracle',
      role: 'validation',
      urls: [],
      variants: [
        'How do you use counterexamples to test a design?',
        'What did you learn from your failures?',
        'How do you learn from mistakes?',
        'How do you use failure cases?',
        'Could you answer this question: How do you use counterexamples to test a design?',
        'I would like to discuss this question: How do you use counterexamples to test a design?',
        'How would you use counterexamples to test a design?'
      ]
    },
    {
      project: 'Design journey',
      topic: 'finance-motivation',
      title: 'Why did financial software lead you toward systems research?',
      body: 'A request could time out after the underlying operation had already changed a balance. I could trace the records in Python and SQL, but preventing a repeat required a precise account of when a change took effect. That question drew me toward concurrency, persistence, and recovery.',
      terms: 'Financial experience|research motivation|career transition|why systems|partial failure',
      role: 'motivation',
      urls: [],
      variants: [
        'Why did financial software lead you toward systems research?',
        'Could you answer this question: Why did financial software lead you toward systems research?',
        'I would like to discuss this question: Why did financial software lead you toward systems research?'
      ],
      keywords: ['financial', 'systems', 'interest', 'motivation', 'experience']
    },
    {
      project: 'Design journey',
      title: 'How did the study of write and fsync lead to write-ahead logging?',
      body: 'A write can transfer only part of a record, and a complete transfer can still leave bytes buffered. I needed a recoverable sequence of changes whose boundaries I could verify. That led me to append framed records, synchronize them when requested, and define what happens if the index update subsequently fails.',
      terms:
        'Write fsync|wal research|logging rationale|short writes|durability contract|wal|choose wal|write ahead logging|why use wal',
      role: 'choice',
      urls: [],
      variants: [
        'How did the study of write and fsync lead to write-ahead logging?',
        'Could you answer this question: How did the study of write and fsync lead to write-ahead logging?',
        'I would like to discuss this question: How did the study of write and fsync lead to write-ahead logging?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you decide which experiments to run?',
      body: 'I match each engineering question with an experiment that can answer it. An independent oracle checks an algorithm on chosen inputs. A sanitizer examines an instrumented execution. A process-restart test examines the persistent state left after termination. Hardware power-loss behavior, exhaustive scheduling and distributed agreement would require different experiments or arguments.',
      terms:
        'proof vs test|power failure|research limitations|limitations of crash recovery|crash recovery limitations|limits of crash recovery',
      role: 'limits',
      urls: [],
      variants: [
        'How do you decide which experiments to run?',
        'How did you design your experiments?',
        'How do you select experiments?',
        'Could you answer this question: How do you decide which experiments to run?',
        'I would like to discuss this question: How do you decide which experiments to run?',
        'How would you decide which experiments to run?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you organize your learning and implementation records?',
      body: 'I organize my notes around design decisions. For each one, I connect the motivating example to the source I consulted, the implementation, and the test that would expose a mistake. That way someone reading the code can retrace the argument behind it.',
      terms: '',
      role: 'limits',
      urls: [],
      variants: [
        'How did you organize your learning and implementation records?',
        'Could you answer this question: How did you organize your learning and implementation records?',
        'I would like to discuss this question: How did you organize your learning and implementation records?',
        'Could you explain how you organize your learning and implementation records?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you compare binary search and linear search?',
      body: 'I choose binary search for an ascending sequence and linear search for an unordered one. My final binary search maintains the inclusive interval from lo to hi, shrinking it after each midpoint comparison. Sorting inside the search would change the cost and could change the meaning of the returned index. Linear search preserves the original order and returns the first match.',
      terms: 'Binary search choice|sorted input|search algorithm tradeoff|half open interval',
      role: 'choice',
      urls: [],
      variants: [
        'How did you compare binary search and linear search?',
        'Could you answer this question: How did you compare binary search and linear search?',
        'I would like to discuss this question: How did you compare binary search and linear search?',
        'Could you explain how you compare binary search and linear search?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you approach independent validation of graph algorithms?',
      body: 'I compared Dijkstra’s distances on generated nonnegative graphs with a separate implementation based on repeated edge relaxation. The two methods use different control flow, which makes a shared implementation error less likely. For small spanning-tree examples, I can independently enumerate the candidates and compare their total weight.',
      terms: 'Graph correctness|Dijkstra oracle|Bellman Ford|invalid weights|heap ties',
      role: 'validation',
      urls: [],
      variants: [
        'How did you approach independent validation of graph algorithms?',
        'Could you answer this question: How did you approach independent validation of graph algorithms?',
        'I would like to discuss this question: How did you approach independent validation of graph algorithms?',
        'Could you explain how you approach independent validation of graph algorithms?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you reason about crash-safe checkpoint ordering?',
      body: 'I treat the snapshot as the new recovery baseline. If I truncate the WAL before publishing that baseline, an interruption can remove the only recoverable history. I construct and synchronize a temporary snapshot, rename it, synchronize directory metadata where required, and then truncate the log. Replaying overlapping PUT and DELETE records fits this overwrite/delete model. Increments would require additional replay semantics.',
      terms:
        'Checkpoint design|snapshot publication|truncate wal|rename directory fsync|checkpointing|checkpoint',
      role: 'choice',
      urls: [],
      variants: [
        'How did you reason about crash-safe checkpoint ordering?',
        'Could you answer this question: How did you reason about crash-safe checkpoint ordering?',
        'I would like to discuss this question: How did you reason about crash-safe checkpoint ordering?',
        'Could you explain how you reason about crash-safe checkpoint ordering?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you distinguish research questions from implementation details?',
      body: 'A research question asks which behavior is possible under stated assumptions. An implementation choice is one way to obtain that behavior. For example, I can ask how much synchronization a durability guarantee requires, then compare per-write synchronization and group commit on identical workloads.',
      terms: 'Problem formulation|scientific reasoning|computational contract|engineering question',
      role: 'motivation',
      urls: [],
      variants: [
        'How do you distinguish research questions from implementation details?',
        'Could you answer this question: How do you distinguish research questions from implementation details?',
        'I would like to discuss this question: How do you distinguish research questions from implementation details?',
        'How would you distinguish research questions from implementation details?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you decide what evidence to report in benchmarks?',
      body: 'I report benchmarks in the context of the operation contract. I separate synchronized and unsynchronized writes, and record workload mix, worker count, hardware and latency distribution. Otherwise I would be comparing different persistence semantics. Process-restart experiments answer a recovery question, while benchmarks answer a performance question.',
      terms: 'Benchmark methodology|fair comparison|sync modes|workload|latency throughput',
      role: 'validation',
      urls: [],
      variants: [
        'How did you decide what evidence to report in benchmarks?',
        'Could you answer this question: How did you decide what evidence to report in benchmarks?',
        'I would like to discuss this question: How did you decide what evidence to report in benchmarks?',
        'Could you explain how you decide what evidence to report in benchmarks?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How did you design the fund prediction evaluation?',
      body: 'I fixed the preprocessing and decision rule before evaluating both methods on the same 1,200 chronologically held-out observations. Each feature had to be available at its cutoff and each target had to mature before use. The eight-point gain measures directional accuracy. Report preparation time was a separate measurement.',
      terms: 'fund prediction evaluation|investment profits|generalization|held out evaluation',
      role: 'limits',
      urls: [],
      variants: [
        'How did you design the fund prediction evaluation?',
        'Could you answer this question: How did you design the fund prediction evaluation?',
        'I would like to discuss this question: How did you design the fund prediction evaluation?',
        'Could you explain how you design the fund prediction evaluation?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How much did report preparation time decrease?',
      body: 'I measured the preparation of the same 30-fund report at approximately 90 minutes before the change and 12 afterward. That is 78 minutes saved, or about 86.7% less time. The measurement covers the full report-preparation workflow.',
      terms: 'Report preparation time|time reduction|90 12|86.7',
      role: 'results',
      urls: [],
      variants: [
        'How much did report preparation time decrease?',
        'Could you answer this question: How much did report preparation time decrease?',
        'I would like to discuss this question: How much did report preparation time decrease?'
      ],
      keywords: ['report', 'time', 'preparation', 'cost', 'savings', 'reduction'],
      topic: 'reporting'
    },
    {
      project: 'Transaction reconciliation',
      title: 'Why did you select a stable business-effect identity?',
      body: 'I chose the stable business-effect identity because a transport delivery and a confirmed business operation are different things. Two valid effects can have equal quantities, while multiple deliveries can carry the same effect. I claim the unique identity and apply the signed position update and confirmation state in one local transaction. Matching repeats have no second effect, and conflicting payloads are rejected.',
      terms: 'Idempotency|business effect identity|duplicate redemption|why choose idempotency',
      role: 'choice',
      urls: [],
      variants: [
        'Why did you select a stable business-effect identity?',
        'Could you answer this question: Why did you select a stable business-effect identity?',
        'I would like to discuss this question: Why did you select a stable business-effect identity?',
        'Could you explain why you select a stable business-effect identity?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Which sources informed your checkpoint design?',
      body: 'The Linux rename(2) and fsync(2) manuals help distinguish replacing a pathname from synchronizing its contents and directory entry. I also use SQLite’s WAL overview and the OSDI 2014 work on filesystem crash consistency to reason about the point at which an older log can safely be retired.',
      terms:
        'Checkpointing|checkpoint sources|snapshot sources|checkpoint literature|crash consistency paper',
      role: 'research',
      urls: [],
      variants: [
        'Which sources informed your checkpoint design?',
        'What did you read about checkpointing?',
        'What papers did you read about checkpointing?',
        'How did you study checkpointing?',
        'Could you answer this question: Which sources informed your checkpoint design?',
        'I would like to discuss this question: Which sources informed your checkpoint design?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Why did you organize your learning around dependencies?',
      body: 'I needed a way to decide what to study next. When an event-processing problem led me to state invariants, I worked on algorithms and data structures first. Native execution then raised ownership questions. Concurrency and persistence followed once I understood those mechanisms. I use that dependency chain to make each new topic solve a question left open by the previous one.',
      terms: 'concept dependency|learning sequence|self study',
      role: 'reflection',
      urls: [],
      variants: [
        'Why did you organize your learning around dependencies?',
        'Could you answer this question: Why did you organize your learning around dependencies?',
        'I would like to discuss this question: Why did you organize your learning around dependencies?',
        'Could you explain why you organize your learning around dependencies?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What first made you question the correctness of financial software?',
      body: 'I was interested in why a plausible calculation could produce the wrong state. If a retried message represents an operation already applied, another arithmetic addition can be perfectly correct and still be the wrong transition. I started examining what makes an event logically distinct rather than treating the incoming records as an ordinary list of numbers.',
      terms: 'financial software|repeated events|logical identity',
      role: 'motivation',
      urls: [],
      variants: [
        'What first made you question the correctness of financial software?',
        'Could you answer this question: What first made you question the correctness of financial software?',
        'I would like to discuss this question: What first made you question the correctness of financial software?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Which foundational resources help you study logical event processing?',
      body: 'I use MIT 6.006 for the distinction between an algorithm and the problem it solves, the Python mapping documentation for dictionary behavior, and mathematics for computer science for reasoning about invariants. Together these give me a way to formulate event identity, membership and legal state transitions.',
      terms: 'MIT algorithms|Python documentation|mathematics|logical event',
      role: 'research',
      urls: [],
      variants: [
        'Which foundational resources help you study logical event processing?',
        'Could you answer this question: Which foundational resources help you study logical event processing?',
        'I would like to discuss this question: Which foundational resources help you study logical event processing?'
      ]
    },
    {
      project: 'Design journey',
      topic: 'delivery-effects',
      title:
        'How would you demonstrate the difference between duplicate delivery and duplicate business effects?',
      body: 'Suppose A adds 40, a retry delivers A again, and B subtracts 7. Adding all three deliveries yields 73. Applying each distinct effect once gives 33. If the second A carries 90, I reject the conflict because I can no longer treat it as a copy of the first event.',
      terms: 'event ledger|duplicate event|inconsistent payload',
      role: 'failure',
      urls: [],
      variants: [
        'How would you demonstrate the difference between duplicate delivery and duplicate business effects?',
        'Could you answer this question: How would you demonstrate the difference between duplicate delivery and duplicate business effects?',
        'I would like to discuss this question: How would you demonstrate the difference between duplicate delivery and duplicate business effects?'
      ],
      keywords: ['ledger', 'repeated', 'identity', 'example', '40', '7']
    },
    {
      project: 'Design journey',
      title: 'How do you decide between proof, documentation and experiments?',
      body: 'I use a proof to examine an abstract invariant, a specification to determine what an interface promises, and an experiment to see how my implementation behaves. For example, Linux documentation determines the semantics I expect from a system call. A small failure-injection test shows what my own code does when that call returns partially or fails.',
      terms: 'source hierarchy|mathematical proof|experiment|reference',
      role: 'validation',
      urls: [],
      variants: [
        'How do you decide between proof, documentation and experiments?',
        'Could you answer this question: How do you decide between proof, documentation and experiments?',
        'I would like to discuss this question: How do you decide between proof, documentation and experiments?',
        'How would you decide between proof, documentation and experiments?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you formulate search queries when learning a new systems concept?',
      body: 'I start with the mechanism and the technical question rather than a broad search for tutorials. I might search for short writes and EINTR, then locate the relevant Linux manual and compare its return-value semantics with a small writer loop. I keep the version and use the result to formulate the next experiment.',
      terms: 'search|literature|technical documentation|version',
      role: 'research',
      urls: [],
      variants: [
        'How do you formulate search queries when learning a new systems concept?',
        'Could you answer this question: How do you formulate search queries when learning a new systems concept?',
        'I would like to discuss this question: How do you formulate search queries when learning a new systems concept?',
        'How would you formulate search queries when learning a new systems concept?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you find useful learning materials independently?',
      body: "I combine public course lectures, official language and operating-system references, and papers that explain the mechanism I am investigating. For foundations I use MIT materials. For systems I turn to OSTEP and Linux documentation. For storage I compare database recovery literature and SQLite's description of WAL. I use each source for the technical question it addresses.",
      terms: 'public resources|open courseware|textbooks',
      role: 'research',
      urls: [],
      variants: [
        'How do you find useful learning materials independently?',
        'Could you answer this question: How do you find useful learning materials independently?',
        'I would like to discuss this question: How do you find useful learning materials independently?',
        'How would you find useful learning materials independently?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you replace feedback from an instructor?',
      body: 'A test can give me precise feedback about a prediction. For a small algorithm I compare the result with an independent calculation. For a container I check the state after an operation fails. I still value another reader’s judgment, especially when the question is whether I chose the right problem or overlooked an assumption.',
      terms: 'teacher feedback|independent oracle|regression tests',
      role: 'validation',
      urls: [],
      variants: [
        'How do you replace feedback from an instructor?',
        'Could you answer this question: How do you replace feedback from an instructor?',
        'I would like to discuss this question: How do you replace feedback from an instructor?',
        'How would you replace feedback from an instructor?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you reason about an off-by-one error in binary search?',
      body: 'I keep the interval convention consistent from initialization through termination. An inclusive interval starts with hi equal to length minus one and becomes empty when lo exceeds hi. A half-open interval starts with hi equal to length and becomes empty when lo equals hi. Mixing the conventions can probe one position past the array. I use the inclusive convention in my final implementation and test absent targets above the largest element.',
      terms: 'binary search|off by one|boundary',
      role: 'failure',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How do you reason about an off-by-one error in binary search?',
        'Could you answer this question: How do you reason about an off-by-one error in binary search?',
        'I would like to discuss this question: How do you reason about an off-by-one error in binary search?',
        'How would you reason about an off-by-one error in binary search?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What test inputs help you validate binary search?',
      body: 'I use an empty sequence, one-element and two-element sequences, repeated values, and targets below, within and above the range. On sorted data I compare membership with linear search, then check that a returned index actually identifies the target. I separate unsorted inputs from the sorted-data contract.',
      terms: 'binary search|sorted input|oracle|boundary cases',
      role: 'validation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'What test inputs help you validate binary search?',
        'Could you answer this question: What test inputs help you validate binary search?',
        'I would like to discuss this question: What test inputs help you validate binary search?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What resources would you use to investigate searching and sorting?',
      body: "I would start with MIT 6.006 for the algorithm and its complexity, MIT 6.102 for input partitioning and boundary tests, and Python's sequence documentation for indexing semantics. I combine those ideas by deriving a candidate interval and testing the smallest cases in which an incorrect interval convention fails.",
      terms: 'binary search|sorting|MIT 6.006|MIT 6.102',
      role: 'research',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'What resources would you use to investigate searching and sorting?',
        'Could you answer this question: What resources would you use to investigate searching and sorting?',
        'I would like to discuss this question: What resources would you use to investigate searching and sorting?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why do you leave sorting to the caller of binary search?',
      body: "I want the returned index to refer to the caller's original ordered sequence. Sorting internally would require an additional operation and could change the meaning of that index. I keep binary search's ordering precondition explicit and offer linear search when the input has no ordering guarantee.",
      terms: 'sorting|caller|cost|index',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Why do you leave sorting to the caller of binary search?',
        'Could you answer this question: Why do you leave sorting to the caller of binary search?',
        'I would like to discuss this question: Why do you leave sorting to the caller of binary search?',
        'Could you explain why you leave sorting to the caller of binary search?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What happens if rehashing fails partway through resizing?',
      body: 'I keep the active buckets intact while constructing a replacement table. A custom key can raise an exception when its hash is recomputed, so moving entries out of the original buckets as I go could lose data. I publish the replacement only after construction succeeds. A regression test can force the hash callback to fail during growth and inspect the old table afterward.',
      terms: 'hash table|collisions|rehash|exception',
      role: 'failure',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'What happens if rehashing fails partway through resizing?',
        'Could you answer this question: What happens if rehashing fails partway through resizing?',
        'I would like to discuss this question: What happens if rehashing fails partway through resizing?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What reading informs your container design?',
      body: "I use the hashing and heap lectures in MIT 6.006 for the algorithmic model, MIT 6.102 for representation invariants and Python's heapq documentation for observable priority-queue behavior. I then ask how those abstract operations behave when comparisons or hash callbacks fail in an actual implementation.",
      terms: 'hash table|heap|MIT|representation invariant',
      role: 'research',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'What reading informs your container design?',
        'Could you answer this question: What reading informs your container design?',
        'I would like to discuss this question: What reading informs your container design?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why do you inspect a container after an operation fails?',
      body: 'I want to know whether the next operation will still see a coherent structure. A sorted sequence returned by a heap says little about what happens when a comparison throws during insertion. I check the representation and the previously stored values after deliberately triggering the failure.',
      terms: 'representation invariant|container|structural test',
      role: 'validation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Why do you inspect a container after an operation fails?',
        'Could you answer this question: Why do you inspect a container after an operation fails?',
        'I would like to discuss this question: Why do you inspect a container after an operation fails?',
        'Could you explain why you inspect a container after an operation fails?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How did container exception safety influence your storage-engine design?',
      body: 'In a hash table I can prepare new buckets before replacing the old ones. VoltStore adds a harder case. A mutation may already be in the log when the index update fails. That led me to make the intermediate state explicit and require recovery before serving another request.',
      terms: 'container commit point|storage publication',
      role: 'reflection',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How did container exception safety influence your storage-engine design?',
        'Could you answer this question: How did container exception safety influence your storage-engine design?',
        'I would like to discuss this question: How did container exception safety influence your storage-engine design?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'unreachable-negative',
      title: 'Why test negative edges outside the reachable component?',
      body: 'I validate the entire graph before starting Dijkstra. If validation were performed only during traversal, the same invalid edge could be accepted or rejected depending on the chosen start vertex. Checking every supplied weight first gives the API a consistent interpretation of its input.',
      terms: 'Dijkstra|negative edge|disconnected graph',
      role: 'validation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Why test negative edges outside the reachable component?',
        'Could you answer this question: Why test negative edges outside the reachable component?',
        'I would like to discuss this question: Why test negative edges outside the reachable component?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do equal-distance paths affect the priority queue?',
      body: 'I avoid comparing the vertex objects themselves. Two vertices may have identical distances yet have no ordering operation defined. I include a monotonically increasing sequence number in each heap entry, so a priority tie is resolved without invoking comparisons on the payload.',
      terms: 'Dijkstra|heap tie|unorderable vertex',
      role: 'failure',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How do equal-distance paths affect the priority queue?',
        'Could you answer this question: How do equal-distance paths affect the priority queue?',
        'I would like to discuss this question: How do equal-distance paths affect the priority queue?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Which resources help you compare graph algorithms?',
      body: "I use the MIT 6.006 graph lectures to compare reachability, traversal and weighted shortest paths. The mathematical foundations help express the graph properties. Python's heap documentation clarifies how the priority queue orders entries. I choose the algorithm from its assumptions, then use an independent relaxation procedure to test shortest-path results.",
      terms: 'BFS|DFS|Bellman Ford|Dijkstra|graph algorithms',
      role: 'research',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Which resources help you compare graph algorithms?',
        'Could you answer this question: Which resources help you compare graph algorithms?',
        'I would like to discuss this question: Which resources help you compare graph algorithms?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How would you independently check a minimum spanning tree?',
      body: "I would enumerate candidate spanning trees on a small graph, discard choices that fail connectivity or contain cycles, and calculate the minimum total weight. That direct reference uses a different procedure from Kruskal's edge-selection algorithm, which makes it useful as a check.",
      terms: 'Kruskal|minimum spanning tree|brute force',
      role: 'validation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How would you independently check a minimum spanning tree?',
        'Could you answer this question: How would you independently check a minimum spanning tree?',
        'I would like to discuss this question: How would you independently check a minimum spanning tree?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you decide whether a greedy solution is appropriate?',
      body: 'I try to exchange the first choice of an optimal solution for the greedy choice without making the result worse. That works for the earliest-finishing activity. With coin values 1, 3, and 4, however, a greedy choice for 6 gives 4 + 1 + 1, while 3 + 3 uses fewer coins.',
      terms: 'greedy|coin change|dynamic programming',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How do you decide whether a greedy solution is appropriate?',
        'Could you answer this question: How do you decide whether a greedy solution is appropriate?',
        'I would like to discuss this question: How do you decide whether a greedy solution is appropriate?',
        'How would you decide whether a greedy solution is appropriate?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why did you move from Python to native execution?',
      body: 'I wanted to understand the resources behind the operations I had been using. A container in Python can hide how storage is allocated and how its lifetime is managed. In C I have to define who owns a buffer, how much memory it covers and when it can be released. Those questions carry into C++ ownership and the storage engine.',
      terms: 'native execution|memory ownership',
      role: 'motivation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Why did you move from Python to native execution?',
        'Could you answer this question: Why did you move from Python to native execution?',
        'I would like to discuss this question: Why did you move from Python to native execution?',
        'Could you explain why you move from Python to native execution?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How would you demonstrate a dangling pointer?',
      body: 'I’d trace the lifetime of a local array through a function return. Once the function returns, the array’s lifetime has ended and a pointer to it no longer designates a live object. A caller-owned buffer makes the lifetime and the responsibility for releasing it explicit.',
      terms: 'pointer|stack|lifetime',
      role: 'failure',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How would you demonstrate a dangling pointer?',
        'Could you answer this question: How would you demonstrate a dangling pointer?',
        'I would like to discuss this question: How would you demonstrate a dangling pointer?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you avoid arithmetic overflow before allocating an array?',
      body: 'I compare the requested element count against the maximum representable byte size divided by the element size before performing the multiplication. That makes the allocation size meaningful even for a very large count. I handle allocation failure separately from arithmetic overflow.',
      terms: 'malloc|overflow|allocation size',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How do you avoid arithmetic overflow before allocating an array?',
        'Could you answer this question: How do you avoid arithmetic overflow before allocating an array?',
        'I would like to discuss this question: How do you avoid arithmetic overflow before allocating an array?',
        'How would you avoid arithmetic overflow before allocating an array?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Which resources would you use for native memory debugging?',
      body: "I would use the GCC language and compiler documentation for compilation and warnings, the GDB manual for examining an execution, and Clang's AddressSanitizer documentation for instrumented memory diagnostics. I use a small standalone buffer example to isolate the lifetime or bounds problem before applying the result to a larger module.",
      terms: 'GCC|GDB|AddressSanitizer',
      role: 'research',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Which resources would you use for native memory debugging?',
        'Could you answer this question: Which resources would you use for native memory debugging?',
        'I would like to discuss this question: Which resources would you use for native memory debugging?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why is scope-based resource management useful in C++?',
      body: 'I want resource cleanup to follow control flow automatically. An owning object acquires a resource and releases it when its lifetime ends, including during exception unwinding. That lets me remove scattered cleanup paths and reason about which object is responsible for each file descriptor or allocation.',
      terms: 'RAII|scope|destructor|exceptions',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Why is scope-based resource management useful in C++?',
        'Could you answer this question: Why is scope-based resource management useful in C++?',
        'I would like to discuss this question: Why is scope-based resource management useful in C++?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What C++ references help you reason about resource ownership?',
      body: 'I use the C++20 draft for language and lifetime rules, the C++ Core Guidelines for ownership idioms, and API documentation for the particular standard-library type. I use those references to design a small example with an owning object and an exceptional exit, then inspect the cleanup behavior.',
      terms: 'C++20|WG21|Core Guidelines|RAII',
      role: 'research',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'What C++ references help you reason about resource ownership?',
        'Could you answer this question: What C++ references help you reason about resource ownership?',
        'I would like to discuss this question: What C++ references help you reason about resource ownership?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why study Java as well as C and C++?',
      body: 'I wanted to compare how different execution environments express the same contract. Java gives me managed object lifetime and interfaces. C++ gives me deterministic destruction through owning objects. Comparing the two helps separate an abstract data structure or API obligation from the language mechanism used to implement it.',
      terms: 'Java|generics|ownership|interface',
      role: 'reflection',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Why study Java as well as C and C++?',
        'Could you answer this question: Why study Java as well as C and C++?',
        'I would like to discuss this question: Why study Java as well as C and C++?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Which Java resources would you consult?',
      body: 'I would use the Java SE 21 language specification and API documentation for generics, exception behavior and collections. I would compare these rules with the representation-invariant method from MIT 6.102 and the C++ approach to resource ownership.',
      terms: 'Java 21|generics|exceptions|Oracle',
      role: 'research',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'Which Java resources would you consult?',
        'Could you answer this question: Which Java resources would you consult?',
        'I would like to discuss this question: Which Java resources would you consult?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What prompted your interest in processes and threads?',
      body: 'I wanted to understand what two independently executing pieces of a program can observe. Processes can have separate address spaces. Threads share an address space, so even a simple update raises a scheduling question. I can change the order of two reads and writes and predict whether one update will be lost.',
      terms: 'operating systems|process|thread|kernel',
      role: 'motivation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'What prompted your interest in processes and threads?',
        'Could you answer this question: What prompted your interest in processes and threads?',
        'I would like to discuss this question: What prompted your interest in processes and threads?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you derive a lock-ordering rule?',
      body: 'I construct a schedule where one thread holds A while requesting B and another holds B while requesting A. Neither can progress. If both acquire A before B, that circular dependency disappears from the two-lock example. I keep the ordering explicit so it can be checked when a new critical section is introduced.',
      terms: 'mutex|lock order|circular wait|deadlock',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How do you derive a lock-ordering rule?',
        'Could you answer this question: How do you derive a lock-ordering rule?',
        'I would like to discuss this question: How do you derive a lock-ordering rule?',
        'How would you derive a lock-ordering rule?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What operating-system reading supports your systems work?',
      body: 'I use OSTEP to build the conceptual model of process execution, memory, concurrency and persistence. For the behavior of a specific Linux interface I refer to its manual and use a small program to observe its return values and resource lifecycle.',
      terms: 'OSTEP|Linux manuals|processes|threads',
      role: 'research',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'What operating-system reading supports your systems work?',
        'Could you answer this question: What operating-system reading supports your systems work?',
        'I would like to discuss this question: What operating-system reading supports your systems work?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you turn a TCP byte stream into commands?',
      body: 'I accumulate incoming bytes until I have a complete newline-delimited command. One receive may contain a fragment or several commands, so I retain the unfinished suffix for the next receive. I enforce the maximum line length while accumulating bytes and parse each completed command separately.',
      terms: 'TCP|byte stream|partial receive|newline',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How do you turn a TCP byte stream into commands?',
        'Could you answer this question: How do you turn a TCP byte stream into commands?',
        'I would like to discuss this question: How do you turn a TCP byte stream into commands?',
        'How would you turn a TCP byte stream into commands?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'framing-tests',
      title: 'How would you test message framing over TCP?',
      body: 'I’d send the same sequence of commands twice. In one run I’d split a command across several writes. In the other I’d combine commands into one write. Both runs should produce the same parsed sequence. A long line with no newline also tests whether the buffer limit is enforced while the command is still arriving.',
      terms: 'network tests|fragmented messages|coalesced messages',
      role: 'validation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel'],
      variants: [
        'How would you test message framing over TCP?',
        'Could you answer this question: How would you test message framing over TCP?',
        'I would like to discuss this question: How would you test message framing over TCP?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How did you arrive at the idea of a small storage engine?',
      body: 'I wanted to explore the gap between a mutable in-memory dictionary and state that survives a restart. I separated the current view from the persistent record of operations, then worked through what a request acknowledgment should mean and how readers should observe changes. A small key-value interface makes those questions concrete without requiring a large database architecture.',
      terms: 'storage architecture|in-memory dictionary|durable state',
      role: 'motivation',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'How did you arrive at the idea of a small storage engine?',
        'Could you answer this question: How did you arrive at the idea of a small storage engine?',
        'I would like to discuss this question: How did you arrive at the idea of a small storage engine?',
        'Could you explain how you arrive at the idea of a small storage engine?'
      ],
      keywords: ['storage', 'inspiration', 'motivation', 'initial', 'idea']
    },
    {
      project: 'VoltStore',
      title: 'Why did you choose a hash index instead of an ordered tree?',
      body: 'I started with point reads and writes, where a hash table is a natural fit. An ordered tree would make range scans easier but would bring balancing and ordering into the central mutation path. I kept the hash index and bounded the number of scan results, because that matches the intended workload.',
      terms: 'storage architecture|hash index|ordered tree|B tree',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Why did you choose a hash index instead of an ordered tree?',
        'Could you answer this question: Why did you choose a hash index instead of an ordered tree?',
        'I would like to discuss this question: Why did you choose a hash index instead of an ordered tree?',
        'Could you explain why you choose a hash index instead of an ordered tree?'
      ],
      topic: 'hash'
    },
    {
      project: 'VoltStore',
      title: 'What reading helped you connect algorithms to persistent storage?',
      body: "I use OSTEP for the process and persistence model, CMU database material for logging and recovery, and SQLite's WAL explanation to understand a concrete logging design. I compare how those systems represent durable history with the much smaller set of operations I need in a key-value engine.",
      terms: 'OSTEP|CMU|SQLite WAL|logging',
      role: 'research',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'What reading helped you connect algorithms to persistent storage?',
        'Could you answer this question: What reading helped you connect algorithms to persistent storage?',
        'I would like to discuss this question: What reading helped you connect algorithms to persistent storage?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why do you separate write completion from synchronization?',
      body: 'I need to distinguish transferring bytes to the operating system from asking the storage stack to synchronize them. A successful write can leave data buffered. With synchronized writes enabled, I make the synchronization step part of the acknowledgment path. The unsynchronized mode removes that step and has a different cost.',
      terms: 'write|fsync|acknowledgement|durability',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Why do you separate write completion from synchronization?',
        'Could you answer this question: Why do you separate write completion from synchronization?',
        'I would like to discuss this question: Why do you separate write completion from synchronization?',
        'Could you explain why you separate write completion from synchronization?'
      ],
      keywords: ['write', 'fsync', 'synchronization', 'difference', 'durability']
    },
    {
      project: 'VoltStore',
      title: 'How would you test a write-all loop?',
      body: 'I would replace the writer with a controllable function that returns short positive counts, an interrupted call and an error. The loop should advance only by the bytes actually written, retry an interrupted operation appropriately, and stop on an unrecoverable error. That gives me deterministic tests before I exercise a real file descriptor.',
      terms: 'short write|EINTR|stub writer',
      role: 'validation',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'How would you test a write-all loop?',
        'Could you answer this question: How would you test a write-all loop?',
        'I would like to discuss this question: How would you test a write-all loop?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Which interface documentation helps you reason about durable writes?',
      body: 'I use the Linux write and fsync manuals to separate transfer progress, errors and synchronization. Database logging literature helps connect those primitive operations to a recovery protocol. I derive the acknowledgment sequence from the combination rather than from the name of a system call.',
      terms: 'write(2)|fsync(2)|Linux|WAL',
      role: 'research',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Which interface documentation helps you reason about durable writes?',
        'Could you answer this question: Which interface documentation helps you reason about durable writes?',
        'I would like to discuss this question: Which interface documentation helps you reason about durable writes?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why distinguish an incomplete WAL tail from a corrupt complete record?',
      body: 'I expect an interruption to leave a partially written final record. I can recover the preceding complete records and remove that bounded suffix. A complete record with a failing checksum is a different problem: skipping it could change the reconstructed history, so I stop replay and surface the corruption.',
      terms: 'WAL|framing|incomplete tail|checksum',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Why distinguish an incomplete WAL tail from a corrupt complete record?',
        'Could you answer this question: Why distinguish an incomplete WAL tail from a corrupt complete record?',
        'I would like to discuss this question: Why distinguish an incomplete WAL tail from a corrupt complete record?'
      ],
      keywords: ['tail', 'corruption', 'validation']
    },
    {
      project: 'VoltStore',
      topic: 'corruption-tests',
      title: 'How would you test WAL corruption handling?',
      body: 'I would create a sequence of valid records, alter a byte in a complete record, and reopen the log. The checksum check should reject the record rather than silently proceed. I would also truncate the final record and verify that earlier complete operations remain recoverable, so the two failure classes are tested separately.',
      terms: 'WAL replay|corruption|checksum|middle record',
      role: 'failure',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'How would you test WAL corruption handling?',
        'Could you answer this question: How would you test WAL corruption handling?',
        'I would like to discuss this question: How would you test WAL corruption handling?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why do you publish a new snapshot before truncating the log?',
      body: 'I want the persistent state to have a usable recovery history at each step. If I discard the log first and the replacement snapshot has not been published, the changes may be lost. I construct the new snapshot separately, synchronize and publish it, then retire the older log history.',
      terms: 'snapshot|temporary file|rename|truncation',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Why do you publish a new snapshot before truncating the log?',
        'Could you answer this question: Why do you publish a new snapshot before truncating the log?',
        'I would like to discuss this question: Why do you publish a new snapshot before truncating the log?',
        'Could you explain why you publish a new snapshot before truncating the log?'
      ],
      topic: 'retire'
    },
    {
      project: 'VoltStore',
      title: 'What materials help you reason about snapshot publication?',
      body: "I would start with the Linux rename and fsync manuals to understand publication and synchronization, SQLite's WAL material for the checkpoint concept, and the OSDI 2014 filesystem crash-consistency research for why ordering matters. I use those ideas to derive the sequence for the snapshot and WAL in my engine.",
      terms: 'checkpoint|rename|fsync|SQLite|OSDI 2014',
      role: 'research',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'What materials help you reason about snapshot publication?',
        'Could you answer this question: What materials help you reason about snapshot publication?',
        'I would like to discuss this question: What materials help you reason about snapshot publication?'
      ],
      topic: 'resources'
    },
    {
      project: 'VoltStore',
      title: 'Why must cache publication follow the same synchronization rule as the index?',
      body: "I can construct a schedule in which a reader copies an old value, a writer publishes a new value and invalidates the cache, and then the reader reinserts its old copy. The later lookup would see stale data. I coordinate cache access and index state so that this intermediate reader action cannot defeat the writer's invalidation.",
      terms: 'cache|LRU|stale reader|lock',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Why must cache publication follow the same synchronization rule as the index?',
        'Could you answer this question: Why must cache publication follow the same synchronization rule as the index?',
        'I would like to discuss this question: Why must cache publication follow the same synchronization rule as the index?'
      ]
    },
    {
      project: 'VoltStore',
      topic: 'cache-tests',
      title: 'How would you reproduce a stale-cache race deterministically?',
      body: 'I’d pause a reader just after it obtains the old value, then have a writer attempt an update. With the correct locking rule, the writer must wait until the reader finishes filling the cache. Once the writer publishes its update, a fresh GET must see the new value. Waiting for the writer to finish while the reader still holds the lock would deadlock the test.',
      terms: 'cache race|barriers|deterministic concurrency',
      role: 'validation',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'How would you reproduce a stale-cache race deterministically?',
        'Could you answer this question: How would you reproduce a stale-cache race deterministically?',
        'I would like to discuss this question: How would you reproduce a stale-cache race deterministically?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why do you bound the worker queue?',
      body: 'I want resource consumption to remain predictable when clients arrive faster than workers can process them. An unbounded queue hides overload in memory growth and latency. A bounded queue forces the service to make the overload outcome explicit and keeps the scheduling structure manageable.',
      terms: 'thread pool|bounded queue|overload',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Why do you bound the worker queue?',
        'Could you answer this question: Why do you bound the worker queue?',
        'I would like to discuss this question: Why do you bound the worker queue?',
        'Could you explain why you bound the worker queue?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why configure timeouts on client connections?',
      body: "I want a worker to become available again when a client stops making progress. Without timeouts, a few idle or stalled connections could occupy the pool indefinitely. I use bounded waits so that connection lifetime and worker availability remain part of the server's execution model.",
      terms: 'socket timeout|slow client|loopback',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'Why configure timeouts on client connections?',
        'Could you answer this question: Why configure timeouts on client connections?',
        'I would like to discuss this question: Why configure timeouts on client connections?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How do you reason about a failure between log append and index publication?',
      body: 'Once a record is complete, returning an error cannot undo the append. The next process may replay the change even if the current index still has the old value. I put the engine into a recovery-required state so no subsequent reader can mistake that old value for the current one.',
      terms: 'post-append|recovery required|fail stop',
      role: 'failure',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'How do you reason about a failure between log append and index publication?',
        'Could you answer this question: How do you reason about a failure between log append and index publication?',
        'I would like to discuss this question: How do you reason about a failure between log append and index publication?',
        'How would you reason about a failure between log append and index publication?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How do you test the recovery-required transition?',
      body: 'I inject a failure directly after the log append to reach the intermediate state deterministically. I check that subsequent reads and writes are blocked, then reopen the data directory and verify that replay reconstructs the logged operation. This targets the exact transition that could otherwise be difficult to reproduce.',
      terms: 'post append hook|fault injection|fail stop',
      role: 'validation',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'How do you test the recovery-required transition?',
        'Could you answer this question: How do you test the recovery-required transition?',
        'I would like to discuss this question: How do you test the recovery-required transition?',
        'How would you test the recovery-required transition?'
      ],
      keywords: ['test', 'injection', 'post', 'append', 'recovery', 'required']
    },
    {
      project: 'VoltStore',
      title: 'What literature helps you think about concurrent visibility?',
      body: 'I use the linearizability idea to ask when an operation appears to take effect relative to other operations. Combined with the recovery literature and the Linux file interfaces, it helps me distinguish visible state, logged history and the order in which my engine publishes them.',
      terms: 'linearizability|concurrency|Herlihy Wing',
      role: 'research',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'What literature helps you think about concurrent visibility?',
        'Could you answer this question: What literature helps you think about concurrent visibility?',
        'I would like to discuss this question: What literature helps you think about concurrent visibility?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you choose between sanitizers and invariant tests?',
      body: 'I choose the instrument according to the failure I want to expose. AddressSanitizer is useful for invalid memory accesses, ThreadSanitizer for data races, and representation checks for logical corruption. A stale value may occupy entirely valid memory, so I also write tests that compare what the program returns with what the operation should mean.',
      terms: 'ASan|TSan|static analysis|property tests',
      role: 'validation',
      urls: [],
      variants: [
        'How do you choose between sanitizers and invariant tests?',
        'Could you answer this question: How do you choose between sanitizers and invariant tests?',
        'I would like to discuss this question: How do you choose between sanitizers and invariant tests?',
        'How would you choose between sanitizers and invariant tests?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Which diagnostic references would you consult?',
      body: "I use Clang's sanitizer documentation for instrumentation and diagnostics, GDB for following an execution and CTest for repeatable test runs. I connect the tool to a concrete example so I can interpret the diagnostic in terms of the underlying memory or concurrency problem.",
      terms: 'Clang 16|sanitizer|GDB|CTest',
      role: 'research',
      urls: [],
      variants: [
        'Which diagnostic references would you consult?',
        'Could you answer this question: Which diagnostic references would you consult?',
        'I would like to discuss this question: Which diagnostic references would you consult?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'What does a process-restart experiment tell you?',
      body: 'A successful restart shows that a fresh process can reconstruct the tested value from the files the first process left behind. I terminate the server, reopen the same directory, and read the key. The operating system remains up throughout, so a power interruption would require a separate experiment.',
      terms: 'SIGKILL|process restart|power loss',
      role: 'validation',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'What does a process-restart experiment tell you?',
        'Could you answer this question: What does a process-restart experiment tell you?',
        'I would like to discuss this question: What does a process-restart experiment tell you?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How do you design a meaningful storage benchmark?',
      body: 'I fix the operation mix, key and value sizes, worker count, filesystem and warm-up. I record latency and throughput with synchronization settings held constant. Comparing synchronized and unsynchronized configurations separately helps me understand the cost of the persistence step.',
      terms: 'benchmark|fsync|latency|workload',
      role: 'results',
      urls: ['https://github.com/stepheneon/voltstore'],
      variants: [
        'How do you design a meaningful storage benchmark?',
        'Could you answer this question: How do you design a meaningful storage benchmark?',
        'I would like to discuss this question: How do you design a meaningful storage benchmark?',
        'How would you design a meaningful storage benchmark?'
      ],
      keywords: ['storage', 'benchmark', 'design', 'compare', 'throughput']
    },
    {
      project: 'Design journey',
      title: 'Why do you record architectural decisions?',
      body: 'I want to be able to reconstruct why a choice was sensible when I made it. I record the problem, the competing mechanisms, the selected design and the consequences, then connect the decision to the relevant implementation and tests. That makes a future change easier to reason about than a bare description of the final architecture.',
      terms: 'reproducibility|ADR|engineering documentation',
      role: 'reflection',
      urls: [],
      variants: [
        'Why do you record architectural decisions?',
        'Could you answer this question: Why do you record architectural decisions?',
        'I would like to discuss this question: Why do you record architectural decisions?',
        'Could you explain why you record architectural decisions?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you make project verification repeatable?',
      body: 'I start from a clean checkout and build directory, use explicit configuration options and run the test suite. I make missing dependencies and failed tests produce a visible failure rather than silently skipping them. The same sequence can then be used in continuous integration.',
      terms: 'clean checkout|build failure|CMake|CTest',
      role: 'validation',
      urls: [],
      variants: [
        'How do you make project verification repeatable?',
        'Could you answer this question: How do you make project verification repeatable?',
        'I would like to discuss this question: How do you make project verification repeatable?',
        'How would you make project verification repeatable?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Which references help you design reproducible builds?',
      body: 'I use Git documentation for repository behavior, GitHub Actions syntax for automation and CMake and CTest documentation for build configuration and test execution. I connect those tools to the actual build and test commands in each repository.',
      terms: 'Git|GitHub Actions|CMake|CTest',
      role: 'research',
      urls: [],
      variants: [
        'Which references help you design reproducible builds?',
        'Could you answer this question: Which references help you design reproducible builds?',
        'I would like to discuss this question: Which references help you design reproducible builds?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What connects your two systems projects intellectually?',
      body: 'In CircuitToKernel I ask whether a failed operation leaves a data structure usable. VoltStore extends the same question across a process boundary. If a write stops between the log append and the index update, which value should the next process return?',
      terms: 'two projects|systems|research progression',
      role: 'reflection',
      urls: [],
      variants: [
        'What connects your two systems projects intellectually?',
        'Could you answer this question: What connects your two systems projects intellectually?',
        'I would like to discuss this question: What connects your two systems projects intellectually?'
      ],
      keywords: ['compare', 'projects', 'connect', 'relationship', 'CircuitToKernel', 'VoltStore'],
      topic: 'connection'
    },
    {
      project: 'Fund prediction',
      title: 'What motivated you to look beyond trailing fund returns?',
      body: "I saw a fund whose twelve-month return was around 23 percent, yet its drawdown was about 19 percent and its annualized volatility around 1.6 times the benchmark's. I wanted the comparison to make those risks visible alongside historical performance, and to reduce the repeated manual preparation needed for the review.",
      terms: 'trailing return|risk|volatility|drawdown',
      role: 'motivation',
      urls: [],
      variants: [
        'What motivated you to look beyond trailing fund returns?',
        'Could you answer this question: What motivated you to look beyond trailing fund returns?',
        'I would like to discuss this question: What motivated you to look beyond trailing fund returns?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How do you calculate relative return?',
      body: "I divide the ending adjusted NAV by the starting adjusted NAV and subtract one to obtain the fund return. I calculate the matched benchmark's return over the same dates and subtract it from the fund return. Alignment matters because the difference should compare the same trading interval.",
      terms: 'return|relative return|benchmark',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you calculate relative return?',
        'Could you answer this question: How do you calculate relative return?',
        'I would like to discuss this question: How do you calculate relative return?',
        'How would you calculate relative return?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How do you calculate annualized volatility?',
      body: 'I form consecutive daily returns from adjusted NAV, calculate their sample standard deviation with the n minus one denominator, then multiply by the square root of the annualization factor appropriate to the trading calendar. I validate the positive NAV values and the annualization factor before computing the feature.',
      terms: 'volatility|sample standard deviation|annualization',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you calculate annualized volatility?',
        'Could you answer this question: How do you calculate annualized volatility?',
        'I would like to discuss this question: How do you calculate annualized volatility?',
        'How would you calculate annualized volatility?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'Why use logistic regression to formulate the classification problem?',
      body: 'The target is binary. Did the fund outperform its matched benchmark over the next 20 trading days? Logistic regression gives me a score based on a weighted combination of the risk and return features. I can then hold the decision rule fixed and compare predictions on later observations.',
      terms: 'logistic regression|cross entropy|binary target',
      role: 'choice',
      urls: [],
      variants: [
        'Why use logistic regression to formulate the classification problem?',
        'Could you answer this question: Why use logistic regression to formulate the classification problem?',
        'I would like to discuss this question: Why use logistic regression to formulate the classification problem?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How did you test whether historical features use the correct revision?',
      body: 'I used two versions of an observation, 1.250 and 1.230, that become eligible at different cutoffs. The earlier eligible cutoffs should return 1.250, the later one should return 1.230, and the cutoff before either version should return no observation. That test makes availability time part of retrieval rather than an afterthought.',
      terms: 'NAV revisions|cutoff|availability timestamp',
      role: 'validation',
      urls: [],
      variants: [
        'How did you test whether historical features use the correct revision?',
        'Could you answer this question: How did you test whether historical features use the correct revision?',
        'I would like to discuss this question: How did you test whether historical features use the correct revision?',
        'Could you explain how you test whether historical features use the correct revision?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How did you verify the running-peak drawdown algorithm?',
      body: 'I compared it with a direct calculation that searches the preceding values for the peak at every point. Across 1,092 positive-NAV sequences of lengths one through six using values 1, 2 and 3, the linear implementation matched that reference. The running maximum removes the repeated prefix searches.',
      terms: 'drawdown|oracle|positive NAV|1092',
      role: 'validation',
      urls: [],
      variants: [
        'How did you verify the running-peak drawdown algorithm?',
        'Could you answer this question: How did you verify the running-peak drawdown algorithm?',
        'I would like to discuss this question: How did you verify the running-peak drawdown algorithm?',
        'Could you explain how you verify the running-peak drawdown algorithm?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How do you select the right historical observation in SQL?',
      body: 'I first exclude observations whose trading date or availability time falls after the evaluation cutoff. Within each fund and trading date, I sort the remaining rows by descending availability time and then descending revision number. Keeping the first row gives me the most recent revision I could have seen at that cutoff.',
      terms: 'SQL|ROW_NUMBER|revisions|point in time',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you select the right historical observation in SQL?',
        'Could you answer this question: How do you select the right historical observation in SQL?',
        'I would like to discuss this question: How do you select the right historical observation in SQL?',
        'How would you select the right historical observation in SQL?'
      ],
      keywords: ['SQL', 'cutoff', 'eligible', 'select', 'latest', 'revision']
    },
    {
      project: 'Fund prediction',
      title: 'Why version the benchmark mapping?',
      body: "I need to reconstruct the comparison that was actually available at a particular historical date. A fund's benchmark association can change. If I join old observations to the current association, I can change the historical comparison without changing the original NAV series. Effective dates and versioned mappings make that relationship explicit.",
      terms: 'benchmark|effective mapping|historical revisions',
      role: 'choice',
      urls: [],
      variants: [
        'Why version the benchmark mapping?',
        'Could you answer this question: Why version the benchmark mapping?',
        'I would like to discuss this question: Why version the benchmark mapping?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How do you prevent leakage across training and test periods?',
      body: 'I group observations chronologically, fit preprocessing and choose the decision rule before the final evaluation. I remove training observations whose future twenty-day target crosses the next evaluation boundary. The feature cutoff and label horizon then play distinct roles in the split.',
      terms: 'preprocessing|target maturity|chronological split',
      role: 'validation',
      urls: [],
      variants: [
        'How do you prevent leakage across training and test periods?',
        'Could you answer this question: How do you prevent leakage across training and test periods?',
        'I would like to discuss this question: How do you prevent leakage across training and test periods?',
        'How would you prevent leakage across training and test periods?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How do you handle invalid or incomplete financial inputs?',
      body: 'I check that the fund and benchmark series align, that the values are finite and positive, and that enough observations exist for the requested statistic. If the checks fail I return the appropriate data status instead of a numerical risk score that looks usable.',
      terms: 'input validation|missing NAV|zero|quality status',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you handle invalid or incomplete financial inputs?',
        'Could you answer this question: How do you handle invalid or incomplete financial inputs?',
        'I would like to discuss this question: How do you handle invalid or incomplete financial inputs?',
        'How would you handle invalid or incomplete financial inputs?'
      ]
    },
    {
      project: 'Fund prediction',
      topic: 'extra-correct',
      title: 'How many additional correct fund classifications did the revised method imply?',
      body: 'I compared the approaches on 1,200 held-out observations. At the rounded accuracy rates of 51 and 59 percent, that corresponds to approximately 612 versus 708 correct classifications, or about 96 more. The rounded percentages make these implied counts approximate.',
      terms: 'accuracy|1200|612|708',
      role: 'results',
      urls: [],
      variants: [
        'How many additional correct fund classifications did the revised method imply?',
        'Could you answer this question: How many additional correct fund classifications did the revised method imply?',
        'I would like to discuss this question: How many additional correct fund classifications did the revised method imply?'
      ],
      keywords: ['count', 'correct', 'classifications', '96', '612', '708']
    },
    {
      project: 'Fund prediction',
      title: 'How did you connect the model to the reporting application?',
      body: 'I separated retrieval, feature computation and prediction from the application interface. The backend takes an authorized fund identifier, evaluation date and comparison settings, checks the request and data, then returns the indicators, prediction, model version and data status as a structured result.',
      terms: 'backend|API|authorization|model version',
      role: 'implementation',
      urls: [],
      variants: [
        'How did you connect the model to the reporting application?',
        'Could you answer this question: How did you connect the model to the reporting application?',
        'I would like to discuss this question: How did you connect the model to the reporting application?',
        'Could you explain how you connect the model to the reporting application?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'Which data structures fit the analytical workflow?',
      body: 'I use ordered arrays for calculations that depend on the trading sequence and keyed mappings for fund-to-benchmark relationships. A scan across m observations takes O(m), sorting unordered observations takes O(m log m), and a suitable hash lookup has expected constant-time cost. I check SQL join cardinality separately.',
      terms: 'hash lookup|sorted arrays|complexity|financial data',
      role: 'choice',
      urls: [],
      variants: [
        'Which data structures fit the analytical workflow?',
        'Could you answer this question: Which data structures fit the analytical workflow?',
        'I would like to discuss this question: Which data structures fit the analytical workflow?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How did you identify the cause of the reconciliation discrepancy?',
      body: 'I followed the request and confirmation identifiers through the local processing and position records. One confirmed redemption of 820,000 units appeared twice in the derived position. Multiplying the repeated deduction by RMB 1.126 produced the RMB 923,320 provisional valuation difference. The independently confirmed records supplied the expected position.',
      terms: 'timeout|retry|duplicate|820000|923320',
      role: 'motivation',
      urls: [],
      variants: [
        'How did you identify the cause of the reconciliation discrepancy?',
        'Could you answer this question: How did you identify the cause of the reconciliation discrepancy?',
        'I would like to discuss this question: How did you identify the cause of the reconciliation discrepancy?',
        'Could you explain how you identify the cause of the reconciliation discrepancy?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'Why do you treat a timeout as an uncertain outcome?',
      body: 'A timeout tells me that a reply failed to arrive in time. The other side could have completed the request and lost the reply. I keep the outcome unresolved until I can match the request to an authoritative confirmation. A retry must preserve the identity of the original effect.',
      terms: 'timeout|state machine|rejection',
      role: 'choice',
      urls: [],
      variants: [
        'Why do you treat a timeout as an uncertain outcome?',
        'Could you answer this question: Why do you treat a timeout as an uncertain outcome?',
        'I would like to discuss this question: Why do you treat a timeout as an uncertain outcome?',
        'Could you explain why you treat a timeout as an uncertain outcome?'
      ],
      keywords: ['ambiguous', 'outcome', 'timeout', 'retry', 'delayed', 'uncertain', 'response'],
      topic: 'timeout'
    },
    {
      project: 'Transaction reconciliation',
      title: 'How do you formulate the expected position mathematically?',
      body: 'I start with the opening units and add the signed quantities of each distinct valid confirmed effect through the cutoff. Subscriptions contribute positively and redemptions negatively. I subtract that reconstructed quantity from the reported position to obtain the discrepancy.',
      terms: 'position formula|signed delta|expected position',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you formulate the expected position mathematically?',
        'Could you answer this question: How do you formulate the expected position mathematically?',
        'I would like to discuss this question: How do you formulate the expected position mathematically?',
        'How would you formulate the expected position mathematically?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How did you test that retry safeguards preserve legitimate equal-sized transactions?',
      body: 'I use two confirmations with identical quantities and distinct effect identifiers. Both must change the balance. I then replay one identifier with the same contents and check that the balance stays put. Reusing it with different contents must produce a conflict. Together those cases distinguish legitimate repetition from duplicate delivery.',
      terms: 'duplicate effects|equal quantity|conflict|idempotency',
      role: 'validation',
      urls: [],
      variants: [
        'How did you test that retry safeguards preserve legitimate equal-sized transactions?',
        'Could you answer this question: How did you test that retry safeguards preserve legitimate equal-sized transactions?',
        'I would like to discuss this question: How did you test that retry safeguards preserve legitimate equal-sized transactions?',
        'Could you explain how you test that retry safeguards preserve legitimate equal-sized transactions?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'What happens if processing fails before the database transaction commits?',
      body: 'I keep the effect claim and the position update in the same local transaction. An exception before commit rolls back both, allowing the effect to be processed again without leaving a durable claim for a missing position update. Once committed, the stored identity prevents a matching replay from applying the delta twice.',
      terms: 'precommit exception|rollback|transaction',
      role: 'failure',
      urls: [],
      variants: [
        'What happens if processing fails before the database transaction commits?',
        'Could you answer this question: What happens if processing fails before the database transaction commits?',
        'I would like to discuss this question: What happens if processing fails before the database transaction commits?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'Why must a checkpoint advance with the data changes?',
      body: 'I want the checkpoint to identify the last item whose mutation is committed. If I advance it separately, an interruption can leave either a skipped item or an item that is applied again. I update both together and resume from the next stable identifier under the same input version.',
      terms: 'batch checkpoint|stable ID|input version',
      role: 'choice',
      urls: [],
      variants: [
        'Why must a checkpoint advance with the data changes?',
        'Could you answer this question: Why must a checkpoint advance with the data changes?',
        'I would like to discuss this question: Why must a checkpoint advance with the data changes?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How did you test batch recovery?',
      body: 'I interrupted the test at record two and checked that the committed checkpoint remained at record one. Resuming reached record three and produced 999,970 units. Running the same input again left that value unchanged, while a changed input version was rejected.',
      terms: 'batch|checkpoint|999970|interruption',
      role: 'validation',
      urls: [],
      variants: [
        'How did you test batch recovery?',
        'Could you answer this question: How did you test batch recovery?',
        'I would like to discuss this question: How did you test batch recovery?',
        'Could you explain how you test batch recovery?'
      ],
      keywords: ['batch', 'rollback', 'checkpoint', 'tests', 'recovery']
    },
    {
      project: 'Transaction reconciliation',
      title: 'How did you reproduce a lost update?',
      body: 'I let two workers read the same one-million-unit starting balance and independently calculate deductions of 200,000 and 300,000. Writing the two absolute balances produces either 700,000 or 800,000 depending on order. Using an atomic signed increment preserves both changes and gives the expected 500,000 units.',
      terms: 'lost update|concurrency|1000000|500000',
      role: 'failure',
      urls: [],
      variants: [
        'How did you reproduce a lost update?',
        'Could you answer this question: How did you reproduce a lost update?',
        'I would like to discuss this question: How did you reproduce a lost update?',
        'Could you explain how you reproduce a lost update?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How would you choose a reconciliation matching algorithm?',
      body: 'I can build a hash index over N derived records and traverse M confirmed records for expected O(M + N) time with O(N) extra space. If the data are already ordered or the workload favors sequential access, a sorted merge is attractive. I choose according to input ordering and memory cost.',
      terms: 'hash join|sorted merge|memory',
      role: 'choice',
      urls: [],
      variants: [
        'How would you choose a reconciliation matching algorithm?',
        'Could you answer this question: How would you choose a reconciliation matching algorithm?',
        'I would like to discuss this question: How would you choose a reconciliation matching algorithm?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'What do you do when reconciliation finds a discrepancy?',
      body: 'I retain the difference as an explicit exception associated with the account, fund, cutoff and relevant confirmations. I reconstruct the expected balance independently and compare it with the derived record, so the investigation can distinguish a repeated effect from an incomplete or inconsistent input.',
      terms: 'exception records|mismatch|reconciliation',
      role: 'implementation',
      urls: [],
      variants: [
        'What do you do when reconciliation finds a discrepancy?',
        'Could you answer this question: What do you do when reconciliation finds a discrepancy?',
        'I would like to discuss this question: What do you do when reconciliation finds a discrepancy?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How do you choose a batch size and coordinate concurrent workers?',
      body: 'A larger batch reduces the number of commits but increases the work a failure can force us to repeat. I’d measure both costs at several batch sizes. Only the current owner may advance a checkpoint, and the output and checkpoint must commit together against the same input version.',
      terms: 'batch size|commit cost|recovery work|lease',
      role: 'choice',
      urls: [],
      variants: [
        'How do you choose a batch size and coordinate concurrent workers?',
        'Could you answer this question: How do you choose a batch size and coordinate concurrent workers?',
        'I would like to discuss this question: How do you choose a batch size and coordinate concurrent workers?',
        'How would you choose a batch size and coordinate concurrent workers?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'What motivated your redemption-pressure signal?',
      body: 'I wanted to combine confirmed activity, market data and the monitored position into a measure that could help analysts prioritize reviews. A raw outflow amount has a different significance for a large position than for a small one, so I normalized the recent flow by the position at the beginning of the observation window.',
      terms: 'redemption pressure|monitoring|channel',
      role: 'motivation',
      urls: [],
      variants: [
        'What motivated your redemption-pressure signal?',
        'Could you answer this question: What motivated your redemption-pressure signal?',
        'I would like to discuss this question: What motivated your redemption-pressure signal?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'Why use net outflow rather than gross redemption?',
      body: 'A day with substantial redemptions can also have substantial subscriptions. To measure the change in the monitored position, I subtract confirmed subscriptions from confirmed redemptions on the same basis. I then divide five business days of net outflow by the opening position value.',
      terms: 'net outflow|subscription|redemption|five days',
      role: 'implementation',
      urls: [],
      variants: [
        'Why use net outflow rather than gross redemption?',
        'Could you answer this question: Why use net outflow rather than gross redemption?',
        'I would like to discuss this question: Why use net outflow rather than gross redemption?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How do you distinguish missing flow data from zero activity?',
      body: 'I treat a confirmed zero-flow day as a valid observation and missing data as an incomplete input. I also check that the opening position is positive and corresponds to the same fund, channel and window. That prevents missing observations or an undefined ratio from becoming a normal-looking low-pressure score.',
      terms: 'missing day|zero denominator|business day',
      role: 'choice',
      urls: [],
      variants: [
        'How do you distinguish missing flow data from zero activity?',
        'Could you answer this question: How do you distinguish missing flow data from zero activity?',
        'I would like to discuss this question: How do you distinguish missing flow data from zero activity?',
        'How would you distinguish missing flow data from zero activity?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How do you maintain a five-day sum efficiently?',
      body: 'I keep the latest five observations in a queue and maintain their total. When a new day arrives, I add its flow and subtract the expired one. The work per ordered observation is constant, with storage proportional to the five-day window.',
      terms: 'rolling aggregation|queue|running total',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you maintain a five-day sum efficiently?',
        'Could you answer this question: How do you maintain a five-day sum efficiently?',
        'I would like to discuss this question: How do you maintain a five-day sum efficiently?',
        'How would you maintain a five-day sum efficiently?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'Why hold the alert volume constant in your comparison?',
      body: 'I want to compare how the two methods allocate the same analyst review capacity. A classifier could find more positive events simply by raising more alerts, so I fix each method at 25 alerts. The comparison then shows whether the revised signal directs those reviews toward more actual events.',
      terms: 'equal alert budget|fairness|baseline',
      role: 'validation',
      urls: [],
      variants: [
        'Why hold the alert volume constant in your comparison?',
        'Could you answer this question: Why hold the alert volume constant in your comparison?',
        'I would like to discuss this question: Why hold the alert volume constant in your comparison?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How did the confusion matrix change after revising the warning method?',
      body: 'At 25 alerts per method, true positives rose from 8 to 14 and false positives fell from 17 to 11. Of the 20 positive observations, the revised method missed 6 instead of 12. True negatives rose from 363 to 369. That brings recall to 70% and precision to 56%.',
      terms: 'confusion matrix|true positives|false positives|recall|precision',
      role: 'results',
      urls: [],
      variants: [
        'How did the confusion matrix change after revising the warning method?',
        'Could you answer this question: How did the confusion matrix change after revising the warning method?',
        'I would like to discuss this question: How did the confusion matrix change after revising the warning method?'
      ],
      keywords: ['confusion', 'matrix', 'numbers']
    },
    {
      project: 'Redemption warning',
      title: 'How do you calculate the F1 score from your warning results?',
      body: 'I use twice the product of precision and recall divided by their sum. With precision 0.32 and recall 0.40, F1 is about 0.356. With precision 0.56 and recall 0.70, it rises to about 0.622. The harmonic mean captures how both measures change together.',
      terms: 'recall|precision|classification',
      role: 'results',
      urls: [],
      variants: [
        'How do you calculate the F1 score from your warning results?',
        'Could you answer this question: How do you calculate the F1 score from your warning results?',
        'I would like to discuss this question: How do you calculate the F1 score from your warning results?',
        'How would you calculate the F1 score from your warning results?'
      ],
      keywords: ['F1', 'harmonic', 'mean']
    },
    {
      project: 'Redemption warning',
      title: 'How do you use a redemption shock in scenario analysis?',
      body: 'I apply a hypothetical ten-percent redemption to the monitored RMB 210 million position to calculate an incremental outflow of RMB 21 million. I use that arithmetic to examine the effect of a specified shock alongside the observed rolling-flow signal.',
      terms: 'scenario analysis|10 percent|210 million',
      role: 'choice',
      urls: [],
      variants: [
        'How do you use a redemption shock in scenario analysis?',
        'Could you answer this question: How do you use a redemption shock in scenario analysis?',
        'I would like to discuss this question: How do you use a redemption shock in scenario analysis?',
        'How would you use a redemption shock in scenario analysis?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How do you define the target event for redemption prediction?',
      body: 'I sum the confirmed net outflows for the next five business days, normalize by the position at the current cutoff, and compare the result with a predefined event threshold. I keep that label definition separate from the score threshold used to decide which observations analysts review.',
      terms: 'label threshold|alert policy|future pressure',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you define the target event for redemption prediction?',
        'Could you answer this question: How do you define the target event for redemption prediction?',
        'I would like to discuss this question: How do you define the target event for redemption prediction?',
        'How would you define the target event for redemption prediction?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How would you standardize redemption intensity?',
      body: 'I subtract the historical mean intensity and divide by its standard deviation when that deviation is positive. I fit those quantities from information available at the cutoff, so a later period cannot influence the value computed for an earlier one.',
      terms: 'standardization|z score|normalization|leakage',
      role: 'implementation',
      urls: [],
      variants: [
        'How would you standardize redemption intensity?',
        'Could you answer this question: How would you standardize redemption intensity?',
        'I would like to discuss this question: How would you standardize redemption intensity?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How large was the observed redemption intensity in your motivating case?',
      body: 'I calculated the intensity by dividing RMB 16 million in five-business-day net outflows by the RMB 210 million monitored channel position. That yields about 7.6 percent of the position represented by the channel data.',
      terms: '16 million|210 million|intensity|7.6',
      role: 'results',
      urls: [],
      variants: [
        'How large was the observed redemption intensity in your motivating case?',
        'Could you answer this question: How large was the observed redemption intensity in your motivating case?',
        'I would like to discuss this question: How large was the observed redemption intensity in your motivating case?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'Why persist an assessment and its alert intent together?',
      body: 'I want each notification to correspond to a committed assessment. Inserting the assessment and its alert intent in one transaction prevents an interrupted calculation from leaving a notification for a result that never became durable. The delivery process can then retry a stable notification identity.',
      terms: 'outbox|alert|transaction|assessment',
      role: 'choice',
      urls: [],
      variants: [
        'Why persist an assessment and its alert intent together?',
        'Could you answer this question: Why persist an assessment and its alert intent together?',
        'I would like to discuss this question: Why persist an assessment and its alert intent together?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How do you stop an older assessment from replacing a newer one?',
      body: 'I compare revisions before advancing the current assessment pointer. When a newer revision becomes current, I suppress older pending alert intents in the same transaction. I also use the revision at the receiver to reject a notification that arrives after a newer one.',
      terms: 'stale revision|outbox|version ordering',
      role: 'failure',
      urls: [],
      variants: [
        'How do you stop an older assessment from replacing a newer one?',
        'Could you answer this question: How do you stop an older assessment from replacing a newer one?',
        'I would like to discuss this question: How do you stop an older assessment from replacing a newer one?',
        'How would you stop an older assessment from replacing a newer one?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How did you test the alert publication protocol?',
      body: 'I tested rollback during assessment insertion, repetition of a previously processed revision, and late arrival of an older revision. Revision three superseded the pending alert for revision two, and the test receiver rejected duplicates and stale versions.',
      terms: 'revision 3|revision 2|outbox|duplicate',
      role: 'validation',
      urls: [],
      variants: [
        'How did you test the alert publication protocol?',
        'Could you answer this question: How did you test the alert publication protocol?',
        'I would like to discuss this question: How did you test the alert publication protocol?',
        'Could you explain how you test the alert publication protocol?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How did you check the rolling-window arithmetic?',
      body: 'I compared each running total with an independently calculated sum on four test cases. I also supplied a zero opening base and checked that the intensity was marked unavailable, rather than being interpreted as zero pressure.',
      terms: 'rolling window|missing data|zero base',
      role: 'validation',
      urls: [],
      variants: [
        'How did you check the rolling-window arithmetic?',
        'Could you answer this question: How did you check the rolling-window arithmetic?',
        'I would like to discuss this question: How did you check the rolling-window arithmetic?',
        'Could you explain how you check the rolling-window arithmetic?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'What did the repeated processing messages tell you?',
      body: 'Of roughly 18,400 processing messages, 37 were repeats, about 0.20%. Those messages told me where to look. To establish whether a retry changed a position twice, I still had to match each delivery to the independently confirmed transaction and trace its effect on the balance.',
      terms: 'repeat messages|18400|delivery rate',
      role: 'results',
      urls: [],
      variants: [
        'What did the repeated processing messages tell you?',
        'Could you answer this question: What did the repeated processing messages tell you?',
        'I would like to discuss this question: What did the repeated processing messages tell you?'
      ],
      keywords: ['repeated', 'messages', '18400', '37', 'retries'],
      topic: 'repeats'
    },
    {
      project: 'Transaction reconciliation',
      title: 'How do you handle partial confirmations and corrections?',
      body: 'I construct the business-effect key according to the authoritative confirmation contract. If a single order can have multiple valid partial confirmations or corrections, each distinct effect must have its own identity. A repeated identity with different content enters exception handling instead of silently updating the balance.',
      terms: 'partial confirmations|corrections|effect key',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you handle partial confirmations and corrections?',
        'Could you answer this question: How do you handle partial confirmations and corrections?',
        'I would like to discuss this question: How do you handle partial confirmations and corrections?',
        'How would you handle partial confirmations and corrections?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'Why define the precision of financial values explicitly?',
      body: 'I want equality checks and reconciliation arithmetic to have consistent semantics. I use the defined decimal precision for quantities and values, and integer test inputs when isolating the transaction mechanism. That keeps a numeric representation issue from being confused with a duplicate-effect or concurrency error.',
      terms: 'decimal precision|financial quantities|integer tests',
      role: 'choice',
      urls: [],
      variants: [
        'Why define the precision of financial values explicitly?',
        'Could you answer this question: Why define the precision of financial values explicitly?',
        'I would like to discuss this question: Why define the precision of financial values explicitly?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'Which state do you repair after a discrepancy is identified?',
      body: 'I repair the derived reporting position. I begin with the opening balance, apply each independently confirmed effect once through the cutoff, and compare the result with the reported units. The original confirmations remain the basis for checking the repair.',
      terms: 'repair|projection|authoritative confirmation',
      role: 'choice',
      urls: [],
      variants: [
        'Which state do you repair after a discrepancy is identified?',
        'Could you answer this question: Which state do you repair after a discrepancy is identified?',
        'I would like to discuss this question: Which state do you repair after a discrepancy is identified?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What changed in your understanding during your initial algorithm studies?',
      body: 'I moved from asking whether a function returned the expected number to asking why its result should follow from the preconditions and the representation. Binary search exposed the importance of the candidate interval, containers made internal invariants visible, and graph algorithms led me to independent reference calculations.',
      terms: '2023|algorithms|logical correctness',
      role: 'reflection',
      urls: [],
      variants: [
        'What changed in your understanding during your initial algorithm studies?',
        'Could you answer this question: What changed in your understanding during your initial algorithm studies?',
        'I would like to discuss this question: What changed in your understanding during your initial algorithm studies?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did native programming change your mental model?',
      body: 'I began to see a computation as an execution with resources, lifetimes and failure paths. Buffer ownership, exception unwinding, processes, threads and TCP streams forced me to state contracts that a simple mathematical algorithm could leave implicit.',
      terms: '2024|C++|Java|native execution',
      role: 'reflection',
      urls: [],
      variants: [
        'How did native programming change your mental model?',
        'Could you answer this question: How did native programming change your mental model?',
        'I would like to discuss this question: How did native programming change your mental model?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did your focus evolve when you began designing storage systems?',
      body: 'I moved from the state of a single function or object to the relationship between persistent history and the current in-memory representation. The key decisions concerned write ordering, replay, checkpoint publication and synchronized access. Each was easier to reason about once I drew the intermediate states.',
      terms: '2025|persistence|concurrency|storage',
      role: 'reflection',
      urls: [],
      variants: [
        'How did your focus evolve when you began designing storage systems?',
        'Could you answer this question: How did your focus evolve when you began designing storage systems?',
        'I would like to discuss this question: How did your focus evolve when you began designing storage systems?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did your verification approach evolve as the projects matured?',
      body: 'I began by comparing algorithms with simpler reference calculations. A storage engine also needs tests that observe intermediate states. I can force an exception after a log append, check what a reader sees, and reopen the store to find out which update survived. I measure performance in a separate run.',
      terms: '2026|diagnostics|benchmarks|reproducibility',
      role: 'reflection',
      urls: [],
      variants: [
        'How did your verification approach evolve as the projects matured?',
        'Could you answer this question: How did your verification approach evolve as the projects matured?',
        'I would like to discuss this question: How did your verification approach evolve as the projects matured?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you implement linear search?',
      body: 'I examine the elements in their original order and stop at the first match. If no element matches, I return -1. The useful property is that the input can be unordered and the index still refers to the original sequence. In the worst case I inspect all n elements, using constant auxiliary storage.',
      terms: 'linear search|sequential search|first occurrence',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/searching.py'
      ],
      variants: [
        'How do you implement linear search?',
        'Could you answer this question: How do you implement linear search?',
        'I would like to discuss this question: How do you implement linear search?',
        'How would you implement linear search?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you reason about recursive binary search?',
      body: 'The recursive call carries the interval that could still contain the target. A midpoint comparison either finds a match or removes at least half the candidates. An empty interval ends the search. The recursion needs O(log n) comparisons and stack space, while an iterative loop can keep the same bounds in constant space.',
      terms: 'recursive binary search|divide and conquer|stack depth',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/searching.py'
      ],
      variants: [
        'How do you reason about recursive binary search?',
        'Could you answer this question: How do you reason about recursive binary search?',
        'I would like to discuss this question: How do you reason about recursive binary search?',
        'How would you reason about recursive binary search?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What does bubble sort teach you about early termination?',
      body: 'I use adjacent exchanges to move the largest remaining element toward the end of each pass. A pass with no swaps tells me that the sequence is already ordered, so I can finish early. The worst case still needs a quadratic number of comparisons. It is a small example of how an invariant can support both correctness and an optimization.',
      terms: 'bubble sort|adjacent swap|nearly sorted',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/sorting.py'],
      variants: [
        'What does bubble sort teach you about early termination?',
        'Could you answer this question: What does bubble sort teach you about early termination?',
        'I would like to discuss this question: What does bubble sort teach you about early termination?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How does selection sort establish a sorted prefix?',
      body: 'I locate the minimum of the remaining suffix and exchange it with the first unfilled position. Inductively, after each pass the prefix contains the smallest elements in order. The algorithm uses a quadratic number of comparisons even when the input is sorted, and exchanging distant elements can change the relative order of equal keys.',
      terms: 'selection sort|suffix minimum|stability',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/sorting.py'],
      variants: [
        'How does selection sort establish a sorted prefix?',
        'Could you answer this question: How does selection sort establish a sorted prefix?',
        'I would like to discuss this question: How does selection sort establish a sorted prefix?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why is insertion sort useful for nearly sorted input?',
      body: 'I maintain a sorted prefix and shift only those elements greater than the new value. The work depends on how far that value must move, so a nearly sorted sequence can require much less movement than a reversed one. Using a strict greater-than comparison also preserves the original order of equal elements.',
      terms: 'insertion sort|stable sorting|inversions',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/sorting.py'],
      variants: [
        'Why is insertion sort useful for nearly sorted input?',
        'Could you answer this question: Why is insertion sort useful for nearly sorted input?',
        'I would like to discuss this question: Why is insertion sort useful for nearly sorted input?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you derive the running time of merge sort?',
      body: 'I divide the sequence into two halves and merge the ordered results by comparing their first unconsumed elements. The merge costs linear time, so T(n) = 2T(n/2) + O(n), giving O(n log n). When two values compare equal I take the left value first. This preserves stability. The implementation allocates additional lists.',
      terms: 'merge sort|recurrence|merge stability',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/sorting.py'],
      variants: [
        'How do you derive the running time of merge sort?',
        'Could you answer this question: How do you derive the running time of merge sort?',
        'I would like to discuss this question: How do you derive the running time of merge sort?',
        'How would you derive the running time of merge sort?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why does your quicksort reject NaN and unordered values?',
      body: 'Quicksort assumes each item belongs to exactly one partition. With NaN, comparisons for less than, equal to, and greater than a pivot can all be false. An element could disappear from the result. I reject unordered values even in a one-element input so the rule applies consistently.',
      terms: 'quicksort|NaN|total order|pivot',
      role: 'failure',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/sorting.py'],
      variants: [
        'Why does your quicksort reject NaN and unordered values?',
        'Could you answer this question: Why does your quicksort reject NaN and unordered values?',
        'I would like to discuss this question: Why does your quicksort reject NaN and unordered values?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What determines the performance of your quicksort?',
      body: 'I choose the middle element as a pivot and partition into three new lists. Equal elements are collected together, so repeated equal keys need not be recursively partitioned. Balanced partitions give logarithmic recursion depth and O(n log n) work. Highly uneven partitions lead to quadratic work. The function returns a new list, keeping the input intact.',
      terms: 'quicksort|pivot selection|partition|worst case',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/sorting.py'],
      variants: [
        'What determines the performance of your quicksort?',
        'Could you answer this question: What determines the performance of your quicksort?',
        'I would like to discuss this question: What determines the performance of your quicksort?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you establish a terminating recursive factorial?',
      body: 'For a nonnegative integer, each recursive call decreases the argument by one until it reaches zero or one. Both base cases return one. That gives a termination argument and O(n) stack depth, so a sufficiently large input can still exceed the available call stack. I reject negative arguments at entry.',
      terms: 'factorial|recursion|base case',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/recursion.py'
      ],
      variants: [
        'How do you establish a terminating recursive factorial?',
        'Could you answer this question: How do you establish a terminating recursive factorial?',
        'I would like to discuss this question: How do you establish a terminating recursive factorial?',
        'How would you establish a terminating recursive factorial?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you derive the divide-and-conquer maximum subarray algorithm?',
      body: 'A maximum nonempty subarray lies wholly to the left of the midpoint, wholly to the right, or across it. For the crossing case, I combine the best left suffix with the best right prefix. Two recursive calls and a linear scan give O(n log n) time. Starting the scan at negative infinity also covers an all-negative array.',
      terms: 'maximum subarray|divide and conquer|all negative',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/recursion.py'
      ],
      variants: [
        'How do you derive the divide-and-conquer maximum subarray algorithm?',
        'Could you answer this question: How do you derive the divide-and-conquer maximum subarray algorithm?',
        'I would like to discuss this question: How do you derive the divide-and-conquer maximum subarray algorithm?',
        'How would you derive the divide-and-conquer maximum subarray algorithm?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why do you use dynamic programming for minimum coin change?',
      body: 'I treat the minimum count for each amount as a subproblem. A solution for amount x ending in coin c has cost one plus the best solution for x-c. Trying every positive denomination gives the recurrence, starting at zero coins for amount zero. Greedy selection can fail, for example with coins 1, 3 and 4 and amount 6. Dynamic programming finds two 3s rather than 4+1+1.',
      terms: 'coin change|dynamic programming|greedy counterexample',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/optimization.py'
      ],
      variants: [
        'Why do you use dynamic programming for minimum coin change?',
        'Could you answer this question: Why do you use dynamic programming for minimum coin change?',
        'I would like to discuss this question: Why do you use dynamic programming for minimum coin change?',
        'Could you explain why you use dynamic programming for minimum coin change?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What are the edge cases and costs of your coin-change implementation?',
      body: 'I materialize the denominations once so an iterator can be reused at every step. I ignore nonpositive coins, initialize unavailable amounts to infinity and return -1 for a negative or unreachable amount. For amount A and m denominations the table costs O(Am) time and O(A) storage. That cost depends on the numerical amount, rather than only the number of digits needed to represent it.',
      terms: 'coin change|unreachable|generator|complexity',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/optimization.py'
      ],
      variants: [
        'What are the edge cases and costs of your coin-change implementation?',
        'Could you answer this question: What are the edge cases and costs of your coin-change implementation?',
        'I would like to discuss this question: What are the edge cases and costs of your coin-change implementation?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why does the earliest-finishing activity rule work?',
      body: 'I choose the compatible interval with the earliest finish time. In an optimal schedule, I can exchange its first activity for this one without reducing the time available for the remaining activities. Repeating the argument establishes the greedy rule for maximum-cardinality compatible intervals. Sorting by finish time costs O(n log n), followed by a linear scan.',
      terms: 'activity selection|earliest finish|exchange argument',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/optimization.py'
      ],
      variants: [
        'Why does the earliest-finishing activity rule work?',
        'Could you answer this question: Why does the earliest-finishing activity rule work?',
        'I would like to discuss this question: Why does the earliest-finishing activity rule work?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why use a dynamic list for a stack?',
      body: 'A stack needs access to its most recent entry. Appending and popping at the end of a dynamic list give me that order without shifting earlier elements. Push takes amortized constant time. An empty pop or peek raises IndexError.',
      terms: 'stack|LIFO|push|peek',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/stack.py'],
      variants: [
        'Why use a dynamic list for a stack?',
        'Could you answer this question: Why use a dynamic list for a stack?',
        'I would like to discuss this question: Why use a dynamic list for a stack?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why use a deque rather than a list for a FIFO queue?',
      body: 'I want removal from the front without moving all the remaining entries. A deque gives constant-time operations at its ends, so enqueue and dequeue have the expected FIFO costs. I also expose empty removal as an explicit error rather than returning an ambiguous element.',
      terms: 'queue|FIFO|deque|front shifting',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/queue.py'],
      variants: [
        'Why use a deque rather than a list for a FIFO queue?',
        'Could you answer this question: Why use a deque rather than a list for a FIFO queue?',
        'I would like to discuss this question: Why use a deque rather than a list for a FIFO queue?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What operations distinguish a deque from a queue?',
      body: 'I allow insertion and removal at either end of a deque. That is useful when a workload needs both FIFO and LIFO behavior without a separate representation. I use the standard block-linked deque to obtain constant-time end operations, and test empty removals and mixed operation sequences.',
      terms: 'deque|double ended queue|both ends',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/deque.py'],
      variants: [
        'What operations distinguish a deque from a queue?',
        'Could you answer this question: What operations distinguish a deque from a queue?',
        'I would like to discuss this question: What operations distinguish a deque from a queue?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you maintain a singly linked list when removing an element?',
      body: "I search for the first matching node while remembering its predecessor. Removal changes the predecessor's link or the head, and removing the final node requires updating the tail. Those cases matter because append depends on a valid tail pointer. The search is linear, while prepend and append use constant-time link changes.",
      terms: 'singly linked list|head|tail|remove',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/singly_linked_list.py'
      ],
      variants: [
        'How do you maintain a singly linked list when removing an element?',
        'Could you answer this question: How do you maintain a singly linked list when removing an element?',
        'I would like to discuss this question: How do you maintain a singly linked list when removing an element?',
        'How would you maintain a singly linked list when removing an element?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why maintain both forward and backward pointers?',
      body: "I keep both links so the representation explicitly describes adjacency in each direction. When removing the head, I clear the new head's previous link and update the tail if the list becomes empty. Correct link relationships are as important as the returned value, because a stale link can affect later operations.",
      terms: 'doubly linked list|prev|pop left',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/doubly_linked_list.py'
      ],
      variants: [
        'Why maintain both forward and backward pointers?',
        'Could you answer this question: Why maintain both forward and backward pointers?',
        'I would like to discuss this question: Why maintain both forward and backward pointers?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why use iterative traversal in your binary search tree?',
      body: "I cannot assume that insertion order produces a balanced tree. An ascending sequence can produce a chain of height n. An explicit traversal stack avoids tying the admissible tree height to Python's recursion limit. Search and insertion still depend on height, which is the reason I study AVL balancing separately.",
      terms: 'binary search tree|skewed tree|recursion depth',
      role: 'failure',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/binary_search_tree.py'
      ],
      variants: [
        'Why use iterative traversal in your binary search tree?',
        'Could you answer this question: Why use iterative traversal in your binary search tree?',
        'I would like to discuss this question: Why use iterative traversal in your binary search tree?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do rotations preserve AVL search ordering?',
      body: 'Consider a right rotation at a node with a left child. The child moves up, and the child’s right subtree becomes the old root’s left subtree. All those keys lie between the two nodes, so the in-order sequence stays the same. I recompute heights from the bottom up and check balance after each rotation.',
      terms: 'AVL rotation|balance factor|height invariant',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/avl_tree.py'],
      variants: [
        'How do rotations preserve AVL search ordering?',
        'Could you answer this question: How do rotations preserve AVL search ordering?',
        'I would like to discuss this question: How do rotations preserve AVL search ordering?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why choose a load-factor threshold for hash-table resizing?',
      body: 'I use separate chains to store keys that share a bucket. As the number of keys grows relative to the bucket count, lookup work can grow too. The implementation grows the bucket array above a load factor of 0.75 and rehashes the entries before replacing the old array. Stable, well-distributed hashing gives expected constant-time lookup. Colliding keys still have to be compared.',
      terms: 'hash table|load factor|separate chaining|collision',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/hash_table.py'
      ],
      variants: [
        'Why choose a load-factor threshold for hash-table resizing?',
        'Could you answer this question: Why choose a load-factor threshold for hash-table resizing?',
        'I would like to discuss this question: Why choose a load-factor threshold for hash-table resizing?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How does your graph representation handle unusual edges?',
      body: 'I store neighbors in adjacency lists so parallel edges remain distinguishable. For an undirected graph I add both directions, including two incidences for a self-loop. I check that the endpoint labels are hashable before mutating the adjacency mapping. This keeps invalid endpoint types from leaving a partially added edge.',
      terms: 'graph|hashability|self loop|parallel edges',
      role: 'failure',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/graph.py'],
      variants: [
        'How does your graph representation handle unusual edges?',
        'Could you answer this question: How does your graph representation handle unusual edges?',
        'I would like to discuss this question: How does your graph representation handle unusual edges?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you derive the practical cost of disjoint-set operations?',
      body: 'I store a forest of parent pointers. Find follows a path to its root and compresses it. Union connects roots by rank to avoid unnecessary depth. The two mechanisms give a nearly constant amortized cost, expressed using the inverse Ackermann function. I use this representation to determine whether a candidate Kruskal edge connects previously separate components.',
      terms: 'union find|path compression|rank|amortized',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/union_find.py'
      ],
      variants: [
        'How do you derive the practical cost of disjoint-set operations?',
        'Could you answer this question: How do you derive the practical cost of disjoint-set operations?',
        'I would like to discuss this question: How do you derive the practical cost of disjoint-set operations?',
        'How would you derive the practical cost of disjoint-set operations?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why represent a heap as an array?',
      body: 'I use parent and child indices to encode a complete binary tree without per-node pointers. A push follows an upward path and a pop follows a downward path, each of logarithmic length. Computing those paths before moving elements is especially useful when element comparisons can raise an exception.',
      terms: 'min heap|priority queue|array representation',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_structures/min_heap.py'],
      variants: [
        'Why represent a heap as an array?',
        'Could you answer this question: Why represent a heap as an array?',
        'I would like to discuss this question: Why represent a heap as an array?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you allocate an integer array without overflowing its byte count?',
      body: 'Before multiplying, I check that the count is at most SIZE_MAX divided by the size of one integer. That prevents the byte count from wrapping. I handle a zero count and allocation failure explicitly. On success the caller owns the buffer and must release it with free.',
      terms: 'allocation size|range alloc|size_t|malloc',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/c/src/02_dynamic_buffer.c'],
      variants: [
        'How do you allocate an integer array without overflowing its byte count?',
        'Could you answer this question: How do you allocate an integer array without overflowing its byte count?',
        'I would like to discuss this question: How do you allocate an integer array without overflowing its byte count?',
        'How would you allocate an integer array without overflowing its byte count?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What is the ownership contract of your heap-copy function?',
      body: 'I allocate a separate buffer and copy the source elements, so the resulting array has its own lifetime. I reject invalid input, zero count and an overflowing allocation size, and return a null pointer on allocation failure. The caller retains ownership of the original buffer and takes responsibility for freeing the new one.',
      terms: 'heap copy|deep copy|buffer ownership',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/c/src/06_heap_copy.c'],
      variants: [
        'What is the ownership contract of your heap-copy function?',
        'Could you answer this question: What is the ownership contract of your heap-copy function?',
        'I would like to discuss this question: What is the ownership contract of your heap-copy function?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you handle aliasing in a pointer-based swap?',
      body: 'If either pointer is null or both refer to the same integer, the function returns immediately. For distinct, valid objects, a temporary holds the first value while I make the two assignments. The caller is responsible for synchronizing concurrent access to those objects.',
      terms: 'pointer swap|aliasing|null pointer',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/c/src/04_swap_pointers.c'],
      variants: [
        'How do you handle aliasing in a pointer-based swap?',
        'Could you answer this question: How do you handle aliasing in a pointer-based swap?',
        'I would like to discuss this question: How do you handle aliasing in a pointer-based swap?',
        'How would you handle aliasing in a pointer-based swap?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you define the result of an empty integer range?',
      body: 'I use INT_MAX as the initial minimum and INT_MIN as the initial maximum. Each traversal updates the appropriate extremum, so the empty range returns the corresponding sentinel. I keep the length and readable-buffer contract explicit so the caller can distinguish an empty range from a genuine boundary value.',
      terms: 'array min|array max|empty range',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/c/src/01_array_stats.c'],
      variants: [
        'How do you define the result of an empty integer range?',
        'Could you answer this question: How do you define the result of an empty integer range?',
        'I would like to discuss this question: How do you define the result of an empty integer range?',
        'How would you define the result of an empty integer range?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you distinguish an invalid numeric file from an I/O error?',
      body: 'I check whether the file opened and whether reading succeeded before accepting a result. A token such as 17x fails the syntax check, while a valid integer can still make the sum overflow. These failures produce a nonzero status and release the resources acquired along the way.',
      terms: 'file cli|integer parsing|sum overflow|exit status',
      role: 'failure',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/c/src/05_file_cli_sum.c'],
      variants: [
        'How do you distinguish an invalid numeric file from an I/O error?',
        'Could you answer this question: How do you distinguish an invalid numeric file from an I/O error?',
        'I would like to discuss this question: How do you distinguish an invalid numeric file from an I/O error?',
        'How would you distinguish an invalid numeric file from an I/O error?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you define the mean of an integer vector?',
      body: 'I accumulate the values and divide by their count using a floating-point result. I reject an empty vector because there is no denominator with which to define its arithmetic mean. The operation is a single linear traversal, with the result independent of the order of the input values up to numerical representation effects.',
      terms: 'mean|vector statistics|empty input',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/src/01_vector_stats.cpp'],
      variants: [
        'How do you define the mean of an integer vector?',
        'Could you answer this question: How do you define the mean of an integer vector?',
        'I would like to discuss this question: How do you define the mean of an integer vector?',
        'How would you define the mean of an integer vector?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you enforce the balance invariant in your C++ example?',
      body: 'I treat a balance operation as a state transition. Before changing the balance I validate the amount, including negative and nonfinite inputs, and check that a deposit does not overflow. That keeps invalid arithmetic from publishing a new account state. The example gives me a small object on which to reason about valid transitions and rejected operations.',
      terms: 'bank account|finite|deposit overflow',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/src/03_bank_account.cpp'],
      variants: [
        'How do you enforce the balance invariant in your C++ example?',
        'Could you answer this question: How do you enforce the balance invariant in your C++ example?',
        'I would like to discuss this question: How do you enforce the balance invariant in your C++ example?',
        'How would you enforce the balance invariant in your C++ example?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you count word frequencies efficiently?',
      body: 'I use a mapping from token to count and update it once per occurrence. The expected number of map operations is linear in the number of tokens under suitable hashing, with hashing work depending on token length. I keep the count as size_t and let allocation errors propagate instead of pretending that a partial result is complete.',
      terms: 'word frequency|unordered map|hashing',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/src/04_word_frequency.cpp'],
      variants: [
        'How do you count word frequencies efficiently?',
        'Could you answer this question: How do you count word frequencies efficiently?',
        'I would like to discuss this question: How do you count word frequencies efficiently?',
        'How would you count word frequencies efficiently?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why use unique_ptr to own a binary tree?',
      body: 'I make each node own its children exclusively. When an owning pointer is destroyed, its subtree is cleaned up through the same ownership structure, without a separate manual deletion pass. A recursive sum visits n nodes and needs stack space proportional to the tree height. This connects the abstract tree with native object lifetime.',
      terms: 'unique_ptr|binary tree|tree lifetime',
      role: 'choice',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/src/05_smart_pointer_tree.cpp'
      ],
      variants: [
        'Why use unique_ptr to own a binary tree?',
        'Could you answer this question: Why use unique_ptr to own a binary tree?',
        'I would like to discuss this question: Why use unique_ptr to own a binary tree?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What contract do you require for a generic clamp operation?',
      body: 'I require ordered inputs and a lower bound no greater than the upper bound. A value below the interval maps to the lower bound, one above it maps to the upper bound, and a value inside it stays unchanged. Reversed bounds raise an error. The number of comparisons is constant.',
      terms: 'template clamp|generic programming|bounds',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/cpp/include/template_clamp.hpp'],
      variants: [
        'What contract do you require for a generic clamp operation?',
        'Could you answer this question: What contract do you require for a generic clamp operation?',
        'I would like to discuss this question: What contract do you require for a generic clamp operation?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why compile native implementations separately from tests?',
      body: 'I want the test executable to use the same public interface as any other caller. The headers specify the function signatures and ownership contracts, while the C and C++ implementations are compiled into separate static libraries. Linking the tests against those libraries catches integration errors that an isolated example could miss.',
      terms: 'CMake static library|translation unit|header|ABI',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/api-reference.md'],
      variants: [
        'Why compile native implementations separately from tests?',
        'Could you answer this question: Why compile native implementations separately from tests?',
        'I would like to discuss this question: Why compile native implementations separately from tests?'
      ],
      keywords: ['separate', 'test', 'compilation']
    },
    {
      project: 'CircuitToKernel',
      title: 'What does unlinking an open file demonstrate?',
      body: 'I distinguish a filesystem name from the kernel object referenced by an open descriptor. The file-descriptor exercise creates a unique temporary file, unlinks its pathname while it is open and continues working through the descriptor. The object remains usable through that reference until the descriptor is closed. This is a concrete example of ownership at the operating-system boundary.',
      terms: 'file descriptor|unlink|kernel object',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/file_descriptor_lab.c'],
      variants: [
        'What does unlinking an open file demonstrate?',
        'Could you answer this question: What does unlinking an open file demonstrate?',
        'I would like to discuss this question: What does unlinking an open file demonstrate?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you verify a child process completed correctly?',
      body: 'I check the result of fork to distinguish the parent, child and failure paths. The parent waits for the child and inspects the termination status rather than assuming that a returned process ID means the operation succeeded. This gives the process lifecycle an observable completion condition.',
      terms: 'fork|waitpid|child exit|process',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/fork_wait_lab.c'],
      variants: [
        'How do you verify a child process completed correctly?',
        'Could you answer this question: How do you verify a child process completed correctly?',
        'I would like to discuss this question: How do you verify a child process completed correctly?',
        'How would you verify a child process completed correctly?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why does a shared counter require synchronization?',
      body: 'An increment reads a value, computes its successor, and writes it back. Two unsynchronized threads modifying an ordinary C counter introduce a data race. I protect the whole increment with a mutex, join the threads, and compare the count with the number of completed increments.',
      terms: 'pthread mutex|lost increment|data race',
      role: 'failure',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/os-lab/thread_mutex_lab.c'],
      variants: [
        'Why does a shared counter require synchronization?',
        'Could you answer this question: Why does a shared counter require synchronization?',
        'I would like to discuss this question: Why does a shared counter require synchronization?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why study byte order before implementing storage formats?',
      body: 'I want to distinguish an integer value from the sequence of bytes used to encode it. A reader on a different architecture must reconstruct the same value rather than interpret native memory layout implicitly. This is why a file format should state its byte order and field widths. The connection becomes practical when I design persistent record encoders.',
      terms: 'endianness|bytes|representation',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/systems/endian_lab.c'],
      variants: [
        'Why study byte order before implementing storage formats?',
        'Could you answer this question: Why study byte order before implementing storage formats?',
        'I would like to discuss this question: Why study byte order before implementing storage formats?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What does the locality experiment teach you about algorithms?',
      body: 'I compare access patterns that do similar logical work but interact differently with the memory hierarchy. Contiguous traversal can exploit spatial locality, whereas scattered accesses can incur additional cache misses. The exercise reminds me that an asymptotic operation count and observed execution time answer different questions about a representation.',
      terms: 'cache locality|sequential access|memory hierarchy',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/systems/cache_locality_lab.c'],
      variants: [
        'What does the locality experiment teach you about algorithms?',
        'Could you answer this question: What does the locality experiment teach you about algorithms?',
        'I would like to discuss this question: What does the locality experiment teach you about algorithms?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why examine compiler output and a calling convention?',
      body: 'I use the assembly examples to connect a source-level function with registers, stack layout and machine instructions. When I link a native function with an assembly routine, argument passing and return values must agree with the calling convention. It helps me reason about what the compiler translates and what the execution environment supplies.',
      terms: 'assembly|calling convention|registers|ABI',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/assembly/README.md'],
      variants: [
        'Why examine compiler output and a calling convention?',
        'Could you answer this question: Why examine compiler output and a calling convention?',
        'I would like to discuss this question: Why examine compiler output and a calling convention?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you compare UDP and TCP in the networking exercises?',
      body: 'UDP preserves datagram boundaries. TCP delivers an ordered stream, so a single read may contain part of a command or several commands. I use an explicit delimiter for TCP and test that different ways of splitting the same stream produce the same requests.',
      terms: 'UDP|TCP|datagram|byte stream',
      role: 'choice',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/networking/tcp_framing_lab.py'],
      variants: [
        'How do you compare UDP and TCP in the networking exercises?',
        'Could you answer this question: How do you compare UDP and TCP in the networking exercises?',
        'I would like to discuss this question: How do you compare UDP and TCP in the networking exercises?',
        'How would you compare UDP and TCP in the networking exercises?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What does the HTTP request exercise add to socket programming?',
      body: 'I use an application protocol to turn a connected stream into a structured request and response. The method, path, headers and body have their own meaning beyond the bytes transmitted by the socket. It connects transport behavior with application-level framing and gives me a concrete way to inspect the data sent over a connection.',
      terms: 'HTTP|request|socket|headers',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/networking/http_request_lab.py'],
      variants: [
        'What does the HTTP request exercise add to socket programming?',
        'Could you answer this question: What does the HTTP request exercise add to socket programming?',
        'I would like to discuss this question: What does the HTTP request exercise add to socket programming?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why include name resolution in the networking exercises?',
      body: 'I want to separate naming a service from connecting to an address. Resolving a name produces address information that the client can use to establish communication. This distinction is important when diagnosing whether a failure is in lookup, connection establishment or application processing.',
      terms: 'DNS|name resolution|address',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/networking/dns_lookup.py'],
      variants: [
        'Why include name resolution in the networking exercises?',
        'Could you answer this question: Why include name resolution in the networking exercises?',
        'I would like to discuss this question: Why include name resolution in the networking exercises?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How does discrete mathematics inform your programming work?',
      body: 'I use sets to describe which transaction identities have already been applied. Induction lets me show that processing one more message preserves the rule that each confirmed effect contributes once. In a graph, the same kind of argument explains why joining two different components reduces their count by one.',
      terms: 'discrete mathematics|relations|sets|modular inverse',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/discrete-math/discrete_lab.py'],
      variants: [
        'How does discrete mathematics inform your programming work?',
        'Could you answer this question: How does discrete mathematics inform your programming work?',
        'I would like to discuss this question: How does discrete mathematics inform your programming work?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'What verification results did you obtain for CircuitToKernel?',
      body: 'The Python suite passed 204 tests. All seven native and Java CTest targets passed in both Debug and Release. The Python comparisons check algorithm results against independent references, while the compiled tests exercise the interfaces that connect each implementation to its callers.',
      terms: '204 python tests|7 CTest targets|debug release',
      role: 'results',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/docs/verification-results.md'],
      variants: [
        'What verification results did you obtain for CircuitToKernel?',
        'Could you answer this question: What verification results did you obtain for CircuitToKernel?',
        'I would like to discuss this question: What verification results did you obtain for CircuitToKernel?'
      ],
      keywords: ['CircuitToKernel', 'verification', 'test', 'results', 'counts'],
      topic: 'kernel-tests'
    },
    {
      project: 'VoltStore',
      title: 'How is a mutation represented in your write-ahead log?',
      body: 'I use a little-endian binary record with a magic value, version, operation code, reserved byte, key and value lengths, and absolute expiry time. I append the key and value bytes and a CRC32 over the preceding record bytes. The framing lets recovery find complete records, and the checksum helps distinguish a damaged record from a valid mutation.',
      terms: 'WAL header|VLT1|CRC32|little endian',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/storage-format.md'],
      variants: [
        'How is a mutation represented in your write-ahead log?',
        'Could you answer this question: How is a mutation represented in your write-ahead log?',
        'I would like to discuss this question: How is a mutation represented in your write-ahead log?'
      ]
    },
    {
      project: 'VoltStore',
      topic: 'crc',
      title: 'Why use CRC32 for persistent records?',
      body: 'CRC32 gives the replay code an inexpensive check for accidental changes in the record header or payload. A mismatch is a reason to stop. Even a matching CRC cannot establish who wrote the record, so authenticating the writer would require a separate mechanism.',
      terms: 'CRC32|corruption|checksum|authentication',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/storage-format.md'],
      variants: [
        'Why use CRC32 for persistent records?',
        'Could you answer this question: Why use CRC32 for persistent records?',
        'I would like to discuss this question: Why use CRC32 for persistent records?'
      ],
      keywords: ['CRC32', 'checksum', 'integrity', 'accidental', 'corruption']
    },
    {
      project: 'VoltStore',
      topic: 'checkpoint-format',
      title: 'How do you represent a checkpoint on disk?',
      body: 'I encode a snapshot with a format identifier and an entry count, followed by each key, value and expiry with explicit lengths and a checksum. On reading I validate the expected number of entries and the end of the file. The reader can therefore reconstruct the index from a defined byte representation instead of relying on the memory layout of C++ objects.',
      terms: 'snapshot format|VLTSNP1|count|checksum',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/storage-format.md'],
      variants: [
        'How do you represent a checkpoint on disk?',
        'Could you answer this question: How do you represent a checkpoint on disk?',
        'I would like to discuss this question: How do you represent a checkpoint on disk?',
        'How would you represent a checkpoint on disk?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why validate record lengths before allocating memory?',
      body: "I treat the lengths stored on disk as data that may be corrupt. Before allocating a key or value buffer, I check the file decoder's field ceiling of 16 MiB and the remaining record structure. A malformed length should produce a controlled integrity error rather than an excessive allocation or an out-of-bounds read.",
      terms: 'decoder|length field|allocation limit|16 MiB',
      role: 'failure',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/storage-format.md'],
      variants: [
        'Why validate record lengths before allocating memory?',
        'Could you answer this question: Why validate record lengths before allocating memory?',
        'I would like to discuss this question: Why validate record lengths before allocating memory?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why do the API and TCP protocol have different input limits?',
      body: 'I limit the engine key to 1024 bytes, while the TCP parser also limits the entire request line to 64 KiB. A command line includes its operation, key, expiry and value, so its size is a separate resource constraint. The file decoder applies its own field validation when reconstructing persistent data.',
      terms: 'key limit|protocol|1024 bytes|64 KiB',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/protocol.md'],
      variants: [
        'Why do the API and TCP protocol have different input limits?',
        'Could you answer this question: Why do the API and TCP protocol have different input limits?',
        'I would like to discuss this question: Why do the API and TCP protocol have different input limits?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How do you represent an absent value through the engine API?',
      body: 'I return an optional string for GET, so an absent key and a present empty value can be represented separately. The TCP protocol expresses absence as NOT_FOUND and includes a byte count for a present value. EXISTS exposes membership directly. This keeps the data representation distinct from the command response.',
      terms: 'GET|EXISTS|optional string|missing key',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/api-reference.md'],
      variants: [
        'How do you represent an absent value through the engine API?',
        'Could you answer this question: How do you represent an absent value through the engine API?',
        'I would like to discuss this question: How do you represent an absent value through the engine API?',
        'How would you represent an absent value through the engine API?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How do you derive the prefix-scan space and time costs?',
      body: 'I traverse the n keys and retain at most k matching candidates in a bounded heap, then order the retained results for output. Maintaining that set costs O(n log(k + 1)), followed by O(k log(k + 1)) for ordering, with O(k) auxiliary entries. This avoids copying and sorting every matching key when the caller needs only a small prefix result.',
      terms: 'SCAN limit|priority queue|lexicographic order',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md'],
      variants: [
        'How do you derive the prefix-scan space and time costs?',
        'Could you answer this question: How do you derive the prefix-scan space and time costs?',
        'I would like to discuss this question: How do you derive the prefix-scan space and time costs?',
        'How would you derive the prefix-scan space and time costs?'
      ],
      keywords: ['prefix', 'scan', 'complexity', 'cost', 'runtime', 'space'],
      topic: 'scan'
    },
    {
      project: 'VoltStore',
      title: 'How do you preserve the meaning of values in SCAN output?',
      body: 'I use a tab to separate a key from its value and escape tabs, backslashes, line endings and other control characters within the value. The reader splits on the first tab and then decodes escapes. This avoids confusing a character in a stored value with a record separator in the response.',
      terms: 'SCAN escaping|backslash|tabs|control characters',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/protocol.md'],
      variants: [
        'How do you preserve the meaning of values in SCAN output?',
        'Could you answer this question: How do you preserve the meaning of values in SCAN output?',
        'I would like to discuss this question: How do you preserve the meaning of values in SCAN output?',
        'How would you preserve the meaning of values in SCAN output?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How do you separate operational commands from storage mutations?',
      body: 'PUT and DELETE change the logical contents of the store. GET, EXISTS, and SCAN inspect them. PING checks responsiveness, STATS returns counters, and QUIT ends the connection. SNAPSHOT changes how the current state is stored on disk while preserving the logical mapping.',
      terms: 'PING|QUIT|SNAPSHOT|STATS|command protocol',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/protocol.md'],
      variants: [
        'How do you separate operational commands from storage mutations?',
        'Could you answer this question: How do you separate operational commands from storage mutations?',
        'I would like to discuss this question: How do you separate operational commands from storage mutations?',
        'How would you separate operational commands from storage mutations?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why does VoltStore bind to loopback by default?',
      body: 'I built the TCP interface to exercise local client-server behavior, framing and concurrent execution. Binding to the IPv4 loopback address matches that workload and avoids making a local storage experiment reachable over the network by default. If I were designing a remotely accessible service, I would introduce authentication, encrypted transport and authorization at the interface.',
      terms: 'trusted local|loopback|network security|TLS',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/protocol.md'],
      variants: [
        'Why does VoltStore bind to loopback by default?',
        'Could you answer this question: Why does VoltStore bind to loopback by default?',
        'I would like to discuss this question: Why does VoltStore bind to loopback by default?'
      ]
    },
    {
      project: 'VoltStore',
      topic: 'snapshot-create',
      title: 'How do you handle a failure to create the temporary snapshot?',
      body: 'I leave the previous checkpoint and WAL in place until the replacement is successfully created and published. A failure opening the temporary file propagates an error without discarding the previous recovery baseline. This is why I treat checkpoint creation as a sequence of state transitions rather than as an in-place overwrite.',
      terms: 'snapshot temporary file|failed open|previous WAL',
      role: 'failure',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/recovery-model.md'],
      variants: [
        'How do you handle a failure to create the temporary snapshot?',
        'Could you answer this question: How do you handle a failure to create the temporary snapshot?',
        'I would like to discuss this question: How do you handle a failure to create the temporary snapshot?',
        'How would you handle a failure to create the temporary snapshot?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'What happens when recovery cannot read the WAL?',
      body: 'Startup fails and leaves the files available for diagnosis. If I served the snapshot alone, a key deleted later in the log could appear to exist again. A successful read from that index would give the caller a plausible but incorrect answer.',
      terms: 'unreadable WAL|startup|recovery error',
      role: 'failure',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/recovery-model.md'],
      variants: [
        'What happens when recovery cannot read the WAL?',
        'Could you answer this question: What happens when recovery cannot read the WAL?',
        'I would like to discuss this question: What happens when recovery cannot read the WAL?'
      ],
      keywords: ['log', 'unreadable', 'startup', 'recovery', 'fails'],
      topic: 'unreadable'
    },
    {
      project: 'VoltStore',
      title: 'What were the final VoltStore verification results?',
      body: 'I ran all three CTest targets in Debug and Release, then ran the same three targets under ASan/UBSan and in a separate TSan build. The recorded runs passed without sanitizer reports. I also analyzed the nine implementation translation units with Clang Static Analyzer and built with warnings treated as errors. These checks exercise component behavior, the server interface and process recovery in different ways.',
      terms: 'debug release|ASan UBSan TSan|nine translation units',
      role: 'results',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/verification-results.md'],
      variants: [
        'What were the final VoltStore verification results?',
        'Could you answer this question: What were the final VoltStore verification results?',
        'I would like to discuss this question: What were the final VoltStore verification results?'
      ],
      keywords: ['VoltStore', 'verification', 'test', 'results', 'passed', 'sanitizer'],
      topic: 'verified'
    },
    {
      project: 'VoltStore',
      title: 'How do you organize resource lifetime in the server?',
      body: "I assign each connection descriptor to a connection-local owner and keep worker threads under the thread pool's ownership. The storage engine owns the directory lock and persistent state, and the WAL owns its file descriptor. This lets the lifetime of each resource follow the component responsible for releasing it, including failure paths.",
      terms: 'RAII descriptor|resource ownership|thread join',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md'],
      variants: [
        'How do you organize resource lifetime in the server?',
        'Could you answer this question: How do you organize resource lifetime in the server?',
        'I would like to discuss this question: How do you organize resource lifetime in the server?',
        'How would you organize resource lifetime in the server?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why append the WAL outside the exclusive index lock?',
      body: "I serialize writes with the mutation mutex, so I can perform the log append before taking the index's exclusive lock. Readers can continue to access the previously published state while the append is in progress. I then take the exclusive index lock to publish the change and update cache consistency. A publication failure is marked before releasing that lock.",
      terms: 'lock ordering|mutation lock|index lock|WAL lock',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md'],
      variants: [
        'Why append the WAL outside the exclusive index lock?',
        'Could you answer this question: Why append the WAL outside the exclusive index lock?',
        'I would like to discuss this question: Why append the WAL outside the exclusive index lock?'
      ],
      topic: 'visibility'
    },
    {
      project: 'VoltStore',
      title: 'What determines the cost of WAL replay?',
      body: 'I read and validate the recorded bytes in order, decode each complete operation and apply it to the index. The byte-processing cost is linear in the WAL size, with hash-map work and value copying for individual records. A checkpoint reduces the suffix of log history that needs replay, exchanging periodic snapshot work for a shorter recovery path.',
      terms: 'replay complexity|bytes|startup recovery',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md'],
      variants: [
        'What determines the cost of WAL replay?',
        'Could you answer this question: What determines the cost of WAL replay?',
        'I would like to discuss this question: What determines the cost of WAL replay?'
      ],
      keywords: [
        'recovery',
        'time',
        'cost',
        'startup',
        'replay',
        'complexity',
        'linear',
        'WAL',
        'bytes'
      ],
      topic: 'replay-cost'
    },
    {
      project: 'VoltStore',
      title: 'How would you decide whether the LRU cache is worth its memory cost?',
      body: 'I would compare otherwise identical workloads with different cache configurations, measuring hit rates, copied bytes, lock contention, throughput and latency. The primary index is already in memory, so the LRU does not replace a disk read in the normal GET path. I would keep the extra representation only if its behavior justifies the memory and synchronization cost for the chosen workload.',
      terms: 'LRU|recency|duplicated memory|workload',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md'],
      variants: [
        'How would you decide whether the LRU cache is worth its memory cost?',
        'Could you answer this question: How would you decide whether the LRU cache is worth its memory cost?',
        'I would like to discuss this question: How would you decide whether the LRU cache is worth its memory cost?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'When would you replace the hash index with an ordered representation?',
      body: 'I would consider an ordered tree if range and prefix scans became central to the workload. A hash index fits expected constant-time point operations, but a prefix query must examine the key space. An ordered index could visit only the relevant interval at the cost of different update complexity, memory layout and implementation work. The workload determines which trade-off is worthwhile.',
      terms: 'ordered tree|prefix scan|B-tree|hash map',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md'],
      variants: [
        'When would you replace the hash index with an ordered representation?',
        'Could you answer this question: When would you replace the hash index with an ordered representation?',
        'I would like to discuss this question: When would you replace the hash index with an ordered representation?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'What observation led you to question return-based fund rankings?',
      body: 'I was comparing actively managed funds when one showed about 23% trailing twelve-month return, 19% maximum drawdown and volatility about 1.6 times its benchmark. The ranking emphasized the first figure, while the other two described a substantially different experience for the investor. I therefore formulated a comparison that retains downside indicators and asks whether historical features help predict benchmark-relative performance.',
      terms: '23 percent|19 percent|benchmark volatility|trailing return',
      role: 'motivation',
      urls: [],
      variants: [
        'What observation led you to question return-based fund rankings?',
        'Could you answer this question: What observation led you to question return-based fund rankings?',
        'I would like to discuss this question: What observation led you to question return-based fund rankings?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'Why divide the return variance by n-1?',
      body: 'Estimating the mean from n returns uses one degree of freedom. Once I know n − 1 deviations from that mean, the last is fixed because all the deviations sum to zero. I therefore use n − 1 in the sample variance. A single return leaves no degrees of freedom for that estimate.',
      terms: 'annualization|volatility|sample variance|trading calendar',
      role: 'implementation',
      urls: [],
      variants: [
        'Why divide the return variance by n-1?',
        'Could you answer this question: Why divide the return variance by n-1?',
        'I would like to discuss this question: Why divide the return variance by n-1?'
      ],
      keywords: ['sample', 'variance', 'denominator', 'degrees', 'freedom', 'n', 'minus', 'one']
    },
    {
      project: 'Fund prediction',
      title: "How do you calculate a fund's historical return?",
      body: 'I use the ratio of the adjusted NAV at the window end to its value at the beginning, minus one. I first establish the trading-date alignment and ensure that both values are valid. For the relative-return feature I subtract the return of the matched benchmark over those same dates. This makes the comparison about a common interval rather than two unrelated observations.',
      terms: 'return|adjusted NAV|historical window|ratio',
      role: 'implementation',
      urls: [],
      variants: [
        "How do you calculate a fund's historical return?",
        "Could you answer this question: How do you calculate a fund's historical return?",
        "I would like to discuss this question: How do you calculate a fund's historical return?",
        "How would you calculate a fund's historical return?"
      ]
    },
    {
      project: 'Fund prediction',
      title: 'Why is running-peak drawdown different from a full sliding-window problem?',
      body: 'I maintain the greatest NAV seen so far within one fixed historical window and update the largest decline from that peak. This takes a single pass with constant auxiliary storage. If I move the window forward, its old peak can expire and the best peak-trough pair can change. I would treat that as a different algorithmic problem rather than reuse a peak that lies outside the window.',
      terms: 'maximum drawdown|running peak|sliding window',
      role: 'implementation',
      urls: [],
      variants: [
        'Why is running-peak drawdown different from a full sliding-window problem?',
        'Could you answer this question: Why is running-peak drawdown different from a full sliding-window problem?',
        'I would like to discuss this question: Why is running-peak drawdown different from a full sliding-window problem?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How did you validate your drawdown calculation with an independent oracle?',
      body: "I compared the linear running-peak method against a direct computation that finds each observation's preceding maximum from scratch. I tested every positive NAV path of length one through six over the values 1, 2 and 3. All 1,092 paths agreed. The direct version is slower but its structure is sufficiently different to expose a mistake in maintaining the running peak.",
      terms: 'NAV paths|1092|oracle|exhaustive small cases',
      role: 'validation',
      urls: [],
      variants: [
        'How did you validate your drawdown calculation with an independent oracle?',
        'Could you answer this question: How did you validate your drawdown calculation with an independent oracle?',
        'I would like to discuss this question: How did you validate your drawdown calculation with an independent oracle?',
        'Could you explain how you validate your drawdown calculation with an independent oracle?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How did you detect a one-to-many join disguised as a one-to-one relationship?',
      body: 'I counted the rows for each fund and trading date after the join. One fund-date produced two rows because two revisions of the benchmark matched. Selecting the eligible revision and effective mapping before joining reduced the result to one row and made the choice of revision explicit.',
      terms: 'join multiplicity|benchmark revisions|DISTINCT',
      role: 'failure',
      urls: [],
      variants: [
        'How did you detect a one-to-many join disguised as a one-to-one relationship?',
        'Could you answer this question: How did you detect a one-to-many join disguised as a one-to-one relationship?',
        'I would like to discuss this question: How did you detect a one-to-many join disguised as a one-to-one relationship?',
        'Could you explain how you detect a one-to-many join disguised as a one-to-one relationship?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How did you test a late NAV correction?',
      body: 'I constructed two revisions, 1.250 and 1.230, with different availability times. The earlier cutoffs had to retain 1.250, while a later cutoff could select 1.230. A cutoff before either observation became available returned nothing. This isolates the temporal retrieval rule from the calculation that uses the selected value.',
      terms: '1.250|1.230|available_at|cutoff|revision',
      role: 'validation',
      urls: [],
      variants: [
        'How did you test a late NAV correction?',
        'Could you answer this question: How did you test a late NAV correction?',
        'I would like to discuss this question: How did you test a late NAV correction?',
        'Could you explain how you test a late NAV correction?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How do you design the relational model for reproducible predictions?',
      body: 'I identify a NAV observation by fund, trading date and revision, recording when it became available. Benchmark observations carry their own identity and revision. A feature observation binds the fund, cutoff and feature version. A prediction binds those features to a model version. By preserving these relationships I can reconstruct the inputs and model associated with a particular assessment.',
      terms: 'logical schema|NAV|feature version|prediction record',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you design the relational model for reproducible predictions?',
        'Could you answer this question: How do you design the relational model for reproducible predictions?',
        'I would like to discuss this question: How do you design the relational model for reproducible predictions?',
        'How would you design the relational model for reproducible predictions?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'Why distinguish the effective date from the availability timestamp?',
      body: 'I want to answer what information was actually available when an assessment was made. A correction can describe a historical trading day but arrive later. If I query only the trading date I can accidentally use that correction in an earlier evaluation. The availability timestamp gives me a separate temporal condition for choosing eligible revisions.',
      terms: 'effective date|availability timestamp|time travel',
      role: 'choice',
      urls: [],
      variants: [
        'Why distinguish the effective date from the availability timestamp?',
        'Could you answer this question: Why distinguish the effective date from the availability timestamp?',
        'I would like to discuss this question: Why distinguish the effective date from the availability timestamp?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How does your binary classification formulation turn features into a score?',
      body: 'I multiply the risk and return features by their fitted weights, add the intercept, and apply the sigmoid. The result is a score between zero and one for outperformance over the next 20 trading days. I choose the decision rule before measuring accuracy on the held-out period.',
      terms: 'logistic regression|sigmoid|feature vector|linear algebra',
      role: 'implementation',
      urls: [],
      variants: [
        'How does your binary classification formulation turn features into a score?',
        'Could you answer this question: How does your binary classification formulation turn features into a score?',
        'I would like to discuss this question: How does your binary classification formulation turn features into a score?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'What does regularization contribute to the mathematical formulation?',
      body: 'I use binary cross-entropy to measure the discrepancy between a predicted probability and the observed binary outcome. Adding an L2 term penalizes large weights, making the optimization balance fit against coefficient magnitude. I would choose its strength on the validation period, before measuring the final held-out observations.',
      terms: 'cross entropy|L2 regularization|objective',
      role: 'implementation',
      urls: [],
      variants: [
        'What does regularization contribute to the mathematical formulation?',
        'Could you answer this question: What does regularization contribute to the mathematical formulation?',
        'I would like to discuss this question: What does regularization contribute to the mathematical formulation?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'Why exclude training examples whose labels cross an evaluation boundary?',
      body: "I construct the label using the next twenty trading days. Even when a training observation's features are historical, its label can depend on outcomes inside a later evaluation period. I group observations chronologically and remove training examples whose label horizon crosses that boundary. I also wait for the target horizon to finish before using the corresponding outcome.",
      terms: 'mature label|20 trading days|time split|horizon overlap',
      role: 'validation',
      urls: [],
      variants: [
        'Why exclude training examples whose labels cross an evaluation boundary?',
        'Could you answer this question: Why exclude training examples whose labels cross an evaluation boundary?',
        'I would like to discuss this question: Why exclude training examples whose labels cross an evaluation boundary?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'What information does your backend return to the reporting application?',
      body: 'I expose the score or class together with the risk indicators, assessment cutoff, model and feature identifiers, and data-quality status. I validate the requested fund and comparison inputs before computing a result. This keeps the application from treating missing observations as ordinary measurements, and lets the reporting workflow associate the assessment with the inputs used to produce it.',
      terms: 'API|data quality|request validation|authorization',
      role: 'choice',
      urls: [],
      variants: [
        'What information does your backend return to the reporting application?',
        'Could you answer this question: What information does your backend return to the reporting application?',
        'I would like to discuss this question: What information does your backend return to the reporting application?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'How would you separate an algorithmic speed improvement from a workflow improvement?',
      body: 'The 90-to-12-minute comparison measures the time to prepare the same 30-fund report. It includes retrieval, calculations, and assembly. To isolate the drawdown algorithm, I’d run both implementations on identical data and time just that calculation. The report timings alone cannot tell me how many minutes the algorithm saved.',
      terms: 'profiling|report time|computation time|90 minutes',
      role: 'results',
      urls: [],
      variants: [
        'How would you separate an algorithmic speed improvement from a workflow improvement?',
        'Could you answer this question: How would you separate an algorithmic speed improvement from a workflow improvement?',
        'I would like to discuss this question: How would you separate an algorithmic speed improvement from a workflow improvement?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How do you represent transaction states when a response is delayed?',
      body: 'A delayed reply leaves the request unresolved. I keep submission and acceptance distinct from confirmation, rejection, and cancellation. Only an authoritative confirmation can authorize the corresponding change in the reporting position. A late reply can then resolve the earlier uncertainty without creating a new deduction.',
      terms: 'state machine|submitted|accepted|confirmed|cancelled',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you represent transaction states when a response is delayed?',
        'Could you answer this question: How do you represent transaction states when a response is delayed?',
        'I would like to discuss this question: How do you represent transaction states when a response is delayed?',
        'How would you represent transaction states when a response is delayed?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'Why store the deduplication identity in the database rather than a cache?',
      body: 'I need two concurrent handlers and a restarted process to agree on whether an effect has already been applied. A process-local cache disappears on restart and cannot atomically protect a database update. I use the database uniqueness constraint to claim the effect inside the transaction that changes the position, so the durable record and the derived state advance together.',
      terms: 'database uniqueness|primary key|in memory deduplication',
      role: 'choice',
      urls: [],
      variants: [
        'Why store the deduplication identity in the database rather than a cache?',
        'Could you answer this question: Why store the deduplication identity in the database rather than a cache?',
        'I would like to discuss this question: Why store the deduplication identity in the database rather than a cache?'
      ],
      topic: 'stable'
    },
    {
      project: 'Transaction reconciliation',
      title: 'How does the SQL effect claim control whether a position is updated?',
      body: "I attempt to insert the unique effect identity and use the returned row to distinguish a successful new claim from an existing one. Only a new claim authorizes the signed delta. For an existing claim I compare the stored content with the incoming confirmation. If anything fails during the new effect's transaction, both the claim and the position mutation roll back.",
      terms: 'insert returning|on conflict|idempotency|SQL',
      role: 'implementation',
      urls: [],
      variants: [
        'How does the SQL effect claim control whether a position is updated?',
        'Could you answer this question: How does the SQL effect claim control whether a position is updated?',
        'I would like to discuss this question: How does the SQL effect claim control whether a position is updated?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'Why is a duplicate identity with different content an error?',
      body: 'I use identity to denote a particular business effect, so two records with the same identity should agree on its essential content. If they disagree on account, fund or units, blindly suppressing the second record could conceal a real discrepancy. I record the conflict for investigation and let a legitimate correction have the identity required by the upstream confirmation contract.',
      terms: 'duplicate conflicting payload|key collision|correction',
      role: 'failure',
      urls: [],
      variants: [
        'Why is a duplicate identity with different content an error?',
        'Could you answer this question: Why is a duplicate identity with different content an error?',
        'I would like to discuss this question: Why is a duplicate identity with different content an error?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'What happens if an expected position row is missing?',
      body: 'I require the position update to affect the expected row. If the row does not exist, I cannot treat the effect as successfully applied simply because its uniqueness claim was inserted. I abort the transaction so that the new effect record is rolled back too, then investigate the missing account or fund state.',
      terms: 'zero rows|missing position|atomic update|rollback',
      role: 'failure',
      urls: [],
      variants: [
        'What happens if an expected position row is missing?',
        'Could you answer this question: What happens if an expected position row is missing?',
        'I would like to discuss this question: What happens if an expected position row is missing?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'Why acknowledge processing after the local transaction commits?',
      body: 'I want a positive processing acknowledgment to follow the durable effect and position change. If the transaction fails before commit, a retry can attempt the effect again. If it commits but the response is lost, the persisted identity lets the retry recognize the completed operation. That ordering separates the uncertain delivery outcome from the local state transition.',
      terms: 'commit acknowledgment|retry|crash after commit',
      role: 'choice',
      urls: [],
      variants: [
        'Why acknowledge processing after the local transaction commits?',
        'Could you answer this question: Why acknowledge processing after the local transaction commits?',
        'I would like to discuss this question: Why acknowledge processing after the local transaction commits?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How did you reproduce a concurrent lost update?',
      body: "I started with one million units and had two workers calculate deductions of 200,000 and 300,000 from the same old value. Writing either absolute result last loses the other worker's deduction. Using an atomic increment by each signed delta yields 500,000 units. The example demonstrates why a read followed by an absolute write is a different operation from an atomic relative update.",
      terms: 'lost update|1000000|500000|atomic increment',
      role: 'validation',
      urls: [],
      variants: [
        'How did you reproduce a concurrent lost update?',
        'Could you answer this question: How did you reproduce a concurrent lost update?',
        'I would like to discuss this question: How did you reproduce a concurrent lost update?',
        'Could you explain how you reproduce a concurrent lost update?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      topic: 'batch-test',
      title: 'What did your interrupted-batch experiment demonstrate?',
      body: 'I interrupted processing at the second record and checked that the last committed checkpoint remained at the first. Resuming then reached the third record, and running the completed input again left the position at 999,970 units. I also tested a changed input version, because reusing an old checkpoint against different data would change the meaning of the resume point.',
      terms: 'checkpoint|batch resume|version|999970',
      role: 'validation',
      urls: [],
      variants: [
        'What did your interrupted-batch experiment demonstrate?',
        'Could you answer this question: What did your interrupted-batch experiment demonstrate?',
        'I would like to discuss this question: What did your interrupted-batch experiment demonstrate?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How would you prevent two workers from advancing the same checkpoint?',
      body: 'I would give one worker ownership of the batch or use a lease with a monotonically increasing fencing value. Each committing worker would have to present the current value, so a delayed worker could not continue after losing ownership. I would advance the checkpoint in the same transaction as the output changes and coordinate repair operations through that write boundary.',
      terms: 'fenced lease|checkpoint ownership|concurrent repair',
      role: 'choice',
      urls: [],
      variants: [
        'How would you prevent two workers from advancing the same checkpoint?',
        'Could you answer this question: How would you prevent two workers from advancing the same checkpoint?',
        'I would like to discuss this question: How would you prevent two workers from advancing the same checkpoint?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How do you make two positions comparable during reconciliation?',
      body: 'I begin with the same opening position and restrict the authoritative effects and reported position to the same account, fund and cutoff. I aggregate each valid confirmed effect once and compare the independently computed position with the reporting projection. The resulting difference is tied to the transaction identities and processing states that can explain it.',
      terms: 'reconciliation cutoff|authoritative confirmations|scope',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you make two positions comparable during reconciliation?',
        'Could you answer this question: How do you make two positions comparable during reconciliation?',
        'I would like to discuss this question: How do you make two positions comparable during reconciliation?',
        'How would you make two positions comparable during reconciliation?'
      ]
    },
    {
      project: 'Transaction reconciliation',
      title: 'How did you calculate the provisional valuation discrepancy?',
      body: 'The confirmed position showed one redemption, while the report deducted the same 820,000 units twice. The extra 820,000 units multiplied by RMB 1.126 per unit accounted for the entire provisional difference of RMB 923,320. I corrected the derived position before final reporting.',
      terms: '923320|820000|unit price|provisional position',
      role: 'results',
      urls: [],
      variants: [
        'How did you calculate the provisional valuation discrepancy?',
        'Could you answer this question: How did you calculate the provisional valuation discrepancy?',
        'I would like to discuss this question: How did you calculate the provisional valuation discrepancy?',
        'Could you explain how you calculate the provisional valuation discrepancy?'
      ],
      keywords: ['calculation', '923320', 'discrepancy', 'valuation', 'multiply'],
      topic: 'amount'
    },
    {
      project: 'Transaction reconciliation',
      title: 'What was the operational impact of the reconciliation work?',
      body: 'I reduced the investigation time for comparable reconciliation cycles from approximately 150 minutes to 25 minutes, a saving of 125 minutes or about 83.3%. The improvement came from making transaction identities, exception records and independent reconstruction part of the investigation workflow, so that a discrepancy could be traced to a particular state transition.',
      terms: '150 minutes|25 minutes|83.3 percent',
      role: 'results',
      urls: [],
      variants: [
        'What was the operational impact of the reconciliation work?',
        'Could you answer this question: What was the operational impact of the reconciliation work?',
        'I would like to discuss this question: What was the operational impact of the reconciliation work?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How do you keep redemption-flow observations from different populations separate?',
      body: 'I identify a flow by fund, channel, business date and revision. Position snapshots carry their own reference, currency and availability time. Before aggregating I check that each flow belongs to the same fund and channel and that amounts share the accounting scope. A keyed join links the appropriate position base and market observations to the resulting feature vector.',
      terms: 'fund channel|business date|currency|schema',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you keep redemption-flow observations from different populations separate?',
        'Could you answer this question: How do you keep redemption-flow observations from different populations separate?',
        'I would like to discuss this question: How do you keep redemption-flow observations from different populations separate?',
        'How would you keep redemption-flow observations from different populations separate?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'Why keep pending redemption requests separate from confirmed activity?',
      body: 'I want the observed-flow statistic to represent completed business effects. Pending, cancelled or rejected requests have different status and may never become confirmed flows. I retain those records separately, then aggregate confirmed subscriptions and redemptions under the same date and currency contract. This avoids counting uncertain or cancelled activity as observed outflow.',
      terms: 'pending request|confirmed flow|cancellation|rejection',
      role: 'implementation',
      urls: [],
      variants: [
        'Why keep pending redemption requests separate from confirmed activity?',
        'Could you answer this question: Why keep pending redemption requests separate from confirmed activity?',
        'I would like to discuss this question: Why keep pending redemption requests separate from confirmed activity?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'Why divide by the position at the beginning of the five-day window?',
      body: "I normalize the sum of confirmed net outflows by the position-value reference at the start of that interval. Using a consistent opening base lets me compare pressure across windows and differently sized channel positions. In the implementation I keep that base with the first row of the queue, so I do not accidentally substitute the current day's denominator.",
      terms: 'opening base|five day denominator|normalization',
      role: 'choice',
      urls: [],
      variants: [
        'Why divide by the position at the beginning of the five-day window?',
        'Could you answer this question: Why divide by the position at the beginning of the five-day window?',
        'I would like to discuss this question: Why divide by the position at the beginning of the five-day window?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'What do you do when the rolling intensity cannot be calculated?',
      body: 'I first validate that the five observations represent consecutive business days and the same accounting scope. I then examine the opening position reference. When that reference is unavailable or nonpositive, I return an unavailable intensity instead of a number. The downstream assessment can use the data-quality status to distinguish an incomplete input from an ordinary low-pressure observation.',
      terms: 'missing business day|nonpositive denominator|quality status',
      role: 'failure',
      urls: [],
      variants: [
        'What do you do when the rolling intensity cannot be calculated?',
        'Could you answer this question: What do you do when the rolling intensity cannot be calculated?',
        'I would like to discuss this question: What do you do when the rolling intensity cannot be calculated?'
      ]
    },
    {
      project: 'Redemption warning',
      topic: 'alert-leakage',
      title: 'How do you prevent leakage in the early-warning evaluation?',
      body: 'I use information available by the assessment cutoff for the features and a separate forward five-business-day interval for the event label. I exclude samples whose label interval crosses into a subsequent evaluation partition, and choose preprocessing and the alert policy before the final comparison. This keeps future flow observations out of the historical decision being evaluated.',
      terms: 'label horizon|future five business days|chronological separation',
      role: 'validation',
      urls: [],
      variants: [
        'How do you prevent leakage in the early-warning evaluation?',
        'Could you answer this question: How do you prevent leakage in the early-warning evaluation?',
        'I would like to discuss this question: How do you prevent leakage in the early-warning evaluation?',
        'How would you prevent leakage in the early-warning evaluation?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'Why distinguish the event threshold from the alert threshold?',
      body: 'I use the event threshold to define what counts as a future high-pressure observation. The alert policy is a separate decision about which scores deserve analyst attention. If I conflate them, changing the review budget also changes what I call a true event. Fixing the outcome definition lets me compare prioritization at the same alert volume.',
      terms: 'threshold|label definition|alert policy|review capacity',
      role: 'choice',
      urls: [],
      variants: [
        'Why distinguish the event threshold from the alert threshold?',
        'Could you answer this question: Why distinguish the event threshold from the alert threshold?',
        'I would like to discuss this question: Why distinguish the event threshold from the alert threshold?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'What happens if you optimize accuracy in an imbalanced warning problem?',
      body: 'I can classify every one of the 400 observations as normal and be correct on 380 of them, giving 95% accuracy. Yet that rule finds none of the twenty high-pressure periods. I therefore examine how many positive cases the system retrieves and how many alerts are useful, under the same review budget.',
      terms: '400 observations|20 positives|accuracy|always negative',
      role: 'results',
      urls: [],
      variants: [
        'What happens if you optimize accuracy in an imbalanced warning problem?',
        'Could you answer this question: What happens if you optimize accuracy in an imbalanced warning problem?',
        'I would like to discuss this question: What happens if you optimize accuracy in an imbalanced warning problem?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How do the four confusion-matrix entries explain the improvement?',
      body: 'Both methods produced 25 alerts. The revised method found 14 of 20 events, up from 8, so misses fell from 12 to 6. False alerts fell from 17 to 11 and true negatives rose from 363 to 369. With the same review budget, six additional reviews identified actual events.',
      terms: 'true positive|false negative|false positive|true negative',
      role: 'results',
      urls: [],
      variants: [
        'How do the four confusion-matrix entries explain the improvement?',
        'Could you answer this question: How do the four confusion-matrix entries explain the improvement?',
        'I would like to discuss this question: How do the four confusion-matrix entries explain the improvement?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How do you preserve the identity of a risk assessment across reruns?',
      body: 'I identify each assessment by fund, channel, cutoff, model version, and data version. A rerun of the same assessment retains its identity. A new data revision can produce a different assessment, and its alert must refer to that specific revision so the receiver can recognize stale deliveries.',
      terms: 'risk assessment|alert ID|traceability|model version',
      role: 'implementation',
      urls: [],
      variants: [
        'How do you preserve the identity of a risk assessment across reruns?',
        'Could you answer this question: How do you preserve the identity of a risk assessment across reruns?',
        'I would like to discuss this question: How do you preserve the identity of a risk assessment across reruns?',
        'How would you preserve the identity of a risk assessment across reruns?'
      ]
    },
    {
      project: 'Redemption warning',
      title: 'How would you measure whether a warning arrives early enough?',
      body: 'I would pair each dated warning with the subsequent event it is intended to predict and calculate the elapsed time from alert to event. I would report that distribution separately from classification recall and precision, while accounting for missed events and the evaluation horizon. This is a temporal measurement, rather than a quantity that can be reconstructed from the confusion matrix alone.',
      terms: 'forecast|lead time|dated alert and event',
      role: 'choice',
      urls: [],
      variants: [
        'How would you measure whether a warning arrives early enough?',
        'Could you answer this question: How would you measure whether a warning arrives early enough?',
        'I would like to discuss this question: How would you measure whether a warning arrives early enough?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did your view of correctness evolve from algorithms to persistent systems?',
      body: 'A function can return the right answer and still leave a heap damaged. A store can serve the right value and still lose it on restart. Those examples changed the question I ask after each operation. Which state must remain valid, and who will rely on it next?',
      terms: 'logical correctness|representation|execution|recovery',
      role: 'reflection',
      urls: [],
      variants: [
        'How did your view of correctness evolve from algorithms to persistent systems?',
        'Could you answer this question: How did your view of correctness evolve from algorithms to persistent systems?',
        'I would like to discuss this question: How did your view of correctness evolve from algorithms to persistent systems?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Why did you investigate alternatives before settling on logging?',
      body: 'I compared three ways to retain a key. A dictionary loses it when the process stops. Rewriting the whole file makes each update depend on the size of the store. An append log records only the change, at the cost of replay. That tradeoff led me to investigate framing and checkpoints.',
      terms: 'whole file rewrite|append|memory dictionary|persistent state',
      role: 'choice',
      urls: [],
      variants: [
        'Why did you investigate alternatives before settling on logging?',
        'Could you answer this question: Why did you investigate alternatives before settling on logging?',
        'I would like to discuss this question: Why did you investigate alternatives before settling on logging?',
        'Could you explain why you investigate alternatives before settling on logging?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you decide whether a technical source answers your research question?',
      body: 'I start with the decision I need to make. A paper may assume a bound on message delay that my service cannot rely on. I check the assumptions against the deployment and look for a case where relaxing one changes the result. That tells me which parts of the argument I can use.',
      terms: 'research notebook|source hierarchy|search strategy|reproducibility',
      role: 'research',
      urls: [],
      variants: [
        'How do you decide whether a technical source answers your research question?',
        'Could you answer this question: How do you decide whether a technical source answers your research question?',
        'I would like to discuss this question: How do you decide whether a technical source answers your research question?',
        'How would you decide whether a technical source answers your research question?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did you handle research materials that require institutional access?',
      body: 'I looked for author-provided papers, open textbooks, public lectures, and official manuals. When a particular text required library access, I worked through the relevant concept using an accessible source and kept track of which material I had actually read.',
      terms: 'course materials|public access|textbook|institutional subscription',
      role: 'research',
      urls: [],
      variants: [
        'How did you handle research materials that require institutional access?',
        'Could you answer this question: How did you handle research materials that require institutional access?',
        'I would like to discuss this question: How did you handle research materials that require institutional access?',
        'Could you explain how you handle research materials that require institutional access?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What did studying Java add after your C and C++ work?',
      body: 'I used Java to examine how a different execution and object model expresses interfaces, encapsulation and error handling. Comparing languages helped me separate the abstract contract of an operation from a particular memory-management mechanism. That is useful in system design because the same invariant can be implemented through different representations and ownership rules.',
      terms: 'mental model|Java|language semantics|interface',
      role: 'reflection',
      urls: [],
      variants: [
        'What did studying Java add after your C and C++ work?',
        'Could you answer this question: What did studying Java add after your C and C++ work?',
        'I would like to discuss this question: What did studying Java add after your C and C++ work?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Why do you design a small failure case before implementing a larger system?',
      body: 'A small test makes it possible to predict the intermediate state. With one writer and one reader, I can pause the writer after its log append and ask which value the reader should see. If the prediction fails, I know which ordering rule to examine before adding more threads.',
      terms: 'experiment|counterexample|negative test|invariants',
      role: 'choice',
      urls: [],
      variants: [
        'Why do you design a small failure case before implementing a larger system?',
        'Could you answer this question: Why do you design a small failure case before implementing a larger system?',
        'I would like to discuss this question: Why do you design a small failure case before implementing a larger system?',
        'Could you explain why you design a small failure case before implementing a larger system?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you connect research notes to a design decision?',
      body: 'I start with the decision in question. For a checkpoint, when may I discard the old log? I keep the relevant file-operation guarantees beside the proposed ordering, then describe a crash that would distinguish that ordering from its alternatives. The test gives a reader a way to check the reasoning.',
      terms: 'research notes|provenance|source to code|experiment ledger',
      role: 'reflection',
      urls: [],
      variants: [
        'How do you connect research notes to a design decision?',
        'Could you answer this question: How do you connect research notes to a design decision?',
        'I would like to discuss this question: How do you connect research notes to a design decision?',
        'How would you connect research notes to a design decision?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What concepts did you need before designing a recoverable storage engine?',
      body: 'I needed to understand how a process owns memory, how a file descriptor refers to kernel state, how writes transfer bytes and how synchronization affects persistence. I also needed data-structure invariants and concurrency rules to coordinate the visible index. Those dependencies let me study recovery ordering as a concrete systems problem rather than simply adopt the name of a database technique.',
      terms: 'memory|files|process|acknowledgement|storage',
      role: 'prerequisite',
      urls: [],
      variants: [
        'What concepts did you need before designing a recoverable storage engine?',
        'Could you answer this question: What concepts did you need before designing a recoverable storage engine?',
        'I would like to discuss this question: What concepts did you need before designing a recoverable storage engine?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How would you extend your work toward distributed storage?',
      body: 'I’d start with a write that a primary acknowledges just before it fails. Which surviving replicas must contain enough information for a successor to recover it? I’d specify the failures and delays the service must tolerate, then compare commit rules by the histories they permit and the time recovery takes.',
      terms: 'single node|distributed|future research|replication|consensus',
      role: 'choice',
      urls: [],
      variants: [
        'How would you extend your work toward distributed storage?',
        'Could you answer this question: How would you extend your work toward distributed storage?',
        'I would like to discuss this question: How would you extend your work toward distributed storage?'
      ],
      keywords: ['extension', 'distribution', 'replicate', 'distributed', 'storage']
    },
    {
      project: 'Design journey',
      title: 'What role would a research supervisor play in your next stage?',
      body: 'I’d value a supervisor who could challenge the premise of an experiment. For example, if I proposed a faster recovery protocol, I’d want to examine whether the improvement came from a better mechanism or a stronger timing assumption. That distinction would shape both the comparison and the prototype.',
      terms: 'independent study|research independence|professor|mentorship',
      role: 'reflection',
      urls: [],
      variants: [
        'What role would a research supervisor play in your next stage?',
        'Could you answer this question: What role would a research supervisor play in your next stage?',
        'I would like to discuss this question: What role would a research supervisor play in your next stage?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you use algorithm courses when deriving complexity?',
      body: 'I use the algorithmic model in MIT 6.006 and the kinds of recurrence and invariant arguments developed in Introduction to Algorithms. For a particular implementation I count operations in its actual representation. For example, binary search halves its candidate interval, while merge sort performs a linear merge at each recursion level. That connects the mathematical argument to the code I can inspect and test.',
      terms: 'MIT 6.006|CLRS|recurrence|asymptotic analysis',
      role: 'research',
      urls: [],
      variants: [
        'How do you use algorithm courses when deriving complexity?',
        'Could you answer this question: How do you use algorithm courses when deriving complexity?',
        'I would like to discuss this question: How do you use algorithm courses when deriving complexity?',
        'How would you use algorithm courses when deriving complexity?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do abstraction functions influence your approach to data structures?',
      body: 'An abstraction function tells me which queue a particular arrangement of nodes represents. A representation invariant tells me which arrangements are valid. A dequeue can return the correct value yet leave a stale tail pointer. Checking the next enqueue makes that distinction observable.',
      terms: 'MIT 6.102|abstraction function|representation invariant',
      role: 'research',
      urls: [],
      variants: [
        'How do abstraction functions influence your approach to data structures?',
        'Could you answer this question: How do abstraction functions influence your approach to data structures?',
        'I would like to discuss this question: How do abstraction functions influence your approach to data structures?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Why consult the Python standard library when implementing your own structures?',
      body: 'I use the library to understand the expected behavior of common interfaces and to obtain independent comparisons for my implementations. A heap built using heapq, the result of sorted, or ordinary string matching gives a different computational path from my own implementation. That helps me turn an abstract contract into a testable result.',
      terms: 'Python standard library|heapq|sorted|independent oracle',
      role: 'research',
      urls: [],
      variants: [
        'Why consult the Python standard library when implementing your own structures?',
        'Could you answer this question: Why consult the Python standard library when implementing your own structures?',
        'I would like to discuss this question: Why consult the Python standard library when implementing your own structures?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you study the operating-system boundary?',
      body: 'I use Operating Systems: Three Easy Pieces to organize questions about virtualization, concurrency and persistence, and operating-system course materials such as MIT 6.1810 to connect those concepts with executable examples. For a specific Linux operation I then examine its interface documentation and write a small program to observe the behavior. This gives me a way to move from a conceptual diagram to code.',
      terms: 'OSTEP|MIT 6.1810|operating systems|kernel|tools',
      role: 'research',
      urls: [],
      variants: [
        'How do you study the operating-system boundary?',
        'Could you answer this question: How do you study the operating-system boundary?',
        'I would like to discuss this question: How do you study the operating-system boundary?',
        'How would you study the operating-system boundary?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What resources inform your use of C++ resource ownership?',
      body: 'I distinguish the language contract from practical design advice. The C++20 working draft helps me reason about object lifetime, exceptions and concurrency, while the Core Guidelines provide a way to organize resource management. I translate those ideas into small examples with unique ownership and scope-based cleanup, then apply them to file descriptors and worker lifetimes in the engine.',
      terms: 'C++ standard|working draft|Core Guidelines|RAII',
      role: 'research',
      urls: [],
      variants: [
        'What resources inform your use of C++ resource ownership?',
        'Could you answer this question: What resources inform your use of C++ resource ownership?',
        'I would like to discuss this question: What resources inform your use of C++ resource ownership?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How would you investigate the behavior of a Java interface?',
      body: "I begin with the Java language and virtual-machine specifications when the question concerns execution or language semantics. For a particular library operation I use the Java SE API contract. I then build a focused test around the behavior that matters, such as rejecting invalid numeric input or maintaining an object's state through a rejected operation.",
      terms: 'Java SE 21|API|language specification|JVM',
      role: 'research',
      urls: [],
      variants: [
        'How would you investigate the behavior of a Java interface?',
        'Could you answer this question: How would you investigate the behavior of a Java interface?',
        'I would like to discuss this question: How would you investigate the behavior of a Java interface?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you investigate a native memory problem using development tools?',
      body: 'I would start with compiler diagnostics and a small reproducer. GCC documentation helps me understand the compilation options and C behavior, and GDB lets me examine variables, stack frames and control flow. I would add AddressSanitizer when investigating a suspected out-of-bounds or lifetime error, then use the diagnostic to test a specific hypothesis about ownership.',
      terms: 'GCC|GDB|memory|allocation',
      role: 'research',
      urls: [],
      variants: [
        'How do you investigate a native memory problem using development tools?',
        'Could you answer this question: How do you investigate a native memory problem using development tools?',
        'I would like to discuss this question: How do you investigate a native memory problem using development tools?',
        'How would you investigate a native memory problem using development tools?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What resources connect high-level programs to machine execution?',
      body: "I use the systems-programming perspective of Computer Systems: A Programmer's Perspective and the System V x86-64 ABI when I need to understand the relationship between a C function and its machine-level interface. The practical exercise is to inspect compiler output and identify how the caller and callee agree on argument registers, return values and stack layout.",
      terms: 'System V ABI|CSAPP|assembly|execution',
      role: 'research',
      urls: [],
      variants: [
        'What resources connect high-level programs to machine execution?',
        'Could you answer this question: What resources connect high-level programs to machine execution?',
        'I would like to discuss this question: What resources connect high-level programs to machine execution?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How did database course materials inform your storage-engine questions?',
      body: 'The CMU database material helped me connect logging to the state a system can reconstruct. I reduced the problem to one key and one interrupted write. If a record reaches the log before the live index changes, I need a rule for what current readers and a restarted process may observe.',
      terms: 'CMU 15-445|logging|recovery|databases',
      role: 'research',
      urls: [],
      variants: [
        'How did database course materials inform your storage-engine questions?',
        'Could you answer this question: How did database course materials inform your storage-engine questions?',
        'I would like to discuss this question: How did database course materials inform your storage-engine questions?'
      ]
    },
    {
      project: 'Design journey',
      topic: 'aries',
      title: "How would you compare VoltStore's recovery with ARIES?",
      body: 'VoltStore replays ordered assignments and deletions over a checkpoint. ARIES addresses transactions that may still be in progress at a crash. It repeats history during redo and then undoes work that should not remain committed. Supporting that kind of recovery would require tracking more than the final value assigned to a key.',
      terms: 'ARIES|undo|redo|logging|transaction recovery',
      role: 'research',
      urls: [],
      variants: [
        "How would you compare VoltStore's recovery with ARIES?",
        "Could you answer this question: How would you compare VoltStore's recovery with ARIES?",
        "I would like to discuss this question: How would you compare VoltStore's recovery with ARIES?"
      ],
      keywords: ['compare', 'ARIES', 'difference', 'log', 'recovery']
    },
    {
      project: 'Design journey',
      title: 'How do production database implementations help you think about logging?',
      body: "I examine SQLite's WAL explanation for the relationship between appended changes and checkpoints, and PostgreSQL's WAL and reliability documentation for the role of log persistence. I use those established ideas to ask which ordering properties matter in a smaller engine. My implementation then makes the corresponding choices explicit in its record format, snapshot protocol and acknowledgment path.",
      terms: 'SQLite WAL|PostgreSQL WAL|checkpoint|storage literature',
      role: 'research',
      urls: [],
      variants: [
        'How do production database implementations help you think about logging?',
        'Could you answer this question: How do production database implementations help you think about logging?',
        'I would like to discuss this question: How do production database implementations help you think about logging?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Which operating-system interfaces matter most to your recovery design?',
      body: 'I use write to reason about byte-transfer progress, fsync to reason about synchronization, rename to publish a replacement file, ftruncate to shorten a log and flock to coordinate directory ownership. I study their contracts separately because they perform different transitions. The storage design has to compose those transitions in an order that preserves the recovery baseline.',
      terms: 'Linux write|fsync|ftruncate|rename|flock',
      role: 'research',
      urls: [],
      variants: [
        'Which operating-system interfaces matter most to your recovery design?',
        'Could you answer this question: Which operating-system interfaces matter most to your recovery design?',
        'I would like to discuss this question: Which operating-system interfaces matter most to your recovery design?'
      ]
    },
    {
      project: 'Design journey',
      title: 'Why is filesystem research relevant to your checkpoint design?',
      body: 'A replacement file can have complete contents while the directory entry naming it still needs to be synchronized. The crash-consistency literature led me to ask what a restart could find after each of those steps. VoltStore publishes and synchronizes the replacement before it retires the log.',
      terms: 'OSDI 2014|All File Systems Are Not Created Equal|crash consistency',
      role: 'research',
      urls: [],
      variants: [
        'Why is filesystem research relevant to your checkpoint design?',
        'Could you answer this question: Why is filesystem research relevant to your checkpoint design?',
        'I would like to discuss this question: Why is filesystem research relevant to your checkpoint design?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How does linearizability influence your thinking about concurrent objects?',
      body: 'I use linearizability as a way of asking whether concurrent operations can be understood as a sequential history that respects real-time ordering. For my local engine, this directs attention to the point at which a mutation becomes visible and to whether readers can observe incompatible index and cache states. I would use an explicit history checker if I were investigating the property systematically.',
      terms: 'Linearizability|Herlihy Wing|concurrent objects|ordering',
      role: 'research',
      urls: [],
      variants: [
        'How does linearizability influence your thinking about concurrent objects?',
        'Could you answer this question: How does linearizability influence your thinking about concurrent objects?',
        'I would like to discuss this question: How does linearizability influence your thinking about concurrent objects?'
      ]
    },
    {
      project: 'Design journey',
      title: 'What network standards help you distinguish transport from application protocols?',
      body: "I use the TCP specification to understand the byte-stream abstraction, UDP for datagram behavior, HTTP/1.1 for application framing and DNS for the naming model. I then look at Linux socket and send interfaces and Python's socket API for the behavior of an actual program. That combination explains why a TCP application has to implement its own message boundary.",
      terms: 'TCP RFC 9293|HTTP RFC 9112|UDP RFC 768|DNS RFC 1034',
      role: 'research',
      urls: [],
      variants: [
        'What network standards help you distinguish transport from application protocols?',
        'Could you answer this question: What network standards help you distinguish transport from application protocols?',
        'I would like to discuss this question: What network standards help you distinguish transport from application protocols?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you organize reproducible tests for a large set of cases?',
      body: 'I use parameterized tests to apply the same contract to different inputs, and fixed seeds for repeatable randomized comparisons. A failing input becomes a small regression test with a precise expected result. I keep an independent reference implementation when possible, so that the test does not merely duplicate the algorithm it is supposed to examine.',
      terms: 'pytest parameterization|test design|fixed seed|regression',
      role: 'research',
      urls: [],
      variants: [
        'How do you organize reproducible tests for a large set of cases?',
        'Could you answer this question: How do you organize reproducible tests for a large set of cases?',
        'I would like to discuss this question: How do you organize reproducible tests for a large set of cases?',
        'How would you organize reproducible tests for a large set of cases?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you select a diagnostic technique for a particular failure?',
      body: 'I select the tool according to the failure mechanism. AddressSanitizer is useful for invalid memory access, UndefinedBehaviorSanitizer for instrumented checks of undefined operations, ThreadSanitizer for data races observed during execution, and static analysis for reasoning about code paths. I combine those tools with behavior tests because they examine different aspects of the program.',
      terms: 'AddressSanitizer|UndefinedBehaviorSanitizer|ThreadSanitizer|static analyzer',
      role: 'research',
      urls: [],
      variants: [
        'How do you select a diagnostic technique for a particular failure?',
        'Could you answer this question: How do you select a diagnostic technique for a particular failure?',
        'I would like to discuss this question: How do you select a diagnostic technique for a particular failure?',
        'How would you select a diagnostic technique for a particular failure?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do build and version-control tools support your engineering process?',
      body: 'I keep compilation, linkage and test configuration in the build system so the project can be reconstructed from its source. CTest gives me a consistent way to invoke the compiled targets, while CI records repeatable build and test jobs. Version control connects a change in behavior to a source revision, which helps me reproduce a failure and compare the effect of a correction.',
      terms: 'CMake|CTest|GitHub Actions|Git|reproducibility',
      role: 'research',
      urls: [],
      variants: [
        'How do build and version-control tools support your engineering process?',
        'Could you answer this question: How do build and version-control tools support your engineering process?',
        'I would like to discuss this question: How do build and version-control tools support your engineering process?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How would you investigate group commit as an alternative to per-write synchronization?',
      body: 'I’d let several writes share one synchronization and acknowledge them only after it succeeds. The cost per write may fall, but the first writer now waits for the batch. I’d measure throughput and tail latency under the same durability promise, then interrupt the batch before and after synchronization to check recovery.',
      terms: 'fsync|latency|synchronization|batching',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md'],
      variants: [
        'How would you investigate group commit as an alternative to per-write synchronization?',
        'Could you answer this question: How would you investigate group commit as an alternative to per-write synchronization?',
        'I would like to discuss this question: How would you investigate group commit as an alternative to per-write synchronization?'
      ],
      keywords: ['group', 'commit', 'batch', 'fsync'],
      topic: 'group'
    },
    {
      project: 'VoltStore',
      topic: 'increments',
      title: 'How would you redesign replay if the engine supported increments?',
      body: 'Suppose a checkpoint already contains an increment from 4 to 5. Replaying that increment would produce 6. I’d give each mutation a sequence number and record the last included number in the checkpoint. Recovery could then start with the first subsequent record, even if an interruption left the old log in place.',
      terms: 'increment|idempotent replay|sequence number|snapshot',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/recovery-model.md'],
      variants: [
        'How would you redesign replay if the engine supported increments?',
        'Could you answer this question: How would you redesign replay if the engine supported increments?',
        'I would like to discuss this question: How would you redesign replay if the engine supported increments?'
      ],
      keywords: ['increments', 'idempotency', 'twice', 'replay', 'counter']
    },
    {
      project: 'VoltStore',
      title: 'What is the next architectural question if you replicate VoltStore?',
      body: 'I would ask how replicas agree on the order and identity of mutations, especially when a leader fails or communication is interrupted. The local WAL provides a history at one node. A replicated log would also need a protocol that defines when an entry becomes committed across the participating nodes. I would establish the failure and timing assumptions before selecting that protocol.',
      terms: 'distributed replication|consensus|log order|recovery',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/docs/architecture.md'],
      variants: [
        'What is the next architectural question if you replicate VoltStore?',
        'Could you answer this question: What is the next architectural question if you replicate VoltStore?',
        'I would like to discuss this question: What is the next architectural question if you replicate VoltStore?'
      ],
      keywords: ['replication', 'leader', 'failure', 'replication', 'protocol'],
      topic: 'replication'
    },
    {
      project: 'Design journey',
      title: 'What research questions interest you beyond local crash recovery?',
      body: 'I’m interested in how quickly a distributed service can recover while preserving what it has already promised its clients. Suppose a replica fails just after acknowledging a write. What must the surviving replicas know before one can safely take over? I’d like to study how the answer changes when message delays are bounded and when they can be arbitrarily long.',
      terms: 'research motivation|synchrony|distributed system|bounded recovery',
      role: 'reflection',
      urls: [],
      variants: [
        'What research questions interest you beyond local crash recovery?',
        'Could you answer this question: What research questions interest you beyond local crash recovery?',
        'I would like to discuss this question: What research questions interest you beyond local crash recovery?'
      ],
      keywords: [
        'research',
        'interests',
        'questions',
        'topics',
        'distributed',
        'systems',
        'assumptions',
        'limits'
      ],
      topic: 'research'
    },
    {
      project: 'CircuitToKernel',
      title: 'What invariant proves your iterative binary search is correct?',
      body: 'If the target occurs in the sorted input and I haven’t found it yet, at least one occurrence must remain between lo and hi, inclusive. A midpoint value below the target rules out every index through the midpoint. A larger value rules out the other half. Each step shrinks the interval, so an empty interval proves absence.',
      terms: 'binary search|closed interval|midpoint|invariant',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/searching.py'
      ],
      variants: [
        'What invariant proves your iterative binary search is correct?',
        'Could you answer this question: What invariant proves your iterative binary search is correct?',
        'I would like to discuss this question: What invariant proves your iterative binary search is correct?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Does your binary search return the first occurrence of a duplicate key?',
      body: 'No. I return the first matching midpoint I encounter, which may lie anywhere in a run of equal keys. To return the leftmost match, I’d save the candidate and continue searching the interval to its left.',
      terms: 'binary search|duplicates|first index|lower bound',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/searching.py'
      ],
      variants: [
        'Does your binary search return the first occurrence of a duplicate key?',
        'Could you answer this question: Does your binary search return the first occurrence of a duplicate key?',
        'I would like to discuss this question: Does your binary search return the first occurrence of a duplicate key?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'Why does breadth-first traversal discover vertices by distance?',
      body: 'I place a discovered vertex at the back of a FIFO queue and mark it immediately. The queue contains vertices in nondecreasing distance from the start, because neighbors of a distance-d vertex enter after the already discovered vertices at that distance. Each edge is examined through adjacency traversal, and each vertex is scheduled once. This is the reason BFS fits unweighted shortest-path reasoning.',
      terms: 'BFS|shortest unweighted path|distance|visited',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/graph_traversal.py'
      ],
      variants: [
        'Why does breadth-first traversal discover vertices by distance?',
        'Could you answer this question: Why does breadth-first traversal discover vertices by distance?',
        'I would like to discuss this question: Why does breadth-first traversal discover vertices by distance?'
      ]
    },
    {
      project: 'CircuitToKernel',
      topic: 'dijkstra',
      title: 'Why does Dijkstra require nonnegative edge weights?',
      body: 'I select the smallest current tentative distance and extend paths from that vertex. With nonnegative edge weights, a route through a vertex that has not yet been selected cannot improve that already-minimal distance. A negative edge breaks that argument. That is why my implementation validates the weights before traversal and skips stale heap entries when a better distance was discovered.',
      terms: 'Dijkstra|relaxation|nonnegative edge|heap|correctness',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/weighted_graphs.py'
      ],
      variants: [
        'Why does Dijkstra require nonnegative edge weights?',
        'Could you answer this question: Why does Dijkstra require nonnegative edge weights?',
        'I would like to discuss this question: Why does Dijkstra require nonnegative edge weights?'
      ],
      keywords: ['Dijkstra', 'negative', 'weights', 'why']
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you represent an unreachable vertex in your shortest-path result?',
      body: 'I initialize the vertices present as graph keys to infinity and set the starting vertex to zero. Relaxation changes a distance only when a cheaper route is found. A reachable destination that appears only as a neighbor can be added to the distance mapping during traversal. The initially represented but unreachable vertices retain infinity.',
      terms: 'Dijkstra|unreachable vertex|infinity|missing start',
      role: 'failure',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/weighted_graphs.py'
      ],
      variants: [
        'How do you represent an unreachable vertex in your shortest-path result?',
        'Could you answer this question: How do you represent an unreachable vertex in your shortest-path result?',
        'I would like to discuss this question: How do you represent an unreachable vertex in your shortest-path result?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you handle unusual inputs in the minimum spanning tree algorithm?',
      body: 'I check that vertex identifiers are integer indices within the declared range and that edge weights are finite. Self-loops are skipped by the component test because their endpoints already share a root. Negative finite weights are valid for Kruskal. For a nonempty connected graph I expect n-1 accepted edges. If that condition fails, I report a disconnected graph.',
      terms: 'Kruskal|disconnected graph|self loop|negative edge',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/weighted_graphs.py'
      ],
      variants: [
        'How do you handle unusual inputs in the minimum spanning tree algorithm?',
        'Could you answer this question: How do you handle unusual inputs in the minimum spanning tree algorithm?',
        'I would like to discuss this question: How do you handle unusual inputs in the minimum spanning tree algorithm?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you derive the KMP fallback when characters stop matching?',
      body: 'I maintain the length j of the prefix matched so far. When the next character differs, the prefix table tells me the longest proper prefix that is also a suffix of what I have matched. I shorten j to that candidate and continue comparing without moving backward through the text. The fallback steps are bounded by the earlier increases of j, giving linear total work in text and pattern length. I return zero for an empty pattern.',
      terms: 'KMP|prefix function|fallback|empty pattern',
      role: 'implementation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/string_matching.py'
      ],
      variants: [
        'How do you derive the KMP fallback when characters stop matching?',
        'Could you answer this question: How do you derive the KMP fallback when characters stop matching?',
        'I would like to discuss this question: How do you derive the KMP fallback when characters stop matching?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How would you test topological sorting without assuming one correct order?',
      body: 'I would verify that the output contains every vertex once and that each edge points from an earlier position to a later one. This accepts any valid order instead of hard-coding one ordering. I would also provide a cycle to exercise the rejection path and include vertices that occur only as destinations, because those vertices still participate in the dependency relation.',
      terms: 'topological sort|cycle|precedence|test',
      role: 'validation',
      urls: [
        'https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/graph_traversal.py'
      ],
      variants: [
        'How would you test topological sorting without assuming one correct order?',
        'Could you answer this question: How would you test topological sorting without assuming one correct order?',
        'I would like to discuss this question: How would you test topological sorting without assuming one correct order?'
      ]
    },
    {
      project: 'CircuitToKernel',
      title: 'How do you verify that a sorting algorithm has preserved its input elements?',
      body: 'I check that the output is ordered and contains the same elements with the same multiplicities. A sorted result alone would miss an implementation that dropped a duplicate. I compare with Python’s sorted and check that the input is unchanged because these functions return new lists.',
      terms: 'sorting|permutation|order|independent reference',
      role: 'validation',
      urls: ['https://github.com/stepheneon/circuit-to-kernel/blob/main/src/ctk_algorithms/sorting.py'],
      variants: [
        'How do you verify that a sorting algorithm has preserved its input elements?',
        'Could you answer this question: How do you verify that a sorting algorithm has preserved its input elements?',
        'I would like to discuss this question: How do you verify that a sorting algorithm has preserved its input elements?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How do you validate a PUT before writing a log record?',
      body: 'VoltStore checks that the key is nonempty and within the size limit, that the value fits, and that the TTL is nonnegative. A positive TTL must also fit when added to the current timestamp. Zero means no expiration. I construct the entry before appending so an invalid PUT leaves no log record.',
      terms: 'TTL|overflow|Unix milliseconds|key value',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'],
      variants: [
        'How do you validate a PUT before writing a log record?',
        'Could you answer this question: How do you validate a PUT before writing a log record?',
        'I would like to discuss this question: How do you validate a PUT before writing a log record?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How does expiration interact with WAL replay and cleanup?',
      body: 'I load the snapshot, remove entries that have expired and replay the mutation records in order. After replay I clean expired entries again, because a PUT in the log may carry a deadline that has already passed. At runtime GET checks expiration, and cleanup removes stale entries from the index and cache. Persisting the deadline lets the next process evaluate expiration without restarting the original TTL.',
      terms: 'expiration|cleanup|expired record|restart',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'],
      variants: [
        'How does expiration interact with WAL replay and cleanup?',
        'Could you answer this question: How does expiration interact with WAL replay and cleanup?',
        'I would like to discuss this question: How does expiration interact with WAL replay and cleanup?'
      ],
      keywords: ['expiration', 'after', 'restart', 'replay', 'expired', 'keys', 'TTL', 'cleanup'],
      topic: 'expiry'
    },
    {
      project: 'VoltStore',
      topic: 'cache-miss',
      title: 'What does the GET path do when it misses the LRU cache?',
      body: 'I hold the shared index lock during the cache lookup and the authoritative map lookup. If the entry is present and has not expired, I copy its value and try to populate the cache before releasing that shared lock. An allocation failure can be handled by clearing the optional cache. If the value has expired, I leave the read section and recheck it under the exclusive lock before removal.',
      terms: 'GET|shared lock|cache miss|expiration',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'],
      variants: [
        'What does the GET path do when it misses the LRU cache?',
        'Could you answer this question: What does the GET path do when it misses the LRU cache?',
        'I would like to discuss this question: What does the GET path do when it misses the LRU cache?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'Why recheck expiry under the exclusive index lock?',
      body: 'I may see an expired entry under a read lock, then lose that lock before I can remove it. A writer might replace the key during that interval. Rechecking under the exclusive lock makes the removal depend on the current entry rather than a stale observation. This is the same general principle as validating state at the point where I commit a change.',
      terms: 'TTL|race|expired key|erase recheck',
      role: 'failure',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'],
      variants: [
        'Why recheck expiry under the exclusive index lock?',
        'Could you answer this question: Why recheck expiry under the exclusive index lock?',
        'I would like to discuss this question: Why recheck expiry under the exclusive index lock?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'When do you append a DELETE record?',
      body: 'I serialize the operation with the mutation mutex and check the current index. If the key is absent or already expired, the operation returns false and removes an expired entry if appropriate. For a live key I append the deletion to the WAL before removing it from the primary index and cache. If publication fails after the append, I use the same recovery-required policy as for PUT.',
      terms: 'DELETE|absent key|WAL|mutation lock',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'],
      variants: [
        'When do you append a DELETE record?',
        'Could you answer this question: When do you append a DELETE record?',
        'I would like to discuss this question: When do you append a DELETE record?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How do worker threads wait for incoming work?',
      body: 'I use a condition variable with a predicate that checks whether jobs are available or the pool is stopping. Under the queue mutex a worker removes one job, then releases the mutex before running it. This keeps slow job execution from serializing all queue access. On shutdown, the workers finish pending jobs and exit once the queue is empty.',
      terms: 'thread pool|condition variable|jobs|shutdown',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/thread_pool.cpp'],
      variants: [
        'How do worker threads wait for incoming work?',
        'Could you answer this question: How do worker threads wait for incoming work?',
        'I would like to discuss this question: How do worker threads wait for incoming work?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'How did you set a concrete bound on the worker pool?',
      body: 'The pool accepts 1 to 128 workers and up to 16 pending jobs per worker. For example, four workers allow 64 queued jobs. Once the queue is full, or shutdown has begun, the pool rejects new submissions.',
      terms: 'worker count|queue capacity|128|threads times 16',
      role: 'choice',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/thread_pool.cpp'],
      variants: [
        'How did you set a concrete bound on the worker pool?',
        'Could you answer this question: How did you set a concrete bound on the worker pool?',
        'I would like to discuss this question: How did you set a concrete bound on the worker pool?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'What happens if creating a worker thread fails during initialization?',
      body: 'I mark the partially constructed pool as stopping, wake the workers that were already created and join each joinable thread before propagating the exception. Otherwise a constructor failure could leave active threads referring to an object that was never fully constructed. The cleanup path follows the same ownership rule as normal destruction.',
      terms: 'thread constructor|partial creation|join|exception safety',
      role: 'failure',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/thread_pool.cpp'],
      variants: [
        'What happens if creating a worker thread fails during initialization?',
        'Could you answer this question: What happens if creating a worker thread fails during initialization?',
        'I would like to discuss this question: What happens if creating a worker thread fails during initialization?'
      ]
    },
    {
      project: 'VoltStore',
      topic: 'copy-index',
      title: 'Why copy the index during a snapshot rather than hold its lock throughout file I/O?',
      body: 'I hold the mutation mutex to keep PUT and DELETE from changing the checkpoint boundary. After removing expired entries I copy the index under a shared lock, then write the checkpoint from that copy. This separates the short index-copy section from file publication, allowing readers to continue accessing the index while the snapshot is written. I truncate the WAL after the replacement checkpoint is published.',
      terms: 'snapshot|copy|shared lock|mutation mutex',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'],
      variants: [
        'Why copy the index during a snapshot rather than hold its lock throughout file I/O?',
        'Could you answer this question: Why copy the index during a snapshot rather than hold its lock throughout file I/O?',
        'I would like to discuss this question: Why copy the index during a snapshot rather than hold its lock throughout file I/O?'
      ]
    },
    {
      project: 'VoltStore',
      title: 'What information do you expose for inspecting the running engine?',
      body: 'I report live-key count, cache size, WAL byte count and counters for puts, gets, deletions, cache hits, misses and snapshots. I count live keys using their expiry timestamps. These measurements let me relate operation behavior to the size and activity of the persistent and in-memory representations.',
      terms: 'STATS|live keys|cache counters|WAL bytes',
      role: 'implementation',
      urls: ['https://github.com/stepheneon/voltstore/blob/main/src/storage_engine.cpp'],
      variants: [
        'What information do you expose for inspecting the running engine?',
        'Could you answer this question: What information do you expose for inspecting the running engine?',
        'I would like to discuss this question: What information do you expose for inspecting the running engine?'
      ]
    },
    {
      project: 'Fund prediction',
      title: 'Why require at least three aligned NAV observations for your risk-feature routine?',
      body: 'I calculate daily returns from consecutive NAV pairs, so three NAV observations supply two daily returns. That is the minimum needed for the sample standard deviation in this routine. I also require equal fund and benchmark lengths, positive finite values and a positive finite annualization factor. This makes the ratios and volatility calculation well-defined before the feature vector is produced.',
      terms: 'risk feature vector|minimum three NAV|finite|annualization',
      role: 'implementation',
      urls: [],
      variants: [
        'Why require at least three aligned NAV observations for your risk-feature routine?',
        'Could you answer this question: Why require at least three aligned NAV observations for your risk-feature routine?',
        'I would like to discuss this question: Why require at least three aligned NAV observations for your risk-feature routine?'
      ]
    },
    {
      project: 'Fund prediction',
      title:
        'What is the difference between the complexity of drawdown and the whole feature calculation?',
      body: 'I compute drawdown with a running maximum, requiring constant auxiliary storage for that loop. The feature function also builds a vector of daily returns for the sample standard deviation, which uses storage proportional to the observation window. Both stages make linear passes, but their memory requirements differ.',
      terms: 'risk features|auxiliary space|daily return vector',
      role: 'implementation',
      urls: [],
      variants: [
        'What is the difference between the complexity of drawdown and the whole feature calculation?',
        'Could you answer this question: What is the difference between the complexity of drawdown and the whole feature calculation?',
        'I would like to discuss this question: What is the difference between the complexity of drawdown and the whole feature calculation?'
      ],
      topic: 'feature-cost'
    },
    {
      project: 'Design journey',
      title: 'What makes an engineering anomaly worth investigating further?',
      body: 'I look for a case where two plausible accounts of the same result would lead to different repairs. In reconciliation, equal deductions could represent two valid redemptions or one repeated effect. The independent confirmations distinguished those explanations and exposed a question about how the system represents identity.',
      terms: 'curiosity|from symptom to research question|transaction failure',
      role: 'reflection',
      urls: [],
      variants: [
        'What makes an engineering anomaly worth investigating further?',
        'Could you answer this question: What makes an engineering anomaly worth investigating further?',
        'I would like to discuss this question: What makes an engineering anomaly worth investigating further?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you avoid becoming attached to your first explanation of a bug?',
      body: 'I write down an observation that would make me change my mind. If I suspect the math behind a balance, I first recompute it from independently confirmed effects. If that result is correct, I follow the discrepancy through the processing sequence to see where a repeated update could have entered.',
      terms: 'hypothesis|independent oracle|alternative explanations',
      role: 'reflection',
      urls: [],
      variants: [
        'How do you avoid becoming attached to your first explanation of a bug?',
        'Could you answer this question: How do you avoid becoming attached to your first explanation of a bug?',
        'I would like to discuss this question: How do you avoid becoming attached to your first explanation of a bug?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How do you decide which system features to leave out of an initial implementation?',
      body: 'I leave out features that would make a failure harder to interpret before I understand its cause. One local data directory lets me isolate the gap between logging a change and publishing it. Once I can reproduce and explain that gap, I can ask what a second replica changes.',
      terms: 'prioritization|single node|scope|constraints',
      role: 'choice',
      urls: [],
      variants: [
        'How do you decide which system features to leave out of an initial implementation?',
        'Could you answer this question: How do you decide which system features to leave out of an initial implementation?',
        'I would like to discuss this question: How do you decide which system features to leave out of an initial implementation?'
      ]
    },
    {
      project: 'Design journey',
      title: 'How would you explain your architecture to another researcher?',
      body: 'I’d trace one PUT from the socket through the log and into the index. Then I’d run the same request again and stop it immediately after the append. Comparing what a reader can see before and after restart explains why the engine needs a recovery-required state.',
      terms: 'technical communication|diagrams|reproducibility',
      role: 'reflection',
      urls: [],
      variants: [
        'How would you explain your architecture to another researcher?',
        'Could you answer this question: How would you explain your architecture to another researcher?',
        'I would like to discuss this question: How would you explain your architecture to another researcher?'
      ]
    },
    {
      project: 'Design journey',
      topic: 'connection-finance',
      title: 'What common intellectual question connects the financial and systems projects?',
      body: 'When does an operation take effect, and how can another component tell? In reconciliation a retry can deliver one confirmed redemption twice. In VoltStore a crash can separate logging a write from publishing it. Both cases require a durable record from which I can reconstruct what happened.',
      terms: 'interdisciplinary|finance|mathematics|systems',
      role: 'reflection',
      urls: [],
      variants: [
        'What common intellectual question connects the financial and systems projects?',
        'Could you answer this question: What common intellectual question connects the financial and systems projects?',
        'I would like to discuss this question: What common intellectual question connects the financial and systems projects?'
      ]
    }
  ]
};
  return { research };
})();

const { publications } = (() => {
// Add only approved public records. Each needs a title and a body.
// Additional searchable fields are documented in the maintenance guide.
const publications = {
  questions: [],
  posts: []
};
  return { publications };
})();

const { personal } = (() => {
const personal = [
  {
    project: 'Interests and plans',
    title: 'What are your strengths?',
    body: 'I like turning a broad question into a small, testable example. If two people disagree about what a system guarantees, I’ll trace one request with them and ask where our predictions first differ. That gives us something concrete to test.',
    variants: [
      'What is your biggest strength?',
      'What are you good at?',
      'What sets you apart?',
      'What is your greatest strength?',
      'How would you describe your strengths?',
      'What do you do particularly well?',
      'What makes you a good fit for a systems team?',
      'Why should we hire you?',
      'What is a strength you bring to a team?'
    ],
    urls: [],
    topic: 'strength'
  },
  {
    project: 'Interests and plans',
    title: 'How do you approach a problem?',
    body: 'I start by writing down what I expect to happen. Then I pick the smallest example that might prove me wrong. For a storage system, that might mean one key, two requests, and a crash between them. I can add complexity once I understand that case.',
    variants: [
      'How do you approach a difficult problem?',
      'How do you tackle a new challenge?',
      'What is your problem solving process?',
      'What do you do when you get stuck?',
      'How do you deal with a challenge?',
      'How do you approach an unfamiliar problem?',
      'How do you solve problems?',
      'How do you think through a problem?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'Do you prefer working alone or in a team?',
    body: 'I like having time to sketch an idea on my own, then putting it in front of someone who sees the problem differently. A teammate can often spot a missing case in a few minutes. I’d want to return that favor by trying their examples and reviewing their reasoning.',
    variants: [
      'Do you work better alone or with others?',
      'Do you prefer independent or collaborative research?',
      'How do you balance independent work and teamwork?',
      'Do you like to work independently?',
      'Are you a team player?',
      'Do you prefer teamwork or individual work?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you want to learn from a research group?',
    body: 'I’d like to learn how other researchers decide which questions deserve a full experiment. I’d especially enjoy comparing a proof with a system trace and hearing how someone else explains the first place they disagree.',
    variants: [
      'What do you hope to learn in a lab?',
      'What do you hope to get out of joining a lab?',
      'What do you hope to gain from working in a lab?',
      'What would you hope to learn from us?',
      'What do you want to learn from your peers?',
      'What do you hope to get out of research?',
      'What would you like to learn from our group?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What would you do with a free afternoon?',
    body: 'I’d go for a swim, then take my camera out as the light starts to change. I like finding two views of the same place, one straight on and one reflected in a window or a puddle.',
    variants: [
      'What does your ideal weekend look like?',
      'How would you spend a day off?',
      'What would you do on a free day?',
      'Describe your perfect day.',
      'What would an ideal day look like for you?',
      'How would you spend a free weekend?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What is something you would love to learn outside computer science?',
    body: 'I’d like to learn more about photographing a familiar place as the light changes. I’d keep the camera in one position and make a series of exposures over an afternoon. I’m curious how little light has to change before the same scene feels different.',
    variants: [
      'What is a skill you would like to learn for fun?',
      'What do you want to learn outside your field?',
      'What is a personal project you would enjoy?',
      'What is something new you would like to try?',
      'What would you like to learn outside of research?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What would you bring to a research group?',
    body: 'I’d like to build tools the whole group can reuse. For instance, I’d make it easy to replay the precise sequence of crashes and retries that exposed a problem, so a teammate could test a different design under the same conditions.',
    variants: [
      'How would you contribute to our lab?',
      'What can you contribute?',
      'What would you contribute to a lab?',
      'How would you support other researchers?',
      'Why should we invite you to join our lab?',
      'What would you bring to the team?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'How would you test your research idea?',
    body: 'I’d start with a small model of a replicated service. I’d separate what the replicas agreed on, what they applied, and what a client saw. Then I’d check the model for counterexamples and replay the same failures in a prototype, measuring recovery time and how long the slowest requests take.',
    variants: [
      'How would you evaluate your proposed research?',
      'How would you approach this research?',
      'What research methods would you use?',
      'What would your first experiment look like?',
      'How would you test your hypothesis?'
    ],
    urls: [],
    topic: 'proposed'
  },
  {
    project: 'Interests and plans',
    title: 'What would you like to learn in the long run?',
    body: 'I’d like to explore how a design changes when we can put a bound on message delays, or when a replica can give conflicting answers. Which guarantees can we still keep, and how much extra coordination do they require?',
    variants: [
      'What would you study longer term?',
      'What is your long-term research vision?',
      'What is your long-term research agenda?',
      'How might your research evolve?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What would you like to study next?',
    body: 'I’d like to study recovery in replicated services. Imagine a client asks a service to increment a counter. The update commits, the reply is lost, and the server fails. When the client retries, how can the next server return the original result without incrementing the counter again?',
    variants: [
      'What would your first research project be?',
      'What is your next research question?',
      'What do you hope to study next?',
      'What would you work on in our lab?',
      'What would you like to investigate?',
      'What system would you like to build?',
      'What problem do you want to solve?',
      'What would you like to build next?',
      'What would you like to do in grad school?',
      'What do you hope to work on?',
      'What are you curious about?',
      'What do you want to work on next?',
      'What would you like to research in graduate school?',
      'What is a question you would like to answer?',
      'What are you hoping to study?'
    ],
    urls: [],
    keywords: ['study', 'next', 'learn', 'research', 'goals', 'graduate'],
    topic: 'next'
  },
  {
    project: 'Interests and plans',
    title: 'What do you look for in a mentor?',
    body: 'I’d value a mentor who asks me to name the assumption a design depends on, then helps me find a way to challenge it. I’d like to bring a concrete example or a small experiment to each discussion.',
    variants: [
      'What do you expect from an advisor?',
      'What kind of advisor would you like?',
      'What makes a good adviser?',
      'What guidance do you hope for?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What kind of lab would you like to join?',
    body: 'I’d love to join a systems lab where people question familiar designs, work through proofs together, and build prototypes. My ideal lab meeting would start with a puzzling failure and end with an experiment we could run that afternoon.',
    variants: [
      'What is your ideal lab?',
      'What kind of research group are you looking for?',
      'What lab do you want to join?',
      'What do you look for in a lab?',
      'Describe your ideal research environment.',
      'Which lab would you like to join?',
      'What kind of team would you like to join?',
      'What sort of lab are you looking for?',
      'What kind of laboratory do you prefer?',
      'What kind of group would you thrive in?',
      'What would your ideal lab be like?',
      'What is your ideal team?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'How do you like to collaborate?',
    body: 'I like to put a small example on the table. If we disagree about what should happen after a crash, we can each write down the reply we expect, then trace the same sequence of events together. That usually makes the assumption we disagree about easier to see.',
    variants: [
      'How do you work with others?',
      'How would you work on a team?',
      'How would you handle a disagreement?',
      'What is your collaboration style?',
      'What is your working style?',
      'How do you approach teamwork?',
      'How do you handle disagreements with a teammate?',
      'How do you approach collaboration?',
      'How do you resolve differences of opinion?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you enjoy about swimming?',
    body: 'I like the rhythm of counting strokes and the moment of quiet before I push off the wall. A few laps give me time to let a question settle without looking at a screen.',
    variants: [
      'Do you like swimming?',
      'Why do you swim?',
      'Do you play any sports?',
      'What is your favorite sport?',
      'Swimming'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you like to photograph?',
    body: 'Reflections and changing light catch my eye. I’d love to photograph the same window in all four seasons, from exactly the same spot, and see how much the pictures change.',
    variants: [
      'What kind of photography do you enjoy?',
      'Photography',
      'Do you take pictures?',
      'Do you have a photography project in mind?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you do for fun?',
    body: 'I enjoy swimming and photography. I like the quiet just below the surface of the water. With a camera, I often find myself looking for reflections and watching how the light changes a familiar place.',
    variants: [
      'What are your hobbies?',
      'Hobbies',
      'What are your personal interests?',
      'What do you like to do in your free time?',
      'What do you enjoy outside of computer science?',
      'What are your interests outside research?',
      'What are your interests?',
      'What do you do outside work?',
      'What do you like to do?',
      'How do you relax?',
      'What do you enjoy doing outside the lab?',
      'What do you do outside of school?',
      'How do you spend your time away from the computer?',
      'What are you interested in outside your field?',
      'How do you recharge?',
      'What are your nonacademic interests?',
      'What do you do on weekends?'
    ],
    urls: [],
    keywords: ['hobbies', 'fun', 'free', 'time', 'interests', 'outside', 'work'],
    topic: 'interests'
  },
  {
    project: 'Interests and plans',
    title: 'Tell me about yourself.',
    body: 'I’m Stephen Chen. I build software systems and study what happens when an operation is interrupted. One question I keep coming back to is what a service owes you once it says “saved.” Away from the keyboard, I enjoy swimming and photography.',
    variants: [
      'Can you introduce yourself?',
      'Who is Stephen Chen?',
      'How would you describe yourself?',
      'Tell me a little about yourself',
      'What should I know about you?',
      'Tell us about yourself.',
      'Could you tell me a bit about yourself?',
      'How would you introduce yourself?',
      'What can you tell me about yourself?',
      'Tell me something about yourself.'
    ],
    urls: [],
    keywords: ['about', 'yourself', 'introduce', 'yourself', 'who', 'Stephen', 'background'],
    topic: 'about'
  },
  {
    project: 'Interests and plans',
    title: 'What is your dream?',
    body: 'I’d love to discover a principle that changes how people design reliable systems. The part I’d find most rewarding is seeing another team use that idea to build something I hadn’t imagined.',
    variants: [
      'What are your dreams?',
      'What is your biggest dream?',
      'What do you aspire to?',
      'What do you hope to achieve someday?',
      'What would you love to accomplish?',
      'What is your dream job?',
      'What do you dream of doing?',
      'What do you hope to achieve in life?',
      'What is your biggest aspiration?',
      'What would you love to be known for?',
      'What are your personal aspirations?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What would a successful research project look like to you?',
    body: 'I’d like to identify exactly when a service can postpone writing something to storage and still recover correctly. A useful result would explain where that idea works, give a counterexample where it fails, and include code others can test.',
    variants: [
      'How do you define success?',
      'What impact would you like your work to have?',
      'What do you hope to contribute to systems research?',
      'What would success mean to you?',
      'What would you like your research to accomplish?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What motivates you to study systems?',
    body: 'A tiny message like “saved” can carry a lot of trust. I want to understand exactly what has to happen for those five letters to be true, even when a machine fails a moment later.',
    variants: [
      'What motivates you?',
      'Why computer systems?',
      'Why do you like systems research?',
      'What are you passionate about?',
      'Why do you care about reliability?',
      'Why research?',
      'What inspires you?',
      'Why storage systems?',
      'What inspired you to do research?',
      'Why are you interested in computer science?',
      'Why do you want to do research?',
      'Why are you interested in systems?',
      'What drives you?',
      'Why did you choose computer science?',
      'What excites you about systems research?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What research directions excite you?',
    body: 'I’m drawn to distributed systems, storage, operating systems, and systems security. The question connecting them for me is how the failures we plan for change the guarantees we can offer and the cost of providing them.',
    variants: [
      'What are your research interests?',
      'What are you interested in researching?',
      'Which areas of computer science interest you?',
      'What fields are you interested in?',
      'What do you want to research?',
      'What is your research focus?',
      'What are your future research interests?',
      'What type of research would you like to do?',
      'What kind of research do you want to do?',
      'What is your area of interest?',
      'What interests you academically?',
      'What topics would you like to research?',
      'What areas of research interest you?',
      'Which research topics excite you?'
    ],
    urls: [],
    keywords: ['research', 'direction', 'interests', 'areas'],
    topic: 'direction'
  },
  {
    project: 'Interests and plans',
    title: 'Why do you want to pursue a PhD?',
    body: 'I want time to follow a systems question from a precise claim to a working prototype. I’d like to test the claim against failures, learn from people who see different possibilities, and share a result they can reproduce.',
    variants: [
      'Do you want a PhD?',
      'Why graduate school?',
      'Why doctoral research?',
      'Do you plan to pursue doctoral studies?',
      'Why do you want to go to graduate school?',
      'Why a Ph.D.?',
      'Why grad school?',
      'Why are you interested in graduate studies?',
      'What do you hope to gain from a PhD?',
      'Why do you want to pursue research?',
      'Do you plan to get a doctorate?'
    ],
    urls: []
  },
  {
    project: 'Interests and plans',
    title: 'What do you want to do in the future?',
    body: 'I hope to pursue a PhD in computer systems and build dependable storage. I’d like to find ways for a service to recover faster while keeping every promise it made to its users before a crash.',
    variants: [
      'What are your future plans?',
      'What are your career goals?',
      'Where do you see yourself in five years?',
      'What do you want to do next?',
      'What is your ambition?',
      'Future plans',
      'What do you want to be?',
      'What do you hope to do after graduation?',
      'What are your goals?',
      'What would you like to do in the future?',
      'What do you want to do?',
      'What are your plans?',
      'What is your goal in life?',
      'What are your plans after you graduate?',
      'What would you like to do after you graduate?',
      'What will you do after graduation?',
      'What is your ultimate goal?',
      'What would you like to do with your life?',
      'Where do you see yourself in ten years?',
      'What do you hope to accomplish in the next five years?',
      'What are your short and long term goals?',
      'What kind of career do you want?',
      'What are your long-term plans?'
    ],
    urls: [],
    keywords: ['future', 'career', 'goal', 'plans'],
    topic: 'career'
  }
];
  return { personal };
})();

function record(entry, kind) {
  const authors = Array.isArray(entry.authors) ? entry.authors : [entry.authors].filter(Boolean);
  const details = [authors.join(', '), entry.venue, entry.year].filter(Boolean).join(' · ');
  const doi = String(entry.doi || '')
    .replace(/^https?:\/\/doi\.org\//i, '')
    .trim();
  const urls = [...(entry.urls || [])];
  if (/^10\.\d{4,9}\/\S+$/i.test(doi)) urls.push('https://doi.org/' + doi);
  return {
    ...entry,
    project: entry.project || (kind === 'paper' ? 'Publications' : 'Posts'),
    publication: true,
    kind,
    authors,
    details,
    doi,
    urls: [...new Set(urls)],
    keywords: [...(entry.keywords || []), ...authors, entry.year, entry.venue, doi, entry.series].filter(
      Boolean
    ),
    variants: [...new Set([...(entry.variants || []), ...(entry.aliases || [])])]
  };
}

const questions = [
  ...research.questions,
  ...publications.questions.map(entry => record(entry, 'paper')),
  ...publications.posts.map(entry => record(entry, 'post'))
];
const phrases = [...questions, ...personal].flatMap(item => [
  ...new Set([item.title, ...(item.variants || [])])
]);
window.PORTFOLIO_KNOWLEDGE = {
  meta: {
    ...research.meta,
    questions: questions.length + personal.length,
    personalQuestions: personal.length,
    questionVariants: phrases.length,
    distinctQuestionWording: new Set(phrases).size
  },
  questions,
  personal
};

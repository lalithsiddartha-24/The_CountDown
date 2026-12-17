import type { CsSubject } from "./config";

export interface CsQuestion {
  q: string;
  a: string;
}

export interface CsTopic {
  id: string;
  subject: CsSubject;
  pattern: string;
  title: string;
  mentalModel: string;
  theoryPoints: string[];
  interviewQuestions: CsQuestion[];
}

export const CS_SUBJECT_META: Record<
  CsSubject,
  { order: number; subtitle: string; focus: string }
> = {
  DBMS: {
    order: 1,
    subtitle: "Priority 01 · Data Modeling, Querying & Transactions",
    focus: "Schema patterns, indexing internals, ACID & locking, SQL query reasoning",
  },
  OS: {
    order: 2,
    subtitle: "Priority 02 · Execution, Concurrency & Memory",
    focus: "Process vs thread, scheduling, deadlocks, paging & virtual memory",
  },
  "System Design": {
    order: 3,
    subtitle: "Priority 03 · Scale, Reliability & Architecture Patterns",
    focus: "Caching, load balancing, sharding, async queues, trade-offs",
  },
  CN: {
    order: 4,
    subtitle: "Priority 04 · Protocols, Transport & Web Mechanics",
    focus: "TCP/UDP mechanics, DNS/HTTP/TLS lifecycle, routing & congestion",
  },
};

export const CS_TOPICS: CsTopic[] = [
  // ==================== 01. DBMS (16 topics) ====================
  {
    id: "dbms-1",
    subject: "DBMS",
    pattern: "Pattern 1 · Relational Modeling & Keys",
    title: "Keys, Constraints & Referential Integrity",
    mentalModel: "Keys uniquely identify tuples and enforce structural links so invalid states cannot be persisted.",
    theoryPoints: [
      "Super Key (any unique set) → Candidate Key (minimal super key) → Primary Key (chosen candidate key, NOT NULL & unique).",
      "Foreign Key maintains referential integrity between child and parent tables via ON DELETE CASCADE / RESTRICT / SET NULL.",
      "Surrogate keys (UUID/serial) decouple identity from business attributes; natural keys carry domain meaning.",
    ],
    interviewQuestions: [
      {
        q: "Difference between Primary Key, Unique Key, and Candidate Key?",
        a: "A table can have multiple Candidate Keys; one becomes the Primary Key (only 1 per table, disallows NULL). Unique keys enforce uniqueness too, allow NULLs (behavior varies by RDBMS), and a table can have several.",
      },
      {
        q: "Why avoid using mutable business fields like email as a Primary Key?",
        a: "Changing the PK forces cascading updates across every referencing foreign key and secondary index, causing write amplification.",
      },
    ],
  },
  {
    id: "dbms-2",
    subject: "DBMS",
    pattern: "Pattern 1 · Relational Modeling & Keys",
    title: "ER Modeling & Relational Mapping",
    mentalModel: "Entities become tables, 1:N relationships become foreign keys on the N-side, and M:N becomes a junction table.",
    theoryPoints: [
      "Weak entities depend on an identifying owner entity and use a partial key + owner PK as composite PK.",
      "1:1 merges or places FK with UNIQUE constraint on the optional/dependent side.",
      "M:N requires an associative (bridge) table holding both foreign keys as a composite key.",
    ],
    interviewQuestions: [
      {
        q: "How do you model a many-to-many relationship with extra attributes (e.g., student grades in courses)?",
        a: "Create a junction table (Enrollments) containing (student_id, course_id) as composite PK/FKs plus the grade column.",
      },
      {
        q: "What is a weak entity vs strong entity?",
        a: "A strong entity has its own primary key; a weak entity cannot be uniquely identified without its parent's key (e.g., OrderItem depending on Order).",
      },
    ],
  },
  {
    id: "dbms-3",
    subject: "DBMS",
    pattern: "Pattern 1 · Relational Modeling & Keys",
    title: "Functional Dependencies & Armstrong's Axioms",
    mentalModel: "X → Y means knowing X uniquely determines Y; attribute closure X+ finds all attributes determined by X.",
    theoryPoints: [
      "Core axioms: Reflexivity (if Y ⊆ X then X → Y), Augmentation (X → Y ⇒ XZ → YZ), Transitivity (X → Y, Y → Z ⇒ X → Z).",
      "Candidate key discovery: compute closure of attribute subsets; minimal subset whose closure covers all attributes is a candidate key.",
      "Canonical (minimal) cover removes extraneous attributes and redundant dependencies before schema decomposition.",
    ],
    interviewQuestions: [
      {
        q: "How do you quickly find all candidate keys of a relation?",
        a: "Attributes that never appear on the RHS of any FD must be in every candidate key. Start with those essential attributes, take their closure, and extend minimally until closure equals all attributes.",
      },
      {
        q: "What is a prime attribute?",
        a: "An attribute that belongs to at least one candidate key of the relation.",
      },
    ],
  },
  {
    id: "dbms-4",
    subject: "DBMS",
    pattern: "Pattern 1 · Relational Modeling & Keys",
    title: "Normalization (1NF → 2NF → 3NF → BCNF)",
    mentalModel: "Every non-key attribute must depend on the key, the whole key, and nothing but the key.",
    theoryPoints: [
      "1NF: Atomic values, no repeating groups. 2NF: No partial dependency (non-prime depending on proper subset of a candidate key).",
      "3NF: No transitive dependency (for every X → A, either X is super key OR A is prime attribute).",
      "BCNF: Stricter — for every non-trivial X → A, X MUST be a super key. Guarantees zero FD redundancy, though not always dependency-preserving.",
    ],
    interviewQuestions: [
      {
        q: "3NF vs BCNF — when do they differ?",
        a: "When a non-superkey determines a prime attribute (e.g., overlapping composite candidate keys). 3NF allows it to preserve dependencies; BCNF splits it to remove all redundancy.",
      },
      {
        q: "When would you intentionally denormalize?",
        a: "In read-heavy analytical or high-throughput views where multi-table JOINs become a bottleneck and stale reads are acceptable or managed via triggers/events.",
      },
    ],
  },
  {
    id: "dbms-5",
    subject: "DBMS",
    pattern: "Pattern 2 · Indexing & Storage Internals",
    title: "B-Tree vs B+ Tree Indexing",
    mentalModel: "B+ Trees push all data pointers to linked leaf nodes so internal nodes pack maximum keys and range scans become sequential.",
    theoryPoints: [
      "High branching factor keeps tree height ~3–4 even for hundreds of millions of rows (3–4 disk I/Os).",
      "B-Tree stores data pointers at internal and leaf nodes; B+ Tree stores values/row pointers ONLY at leaves.",
      "Doubly-linked leaves in B+ Tree make range queries (BETWEEN, >, ORDER BY) ultra-fast without re-traversing the tree.",
    ],
    interviewQuestions: [
      {
        q: "Why do databases prefer B+ Trees over Hash Indexes for general workloads?",
        a: "Hash indexes only support O(1) equality (=) lookups and fail on range queries (<, >, BETWEEN), prefix LIKE, and sorting.",
      },
      {
        q: "Why does a B+ Tree have smaller height than a B-Tree?",
        a: "Internal nodes in a B+ Tree omit record pointers, fitting more keys per disk page (higher fanout).",
      },
    ],
  },
  {
    id: "dbms-6",
    subject: "DBMS",
    pattern: "Pattern 2 · Indexing & Storage Internals",
    title: "Clustered, Non-Clustered & Composite Indexes",
    mentalModel: "Clustered index defines physical row order (1 per table); secondary indexes map keys back to clustered/heap pointers.",
    theoryPoints: [
      "Covering Index: when all SELECTed columns exist in the index itself, avoiding a table heap lookup (Index-Only Scan).",
      "Leftmost Prefix Rule: an index on (a, b, c) accelerates queries on (a), (a,b), (a,b,c), NOT (b) or (c) alone.",
      "Write trade-off: every extra index slows down INSERT/UPDATE/DELETE because all affected B+ Trees must update.",
    ],
    interviewQuestions: [
      {
        q: "How does a query on WHERE b = 5 behave if the index is on (a, b)?",
        a: "It usually cannot use the B+ Tree efficiently (full index/table scan) because the tree is sorted primarily by 'a', violating the leftmost prefix rule.",
      },
      {
        q: "What is a covering index?",
        a: "An index containing all columns requested by a query, allowing the engine to satisfy the query purely from index pages.",
      },
    ],
  },
  {
    id: "dbms-7",
    subject: "DBMS",
    pattern: "Pattern 2 · Indexing & Storage Internals",
    title: "Query Execution Pipeline & EXPLAIN Plans",
    mentalModel: "SQL is declarative: Parser → Rewriter → Cost-Based Optimizer (picks join/scan plan) → Executor.",
    theoryPoints: [
      "Scan types from fastest to slowest (typically): Index-Only Scan → Index Scan → Bitmap Scan → Sequential Scan.",
      "Join algorithms: Nested Loop Join (small/indexed), Hash Join (large unsorted equality joins), Sort-Merge Join (pre-sorted inputs).",
      "Optimizer relies on table statistics (histograms, cardinality); stale stats cause bad plans (fix with ANALYZE).",
    ],
    interviewQuestions: [
      {
        q: "Why might Postgres pick a Sequential Scan even when an index exists?",
        a: "If the table is small or the predicate matches >10–15% of rows (low selectivity), sequential I/O is cheaper than random index + heap lookups.",
      },
      {
        q: "Logical execution order of a SQL query?",
        a: "FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.",
      },
    ],
  },
  {
    id: "dbms-8",
    subject: "DBMS",
    pattern: "Pattern 3 · SQL Query Patterns",
    title: "Joins, Self-Joins & NULL Traps",
    mentalModel: "INNER keeps intersections; LEFT keeps all left rows (filling right NULLs); NULL never equals NULL.",
    theoryPoints: [
      "Filter placement trap: putting a right-table filter in WHERE turns a LEFT JOIN into an INNER JOIN; keep it in ON.",
      "Self-joins model hierarchies (employees → managers) or pairwise row comparisons within the same table.",
      "NOT IN fails silently if the subquery returns even one NULL; prefer NOT EXISTS or LEFT JOIN ... WHERE right.id IS NULL.",
    ],
    interviewQuestions: [
      {
        q: "Why does WHERE col NOT IN (SELECT x FROM t) return 0 rows if t has a NULL?",
        a: "In 3-valued SQL logic, col != NULL evaluates to UNKNOWN, making the entire AND chain UNKNOWN/false.",
      },
      {
        q: "Difference between WHERE and HAVING?",
        a: "WHERE filters individual rows before aggregation; HAVING filters aggregated groups after GROUP BY.",
      },
    ],
  },
  {
    id: "dbms-9",
    subject: "DBMS",
    pattern: "Pattern 3 · SQL Query Patterns",
    title: "Window Functions, CTEs & Top-N Per Group",
    mentalModel: "GROUP BY collapses rows into one per group; Window functions compute across a frame while keeping every row intact.",
    theoryPoints: [
      "RANK() skips numbers on ties (1,1,3); DENSE_RANK() does not (1,1,2); ROW_NUMBER() assigns unique sequence (1,2,3).",
      "Top-N per group pattern: wrap ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary DESC) in a CTE and filter rn <= N.",
      "LAG/LEAD enable row-over-row deltas (e.g., day-over-day growth, session gap detection) without self-joins.",
    ],
    interviewQuestions: [
      {
        q: "Find the 2nd highest salary per department cleanly.",
        a: "Use a CTE with DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) as rnk, then SELECT WHERE rnk = 2.",
      },
      {
        q: "CTE vs Subquery vs Temporary Table?",
        a: "CTEs improve readability and support recursion; temp tables materialize intermediate results with their own indexes for reuse across multiple statements.",
      },
    ],
  },
  {
    id: "dbms-10",
    subject: "DBMS",
    pattern: "Pattern 4 · Transactions, ACID & Concurrency",
    title: "ACID Properties & Write-Ahead Logging (WAL)",
    mentalModel: "Log changes sequentially to disk BEFORE mutating data pages in memory so crashes can always redo or undo cleanly.",
    theoryPoints: [
      "Atomicity (all-or-nothing via Undo log), Consistency (valid state transitions), Isolation (concurrent txns don't corrupt), Durability (persisted via Redo/WAL).",
      "WAL guarantees durability with fast sequential appends instead of slow random page flushes on every commit.",
      "Checkpointing periodically flushes dirty buffer pages to disk to bound recovery replay time.",
    ],
    interviewQuestions: [
      {
        q: "How does a database guarantee Durability without flushing full data pages on every commit?",
        a: "Through Write-Ahead Logging (WAL): appending small sequential log records and calling fsync on the log is vastly faster than random page writes.",
      },
      {
        q: "What happens during crash recovery (ARIES style)?",
        a: "Analysis finds dirty pages and active txns at crash, Redo replays committed changes from WAL, Undo rolls back uncommitted transactions.",
      },
    ],
  },
  {
    id: "dbms-11",
    subject: "DBMS",
    pattern: "Pattern 4 · Transactions, ACID & Concurrency",
    title: "Read Anomalies & SQL Isolation Levels",
    mentalModel: "Higher isolation trades concurrency throughput for stricter protection against Dirty, Non-Repeatable, and Phantom reads.",
    theoryPoints: [
      "Dirty Read: reading uncommitted data. Non-Repeatable Read: same row read twice returns different values. Phantom Read: same range query returns new/deleted rows.",
      "Read Uncommitted (allows all) → Read Committed (prevents dirty) → Repeatable Read (prevents dirty + non-repeatable) → Serializable (prevents all including phantoms).",
      "Default in PostgreSQL/Oracle is Read Committed; in MySQL InnoDB it is Repeatable Read.",
    ],
    interviewQuestions: [
      {
        q: "Non-repeatable read vs Phantom read?",
        a: "Non-repeatable read means an existing row was modified/deleted between two reads; phantom read means newly inserted rows match your WHERE range on the second read.",
      },
      {
        q: "Does Repeatable Read prevent Lost Updates?",
        a: "Standard lock-based Repeatable Read can still suffer write skew/lost updates unless using MVCC snapshot validation, SELECT FOR UPDATE, or Serializable.",
      },
    ],
  },
  {
    id: "dbms-12",
    subject: "DBMS",
    pattern: "Pattern 4 · Transactions, ACID & Concurrency",
    title: "MVCC, Locking & Deadlock Prevention",
    mentalModel: "MVCC gives readers a consistent snapshot without blocking writers; writers only contend with other writers.",
    theoryPoints: [
      "MVCC stores row versions (xmin/xmax in Postgres, undo segments in InnoDB) so readers never block writers.",
      "Two-Phase Locking (2PL): growing phase (acquire locks) then shrinking phase (release locks) guarantees conflict serializability.",
      "Optimistic locking uses a version column (WHERE id = ? AND version = ?) for low-contention updates; Pessimistic uses SELECT ... FOR UPDATE.",
    ],
    interviewQuestions: [
      {
        q: "How does MVCC improve read performance compared to shared/exclusive locks?",
        a: "Readers read an older committed snapshot version instead of waiting for exclusive write locks to release.",
      },
      {
        q: "How do databases detect and resolve deadlocks?",
        a: "Maintain a wait-for graph; if a cycle is detected, abort the victim transaction with the lowest rollback cost.",
      },
    ],
  },
  {
    id: "dbms-13",
    subject: "DBMS",
    pattern: "Pattern 4 · Transactions, ACID & Concurrency",
    title: "Serializability & Precedence Graphs",
    mentalModel: "A schedule is conflict-serializable iff its precedence graph (edges between conflicting ops of different txns) is acyclic.",
    theoryPoints: [
      "Conflicting operations: same data item, different transactions, at least one is a Write (RW, WR, WW).",
      "Topological order of the acyclic precedence graph gives an equivalent serial execution order.",
      "View serializability is broader than conflict serializability (allows blind writes) but NP-complete to test.",
    ],
    interviewQuestions: [
      {
        q: "How do you check if a given schedule S is conflict serializable?",
        a: "Draw a node per transaction, add directed edge Ti → Tj whenever Ti has a conflicting operation before Tj on the same item; if no cycles exist, it is conflict serializable.",
      },
      {
        q: "What is a cascading rollback and how does Strict 2PL prevent it?",
        a: "When Tj reads uncommitted data from Ti and Ti aborts, Tj must also abort. Strict 2PL holds all exclusive locks until commit/abort, making schedules cascadeless.",
      },
    ],
  },
  {
    id: "dbms-14",
    subject: "DBMS",
    pattern: "Pattern 5 · Storage & Modern Databases",
    title: "OLTP vs OLAP & Row vs Columnar Storage",
    mentalModel: "Row stores optimize single-record transactional writes; Columnar stores optimize analytical scans & compression.",
    theoryPoints: [
      "OLTP (Postgres, MySQL): short point queries, high concurrency, normalized schema, row-oriented pages.",
      "OLAP (ClickHouse, BigQuery, Redshift): wide aggregations across millions of rows, star/snowflake schema, column-oriented.",
      "Columnar stores read only queried columns and compress homogeneous data tightly (RLE, dictionary encoding).",
    ],
    interviewQuestions: [
      {
        q: "Why are columnar databases bad for frequent single-row INSERT/UPDATEs?",
        a: "Updating one row requires touching N separate column files/blocks instead of one contiguous row page.",
      },
      {
        q: "Star schema vs Snowflake schema?",
        a: "Star has a central fact table joined to denormalized dimension tables (fewer joins, faster reads); Snowflake normalizes dimensions into sub-tables.",
      },
    ],
  },
  {
    id: "dbms-15",
    subject: "DBMS",
    pattern: "Pattern 5 · Storage & Modern Databases",
    title: "B+ Tree vs LSM-Tree Write Engines",
    mentalModel: "B+ Trees update pages in place (fast reads); LSM-Trees buffer writes in MemTable + append SSTables (ultra-fast writes).",
    theoryPoints: [
      "LSM-Tree path: WAL + in-memory MemTable → immutable sorted SSTables on disk → background compaction.",
      "Reads on LSM check MemTable + multiple SSTables, using Bloom filters to skip SSTables that definitely lack the key.",
      "Used in RocksDB, Cassandra, LevelDB; B+ Trees dominate PostgreSQL, MySQL InnoDB.",
    ],
    interviewQuestions: [
      {
        q: "What role do Bloom filters play in an LSM-Tree?",
        a: "They provide a fast probabilistic check in RAM to rule out SSTables that don't contain a requested key, avoiding unnecessary disk reads.",
      },
      {
        q: "Why do LSM-Trees need compaction?",
        a: "To merge duplicate/tombstoned keys across SSTables, reclaim disk space, and keep read fanout bounded.",
      },
    ],
  },
  {
    id: "dbms-16",
    subject: "DBMS",
    pattern: "Pattern 5 · Storage & Modern Databases",
    title: "Partitioning, Replication & Connection Pooling",
    mentalModel: "Partitioning splits one large table locally for query pruning; Replication scales reads/HA; Pooling bounds DB memory.",
    theoryPoints: [
      "Range, List, and Hash partitioning enable partition pruning so queries scan only relevant child partitions.",
      "Read replicas use asynchronous replication (eventual consistency / replication lag) vs synchronous (higher latency, zero data loss).",
      "Each DB connection consumes MBs of RAM and OS context overhead — use PgBouncer/pooling in serverless/Node backends.",
    ],
    interviewQuestions: [
      {
        q: "How do you avoid reading stale data right after writing in a primary-replica setup?",
        a: "Route read-your-own-writes queries to the primary for a short window, or wait until the replica's LSN catches up.",
      },
      {
        q: "Partitioning vs Sharding?",
        a: "Partitioning splits data across segments within a single DB node; sharding distributes partitions across independent DB servers.",
      },
    ],
  },

  // ==================== 02. OS (16 topics) ====================
  {
    id: "os-1",
    subject: "OS",
    pattern: "Pattern 1 · Kernel, Processes & Threads",
    title: "OS Architecture, User vs Kernel Mode & Syscalls",
    mentalModel: "The OS isolates untrusted user programs via CPU privilege rings; syscalls are the controlled trap gate into kernel mode.",
    theoryPoints: [
      "Dual-mode execution (User mode vs Kernel mode) prevents user code from executing privileged hardware instructions directly.",
      "System call flow: user wrapper → software interrupt/syscall instruction → save user registers → kernel handler → return.",
      "Monolithic (Linux: fast IPC, large kernel) vs Microkernel (minimal kernel, user-space drivers, safer isolation, IPC overhead).",
    ],
    interviewQuestions: [
      {
        q: "Why are system calls much slower than regular function calls?",
        a: "They require a privilege mode switch, saving/restoring CPU register state, kernel stack switch, and potential TLB/cache flush (Spectre mitigations).",
      },
      {
        q: "What happens during a hardware interrupt vs a trap/exception?",
        a: "Interrupts are asynchronous external signals (timer, disk I/O); traps/exceptions are synchronous events triggered by the current instruction (syscall, divide-by-zero, page fault).",
      },
    ],
  },
  {
    id: "os-2",
    subject: "OS",
    pattern: "Pattern 1 · Kernel, Processes & Threads",
    title: "Process Lifecycle, PCB & Context Switching",
    mentalModel: "A process is an isolated resource container; context switching swaps PCBs (registers, PC, page table pointer) to multiplex the CPU.",
    theoryPoints: [
      "Process states: New → Ready → Running ↔ Waiting/Blocked → Terminated.",
      "Process Control Block (PCB) holds PID, state, program counter, CPU registers, memory maps (CR3), and open file descriptors.",
      "fork() creates a child using Copy-on-Write (CoW) pages so memory isn't physically copied unless modified.",
    ],
    interviewQuestions: [
      {
        q: "Zombie process vs Orphan process?",
        a: "A Zombie has terminated but its exit status hasn't been reaped via wait() by its parent (entry stays in process table). An Orphan is still running after its parent exited and gets adopted by init/PID 1.",
      },
      {
        q: "How does Copy-on-Write make fork() fast?",
        a: "Parent and child initially share read-only physical pages; a physical copy happens only on the first write fault to a shared page.",
      },
    ],
  },
  {
    id: "os-3",
    subject: "OS",
    pattern: "Pattern 1 · Kernel, Processes & Threads",
    title: "Threads, Multithreading Models & Concurrency",
    mentalModel: "Processes isolate memory; threads share code/heap/FDs within a process while keeping private stacks and registers.",
    theoryPoints: [
      "Thread context switch is cheaper than process switch because the virtual address space (page tables / TLB) does not change.",
      "User-level threads (fast, invisible to kernel — one blocking syscall stalls all) vs Kernel-level threads (true multicore parallelism).",
      "1:1 model (Linux pthreads/NPTL) maps each user thread to a kernel thread; M:N multiplexes coroutines/goroutines onto OS threads.",
    ],
    interviewQuestions: [
      {
        q: "What do threads in the same process share vs keep private?",
        a: "Shared: heap, global/static data, code segment, open file descriptors. Private: stack, registers, program counter, thread-local storage (TLS).",
      },
      {
        q: "Why can't Python threads speed up CPU-bound work while Node.js/Go handle concurrency differently?",
        a: "CPython's GIL allows one thread to execute bytecode at a time; Go uses an M:N goroutine scheduler across cores; Node.js uses an event loop + libuv thread pool for I/O.",
      },
    ],
  },
  {
    id: "os-4",
    subject: "OS",
    pattern: "Pattern 1 · Kernel, Processes & Threads",
    title: "Inter-Process Communication (IPC)",
    mentalModel: "Because processes have isolated address spaces, they exchange data either through kernel buffers (pipes/sockets) or shared mapped pages.",
    theoryPoints: [
      "Pipes (unidirectional, related processes) & FIFOs (named pipes) copy data user → kernel → user.",
      "Shared Memory (shmget/mmap) is the fastest IPC (zero kernel copy after setup) but requires explicit synchronization (semaphores).",
      "Message Queues & Unix Domain Sockets provide structured framing and bidirectional local communication.",
    ],
    interviewQuestions: [
      {
        q: "Which IPC mechanism is fastest and why?",
        a: "Shared memory, because processes map the same physical RAM pages directly and avoid copying bytes through kernel space on every read/write.",
      },
      {
        q: "Pipe vs Socket?",
        a: "Pipes are unidirectional byte streams limited to a single host; sockets are bidirectional and work both locally (Unix domain) and across networks (TCP/UDP).",
      },
    ],
  },
  {
    id: "os-5",
    subject: "OS",
    pattern: "Pattern 2 · CPU Scheduling Patterns",
    title: "Non-Preemptive & Preemptive Scheduling (FCFS, SJF, RR)",
    mentalModel: "Scheduling balances throughput/turnaround (favor short jobs) against responsiveness/fairness (preempt with time slices).",
    theoryPoints: [
      "FCFS suffers from the Convoy Effect (short jobs stuck behind one long CPU-bound job).",
      "SJF / SRTF minimizes average waiting time theoretically, but burst lengths are unknown and long jobs can starve.",
      "Round Robin uses a fixed time quantum q: too large degrades to FCFS; too small explodes context-switch overhead.",
    ],
    interviewQuestions: [
      {
        q: "Why does SRTF give minimum average waiting time?",
        a: "Always running the job with the least remaining work clears short tasks earliest, minimizing total queued wait across all processes.",
      },
      {
        q: "How do you pick a good Round Robin time quantum?",
        a: "Large enough that ~80% of CPU bursts finish within one quantum, keeping context-switch overhead under ~1–5%.",
      },
    ],
  },
  {
    id: "os-6",
    subject: "OS",
    pattern: "Pattern 2 · CPU Scheduling Patterns",
    title: "Priority Scheduling, MLFQ & Linux CFS",
    mentalModel: "MLFQ rewards interactive I/O jobs with higher priority and demotes CPU hogs; CFS gives every task a fair share of virtual runtime.",
    theoryPoints: [
      "Starvation in priority scheduling is solved by Aging (gradually boosting priority of waiting tasks).",
      "Multi-Level Feedback Queue (MLFQ): new jobs start high, get demoted if they exhaust quantum, and periodically boost all jobs.",
      "Linux CFS tracks vruntime in a Red-Black Tree and picks the leftmost (lowest vruntime) runnable task.",
    ],
    interviewQuestions: [
      {
        q: "What is Priority Inversion and how is it fixed?",
        a: "A low-priority task holds a lock needed by a high-priority task while a medium-priority task preempts the low-priority one. Fixed via Priority Inheritance.",
      },
      {
        q: "How does MLFQ distinguish interactive vs CPU-bound tasks without knowing bursts upfront?",
        a: "Tasks that yield early for I/O stay in high-priority queues; tasks that consume their entire time slice drop down.",
      },
    ],
  },
  {
    id: "os-7",
    subject: "OS",
    pattern: "Pattern 3 · Synchronization & Deadlocks",
    title: "Critical Section, Mutexes & Semaphores",
    mentalModel: "Mutexes enforce ownership around a critical section; Semaphores are counters for resource availability or thread signaling.",
    theoryPoints: [
      "Critical section requirements: Mutual Exclusion, Progress (no deadlock), Bounded Waiting (no starvation).",
      "Mutex has ownership (only locking thread unlocks); Binary Semaphore can be signaled by another thread (producer-consumer).",
      "Spinlock busy-waits (good for short kernel locks on multicore); Mutex sleeps (better for longer waits).",
    ],
    interviewQuestions: [
      {
        q: "When is a Spinlock better than a Mutex?",
        a: "On multiprocessor systems when the expected lock hold time is shorter than two context switches, avoiding sleep/wake scheduling overhead.",
      },
      {
        q: "Can a binary semaphore replace a mutex safely?",
        a: "Not safely for ownership/priority-inheritance guarantees, because any thread can mistakenly call signal() on a semaphore.",
      },
    ],
  },
  {
    id: "os-8",
    subject: "OS",
    pattern: "Pattern 3 · Synchronization & Deadlocks",
    title: "Classic Concurrency Problems (Producer-Consumer, Readers-Writers)",
    mentalModel: "Separate counting slots (empty/full semaphores) from mutual exclusion (mutex), and always lock mutex inside slot checks.",
    theoryPoints: [
      "Producer-Consumer: wait(empty) → lock(mutex) → push → unlock(mutex) → signal(full). Reversing mutex & empty causes deadlock!",
      "Readers-Writers: multiple readers allowed simultaneously; writers require exclusive access (beware writer starvation).",
      "Condition Variables let threads atomically release a mutex and sleep until a predicate becomes true (always wait in a while loop for spurious wakeups).",
    ],
    interviewQuestions: [
      {
        q: "Why should pthread_cond_wait always be inside a while loop instead of an if?",
        a: "To guard against spurious wakeups and stolen conditions where another thread consumed the state before the woken thread re-acquired the mutex.",
      },
      {
        q: "What happens if Producer acquires mutex before wait(empty)?",
        a: "If the buffer is full, Producer sleeps while holding the mutex, preventing Consumer from ever entering to drain the buffer — instant deadlock.",
      },
    ],
  },
  {
    id: "os-9",
    subject: "OS",
    pattern: "Pattern 3 · Synchronization & Deadlocks",
    title: "Deadlocks: Coffman Conditions & Handling",
    mentalModel: "All 4 Coffman conditions must hold simultaneously for deadlock; breaking just ONE makes deadlock structurally impossible.",
    theoryPoints: [
      "4 Conditions: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.",
      "Prevention: break Circular Wait cleanly by enforcing a strict global lock acquisition order (L1 < L2).",
      "Avoidance (Banker's Algorithm) checks safe states dynamically; Detection/Recovery kills or preempts a cycle participant.",
    ],
    interviewQuestions: [
      {
        q: "What is the most practical way to prevent deadlocks in production application code?",
        a: "Global lock ordering (always acquire locks in a canonical ID order) or lock timeouts with exponential backoff.",
      },
      {
        q: "Deadlock vs Livelock vs Starvation?",
        a: "Deadlock: threads blocked forever waiting on each other. Livelock: threads actively change state reacting to each other without making progress. Starvation: a ready thread never gets resources.",
      },
    ],
  },
  {
    id: "os-10",
    subject: "OS",
    pattern: "Pattern 4 · Memory & Virtual Memory",
    title: "Paging, Multi-Level Page Tables & TLB",
    mentalModel: "Virtual memory gives every process a private contiguous address space mapped in fixed-size 4KB pages, cached in the TLB.",
    theoryPoints: [
      "Paging eliminates external fragmentation; only minor internal fragmentation occurs on the last page.",
      "Address translation: Virtual Address = [Page Number | Offset] → Page Table gives Frame Number → Physical Address.",
      "TLB (Translation Lookaside Buffer) is a fast hardware associative cache for recent page mappings; Effective Access Time relies heavily on TLB hit ratio.",
    ],
    interviewQuestions: [
      {
        q: "Why do 64-bit OSes use 4-level (or 5-level) page tables instead of a flat array?",
        a: "A flat page table for a 48-bit virtual address space would waste gigabytes per process; multi-level trees only allocate page tables for mapped virtual regions.",
      },
      {
        q: "What happens to the TLB on a process context switch?",
        a: "Entries are either flushed or tagged with an Address Space Identifier (ASID/PCID) so another process doesn't hit stale translations.",
      },
    ],
  },
  {
    id: "os-11",
    subject: "OS",
    pattern: "Pattern 4 · Memory & Virtual Memory",
    title: "Demand Paging, Page Faults & Replacement",
    mentalModel: "Load pages lazily on first access; when RAM is full, evict the page least likely to be needed soon (LRU approximation).",
    theoryPoints: [
      "Page Fault flow: trap to OS → verify valid VMA → allocate free frame (or evict) → disk read → update PTE → restart instruction.",
      "Belady's Anomaly: FIFO can incur MORE page faults when given more frames; stack algorithms like LRU and Optimal never do.",
      "Real OSes approximate LRU using the Clock (Second Chance) algorithm via hardware Reference/Accessed bits.",
    ],
    interviewQuestions: [
      {
        q: "Why don't real OS kernels maintain an exact LRU linked list on every memory access?",
        a: "Updating a doubly-linked list on every single CPU memory instruction would be prohibitively slow; hardware only sets a single Accessed bit per PTE.",
      },
      {
        q: "Minor page fault vs Major page fault?",
        a: "Minor fault: page is already in RAM (e.g., shared lib or CoW zero-fill) and just needs PTE mapping. Major fault: requires slow disk I/O from swap or file.",
      },
    ],
  },
  {
    id: "os-12",
    subject: "OS",
    pattern: "Pattern 4 · Memory & Virtual Memory",
    title: "Thrashing, Working Set & Memory Allocation",
    mentalModel: "When active working sets exceed physical RAM, the CPU spends all its time swapping pages instead of executing instructions.",
    theoryPoints: [
      "Working Set Model tracks the unique pages accessed in the last Δ references; sum of working sets must fit in RAM.",
      "Fixes for thrashing: suspend/swap out processes (reduce degree of multiprogramming) or use Page Fault Frequency bounds.",
      "User-space allocators (malloc/jemalloc) request large arenas via mmap/brk and manage size-class free lists to avoid syscall overhead.",
    ],
    interviewQuestions: [
      {
        q: "What symptoms indicate thrashing in a system?",
        a: "Plummeting CPU utilization, 100% disk/swap I/O saturation, and skyrocketing page-fault rates simultaneously.",
      },
      {
        q: "Internal vs External Fragmentation?",
        a: "Internal: wasted space inside an allocated fixed block (paging). External: enough total free memory exists, but split into non-contiguous holes (contiguous allocation/malloc).",
      },
    ],
  },
  {
    id: "os-13",
    subject: "OS",
    pattern: "Pattern 5 · File Systems, I/O & Virtualization",
    title: "Inodes, Directories & File System Internals",
    mentalModel: "Filenames live in directories; metadata and block pointers live in inodes; file descriptors index per-process open tables.",
    theoryPoints: [
      "Inode holds size, permissions, timestamps, link count, and direct/indirect data block pointers — NOT the filename.",
      "Hard link points to the same inode (cannot span filesystems or directories); Soft/Symbolic link stores a path string (can dangle).",
      "Journaling (ext4) writes metadata intent to a journal before modifying filesystem structures, enabling fast crash recovery without full fsck.",
    ],
    interviewQuestions: [
      {
        q: "If you delete an open file with rm, why isn't disk space freed immediately?",
        a: "rm removes the directory entry and decrements the inode link count, but the kernel keeps the inode and data blocks alive until the last open file descriptor closes.",
      },
      {
        q: "Hard link vs Soft link?",
        a: "Hard link shares the exact same inode number and data remains if the original name is deleted; soft link is a separate inode pointing to a path and breaks if the target moves.",
      },
    ],
  },
  {
    id: "os-14",
    subject: "OS",
    pattern: "Pattern 5 · File Systems, I/O & Virtualization",
    title: "I/O Multiplexing, DMA & Zero-Copy",
    mentalModel: "DMA offloads byte transfers from CPU; epoll watches thousands of sockets in O(ready); sendfile skips user-space copies.",
    theoryPoints: [
      "DMA lets disk/NIC controllers write directly to RAM and interrupt the CPU only when the full buffer completes.",
      "select/poll scan O(N) FDs every call; epoll (Linux) registers FDs once in kernel RB-tree and returns only ready FDs.",
      "Zero-copy (sendfile) moves file data from kernel page cache directly to NIC socket buffer, avoiding 2 redundant CPU copies.",
    ],
    interviewQuestions: [
      {
        q: "How does Node.js / Nginx handle 100k concurrent connections on few threads?",
        a: "Using kernel event notification (epoll/kqueue) in an event loop — threads only wake for sockets with actual ready I/O instead of blocking 1-thread-per-connection.",
      },
      {
        q: "Buffered I/O vs Direct I/O?",
        a: "Buffered I/O uses OS Page Cache (faster repeated reads, async writeback); Direct I/O (O_DIRECT) bypasses page cache so databases like Postgres/MySQL can manage their own buffer pool.",
      },
    ],
  },
  {
    id: "os-15",
    subject: "OS",
    pattern: "Pattern 5 · File Systems, I/O & Virtualization",
    title: "Storage, SSDs & Disk Scheduling",
    mentalModel: "HDDs are dominated by mechanical seek time; SSDs have uniform random reads but require wear leveling and block erasures.",
    theoryPoints: [
      "HDD scheduling (SCAN / C-SCAN) sweeps the disk arm cleanly to avoid starvation and minimize seek distance.",
      "SSDs read/write at page granularity (4–16KB) but can only erase at block granularity (MBs), causing write amplification.",
      "TRIM informs the SSD controller which blocks are deleted so garbage collection stays fast.",
    ],
    interviewQuestions: [
      {
        q: "Why do SSDs slow down when nearly full?",
        a: "Fewer free erased blocks force frequent read-modify-erase-write garbage collection cycles during incoming writes.",
      },
      {
        q: "C-SCAN vs SCAN disk scheduling?",
        a: "SCAN reverses direction at both ends (favoring middle cylinders); C-SCAN returns to start without servicing on the return sweep, giving uniform wait times.",
      },
    ],
  },
  {
    id: "os-16",
    subject: "OS",
    pattern: "Pattern 5 · File Systems, I/O & Virtualization",
    title: "Containers vs VMs (Namespaces & cgroups)",
    mentalModel: "VMs virtualize hardware with a guest OS per instance; Containers share the host Linux kernel using Namespaces + cgroups.",
    theoryPoints: [
      "Namespaces isolate what a process can SEE (PID, net, mnt, ipc, uts, user).",
      "cgroups (Control Groups) limit what a process can USE (CPU shares, memory limits, I/O bandwidth).",
      "Union/OverlayFS stacks immutable image layers with a thin writable container layer via Copy-on-Write.",
    ],
    interviewQuestions: [
      {
        q: "Why do containers start in milliseconds while VMs take seconds?",
        a: "Containers don't boot a hypervisor or separate guest OS kernel — they simply spawn an isolated user-space process on the already-running host kernel.",
      },
      {
        q: "Which two Linux primitives power Docker containers?",
        a: "Namespaces (resource visibility isolation) and cgroups (resource usage quotas), plus OverlayFS for layered images.",
      },
    ],
  },

  // ==================== 03. SYSTEM DESIGN (14 topics) ====================
  {
    id: "sd-1",
    subject: "System Design",
    pattern: "Pattern 1 · Foundations & Latency Math",
    title: "Scalability, Throughput, Latency & Back-of-Envelope Math",
    mentalModel: "Design from numbers first: QPS, storage/day, and P99 tail latency dictate whether a single node suffices or you must partition.",
    theoryPoints: [
      "Latency numbers to know: L1/RAM (~100ns), SSD read (~100µs), cross-AZ RPC (~1ms), cross-continent (~100ms).",
      "1 day = 86,400s ≈ 10^5s; 1M requests/day ≈ 12 QPS average (peak ~3–5× = 50 QPS).",
      "Tail latency (P95/P99) matters more than average because fanout across N microservices amplifies slow responses.",
    ],
    interviewQuestions: [
      {
        q: "Why optimize P99 latency instead of mean latency?",
        a: "In distributed fanout (e.g., 1 page calls 20 services), even a 1% slow rate per service means ~18% of user requests hit at least one slow call.",
      },
      {
        q: "Vertical vs Horizontal scaling trade-off?",
        a: "Vertical scaling is simpler (no distributed state) but hits hardware ceiling and single-point-of-failure; horizontal scales infinitely via stateless tiers and sharding.",
      },
    ],
  },
  {
    id: "sd-2",
    subject: "System Design",
    pattern: "Pattern 1 · Foundations & Latency Math",
    title: "CAP Theorem, PACELC & Consistency Models",
    mentalModel: "Network partitions (P) are inevitable; choose Availability (AP) or strict Consistency (CP) during partitions, and Latency vs Consistency normally.",
    theoryPoints: [
      "CP systems (ZooKeeper, etcd, HBase) reject writes/reads on the minority partition to prevent split-brain.",
      "AP systems (Cassandra, DynamoDB default) stay writable everywhere and reconcile via Last-Write-Wins or vector clocks.",
      "Quorum rule: R + W > N ensures strong read-your-write overlap across N replicas.",
    ],
    interviewQuestions: [
      {
        q: "Why is CAP often misunderstood as 'pick any 2 of 3'?",
        a: "You cannot opt out of Partitions (P) in a real network. You only choose between C and A *when* a partition occurs; PACELC extends this to latency vs consistency in normal operation.",
      },
      {
        q: "When would you choose Eventual Consistency vs Strong Consistency?",
        a: "Eventual for social likes, feeds, analytics; Strong for bank balances, seat reservations, inventory deduction.",
      },
    ],
  },
  {
    id: "sd-3",
    subject: "System Design",
    pattern: "Pattern 2 · Traffic & Edge Patterns",
    title: "Load Balancing (L4 vs L7) & Health Checks",
    mentalModel: "L4 routes fast by IP/TCP tuple; L7 inspects HTTP headers/paths for smart routing, TLS termination, and sticky sessions.",
    theoryPoints: [
      "Algorithms: Round Robin, Weighted RR, Least Connections (best for variable request durations), Consistent Hash.",
      "L4 (NLB, IPVS) doesn't decrypt TLS or parse HTTP — ultra-high PPS; L7 (ALB, Nginx, Envoy) enables path routing, rate limiting, and retries.",
      "Active health checks remove dead backends automatically; pair with graceful draining on deploy.",
    ],
    interviewQuestions: [
      {
        q: "Why should backend services stay stateless behind a load balancer?",
        a: "Any node can handle any request, enabling seamless autoscaling and rolling restarts without breaking user sessions.",
      },
      {
        q: "When is Least Connections better than Round Robin?",
        a: "When requests have uneven processing times (e.g., mix of fast health pings and heavy AI/PDF jobs), preventing slow queues from piling onto one node.",
      },
    ],
  },
  {
    id: "sd-4",
    subject: "System Design",
    pattern: "Pattern 2 · Traffic & Edge Patterns",
    title: "CDNs, Edge Caching & DNS Routing",
    mentalModel: "Push static/cacheable content to PoPs physically close to users so origin servers only handle dynamic cache misses.",
    theoryPoints: [
      "Pull CDN fetches from origin on first miss and caches via Cache-Control TTL; Push CDN uploads assets upfront.",
      "Cache invalidation at CDN: versioned filenames (app.a1b2c3.js) beat manual purge calls.",
      "Geo-DNS / Anycast routes users to the nearest healthy edge region.",
    ],
    interviewQuestions: [
      {
        q: "How do you safely cache personalized pages vs public pages on a CDN?",
        a: "Never cache private user data on shared CDN keys unless partitioned or using short-lived edge tokens; cache public shell/assets and fetch user data via API.",
      },
      {
        q: "What is Cache-Control: stale-while-revalidate?",
        a: "Serves slightly expired cached content immediately for speed while asynchronously refreshing it in the background.",
      },
    ],
  },
  {
    id: "sd-5",
    subject: "System Design",
    pattern: "Pattern 2 · Traffic & Edge Patterns",
    title: "Rate Limiting & API Gateway Patterns",
    mentalModel: "Protect downstream services from abuse and cascading overload using Token Bucket or Sliding Window counters at the edge.",
    theoryPoints: [
      "Token Bucket allows controlled bursts up to bucket capacity while enforcing average steady rate.",
      "Sliding Window Log / Counter avoids the 2× boundary spike problem of Fixed Window counters.",
      "Distributed rate limiting uses Redis Lua scripts (atomic check + increment) and returns HTTP 429 + Retry-After.",
    ],
    interviewQuestions: [
      {
        q: "Why does Fixed Window rate limiting allow 2× bursts at boundaries?",
        a: "A user can send 100 requests at 00:59 and another 100 at 01:01 — 200 requests in 2 seconds despite a 100/min limit.",
      },
      {
        q: "Token Bucket vs Leaky Bucket?",
        a: "Token Bucket permits bursts up to capacity when tokens accumulate; Leaky Bucket smooths output strictly to a constant outflow rate.",
      },
    ],
  },
  {
    id: "sd-6",
    subject: "System Design",
    pattern: "Pattern 3 · Caching & Data Scaling",
    title: "Caching Strategies (Cache-Aside, Write-Through, Write-Back)",
    mentalModel: "Cache-Aside lets the app control reads/misses lazily; Write-Through keeps cache & DB sync; Write-Back batches writes for speed.",
    theoryPoints: [
      "Cache-Aside (Lazy Loading): read cache → on miss, read DB → populate cache. Simple, resilient if cache dies.",
      "Thundering Herd / Cache Stampede: many requests miss simultaneously; mitigate with singleflight/request coalescing or jittered TTLs.",
      "Cache Penetration (querying non-existent keys) mitigated with Bloom filters or caching short-TTL null markers.",
    ],
    interviewQuestions: [
      {
        q: "Should you update the cache or invalidate (delete) it on a DB write?",
        a: "Usually invalidate (delete) the cache key after updating the DB, avoiding race conditions where two concurrent writers leave stale values in cache.",
      },
      {
        q: "What is the risk of Write-Back (Write-Behind) caching?",
        a: "If the cache node crashes before flushing dirty entries to persistent DB storage, acknowledged writes are permanently lost.",
      },
    ],
  },
  {
    id: "sd-7",
    subject: "System Design",
    pattern: "Pattern 3 · Caching & Data Scaling",
    title: "Consistent Hashing & Virtual Nodes",
    mentalModel: "Map both servers and keys onto a 0..2^32 ring so adding/removing 1 server only remaps ~1/N of keys instead of almost all.",
    theoryPoints: [
      "Naive `hash(key) % N` reshuffles nearly 100% of cache keys whenever N changes, causing a massive cache miss storm.",
      "Consistent hashing assigns keys clockwise to the next server on the hash ring.",
      "Virtual nodes (100–200 per physical server) prevent uneven key skew and smooth load distribution across heterogeneous machines.",
    ],
    interviewQuestions: [
      {
        q: "Why are virtual nodes essential in consistent hashing?",
        a: "With few physical nodes, random positions on the ring create large gaps and hot servers; virtual nodes balance partitions evenly and spread load on failure.",
      },
      {
        q: "How do you handle a 'hot key' (e.g., celebrity profile) that overwhelms one shard?",
        a: "Append a random suffix (`key#0..k`) to replicate the hot key across multiple shards, or cache it in local in-process app memory.",
      },
    ],
  },
  {
    id: "sd-8",
    subject: "System Design",
    pattern: "Pattern 3 · Caching & Data Scaling",
    title: "Database Sharding & Partition Key Design",
    mentalModel: "Pick a shard key with high cardinality and uniform access that matches your primary query pattern to avoid cross-shard scatter-gather.",
    theoryPoints: [
      "Good shard keys: user_id (for user-scoped apps) or tenant_id; bad shard keys: monotonically increasing timestamps (creates write hotspot on latest shard).",
      "Cross-shard JOINs and distributed ACID transactions are slow and fragile — co-locate related data or denormalize.",
      "Re-sharding is painful; start with logical shards mapped to fewer physical nodes so splits are cheap.",
    ],
    interviewQuestions: [
      {
        q: "What happens if you shard a social app by created_at timestamp?",
        a: "All new writes hit the single newest shard (hot shard), leaving older shards idle.",
      },
      {
        q: "How do you generate globally unique, time-sortable IDs across shards?",
        a: "Snowflake IDs (timestamp + datacenter/worker ID + sequence bits) or UUIDv7.",
      },
    ],
  },
  {
    id: "sd-9",
    subject: "System Design",
    pattern: "Pattern 3 · Caching & Data Scaling",
    title: "SQL vs NoSQL Selection Framework",
    mentalModel: "Default to relational SQL (ACID, joins, flexible queries); pick NoSQL only for specific scale/access-pattern bottlenecks.",
    theoryPoints: [
      "Key-Value (Redis, DynamoDB): sub-ms point lookups, sessions, leaderboards, rate limits.",
      "Wide-Column (Cassandra): massive write throughput, time-series, fixed partition+clustering queries.",
      "Vector / Search (pgvector, Elasticsearch): semantic RAG embeddings, inverted indexes, fuzzy full-text search.",
    ],
    interviewQuestions: [
      {
        q: "When would you use PostgreSQL + pgvector vs a dedicated vector DB?",
        a: "pgvector is ideal up to millions of vectors when you need transactional metadata filtering and relational joins without syncing two separate databases.",
      },
      {
        q: "Why does Cassandra excel at write-heavy workloads?",
        a: "Masterless ring architecture + LSM-tree storage means any node accepts writes via sequential append without distributed locks.",
      },
    ],
  },
  {
    id: "sd-10",
    subject: "System Design",
    pattern: "Pattern 4 · Async, Messaging & Real-Time",
    title: "Message Queues, Event Streams & Backpressure",
    mentalModel: "Decouple slow/spiky producers from consumers with a durable log (Kafka/SQS) so spikes queue safely instead of crashing servers.",
    theoryPoints: [
      "Queue (SQS/RabbitMQ): competing consumers, delete message after ack; Log (Kafka): append-only partitioned log, offset-based replay.",
      "Delivery semantics: At-most-once, At-least-once (most practical — requires idempotent consumers), Exactly-once.",
      "Dead Letter Queues (DLQ) isolate poison-pill messages after N retries so healthy messages aren't blocked.",
    ],
    interviewQuestions: [
      {
        q: "How do you achieve effectively-once processing with an at-least-once queue?",
        a: "Make consumers idempotent using a unique idempotency key stored/checked atomically in the database.",
      },
      {
        q: "How does Kafka maintain message ordering?",
        a: "Ordering is guaranteed strictly within a single partition (not across partitions) by keying related events (e.g., order_id) to the same partition.",
      },
    ],
  },
  {
    id: "sd-11",
    subject: "System Design",
    pattern: "Pattern 4 · Async, Messaging & Real-Time",
    title: "Real-Time Communication (Polling, SSE, WebSockets)",
    mentalModel: "Use Short/Long Polling for simple rare updates, SSE for server-to-client streaming (LLM tokens), and WebSockets for full-duplex chat.",
    theoryPoints: [
      "SSE (Server-Sent Events) runs over standard HTTP, auto-reconnects natively, and is ideal for AI streaming & live feeds.",
      "WebSockets upgrade HTTP to persistent bidirectional TCP frames — requires stateful connection tracking & Redis Pub/Sub for multi-server fanout.",
      "Webhooks invert polling for server-to-server async callbacks (payment confirmation, GitHub events).",
    ],
    interviewQuestions: [
      {
        q: "Why did most AI chat apps choose SSE over WebSockets for streaming LLM responses?",
        a: "LLM token streaming is unidirectional (server → client) per request; SSE works over plain HTTP/2 without WebSocket handshake or stateful sticky routing overhead.",
      },
      {
        q: "How do you scale WebSockets horizontally across 10 servers?",
        a: "Use a Pub/Sub backplane (Redis Pub/Sub or Kafka) so Server A can publish a message for a user connected to Server B.",
      },
    ],
  },
  {
    id: "sd-12",
    subject: "System Design",
    pattern: "Pattern 4 · Async, Messaging & Real-Time",
    title: "Reliability: Circuit Breakers, Retries & Saga Pattern",
    mentalModel: "Fail fast when dependencies are down (Circuit Breaker), retry only idempotent calls with jitter, and replace 2PC with Sagas.",
    theoryPoints: [
      "Retries without exponential backoff + jitter create retry storms that keep struggling services down.",
      "Circuit Breaker states: Closed (normal) → Open (fail fast after error threshold) → Half-Open (probe recovery).",
      "Saga Pattern handles distributed transactions via local transactions + compensating rollback events (Choreography or Orchestration).",
    ],
    interviewQuestions: [
      {
        q: "Why add random jitter to exponential backoff?",
        a: "Without jitter, all clients that failed together retry at the exact same intervals (1s, 2s, 4s), creating synchronized thundering herds.",
      },
      {
        q: "Why avoid Two-Phase Commit (2PC) across microservices?",
        a: "2PC is blocking, holds locks across network round-trips, and stalls if the coordinator crashes.",
      },
    ],
  },
  {
    id: "sd-13",
    subject: "System Design",
    pattern: "Pattern 5 · Classic End-to-End Blueprints",
    title: "Blueprint: URL Shortener & Pastebin",
    mentalModel: "Read-heavy (100:1) key-value lookup: Base62 encoding of unique ID/counter + Redis hot cache + 301/302 redirect semantics.",
    theoryPoints: [
      "7 Base62 chars = 62^7 ≈ 3.5 trillion unique URLs; avoid predictable sequential IDs or hash collisions by using range-allocated counters.",
      "HTTP 301 (Permanent: browser caches, bypasses analytics) vs HTTP 302 (Temporary: hits server every time for click tracking).",
      "Write analytics asynchronously to Kafka/ClickHouse so redirects stay under ~10ms.",
    ],
    interviewQuestions: [
      {
        q: "301 vs 302 redirect in a URL shortener?",
        a: "301 reduces server load because browsers cache it, but breaks per-click analytics; 302 hits your server every click so you can log telemetry.",
      },
      {
        q: "How do multiple app servers generate unique short codes without DB bottlenecks?",
        a: "Each server claims a range/block of IDs (e.g., 1000 IDs at a time) from a counter/ZooKeeper and increments in memory.",
      },
    ],
  },
  {
    id: "sd-14",
    subject: "System Design",
    pattern: "Pattern 5 · Classic End-to-End Blueprints",
    title: "Blueprint: RAG Pipeline & Real-Time Notification System",
    mentalModel: "Decouple ingestion/indexing pipelines from low-latency query/delivery paths using chunking, queues, and fanout workers.",
    theoryPoints: [
      "RAG Ingestion: upload → S3 → async worker extracts text → semantic chunking (overlap) → batch embed → upsert pgvector/vector index.",
      "RAG Query: embed query → hybrid search (vector + BM25) → rerank top-K → prompt LLM with grounded citations.",
      "Notifications: API → Kafka topic by priority → channel workers (Push/Email/SMS) with user preference check, rate limits, and idempotency.",
    ],
    interviewQuestions: [
      {
        q: "Why combine vector similarity search with keyword (BM25) search in RAG?",
        a: "Dense embeddings capture semantic meaning but miss exact identifiers (error codes, IDs, rare names); hybrid search + RRF covers both.",
      },
      {
        q: "How do you prevent duplicate notifications on worker retry?",
        a: "Attach a deterministic notification_id and check/record sent status in Redis/DB before calling the external Push/Email provider.",
      },
    ],
  },

  // ==================== 04. CN (14 topics) ====================
  {
    id: "cn-1",
    subject: "CN",
    pattern: "Pattern 1 · Layered Architecture & Addressing",
    title: "OSI vs TCP/IP Model & Encapsulation",
    mentalModel: "Each layer wraps the payload with its own header going down (encapsulation) and peels it off going up.",
    theoryPoints: [
      "TCP/IP 4/5 layers: Application (HTTP/DNS) → Transport (TCP/UDP, ports) → Network (IP, routers) → Data Link (Ethernet/MAC, switches) → Physical.",
      "PDU names: Application Data → Transport Segment/Datagram → Network Packet → Link Frame → Physical Bits.",
      "Switches operate at L2 (MAC tables); Routers operate at L3 (IP routing tables); L7 load balancers inspect Application payloads.",
    ],
    interviewQuestions: [
      {
        q: "What changes at each hop as a packet travels from your laptop to a server?",
        a: "Source/Destination IP addresses stay constant (unless NAT is used), while Source/Destination MAC addresses are rewritten at every router hop.",
      },
      {
        q: "Why does the OSI 7-layer model exist if the internet runs on TCP/IP?",
        a: "OSI provides a clean conceptual vocabulary for troubleshooting (e.g., 'L2 switch issue' vs 'L7 TLS issue'), even though Session/Presentation merge into App.",
      },
    ],
  },
  {
    id: "cn-2",
    subject: "CN",
    pattern: "Pattern 1 · Layered Architecture & Addressing",
    title: "MAC vs IP, ARP & NAT",
    mentalModel: "MAC identifies physical NICs on a local LAN hop; IP identifies logical hosts end-to-end; ARP bridges IP → MAC; NAT shares public IPs.",
    theoryPoints: [
      "ARP broadcasts 'Who has IP X?' on the local subnet and caches the MAC reply in the ARP table.",
      "Private IPv4 ranges (10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) are non-routable on the public internet.",
      "NAT/PAT translates private (IP:port) tuples to a router's single public IP + unique ephemeral port.",
    ],
    interviewQuestions: [
      {
        q: "How does your laptop know whether to ARP for the destination IP vs the default gateway's MAC?",
        a: "It bitwise-ANDs both IPs with its subnet mask; if in the same subnet, it ARPs for the target IP; otherwise, it ARPs for the default gateway.",
      },
      {
        q: "How does PAT (Port Address Translation) let 50 devices share one public IP?",
        a: "The NAT router tracks a mapping table assigning a distinct public source port to each internal private IP:port connection.",
      },
    ],
  },
  {
    id: "cn-3",
    subject: "CN",
    pattern: "Pattern 1 · Layered Architecture & Addressing",
    title: "IPv4 Subnetting, CIDR & IPv6",
    mentalModel: "CIDR `/n` fixes the network prefix bits; the remaining `32 - n` bits address hosts (minus network & broadcast).",
    theoryPoints: [
      "Usable hosts in `/n` subnet = `2^(32 - n) - 2` (e.g., `/24` = 254 hosts, `/26` = 62 hosts, `/30` = 2 point-to-point hosts).",
      "Longest Prefix Match: routers forward packets to the routing table entry with the most specific (longest) matching subnet mask.",
      "IPv6 expands addresses to 128 bits, eliminating NAT necessity and simplifying header structure.",
    ],
    interviewQuestions: [
      {
        q: "How many usable IPs in a 192.168.1.0/27 subnet?",
        a: "32 - 27 = 5 host bits → 2^5 - 2 = 30 usable host addresses.",
      },
      {
        q: "What is 127.0.0.1 vs 0.0.0.0?",
        a: "127.0.0.1 is the loopback interface (local machine only); binding a server to 0.0.0.0 listens on all available IPv4 network interfaces.",
      },
    ],
  },
  {
    id: "cn-4",
    subject: "CN",
    pattern: "Pattern 2 · Network Layer & Routing",
    title: "Routing Algorithms (Distance Vector vs Link State) & BGP",
    mentalModel: "OSPF (Link State) shares full topology maps within an AS; BGP (Path Vector) routes policies between Autonomous Systems.",
    theoryPoints: [
      "Distance Vector (RIP, Bellman-Ford): routers tell neighbors their distance vectors; suffers count-to-infinity.",
      "Link State (OSPF, Dijkstra): every router floods link state ads, builds the full graph, and computes shortest paths.",
      "BGP glues the internet together using AS-path policy routing rather than pure hop count.",
    ],
    interviewQuestions: [
      {
        q: "Why does the internet use BGP instead of Dijkstra/OSPF globally?",
        a: "OSPF wouldn't scale to millions of global prefixes and doesn't let ISPs enforce business/peering policies.",
      },
      {
        q: "What causes routing loops in Distance Vector and how is it mitigated?",
        a: "Slow convergence of bad news (count-to-infinity); mitigated with Split Horizon, Poison Reverse, and hold-down timers.",
      },
    ],
  },
  {
    id: "cn-5",
    subject: "CN",
    pattern: "Pattern 2 · Network Layer & Routing",
    title: "ICMP, Ping, Traceroute & MTU Fragmentation",
    mentalModel: "Traceroute exploits IP TTL expiration (ICMP Time Exceeded) hop-by-hop to map the network path.",
    theoryPoints: [
      "Ping sends ICMP Echo Request and measures round-trip time (RTT) via Echo Reply.",
      "Traceroute sends packets with TTL=1, 2, 3...; each router decrements TTL and replies ICMP Time Exceeded when TTL hits 0.",
      "MTU (~1500B for Ethernet): oversized packets fragment or drop with 'Fragmentation Needed' (Path MTU Discovery).",
    ],
    interviewQuestions: [
      {
        q: "How does traceroute discover intermediate routers?",
        a: "By sending probes with incrementing TTL (1, 2, 3...) and recording the IP of each router that returns ICMP Time Exceeded.",
      },
      {
        q: "Why is IP fragmentation avoided in modern networks?",
        a: "Losing a single fragment invalidates the entire packet and forces full retransmission, plus it complicates firewalls and NAT.",
      },
    ],
  },
  {
    id: "cn-6",
    subject: "CN",
    pattern: "Pattern 3 · Transport Layer (TCP vs UDP)",
    title: "TCP vs UDP & Socket Lifecycle",
    mentalModel: "TCP gives an ordered, reliable byte stream with flow/congestion control; UDP gives minimal, low-latency datagrams.",
    theoryPoints: [
      "TCP header (20B min): seq/ack numbers, flags (SYN, ACK, FIN, RST), receive window, checksum.",
      "UDP header (8B): source port, dest port, length, checksum — zero connection setup, zero head-of-line blocking.",
      "Use UDP for DNS, WebRTC/video calls, gaming, QUIC (HTTP/3); TCP for HTTP/1.1–2, DB connections, file transfers.",
    ],
    interviewQuestions: [
      {
        q: "Why do video calls and gaming prefer UDP over TCP?",
        a: "Retransmitting lost old frames stalls newer frames (Head-of-Line blocking); real-time apps prefer dropping stale packets to keep latency low.",
      },
      {
        q: "What is a TCP socket uniquely identified by?",
        a: "The 4-tuple: (Source IP, Source Port, Destination IP, Destination Port).",
      },
    ],
  },
  {
    id: "cn-7",
    subject: "CN",
    pattern: "Pattern 3 · Transport Layer (TCP vs UDP)",
    title: "TCP 3-Way Handshake & 4-Way Teardown",
    mentalModel: "Handshake synchronizes initial sequence numbers both ways (SYN → SYN-ACK → ACK); Teardown closes two independent half-streams.",
    theoryPoints: [
      "Why 3-way and not 2-way? Both sides must confirm the other's sequence number and bidirectional reachability.",
      "SYN Flood attacks exhaust half-open connection queues; defended by SYN Cookies.",
      "TIME_WAIT (2×MSL) after final ACK ensures delayed packets from the old connection don't corrupt a new one reusing the same port.",
    ],
    interviewQuestions: [
      {
        q: "Why does the active closer stay in TIME_WAIT for 2×MSL?",
        a: "To let any delayed in-flight segments expire before the port tuple is reused, and to resend the final ACK if the passive side's FIN retransmission arrives.",
      },
      {
        q: "Why is TCP teardown 4 steps instead of 3?",
        a: "Because TCP is full-duplex: one side finishing sending (FIN) doesn't stop the other side from finishing its remaining data before sending its own FIN.",
      },
    ],
  },
  {
    id: "cn-8",
    subject: "CN",
    pattern: "Pattern 3 · Transport Layer (TCP vs UDP)",
    title: "TCP Flow Control vs Congestion Control",
    mentalModel: "Flow Control (rwnd) protects the receiver's buffer; Congestion Control (cwnd) protects the shared network pipes.",
    theoryPoints: [
      "Effective send window = min(rwnd, cwnd). Sliding window keeps multiple unacked packets in flight (pipelining).",
      "Slow Start doubles cwnd per RTT until ssthresh, then Congestion Avoidance increases linearly (+1 MSS/RTT — AIMD).",
      "Packet loss signals: 3 Duplicate ACKs (Fast Retransmit/Recovery, halves cwnd) vs Timeout (severe, resets cwnd to 1 MSS).",
    ],
    interviewQuestions: [
      {
        q: "Why does TCP react more harshly to a Timeout than 3 Duplicate ACKs?",
        a: "3 Dup ACKs prove later packets are still getting through (mild loss); a Timeout means nothing is getting through (severe congestion).",
      },
      {
        q: "What is Head-of-Line (HoL) blocking in TCP?",
        a: "If packet #2 is lost, packets #3, #4, #5 must wait in the receiver's OS buffer until #2 is retransmitted, even if they belong to independent streams.",
      },
    ],
  },
  {
    id: "cn-9",
    subject: "CN",
    pattern: "Pattern 4 · Application Protocols (DNS, HTTP, TLS)",
    title: "DNS Resolution, Record Types & Caching",
    mentalModel: "DNS resolves human names hierarchically (Stub → Recursive Resolver → Root → TLD → Authoritative) using UDP port 53 + TTL caching.",
    theoryPoints: [
      "Key records: A (IPv4), AAAA (IPv6), CNAME (alias), MX (mail), TXT (verification/SPF), NS (nameserver).",
      "Recursive resolver does the heavy lifting for the client via iterative queries down the DNS hierarchy.",
      "TTL balances propagation speed (low TTL before migrations) against lookup latency & resolver load (higher TTL).",
    ],
    interviewQuestions: [
      {
        q: "Why does DNS primarily use UDP instead of TCP?",
        a: "Typical queries/responses fit in one small packet, avoiding TCP's 3-way handshake latency; TCP is used as fallback for large responses (>512B/EDNS) or zone transfers.",
      },
      {
        q: "Difference between A record and CNAME record?",
        a: "An A record maps a domain directly to an IPv4 address; a CNAME maps a domain alias to another canonical domain name.",
      },
    ],
  },
  {
    id: "cn-10",
    subject: "CN",
    pattern: "Pattern 4 · Application Protocols (DNS, HTTP, TLS)",
    title: "HTTP/1.1 vs HTTP/2 vs HTTP/3 (QUIC)",
    mentalModel: "HTTP evolved from sequential text over TCP (1.1) → multiplexed binary frames on 1 TCP (2) → multiplexed UDP streams without TCP HoL (3).",
    theoryPoints: [
      "HTTP/1.1 added Keep-Alive but still suffered application HoL blocking, needing 6 parallel TCP connections per domain.",
      "HTTP/2 multiplexes concurrent streams over one TCP connection with HPACK header compression, but still suffers TCP-level HoL.",
      "HTTP/3 runs over QUIC (UDP): combines transport + TLS 1.3 handshake in 1-RTT (0-RTT resume) and isolates packet loss per stream.",
    ],
    interviewQuestions: [
      {
        q: "If HTTP/2 fixes HTTP/1.1 HoL blocking, why did HTTP/3 still get invented?",
        a: "HTTP/2 multiplexes streams onto a single TCP connection, so one lost TCP packet still stalls every stream at the OS transport layer.",
      },
      {
        q: "What makes HTTP methods idempotent vs safe?",
        a: "Safe methods (GET, HEAD) don't mutate server state. Idempotent methods (GET, PUT, DELETE) yield the same server state if called once or N times; POST is neither.",
      },
    ],
  },
  {
    id: "cn-11",
    subject: "CN",
    pattern: "Pattern 4 · Application Protocols (DNS, HTTP, TLS)",
    title: "HTTPS, TLS 1.3 Handshake & Certificates",
    mentalModel: "Asymmetric crypto verifies server identity and exchanges ephemeral keys; fast symmetric AES/ChaCha20 encrypts all session traffic.",
    theoryPoints: [
      "TLS guarantees Confidentiality (encryption), Integrity (AEAD/HMAC), and Authentication (CA-signed X.509 certificate).",
      "TLS 1.3 completes in 1-RTT using Diffie-Hellman (ECDHE), giving Perfect Forward Secrecy (leaking private key later cannot decrypt past traffic).",
      "Certificate chain: Leaf cert → Intermediate CA → Root CA trusted in OS/browser store.",
    ],
    interviewQuestions: [
      {
        q: "Why doesn't HTTPS use RSA/asymmetric encryption for the whole data transfer?",
        a: "Asymmetric cryptography is orders of magnitude slower than symmetric ciphers (AES-GCM), so TLS only uses it during the handshake.",
      },
      {
        q: "What is Perfect Forward Secrecy (PFS)?",
        a: "Generating ephemeral per-session keys via ECDHE so compromising the server's long-term private key cannot decrypt previously recorded sessions.",
      },
    ],
  },
  {
    id: "cn-12",
    subject: "CN",
    pattern: "Pattern 4 · Application Protocols (DNS, HTTP, TLS)",
    title: "What Happens When You Type a URL in the Browser?",
    mentalModel: "Trace cleanly down and back up: Cache/DNS → TCP + TLS → HTTP Request → Server/DB → Render Pipeline.",
    theoryPoints: [
      "1. Parse URL → check HSTS preload & browser/OS/router DNS cache → Recursive DNS lookup if miss.",
      "2. Open TCP connection (3-way handshake) + TLS 1.3 handshake (1-RTT) to server IP:443.",
      "3. Send HTTP GET → Load Balancer → App/Cache/DB → HTML response → Browser parses DOM/CSSOM, executes JS, paints pixels.",
    ],
    interviewQuestions: [
      {
        q: "How many network RTTs does a cold HTTPS request take before receiving the first byte?",
        a: "Roughly 1 RTT for DNS (if uncached) + 1 RTT TCP handshake + 1 RTT TLS 1.3 + 1 RTT HTTP request/response (~4 RTTs; 1–2 RTTs with HTTP/3 & cached DNS).",
      },
      {
        q: "Where can latency be cut in this end-to-end flow?",
        a: "DNS prefetching, CDN edge termination, TLS session resumption, connection keep-alive, and HTTP/2+3.",
      },
    ],
  },
  {
    id: "cn-13",
    subject: "CN",
    pattern: "Pattern 5 · Web Security & Network Debugging",
    title: "CORS, Cookies, JWTs & Web Attacks (CSRF/XSS)",
    mentalModel: "SOP restricts cross-origin reads; CORS relaxes it via server headers; HttpOnly cookies stop XSS token theft while SameSite stops CSRF.",
    theoryPoints: [
      "Same-Origin Policy matches (scheme, host, port). Non-simple cross-origin requests trigger an OPTIONS preflight.",
      "XSS injects malicious JS (prevent via output escaping + CSP + HttpOnly cookies); CSRF tricks authenticated browsers into unwanted requests (prevent via SameSite=Lax/Strict + CSRF tokens).",
      "JWTs are signed (tamper-proof) NOT encrypted; keep short expiry and don't put secrets in the base64 payload.",
    ],
    interviewQuestions: [
      {
        q: "Where should you store an auth token in a web app — localStorage or HttpOnly Cookie?",
        a: "HttpOnly + Secure + SameSite Cookie, because any XSS vulnerability can read localStorage directly while JS cannot read HttpOnly cookies.",
      },
      {
        q: "Is CORS enforced by the server or the browser?",
        a: "The server returns Access-Control-Allow-* headers, and the *browser* enforces whether frontend JS may read the response.",
      },
    ],
  },
  {
    id: "cn-14",
    subject: "CN",
    pattern: "Pattern 5 · Web Security & Network Debugging",
    title: "Proxies, Firewalls & Network Diagnostics",
    mentalModel: "Forward proxies shield/anonymize clients; Reverse proxies shield/scale servers; curl/dig/ss/tcpdump isolate which layer broke.",
    theoryPoints: [
      "Forward proxy sits in front of clients (VPN, corporate filter); Reverse proxy sits in front of origin servers (Nginx, Cloudflare — TLS, caching, LB).",
      "Stateful firewalls track active connection state rather than filtering packets blindly.",
      "Debug order: DNS (`dig`/`nslookup`) → Reachability/Port (`nc -zv`/`curl -v`) → Local sockets (`ss -tulnp`) → Packet capture (`tcpdump`).",
    ],
    interviewQuestions: [
      {
        q: "Forward proxy vs Reverse proxy vs Load balancer?",
        a: "Forward proxy acts on behalf of clients; Reverse proxy acts on behalf of backend servers (TLS/cache/security); Load balancer specifically distributes traffic across multiple backend instances.",
      },
      {
        q: "A web app times out — how do you narrow down DNS vs TCP vs TLS vs App?",
        a: "Run `curl -v`: check if DNS resolved, if TCP connected, where TLS handshake stalled, or if HTTP request hung waiting for server TTFB.",
      },
    ],
  },
];

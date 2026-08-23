# Concurrency primitives in JS: why the list is so short

Not a curriculum unit — a note, written after 4.6, answering: *other languages
ship barriers, semaphores and mutexes in the standard library. Does every TS
codebase really hand-roll its own?*

Short answer: **no, there are libraries** — but there is no stdlib, and the set
of primitives that survive the trip to JS is much smaller than Java's.

## Why most classic primitives don't survive

Almost all of `java.util.concurrent` exists to protect **shared memory from
preemption**. Two OS threads can be halfway through `next += 1` at the same
time, so you need a lock.

JavaScript has no preemption. A function runs to completion, or to its next
`await` — and nothing else on that thread interleaves in between. That is the
comment on `next += 1` in `02-retry-and-concurrency.ts`: the read and the
increment cannot be split, so no lock is needed, ever.

So the primitives collapse:

| Classic primitive | JavaScript equivalent |
|---|---|
| Mutex / lock (for memory safety) | **not needed** — no data races |
| Mutex (for a *logical* critical section spanning `await`s) | `async-mutex`, or a promise chain |
| Condition variable | a promise you resolve later (a "deferred") |
| Barrier / countdown latch | `Promise.all` |
| Future | `Promise` |
| Channel | async generator, or a queue |
| Thread pool | irrelevant for I/O; `worker_threads` + `piscina` for CPU |
| **Semaphore** | `p-limit` — this one is still needed |

Notice what the survivors have in common. Semaphores, rate limiters and retry
policies are not about memory at all. They exist to protect **someone else's**
resources: sockets, file descriptors, API rate limits, a database with 20
connections. Single-threadedness doesn't help with any of that, which is why
`p-limit` gets hundreds of millions of downloads a month.

**The real exception:** `SharedArrayBuffer` across `worker_threads` *is* genuine
shared memory with genuine races — and that is exactly where JS does ship locks,
as `Atomics.wait` / `Atomics.waitAsync` / `Atomics.compareExchange`.

## What people install

| Need | Package |
|---|---|
| Retry + backoff | `p-retry` |
| Retry, circuit breaker, bulkhead, fallback | `cockatiel` (a port of .NET's Polly) |
| Concurrency limit | `p-limit`, `p-map` — see `src/04-async/06-real-world/03-p-limit.md` |
| Queue with priority and rate intervals | `p-queue` |
| Mutex / semaphore with timeouts | `async-mutex` |
| Rate limiting, incl. across processes | `bottleneck` |
| The whole runtime | `Effect` — fibers, structured concurrency, interruption, scheduling |
| Stream-shaped problems | `RxJS` |

Sindre Sorhus's `p-*` family is the de-facto standard library for this. Nobody
hand-rolls `p-limit` in production — 4.6 builds a pool by hand for the same
reason 4.4 builds `Promise.all` by hand: to show there is no magic in it.

## So why isn't any of this in the language?

TC39 ships a deliberately tiny standard library and lets npm fill the gaps. The
cost is real and you will feel it: every codebase picks — or rewrites — its own
retry helper, and they are all subtly different.

The trend is slowly the other way. `AbortController` (4.6 file 01) used to be a
library concern and is now the standard cancellation protocol across `fetch`,
`fs`, timers and streams. `AbortSignal.timeout` and `AbortSignal.any` replaced a
pile of hand-rolled helpers. Expect the platform to keep absorbing the pieces
that everyone agreed on, and to leave policy — how to retry, how fast to back
off — to userland.

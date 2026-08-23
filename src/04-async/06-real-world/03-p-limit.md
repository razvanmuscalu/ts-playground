# `p-limit`, at a high level

Not runnable — this repo has no dependencies on purpose. `02-retry-and-concurrency.ts`
section 2 builds a pool by hand to show there's nothing magic in it. In real
code you install this instead.

```
npm i p-limit
```

## What it is

A semaphore with a promise API. You create a limiter with a concurrency number,
then wrap each unit of work in it.

```ts
import pLimit from "p-limit";

const limit = pLimit(5); // at most 5 in flight at once

const results = await Promise.all(
  userIds.map((id) => limit(() => fetchUser(id))),
);
```

Read the wrapped call carefully: `limit(() => fetchUser(id))`, **not**
`limit(fetchUser(id))`. You hand it a function, because a function hasn't
started yet — the same reason `retry` takes a function in section 1. Passing
`fetchUser(id)` would fire all 500 requests immediately and then politely
rate-limit the *awaiting*.

`limit(fn)` returns a promise for `fn`'s result, so `map` + `Promise.all` works
exactly as it did without the limiter. Results stay in input order.

## Where you reach for it

Any time you fan out over a list whose length you don't control:

- **HTTP APIs** — 500 rows, an API that allows 10 concurrent requests.
- **Databases** — a connection pool of 20. `Promise.all` over 5,000 queries
  doesn't get you 5,000 connections, it gets you a queue, a timeout storm, and
  a stack trace that blames the wrong query.
- **The filesystem** — unbounded `fs` concurrency hits `EMFILE: too many open
  files` on a large enough directory.
- **Migration and backfill scripts** — the classic. `await Promise.all(rows.map(...))`
  is fine on the 50-row test fixture and takes the database down on 100k.

The tell is always the same shape: `Promise.all(array.map(...))` where `array`
comes from a query, a directory listing, or a file, rather than being written
out by hand.

## Why, beyond "be polite"

`Promise.all` starts everything in the same tick (4.4). With a large input that
means every socket open at once, every response body buffered in memory at
once, and no backpressure anywhere. Limiting concurrency is usually *faster*
too — past the point where the remote service saturates, more parallelism only
adds queueing delay and timeouts.

## Neighbours and gotchas

- **`p-map`** is usually the nicer call for exactly the pattern above:
  `await pMap(items, (item) => work(item), { concurrency: 5 })`. It also has
  `stopOnError: false` when you want `allSettled` semantics.
- **`p-queue`** when you need priorities, or a rate *interval* ("30 per minute")
  rather than a concurrency cap.
- **The limiter instance is the scope of the limit.** A module-level `pLimit(5)`
  caps the whole process; creating one per request caps nothing globally.
- **It doesn't retry.** Compose: `limit(() => pRetry(() => fetchUser(id)))`.
- **`Promise.all` is still fail-fast**, so one rejection abandons the batch
  while queued work keeps running — `limit.clearQueue()` exists for that.
- **ESM-only** in current versions, which is 4.0's split biting again.
- Useful when debugging: `limit.activeCount` and `limit.pendingCount`.

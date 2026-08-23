# Async in the real world

No new language features. Everything here is 2.3's closures and 3.4's errors
applied to promises — which is why it's last.

## File 01 — cancellation

**A promise has no `.cancel()`.** A promise is a *result*, and you cannot
un-request a result. Cancellation is a second object travelling alongside the
work: `AbortController`.

- The **controller** is the remote, the **signal** is the wire. Keep the
  controller, hand out the signal — so the caller can cancel and the callee
  can't.
- The signal is **sticky and one-shot**. An operation handed an already-aborted
  signal must fail rather than start (`signal.throwIfAborted()`).
- Catch by `err.name === "AbortError"`, not by class. The default reason is a
  `DOMException`; `AbortSignal.timeout()` gives `"TimeoutError"` instead.
- **Aborting is a request, not a kill switch.** Nothing stops unless the
  operation is listening for it.

**`Promise.race` is not a timeout.** It tells you when to give up; the loser
keeps running, keeps its socket, and lands later. Use
`AbortSignal.timeout(ms)`, or `AbortSignal.any([userCancel, deadline])` to
merge two reasons.

**`return await` inside `try`/`finally` is not redundant.** Plain
`return work()` leaves the `try` immediately, so `finally` cleans up while the
work is still running, and the local `catch` never sees its rejection.

## File 02 — retry, pools, staleness

1. **Retry takes a function, not a promise.** A promise is work already started
   and settled once; retrying needs the recipe, not the dish. Back off
   exponentially *plus jitter*, so clients that failed together don't return
   together. Retry only what's idempotent and only what might succeed next time.

2. **A pool is a shared cursor plus N runners.** `Promise.all` starts
   everything; a pool starts `limit` runners that pull from one closed-over
   index until the list is empty. No locks — single-threaded, and there's no
   `await` between reading and incrementing the cursor to yield at. Write to
   `results[index]`, not `push`, and output order survives.

3. **Out-of-order responses.** Two requests in flight, the older one slower:
   it lands last and overwrites the newer result. Fix with a generation
   counter — a response may only write if it is still the latest — or, better,
   abort the previous request.

## Streaming

`for await...of` was 4.5 file 03; there's nothing extra to it here. One fact
worth knowing: breaking out of a `for await` loop early calls the iterator's
`return()`, which is where an async generator's `finally` runs — so cleanup in
a stream belongs in a `try`/`finally` around the `yield`s.

## You don't write these by hand

`03-p-limit.md` — the library version of file 02's pool: what it is, where you
reach for it, and the gotchas.

`../../../docs/concurrency-primitives.md` — why JS has no `java.util.concurrent`,
which classic primitives disappear once there's no preemption, and which
libraries fill the gap.

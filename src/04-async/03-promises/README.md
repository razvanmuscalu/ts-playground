# Promises

## File 01 — three ideas

1. **You get an object immediately.** `new Promise(...)` hands you an empty box
   now; the executor you pass runs synchronously and just announces the answer
   later. 4.2 gave *them* your function — this gives *you* their result.

2. **It settles once, forever.** pending → fulfilled *or* rejected, then
   frozen. The file's `reject` at 20ms after a `resolve` at 10ms does nothing.
   So your handler runs at most once, however buggy the library.

3. **Handlers always run as microtasks** — even on an already-settled promise.
   No sometimes-sync/sometimes-async (4.2's `getUser` bug). And the box keeps
   its value, so attaching late still works.

Section 3 is just the recipe for wrapping an old callback API. Skim it.

## File 02 — three ideas

1. **`.then` returns a new promise.** That's the whole thing. Each handler's
   return value becomes the next handler's argument, so a chain reads as a list
   of transformations — and TS infers the type end-to-end, no annotations.

2. **Return a promise and it unwraps.** `return readOrders(u.id)` gives a
   `Promise<string[]>`, but the *next* handler's parameter is plain `string[]`.
   The chain waits, then flattens. `Promise<Promise<T>>` can't happen.

3. **Chaining vs nesting.** Nesting is 4.2's pyramid again; the one thing it
   buys is scope — earlier values stay visible via a closure. Flattening costs
   you that, and adds one trap: a missing `return` means the chain doesn't wait
   and the next handler gets `undefined`.

## File 03 — three ideas

1. **A rejection skips every `.then` until a `.catch`.** It travels down the
   chain like a `throw` travels up a stack, so one `.catch` at the bottom
   covers every step above it. The reason arrives as `unknown` — narrow it.

2. **`.catch` can recover.** Return a value from it and the chain carries on
   fulfilled. A `throw` inside any handler rejects that handler's promise, so
   `reject()` and `throw` end up in the same place. `.finally` is cleanup only:
   it sees nothing and changes nothing.

3. **Forking leaks rejections.** `.catch` doesn't mark the promise handled —
   every `.then`/`.catch` spawns a new promise that needs its own ending. Two
   `.then`s on one promise are two chains, and an unhandled rejection kills the
   Node process by default.

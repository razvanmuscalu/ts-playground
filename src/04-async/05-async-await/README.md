# `async` / `await`

Sugar, and it should feel like sugar. 3.3 built the machine: a generator that
yields promises, plus a runner that resumes it when they settle. `await` is the
`yield`, the engine is the runner, and file 01 has no new rules in it at all.

Everything that matters in this unit is in **file 02**.

## File 01 — three ideas

1. **`async` does two things.** Wraps the return value in a promise, and lets
   you write `await` inside. That's the whole keyword. Returning a promise
   doesn't nest — the outer promise adopts it, so `Promise<Promise<T>>` never
   exists.

2. **`await` pauses the function, not the program.** The async body runs
   synchronously up to the first `await`; there it *returns* to its caller,
   half-finished, and the rest is queued to resume later. Nothing blocks.

3. **`try`/`catch` is back.** Awaiting a rejected promise throws at the
   `await`, so 3.4's rules apply again — including `catch (e: unknown)`, which
   stays `unknown` because a rejection reason can be any value.

*TS:* `Awaited<T>` names the unwrapping. Recognition only.

## File 02 — sequential vs parallel

**The work starts when you call the function, not when you await it.**

```ts
const a = await f("a");  const b = await f("b");   // 200ms — b isn't even called yet
const pa = f("a");       const pb = f("b");        // both already in flight
const [a, b] = await Promise.all([pa, pb]);        // 100ms
```

Sequential is *correct* whenever `b` needs `a`'s result. The bug is that the
correct version and the wasteful one look identical — so it survives review.

Loops:

| | |
|---|---|
| `for...of` + `await` | sequential, by design — the loop body is part of the async function |
| `.map()` + `Promise.all` | parallel — every call fires, then you collect |
| `.forEach(async …)` | **broken** — discards the returned promise, doesn't wait, and a throw inside is an unhandled rejection |

One edge on the middle form: while you sit on `await pa`, a rejection from `pb`
has no handler attached yet, and Node treats that as unhandled — by default,
fatal. `Promise.all` attaches to all of them in the same tick, which is why it,
not a row of `await`s, is the safe way to start work together.

## File 03 — three edges

1. **Top-level await** works in an ES module (the module becomes async and its
   importers wait), never in CommonJS. Fine in an entry point; in a library it
   delays every importer.

2. **`for await...of`** is 3.2's protocol plus promises, and it's deliberately
   sequential — for sources that produce over time (response bodies, file
   reads, paginated APIs), not for promises you already hold.

3. **Don't mix `await` and `.then` in one function.** Two error paths, two
   levels of abstraction, no benefit. The exception is the edge of a script:
   `main().catch(...)`, where there's no async function to be inside.

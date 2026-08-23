# Combinators

You were right to suspect sugar: there is no new promise machinery in this
unit — file 02 rebuilds `Promise.all` out of 4.3's rules in fifteen lines. But
it is sugar you will type most days, so the names need to be automatic.

## Pick by intent

| Want | Use | Rejects when |
|---|---|---|
| all of them, or give up | `all` | any input rejects (immediately) |
| all of them, failures reported | `allSettled` | never |
| whichever settles first | `race` | the first to settle rejected |
| the first one that works | `any` | all of them reject (`AggregateError`) |

`all` and `allSettled` are the two you reach for. `race` exists for timeouts.
`any` is rare.

### `race` vs `any`

They overlap when nothing rejects. The difference is what a rejection means:

- **`race`** — the first *settled* promise wins, fulfilled or rejected. A fast
  rejection beats a slow success.
- **`any`** — rejections are ignored; it waits for the first *fulfilled* one.
  It only rejects if every input rejects, with an `AggregateError`.

So the timeout idiom needs `race` specifically: the timeout *is* a rejection,
and you want it to win. `any` would ignore it and wait for the real request.

## The three things worth remembering

1. **The combinator does not start the work.** `fetchIn(...)` runs the moment
   you call it, so the promises in the array are already in flight. `all` only
   observes them. This is why the sequential-vs-parallel mistake in 4.5 is
   about *where you call the function*, not which combinator you use.

2. **Results come in array order, not completion order.** File 02 shows why:
   `results[i] = value`, indexed, never pushed.

3. **Fail-fast is not cancellation.** The other requests keep running and their
   results are dropped. Nothing in JS cancels work already started — 4.6's
   `AbortController` asks nicely, which is a different thing.

## The TS bit

`Promise.all([a, b, c])` on a literal array gives a **tuple** —
`[string, string, number]` — so destructuring keeps each type. Pass a variable
holding `Promise<string>[]` and you get `string[]`. That precision comes from
overloads in the lib types: something to recognise, not to write.

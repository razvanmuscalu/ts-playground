# The event loop — reference card

Unit 4.1 in three screens. The files are the teaching; this is the thing to
re-read six months later.

## One stack, two queues

There is exactly **one call stack**. The two queues are waiting lists of
callbacks, not stacks of their own — both feed the same stack, one callback at
a time.

```
microtask queue ─┐
                 ├─→  [ the one call stack ]  → empties → next callback
macrotask queue ─┘
```

Each callback starts on an empty stack, grows it as deep as it likes, and
unwinds to empty before the next one is taken. Nothing ever overlaps.

## The order

```
run one macrotask            <- your whole script is the first one
drain the microtask queue    <- completely, incl. microtasks queued during the drain
run one macrotask
drain the microtask queue
...
```

Three consequences:

- **Run to completion.** Your synchronous code is one task. No queued callback
  can interleave between two of its statements — which is why JS has no data
  races.
- **The drain is between *every* pair of macrotasks**, not a one-off phase. A
  microtask queued inside timer 1 runs before timer 2.
- **`setTimeout(fn, 0)` is a macrotask.** The delay is a minimum, and it never
  lets the callback jump ahead of a pending drain. Block the thread and
  everything waits — timers included.

Predicting output order: sort the lines into *now* / *microtask* / *macrotask*,
keep the order within each bucket, read the buckets in that order.

## Where each kind comes from

| Microtask | Macrotask |
|---|---|
| `queueMicrotask(fn)` | `setTimeout` / `setInterval` |
| `.then` / `.catch` / `.finally` callbacks | I/O callbacks — file read, socket data, HTTP response |
| resuming after an `await` | UI events — click, scroll |
| `process.nextTick` (Node; runs before other microtasks) | `setImmediate` (Node) |

The heuristic: **microtasks come from promises**, macrotasks come from the
outside world. Microtasks are the continuation of work already in flight, so
the loop finishes them before accepting anything new.

## The failure mode

A microtask that queues another microtask extends the same drain. Unbounded,
the loop never reaches the next macrotask and the process hangs — timers, I/O,
incoming requests, all of it. Loop over large work with tasks, not microtasks.

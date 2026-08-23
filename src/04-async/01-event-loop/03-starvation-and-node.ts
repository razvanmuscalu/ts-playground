// Run me:  npx tsx src/04-async/01-event-loop/03-starvation-and-node.ts
//
// Unit 4.1, file 3. The failure mode the two-queue rule implies, and the two
// Node-only functions you will see in other people's code.

console.log("--- 1. microtasks starve macrotasks ---\n");

// "Drain the ENTIRE microtask queue" has teeth: a microtask that queues
// another microtask extends the drain. The loop never gets to the next task,
// so timers, I/O and incoming requests all wait. This is a hang, not a slow
// path -- an unbounded version of this loop never yields at all.
const timerQueuedAt = Date.now();
setTimeout(() => {
  console.log(`  timer waited ${Date.now() - timerQueuedAt}ms to run`);
  demoNodeOrdering();
}, 0);

let remaining = 500_000;
function hog(): void {
  remaining = remaining - 1;
  if (remaining > 0) queueMicrotask(hog);
}
queueMicrotask(hog);

console.log("  queued 500,000 chained microtasks and one 0ms timer");

//    Recursing with setTimeout instead would behave completely differently:
//    each call is a separate task, so the loop gets a turn in between and
//    everything else still runs. That is the practical version of the rule --
//    if you must loop over a lot of work, break it across tasks, not
//    microtasks. (4.6 does this properly.)

function demoNodeOrdering(): void {
  console.log("\n--- 2. two Node-only functions ---\n");

  // Recognition, not something you reach for. Both exist because Node's loop
  // predates promises and has more phases than the browser's.
  //
  //   process.nextTick(fn) -- a microtask that jumps the queue: nextTick
  //                           callbacks all run before promise callbacks.
  //   setImmediate(fn)     -- a macrotask, scheduled for after the current
  //                           poll phase; think "next turn of the loop".
  process.nextTick(() => console.log("  nextTick  -- microtask, but first"));
  Promise.resolve().then(() => console.log("  promise   -- microtask"));
  setImmediate(() => console.log("  immediate -- macrotask"));
  console.log("  sync      -- current task");

  //    -> sync, nextTick, promise, immediate.
  //
  //    setTimeout(fn, 0) vs setImmediate(fn) at top level is genuinely
  //    non-deterministic in Node (it depends on how long the process took to
  //    start), which is a good reason to not build anything on the difference.
  //    Write `queueMicrotask` / `setTimeout` and you get browser-identical
  //    behaviour; the two above are for reading Node internals and older
  //    libraries.
}

//    Carry into 4.2 and 4.3: every callback in the rest of this arc arrives
//    through one of these two queues. "Why did this run later than I expected"
//    is nearly always this file.

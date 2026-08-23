// Run me:  npx tsx src/04-async/01-event-loop/01-the-loop.ts
//
// Unit 4.1, file 1. Unit 1.1 said: one thread, one call stack. This is what
// that thread does when it runs out of work -- and where the callbacks you
// hand to setTimeout actually wait.

console.log("--- 1. the stack must empty first ---\n");

// The rule, complete, in one sentence: nothing queued runs until the call
// stack is empty. `setTimeout(fn, 0)` does not mean "run fn now", it means
// "run fn when the stack is empty, and not before 0ms have passed".
setTimeout(() => console.log("  timer, asked for 0ms"), 0);

console.log("  synchronous line, written after the setTimeout call");

// Proof that the delay is a MINIMUM, not a schedule. This busy loop (1.1) owns
// the thread for ~50ms, and the timer callback cannot interrupt it -- there is
// nowhere for it to run. It fires once we return to the loop, late.
const start = Date.now();
while (Date.now() - start < 50) {
  // deliberately blocking
}
console.log(`  finished blocking for ${Date.now() - start}ms`);

console.log("\n--- 2. two queues, not one ---\n");

// There are two waiting rooms, and they are not equal.
//
//   macrotask queue ("tasks")  -- setTimeout, setInterval, I/O callbacks
//   microtask queue            -- queueMicrotask, and promise callbacks (4.3)
//
// The loop is: run one task, then drain the ENTIRE microtask queue, then take
// the next task. So a microtask queued now always beats a timer queued now.
setTimeout(() => console.log("  [2] macrotask"), 0);
queueMicrotask(() => console.log("  [1] microtask"));

// "Drain the entire queue" includes microtasks queued BY microtasks. This
// nested one still runs before the timer above, because the drain does not
// stop until the queue is actually empty.
queueMicrotask(() => {
  console.log("  [1] microtask, which now queues another");
  queueMicrotask(() => console.log("  [1] nested microtask -- still before the timer"));
});

console.log("\n--- 3. so what is the event loop? ---\n");

// Not a language feature -- the runtime (Node, or the browser) owns it. Your
// code is just one task among others:
//
//   while (runtime is alive) {
//     run the current task to completion   <- your synchronous code, uninterrupted
//     drain the microtask queue            <- fully, including newly added ones
//     take the next macrotask              <- one only
//   }
//
// Two consequences worth carrying into the rest of Arc 4:
//   - "run to completion": your function is never paused halfway by a timer.
//     No locks, no data races -- that is what the single thread buys you.
//   - blocking the thread blocks everything: timers, I/O, the lot (see above).
console.log("  the loop is the runtime's; your code is one task in it");

// Run me:  npx tsx src/04-async/01-event-loop/02-ordering.ts
//
// Unit 4.1, file 2. The interview question, and the debugging skill: given a
// mixture of synchronous code, timers and promise callbacks, what order do the
// lines print in? Read the code, predict, then run it.

// One thing borrowed from 4.3 ahead of time: `Promise.resolve().then(fn)` puts
// fn on the MICROTASK queue. That is the only fact about promises this file
// needs -- what a promise *is* comes later.

console.log("--- 1. predict this ---\n");

console.log("  A: sync");

setTimeout(() => console.log("  B: timer 0ms"), 0);

Promise.resolve().then(() => console.log("  C: promise callback"));

queueMicrotask(() => console.log("  D: microtask"));

console.log("  E: sync");

//    Answer: A, E, C, D, B.
//
//    A and E first -- they are the current task, and it runs to completion.
//    Then the microtask queue drains in the order things were added: C, then D
//    (`.then` and queueMicrotask share one queue -- there is no promise queue).
//    B is a macrotask, so it waits for the next turn of the loop.
//
//    The method: sort the lines into three buckets -- "now", "microtask",
//    "macrotask" -- keeping the order within each bucket. Then read the
//    buckets in that order. That is the whole trick.

setTimeout(() => {
  console.log("\n--- 2. the drain happens between EVERY task ---\n");

  // Two timers queued together fire in order (same delay -> FIFO). But the
  // microtask queued inside the first one does not wait for the second timer:
  // the loop drains microtasks after each task, not after all of them.
  setTimeout(() => {
    console.log("  timer 1");
    queueMicrotask(() => console.log("  microtask queued inside timer 1"));
  }, 0);

  setTimeout(() => console.log("  timer 2"), 0);

  //  -> timer 1, microtask queued inside timer 1, timer 2.
}, 20);

setTimeout(() => {
  console.log("\n--- 3. where this bites in real code ---\n");

  // A common bug shape: code that "waits" by using setTimeout(0) to let
  // something else finish. It works until the something else is a promise
  // chain -- microtasks run first, so the timer sees state it did not expect.
  let ready = false;

  Promise.resolve().then(() => {
    ready = true;
    console.log("  microtask set ready = true");
  });

  setTimeout(() => console.log("  timer sees ready =", ready), 0);

  // Here the timer prints true. Flip which one is a microtask and it prints
  // false. Neither is "waiting" for the other -- they are just in different
  // queues, and the queue decides. If order matters, express it with a
  // promise chain (4.3), never with a timer.
}, 40);

// Run me:  npx tsx src/01-foundations/01-runtime-model/04-blocking.ts
//
// The payoff of the whole unit. One stack means ONE THING AT A TIME. While a
// function is running, nothing else in your program can run: not a timer, not
// an I/O callback, not a click handler, not a promise resolution.
//
// "Blocking" is not a special category of slow code. It is what all code does.

console.log("--- one thread, one stack, one thing at a time ---\n");

// A busy loop: the crudest possible way to occupy the stack for a while.
function busyFor(milliseconds: number): number {
  const start = Date.now();
  let spins = 0;
  while (Date.now() - start < milliseconds) {
    spins += 1;
  }
  return spins;
}

// ---------------------------------------------------------------------------
// 1. A timer is a request, not a guarantee
// ---------------------------------------------------------------------------
//
// setTimeout does NOT run your function in 10ms. It says: "when the stack is
// empty, and at least 10ms have passed, run this." The second condition is
// usually the easy one.

const scheduledAt = Date.now();

setTimeout(() => {
  const lateness = Date.now() - scheduledAt;
  console.log(`3. the 10ms timer finally ran, ${lateness}ms after scheduling`);
  console.log("   it was ready on time. It just had nowhere to run.\n");
  partTwo();
}, 10);

console.log("1. timer scheduled for 10ms from now");

// Now we hog the stack for 500ms. The timer becomes due after 10ms and then
// sits there, because the stack is not empty and there is no second thread to
// pick it up.
const spins = busyFor(500);

console.log(`2. blocked for 500ms (${spins.toLocaleString()} loop iterations)`);

// The module body must finish -- its frame must pop -- before the callback
// gets a turn. That is why line 3 prints last, not because setTimeout is
// inaccurate.

// ---------------------------------------------------------------------------
// 2. Blocking is not about the clock -- it's about the stack
// ---------------------------------------------------------------------------

function partTwo(): void {
  // A big synchronous computation blocks exactly as hard as a busy loop.
  // There is nothing special about `while`.
  const started = Date.now();
  const values = Array.from({ length: 3_000_000 }, (_, i) => i);
  let total = 0;
  for (const value of values) total += value % 7;
  console.log(
    `4. a plain 3M-element loop blocked for ${Date.now() - started}ms too:`,
    total.toLocaleString(),
  );

  partThree();
}

// ---------------------------------------------------------------------------
// 3. What "asynchronous" actually buys
// ---------------------------------------------------------------------------

function partThree(): void {
  console.log("\n5. two timers, 100ms each, started together:");

  const start = Date.now();
  let finished = 0;

  const done = (label: string) => {
    finished += 1;
    console.log(`   ${label} fired at ${Date.now() - start}ms`);
    if (finished === 2) {
      console.log("\n   Total: ~100ms, not ~200ms. The two WAITS overlapped.");
      console.log("   Nothing ran in parallel -- the callbacks still ran one");
      console.log("   after the other, on the same stack, for microseconds each.");
      epilogue();
    }
  };

  setTimeout(() => done("timer A"), 100);
  setTimeout(() => done("timer B"), 100);

  // This is the entire value proposition of async JavaScript, and it is worth
  // being precise about it:
  //
  //   Async does NOT make your code run in parallel.
  //   Async lets your single thread do something else while WAITING.
  //
  // Waiting for a network response, a disk read, a timer -- none of those need
  // the CPU. The OS handles them elsewhere and tells Node when they're done.
  // Meanwhile the stack is free.
  //
  // Which is also why async does nothing for the 3M-element loop in part 2.
  // That work needs the CPU, so no amount of promises will help; you'd need a
  // worker thread, i.e. an actual second stack.
}

function epilogue(): void {
  console.log("\n--- the three facts to carry forward ---");
  console.log("   * One stack. Code runs to completion before anything else does.");
  console.log("   * 'Blocking' just means 'occupying the stack'. All code does it.");
  console.log("   * Async overlaps WAITING, never CPU work.");
  console.log("\nWho decides what runs when the stack empties? That's the event");
  console.log("loop -- unit 4.1. We now have the picture it needs.");
}

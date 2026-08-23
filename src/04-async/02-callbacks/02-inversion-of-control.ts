// Run me:  npx tsx src/04-async/02-callbacks/02-inversion-of-control.ts
//
// Unit 4.2, file 2. Nesting is the ugly problem with callbacks. This file is
// the real one: when you pass a callback you hand your function to someone
// else's code, and from then on *they* decide whether it runs, when, and how
// many times. That is what "inversion of control" means.

console.log("--- 1. they call it, so they set the rules ---\n");

// A normal call gives you a guarantee for free: `charge()` runs exactly once,
// and you get exactly one return value. Hand the work over as a callback and
// that guarantee is gone -- it now depends on someone else's code being right.

function payWithRetry(cb: (receipt: string) => void): void {
  cb("receipt-1"); // first attempt "fails" internally...
  cb("receipt-2"); // ...and the retry calls you AGAIN. Your code is not idempotent.
}

let charged = 0;
payWithRetry((receipt) => {
  charged += 10;
  console.log(`  charged for ${receipt}, total is now ${charged}`);
});

// The mirror image, and the harder bug: an early return that forgets to call
// back at all. No error, no crash, no output -- the rest of your program
// simply never happens, and there is nothing in the logs to explain it.
function payIfPositive(amount: number, cb: (receipt: string) => void): void {
  if (amount <= 0) return; // should have been `return cb(new Error(...))`
  cb("receipt-3");
}

payIfPositive(0, () => console.log("  NEVER PRINTS -- and nothing tells you"));
console.log("  ...moved on as if nothing was wrong");

console.log("\n--- 2. sometimes sync, sometimes async ---\n");

// Worse still, the API decides *which* of 4.1's two worlds your callback lives
// in -- and it can decide differently per call. A cache hit answers on the
// current stack; a miss goes through the task queue.
const cache = new Map<string, string>([["cached", "ada"]]);

function getUser(id: string, cb: (name: string) => void): void {
  const hit = cache.get(id);
  if (hit !== undefined) return cb(hit); // synchronous...
  setTimeout(() => cb("bob"), 0); // ...asynchronous
}

getUser("cached", (name) => console.log(`  hit: callback ran, name = ${name}`));
console.log("  the line written after the hit");

getUser("fresh", (name) => {
  console.log(`  miss: callback ran, name = ${name}`);
  sectionThree();
});
console.log("  the line written after the miss");

// Whether your callback runs before or after that next line now depends on the
// *data*, so any state it touches is in one of two orders. The fix is to pick
// one and never vary: always defer. Promises (4.3) enforce it -- a `.then`
// callback is always a microtask, even on an already-settled promise.

// --------------------------------------------------------------------------

function sectionThree(): void {
  console.log("\n--- 3. errors try/catch cannot catch ---\n");

  // A `try` guards a stretch of the stack (3.4). By the time an async callback
  // runs, that stack is gone -- the `try` below has already exited, so a throw
  // from inside the callback has nothing above it but the event loop.
  process.once("uncaughtException", (error: Error) => {
    console.log("  reached the process-level handler, not the catch:", error.message);
    console.log("\n  callbacks lose you `return`, `throw` AND `try/catch`.");
    console.log("  4.3 hands control back: you get an object, and attach handlers to it.");
  });

  try {
    setTimeout(() => {
      throw new Error("thrown from inside the timer callback");
    }, 0);
  } catch {
    console.log("  NEVER PRINTS: the try only covered the call to setTimeout");
  }
}

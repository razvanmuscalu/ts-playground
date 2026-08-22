// Run me:  npx tsx src/02-functions/03-closures/01-mechanics.ts
//
// Unit 2.3. A closure is a function plus the scope it was written in, kept
// alive after that scope has finished. There is no new rule here: 2.2's
// "lookup goes outward, decided by where the code is written" simply keeps
// applying once the outer call has returned.
//
// Everything async depends on this, because every async API works by handing
// your function to someone else to run later.

console.log("--- 1. the frame that didn't die ---\n");

function makeGreeter(greeting: string) {
  // `greeting` is a parameter -- normally it lives in makeGreeter's stack
  // frame and dies when the call returns.
  return (name: string) => `${greeting}, ${name}!`;
}

const hi = makeGreeter("Hi");
const yo = makeGreeter("Yo");
console.log("  ", hi("Razvan"));
console.log("  ", yo("Razvan"));

//    makeGreeter returned long ago; its frame is popped. So where is
//    `greeting`? Back in 1.1: the stack holds frames, the heap holds what
//    outlives them. The engine can see, before running, that the inner
//    function mentions `greeting` -- so that scope goes on the HEAP, and the
//    returned function holds a reference to it. Same story as 1.2, then: the
//    environment lives exactly as long as something can still reach it.

console.log("\n--- 2. one environment per call ---\n");

function makeCounter() {
  let count = 0;
  return () => ++count;
}

const a = makeCounter();
const b = makeCounter();
console.log("  a:", a(), a(), a());
console.log("  b:", b(), "<- its own count, untouched by a");

//    Each CALL creates a new environment, so each closure gets its own.
//    Closures share state only when they come from the same call -- which is
//    the whole trick in 02-private-state.ts.

console.log("\n--- 3. it closes over the variable, not the value ---\n");

let pending = "first";
const report = () => `pending is ${pending}`;
pending = "second";
console.log("  ", report(), "<- not 'first'");

//    The closure captured the BOX, not a snapshot of what was in it. Read at
//    call time, always.
//
//    That is the missing half of 2.2 §3. `var` in a for-header makes ONE box
//    for the whole loop, so every closure reads the same one and sees the
//    final value:
const vars: (() => number)[] = [];
for (var j = 0; j < 3; j++) vars.push(() => j);
console.log("  var:", vars.map((f) => f()), "<- three closures, one box");

//    `let` makes a fresh binding per iteration, so each closure gets its own
//    environment -- exactly the §2 situation, once per turn of the loop:
const lets: (() => number)[] = [];
for (let i = 0; i < 3; i++) lets.push(() => i);
console.log("  let:", lets.map((f) => f()), "<- three closures, three boxes");

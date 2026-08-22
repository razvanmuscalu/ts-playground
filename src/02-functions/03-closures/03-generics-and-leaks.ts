// Run me:  npx tsx src/02-functions/03-closures/03-generics-and-leaks.ts
//
// Closures are how you write functions that BUILD functions. Typing those
// needs a type that depends on the input rather than being fixed in advance
// -- so this is where generics arrive, with a problem attached.

import v8 from "node:v8";
import vm from "node:vm";

console.log("--- 1. capturing an argument for later ---\n");

// No generics yet. `makeLogger` takes the level now and returns a function
// that takes the message later. The level survives in the closure.
function makeLogger(level: string) {
  return function log(message: string): string {
    return `[${level}] ${message}`;
  };
}

const warn = makeLogger("WARN");
console.log("  ", warn("disk almost full"));
console.log("  ", warn("retrying"), "<- level captured once, reused");

//    That shape -- fix some arguments now, take the rest later -- is called
//    PARTIAL APPLICATION, and it's worth writing once rather than per
//    function. The obstacle is the type: what you get back depends on the
//    function you passed in.

console.log("\n--- 2. generics: a type parameter is just a parameter ---\n");

// `First`, `Second` and `Result` are placeholders for TYPES, filled in at
// each call site exactly the way `fn` and `first` are filled in with values.
function partiallyApply<First, Second, Result>(
  fn: (first: First, second: Second) => Result,
  first: First,
): (second: Second) => Result {
  // Written out longhand: the returned function takes what's missing, and
  // reaches back into the closure for `fn` and `first`.
  return function applied(second: Second): Result {
    return fn(first, second);
  };
}

const format = (level: string, message: string) => `[${level}] ${message}`;
const fail = partiallyApply(format, "ERROR");
console.log("  ", fail("connection refused"));

const repeat = (times: number, text: string) => text.repeat(times);
const thrice = partiallyApply(repeat, 3);
console.log("  ", thrice("ho "));

//    One function, two unrelated call sites. TS fills the placeholders in
//    from the arguments each time: for `fail` First is string, for `thrice`
//    it's number. You almost never write the type arguments out yourself.

console.log("\n--- 3. memoisation: a cache nobody can reach ---\n");

function memoise<Arg, Result>(
  compute: (arg: Arg) => Result,
): (arg: Arg) => Result {
  const cache = new Map<Arg, Result>(); // Map: a keyed collection, 3.2

  return function memoised(arg: Arg): Result {
    if (cache.has(arg)) {
      // `as Result` only because TS can't see that has() implies get().
      return cache.get(arg) as Result;
    }
    const result = compute(arg);
    cache.set(arg, result);
    return result;
  };
}

let calls = 0;
function slowSquare(n: number): number {
  calls++;
  return n * n;
}

const fastSquare = memoise(slowSquare);
console.log("  ", fastSquare(9), fastSquare(9), fastSquare(9));
console.log("   underlying calls:", calls);

//    Same two properties as 02: the cache is unreachable from outside, and
//    it belongs to this call of `memoise` -- wrap twice, get two caches.

console.log("\n--- 4. the cost: captured means retained ---\n");

// Forcing garbage collection so the numbers are real. Not normal code.
v8.setFlagsFromString("--expose-gc");
const gc = vm.runInNewContext("gc") as () => void;

function heapMb(): number {
  gc();
  return Math.round(process.memoryUsage().heapUsed / 1024 / 1024);
}

function leaky() {
  const rows = new Array(1_000_000).fill(0); // ~8MB
  return function count(): number {
    return rows.length; // needs one number; keeps all 8MB alive
  };
}

function tidy() {
  const rows = new Array(1_000_000).fill(0);
  const size = rows.length; // capture only what's needed...
  return function count(): number {
    return size; // ...and `rows` is unreachable once tidy() returns
  };
}

const start = heapMb();
const leaks = Array.from({ length: 5 }, leaky);
console.log("  5 leaky closures :", heapMb() - start, "MB still held");

const mid = heapMb();
const tidies = Array.from({ length: 5 }, tidy);
console.log("  5 tidy closures  :", heapMb() - mid, "MB still held");
console.log("  both still work  :", leaks[0]!(), tidies[0]!());

//    A closure keeps its WHOLE environment alive, not the parts it uses. A
//    long-lived callback -- an event handler, a cached function, a promise
//    that never settles -- pins everything in the scope that created it. The
//    fix is always the same: capture the small thing, not the big one.

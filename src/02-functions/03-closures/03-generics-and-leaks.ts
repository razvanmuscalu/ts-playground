// Run me:  npx tsx src/02-functions/03-closures/03-generics-and-leaks.ts
//
// Closures are how you write functions that BUILD functions. Typing those
// needs a type that depends on the input rather than being fixed in advance
// -- so this is where generics arrive, with a problem attached.

import v8 from "node:v8";
import vm from "node:vm";

console.log("--- 1. generics: a type parameter is just a parameter ---\n");

// Partial application: capture the first argument now, take the rest later.
// <A, B, R> are placeholders filled in at each call site, exactly like value
// parameters are filled in with arguments.
function partial<A, B, R>(fn: (a: A, b: B) => R, a: A): (b: B) => R {
  return (b) => fn(a, b); // `a` survives via the closure
}

const log = (level: string, message: string) => `[${level}] ${message}`;
const warn = partial(log, "WARN"); // hover it: (b: string) => string
console.log("  ", warn("disk almost full"));
//    TS inferred A, B and R from the arguments -- you rarely write them out.

console.log("\n--- 2. memoisation ---\n");

// A cache is private state (02) whose type follows the wrapped function.
function memoise<Arg, Result>(fn: (arg: Arg) => Result): (arg: Arg) => Result {
  const cache = new Map<Arg, Result>(); // Map: a keyed collection, 3.2
  return (arg) => {
    if (!cache.has(arg)) cache.set(arg, fn(arg));
    return cache.get(arg)!;
  };
}

let calls = 0;
const slowSquare = (n: number) => {
  calls++;
  return n * n;
};
const fast = memoise(slowSquare);
console.log("  ", fast(9), fast(9), fast(9), "-- underlying calls:", calls);

//    The cache is unreachable, so nobody can corrupt it -- and it's per-call
//    of `memoise`, so wrapping twice gives two independent caches (01 §2).

console.log("\n--- 3. the cost: captured means retained ---\n");

// Forcing garbage collection so the numbers are real rather than "whatever
// hasn't been cleaned up yet". Not something you'd normally write.
v8.setFlagsFromString("--expose-gc");
const gc = vm.runInNewContext("gc") as () => void;
const mbUsed = () => (gc(), Math.round(process.memoryUsage().heapUsed / 2 ** 20));

function leaky() {
  const rows = new Array(1_000_000).fill(0); // ~8MB
  return () => rows.length; // needs one number; captures all 8MB
}

function tidy() {
  const rows = new Array(1_000_000).fill(0);
  const count = rows.length; // capture only what's needed...
  return () => count; // ...and `rows` is unreachable once tidy() returns
}

const start = mbUsed();
const leaks = Array.from({ length: 5 }, leaky);
console.log("  5 leaky closures :", mbUsed() - start, "MB still held");

const mid = mbUsed();
const tidies = Array.from({ length: 5 }, tidy);
console.log("  5 tidy closures  :", mbUsed() - mid, "MB still held");
console.log("  both still work  :", leaks[0]!(), tidies[0]!());

//    A closure keeps its WHOLE environment alive, not the parts it uses. So a
//    long-lived callback -- an event handler, a cached function, a promise
//    that never settles -- pins everything in the scope that created it. The
//    fix is always the same: capture the small thing, not the big one.

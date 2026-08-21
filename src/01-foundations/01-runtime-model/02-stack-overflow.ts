// Run me:  npx tsx src/01-foundations/01-runtime-model/02-stack-overflow.ts
//
// The call stack is a fixed-size region of memory. Not "very large" -- fixed.
// Here we find its edge on purpose, because knowing it has an edge is what
// turns "Maximum call stack size exceeded" from a mystery into a measurement.

console.log("--- how deep can we go? ---\n");

// ---------------------------------------------------------------------------
// 1. Measuring the limit
// ---------------------------------------------------------------------------
//
// Each call pushes a frame. Nothing pops until the recursion bottoms out --
// and this one never bottoms out, so it climbs until the region is full.

function howDeep(depth: number): number {
  // No base case. The RangeError IS the base case.
  return howDeep(depth + 1);
}

try {
  howDeep(1);
} catch (error) {
  // `error` is `unknown` here (useUnknownInCatchVariables). Narrow before use.
  if (error instanceof RangeError) {
    console.log("1. hit the wall        ->", error.message);
  } else {
    throw error;
  }
}

// Same recursion, but this time we keep the depth we reached.
let reached = 0;
function count(depth: number): void {
  reached = depth;
  count(depth + 1);
}
try {
  count(1);
} catch {
  // A bare `catch` with no binding -- legal since ES2019, useful when you
  // genuinely don't care what was thrown.
  console.log("2. frames before crash ->", reached.toLocaleString());
}

// That number is not a constant of the language. It depends on the engine,
// the stack size Node was started with (`node --stack-size=...`), and -- this
// is the interesting part -- on the SHAPE of the function.

// ---------------------------------------------------------------------------
// 2. Bigger frames means fewer of them
// ---------------------------------------------------------------------------
//
// A frame holds the function's locals. More locals, fatter frame, fewer fit.

let reachedFat = 0;
function fatFrame(depth: number): void {
  // Eight locals the engine must keep alive across the recursive call, so
  // they cannot be optimised away before it.
  const a = depth + 1;
  const b = depth + 2;
  const c = depth + 3;
  const d = depth + 4;
  const e = depth + 5;
  const f = depth + 6;
  const g = depth + 7;
  const h = depth + 8;
  reachedFat = depth;
  fatFrame(depth + 1);
  // Referenced after the call so they must survive it.
  console.log(a + b + c + d + e + f + g + h); // never actually runs
}
try {
  fatFrame(1);
} catch {
  console.log("3. fat frames fit      ->", reachedFat.toLocaleString(), "deep");
}

console.log(
  "\n   ratio:",
  (reached / Math.max(reachedFat, 1)).toFixed(2) + "x more skinny frames than fat ones",
);

// The lesson isn't the ratio -- it's that "stack depth" is measured in BYTES,
// not in calls. The stack is a memory budget you spend by calling.

// ---------------------------------------------------------------------------
// 3. Recursion depth is a real design constraint
// ---------------------------------------------------------------------------
//
// Recursing once per item in a collection is fine for 100 items and a crash
// for 200,000. Sum a list two ways:

function sumRecursive(values: readonly number[], index = 0): number {
  if (index >= values.length) return 0;
  // noUncheckedIndexedAccess: values[index] is `number | undefined`, so ?? 0.
  return (values[index] ?? 0) + sumRecursive(values, index + 1);
}

function sumIterative(values: readonly number[]): number {
  let total = 0;
  for (const value of values) total += value;
  return total;
}

const small = Array.from({ length: 1_000 }, (_, i) => i);
const huge = Array.from({ length: 200_000 }, (_, i) => i);

console.log("\n4. recursive, 1k items  ->", sumRecursive(small).toLocaleString());
console.log("   iterative, 200k items ->", sumIterative(huge).toLocaleString());

try {
  sumRecursive(huge);
} catch (error) {
  console.log("   recursive, 200k items ->", (error as Error).message);
}

// The iterative version uses ONE frame and a loop counter, no matter the size.
// The recursive version wanted 200,000 frames at once.
//
// "But tail calls?" -- ES2015 specified proper tail calls, which would have
// let `sumRecursive` reuse a single frame. V8 never shipped them, so in Node
// (and Chrome) they do not exist. Only JavaScriptCore/Safari implements them.
// Write loops.

// ---------------------------------------------------------------------------
// 4. What TypeScript does and does not do here
// ---------------------------------------------------------------------------
//
// Nothing. Every function above type-checks perfectly. `howDeep` is declared
// to return `number` and TypeScript agrees, even though it can only ever
// throw. Depth is a runtime property of an execution, and types describe
// programs, not executions.
//
// TS does have its own, separate recursion limit -- in the TYPE CHECKER, for
// recursive conditional types. That's Arc 5 and unrelated to this one.

console.log("\n--- the stack has an edge; recursion spends it ---");

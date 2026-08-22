// Run me:  npx tsx src/03-iteration/03-generators/01-pausing.ts
//
// Unit 3.3. Every function you have written so far runs to completion once it
// starts (1.1: it gets a stack frame, it returns, the frame is gone). A
// generator is the exception: it can pause in the middle and be resumed later.
//
// That one property is why this unit exists -- `await` is a pause, and file 2
// shows they are the same mechanism.

console.log("--- 1. function* and yield ---\n");

// The `*` makes this a generator function. `yield` is the pause point.
function* steps() {
  console.log("      (running: before first yield)");
  yield "one";
  console.log("      (running: between yields)");
  yield "two";
  console.log("      (running: after last yield)");
}

// Calling it runs NOTHING. It hands back a generator object, paused at the top.
const gen = steps();
console.log("   called steps(), nothing ran yet");

// Each next() runs the body up to the next `yield`, then pauses again and
// returns { value, done } -- the iterator shape from 3.2.
console.log("   next():", gen.next());
console.log("   next():", gen.next());
console.log("   next():", gen.next()); // body finishes -> done: true

//    While it is paused, the function's local variables are still alive,
//    exactly like a closure (2.3): the frame is kept on the heap instead of
//    being thrown away.

console.log("\n--- 2. a generator is an iterator AND iterable ---\n");

// The object returned has next(), so it is an iterator; it also returns itself
// from [Symbol.iterator], so it is iterable. Everything from 3.2 works on it.
function* countdown(from: number) {
  let current = from;
  while (current > 0) {
    yield current;
    current = current - 1;
  }
}

for (const n of countdown(3)) console.log("   for...of:", n);
console.log("   spread  :", [...countdown(3)]);

//    Compare that to the hand-written Countdown class in 3.2 -- the closure,
//    the next(), the { value, done } objects. Same thing, and a method written
//    `*[Symbol.iterator]() { ... }` is the normal way to make a class iterable.

console.log("\n--- 3. finishing, and what TS infers ---\n");

// A generator has THREE types: what it yields, what it returns at the end, and
// what you may pass back in (file 2). TS infers them -- hover `countdown` and
// you get Generator<number, void, unknown>. Written out longhand:
function* label(): Generator<string, string, unknown> {
  yield "a";
  yield "b";
  return "finished"; // the `done: true` value -- for...of does NOT see it
}

const l = label();
console.log("   next():", l.next(), l.next(), l.next());
console.log("   for...of skips the return value:", [...label()]);

//    Stopping early (a `break`) abandons the generator at its pause point, but
//    a `finally` block around the yield still runs -- so cleanup is safe.

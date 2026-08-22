// Run me:  npx tsx src/02-functions/04-this/01-call-site.ts
//
// Unit 2.4. Every other name in JS is lexical -- 2.2's rule: what it refers to
// is decided by where the code is written, so you can answer by reading. `this`
// is the exception. It is decided by the CALL, which means the same function
// body can see a different `this` on every call.
//
// So the useful question is never "what is `this` here?" but "how was this
// function called?". There are four possible answers.

console.log("--- 1. implicit: called as a method ---\n");

const counter = {
  count: 0,
  // Method shorthand. This is just a function stored on an object -- 2.1's
  // "functions are values" still applies, and it matters in 02-losing-this.ts.
  increment(): number {
    this.count += 1;
    return this.count;
  },
};

console.log("  ", counter.increment(), counter.increment());

//    `this` is whatever was to the LEFT of the dot at the call site. Nothing
//    in the definition says "counter" -- the dot in `counter.increment()` did.

console.log("\n--- 2. default: called with no receiver ---\n");

// Pull the method off the object and you have a plain function value again.
// No dot at the call site means no receiver.
const bare = counter.increment;

try {
  bare();
} catch (error) {
  console.log("   threw:", (error as Error).message);
}

//    In a module -- always strict mode -- an absent receiver makes `this`
//    undefined, so `this.count` throws. Old non-strict scripts quietly
//    substituted globalThis instead, which is why this used to be a silent
//    wrong-answer bug rather than a crash.
//
//    Note TS did NOT catch that -- a shorthand method's `this` is implicit,
//    and TS doesn't track where the function value ends up.

console.log("\n--- 3. explicit: call, apply, bind ---\n");

// TS lets you declare what `this` must be, as a fake first parameter. It is
// erased at runtime, it isn't a real argument, and it's the whole of "typing
// `this`" in practice.
function describe(this: { count: number }, label: string): string {
  return `${label} is at ${this.count}`;
}

// .call -- receiver first, then the arguments.
console.log("   call :", describe.call(counter, "the counter"));
// .apply -- identical, but arguments as an array.
console.log("   apply:", describe.apply(counter, ["the counter"]));
// .bind -- returns a NEW function with the receiver locked in permanently. It
// is a closure (2.3) over the receiver, and calling it again cannot change it.
const describeCounter = describe.bind(counter);
console.log("   bind :", describeCounter("the bound counter"));

//    With a `this` parameter declared, TS checks the receiver everywhere:
//    `describe("oops")` and `describe.call({ nope: 1 })` are both errors.

console.log("\n--- 4. new: a fresh object ---\n");

class Counter {
  count = 0;
  increment(): number {
    return ++this.count;
  }
}

const own = new Counter();
console.log("  ", own.increment(), own.increment(), "<- its own count");

//    `new` creates a fresh empty object, binds `this` to it for the duration
//    of the constructor, and returns it. That is the rule; 2.5 covers what a
//    class actually is.

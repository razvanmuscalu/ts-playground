// Run me:  npx tsx src/03-iteration/03-generators/02-lazy-and-await.ts
//
// Unit 3.3, second half: what pausing buys you, and the punchline -- an async
// function is a generator with something driving it.

console.log("--- 1. lazy and infinite ---\n");

// An array method (3.1) computes every element before the next step sees any.
// A generator computes one element per next(), on demand -- so a sequence with
// no end is fine, as long as you stop asking.
function* naturals(): Generator<number> {
  let n = 1;
  while (true) {
    yield n;
    n = n + 1;
  }
}

// take() pulls exactly `count` values and then walks away. Nothing beyond that
// is ever computed. (Never spread an infinite generator -- it will hang.)
function* take<T>(source: Iterable<T>, count: number): Generator<T> {
  let taken = 0;
  for (const value of source) {
    if (taken >= count) return;
    yield value;
    taken = taken + 1;
  }
}

console.log("   first 5:", [...take(naturals(), 5)]);
//    Nothing runs until the spread starts pulling, and then values flow one at
//    a time. Stack generators like this and you get a .map().slice() chain
//    without the intermediate arrays -- how streaming a large file works (4.6).

console.log("\n--- 2. yield goes both ways ---\n");

// `yield x` is an EXPRESSION. It evaluates to whatever you pass to the next
// next(v) -- so the caller can push values back in. This is the half of
// generators that has no equivalent in a plain iterator.
function* adder(): Generator<number, void, number> {
  let total = 0;
  while (true) {
    const received = yield total; // hand out the total, wait for the next number
    total = total + received;
  }
}

const sum = adder();
console.log("   first next():", sum.next().value); // 0 -- runs up to the first yield
console.log("   next(10)    :", sum.next(10).value);
console.log("   next(5)     :", sum.next(5).value);

//    Note the offset: next(v) delivers v to the yield that is ALREADY waiting,
//    so the first next() has no yield to deliver to and its argument is
//    dropped. Generator<Y, R, N> names all three: yields, returns, receives.
//    (gen.throw(err) pushes a failure in at the pause point the same way.)

console.log("\n--- 3. the punchline: await is yield ---\n");

function delay<T>(value: T, ms: number): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// A generator that yields promises. It reads like async code and contains no
// async machinery at all -- it just pauses and expects the value back.
function* loadProfile(): Generator<Promise<string>, void, string> {
  const user = yield delay("Ada", 20);
  console.log("   got user:", user);
  const bio = yield delay(`${user} wrote the first program`, 20);
  console.log("   got bio :", bio);
}

// The missing half: something that keeps calling next(), and knows what to do
// with a promise. Resume the generator when it settles.
function run(gen: Generator<Promise<string>, void, string>): void {
  function step(previous: string): void {
    const result = gen.next(previous);
    if (result.done) return;
    result.value.then(step); // when the promise resolves, feed it back in
  }
  step(""); // the first next()'s argument is dropped, so anything will do
}

run(loadProfile());

//    `run` is a scheduler, and that is the whole trick: `async function` is the
//    generator, `await` is the `yield`, and the engine supplies the runner.
//    Nothing in 4.5 is more magical than this file -- and note `run` only works
//    because `.then` exists to say when to resume, which is why 4.3 comes
//    first.

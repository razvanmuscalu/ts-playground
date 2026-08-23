// Run me:  npx tsx src/04-async/02-callbacks/01-error-first.ts
//
// Unit 4.2, file 1. A callback is nothing new -- it is a function value (2.1)
// passed as an argument. What makes it worth its own unit is *when* it gets
// called, and 4.1 already answered that: later, on an empty stack.
//
// Note how this file is written: each section is started by the previous
// section's callback. That is not decoration -- it is the only way to order
// asynchronous steps without promises, and it is the point of section 3.

console.log("--- 1. a sync callback vs an async one ---\n");

// You have been passing callbacks since 3.1. `map` calls yours immediately,
// on the current stack, with map's own frame still sitting underneath it.
const doubled = [1, 2, 3].map((n) => n * 2);
console.log("  map called our function right now:", doubled);

// setTimeout also takes a function -- but it does not call it. It hands it to
// the runtime and returns. Ours runs later, from the task queue, on an empty
// stack: the function we gave it to has long since returned.
setTimeout(() => {
  console.log("  the timer's callback runs here, after all the sync code");
  sectionTwo();
}, 0);

console.log("  setTimeout has already returned; its callback has not run yet");

// --------------------------------------------------------------------------

type User = { id: string; name: string };

// Node's convention, used by every callback API in its standard library: the
// callback's FIRST parameter is the error, and it is `null` when all is well.
type Callback<T> = (err: Error | null, value?: T) => void;

function readUser(id: string, cb: Callback<User>): void {
  setTimeout(() => {
    if (id === "") {
      cb(new Error("empty id")); // failure: one argument, and it is the error
      return; // calling cb does not end this function -- you must return
    }
    cb(null, { id, name: "ada" }); // success: null first, then the value
  }, 0);
}

function sectionTwo(): void {
  console.log("\n--- 2. Node's error-first convention ---\n");

  // Why the error travels as an argument at all: the callback runs on an empty
  // stack, so there is no frame left above it to `throw` to (3.4). Failure has
  // to come back through the same channel as success.
  readUser("u1", (err, user) => {
    if (err || !user) {
      console.log("  failed:", err?.message);
      return;
    }
    // TS: `value` had to be optional, so `user` is `User | undefined` here even
    // though a null `err` guarantees it exists. The type cannot say "null error
    // implies a value" -- a discriminated union (5.1) can, which is why
    // error-first signatures always feel slightly wrong to type.
    console.log("  got user:", user.name);
    sectionThree();
  });
}

// --------------------------------------------------------------------------

function readOrders(userId: string, cb: Callback<string[]>): void {
  setTimeout(() => cb(null, [`${userId}-o1`, `${userId}-o2`]), 0);
}

function readTotal(orderId: string, cb: Callback<number>): void {
  setTimeout(() => cb(new Error(`no price recorded for ${orderId}`)), 0);
}

function sectionThree(): void {
  console.log("\n--- 3. nesting, a.k.a. callback hell ---\n");

  // Three steps, each needing the previous one's result. Two things pile up:
  // the indentation, and -- worse -- the error handling. `throw` unwinds the
  // stack for you (3.4); here there is no shared stack, so every level has to
  // forward the failure by hand, and one missing `if (err)` swallows it.
  readUser("u1", (err, user) => {
    if (err || !user) return console.log("  step 1 failed:", err?.message);

    readOrders(user.id, (err, orders) => {
      if (err || !orders || !orders[0]) return console.log("  step 2 failed:", err?.message);

      readTotal(orders[0], (err, total) => {
        if (err || total === undefined) return console.log("  step 3 failed:", err?.message);

        console.log("  total:", total);
      });
    });
  });
}

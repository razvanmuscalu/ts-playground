// Run me:  npx tsx src/04-async/03-promises/02-chaining.ts
//
// Unit 4.3, file 2. One rule does most of the work: `.then` returns a NEW
// promise. That is what turns a promise from "a callback with better manners"
// into something you can build a pipeline out of.

type User = { id: string; name: string };

const readUser = (id: string): Promise<User> =>
  new Promise((resolve) => setTimeout(() => resolve({ id, name: "ada" }), 10));
const readOrders = (id: string): Promise<string[]> =>
  new Promise((resolve) => setTimeout(() => resolve([`${id}-o1`, `${id}-o2`]), 10));

console.log("--- 1. .then returns a new promise ---\n");

const nameLength = Promise.resolve("ada")
  .then((name) => name.toUpperCase()) // Promise<string>
  .then((upper) => upper.length); //     Promise<number>

// Each `.then` passes its handler's return value to the next one, so a chain
// reads as a list of transformations. TS follows it with no annotations at
// all: `nameLength` is `Promise<number>`, inferred from the last handler.
nameLength.then((n) => {
  console.log("  the chain produced:", n);
  sectionTwo();
});

// --------------------------------------------------------------------------

function sectionTwo(): void {
  console.log("\n--- 2. returning a value vs returning a promise ---\n");

  // Return a plain value and the next handler gets it immediately. Return a
  // *promise* and the chain waits for it, then unwraps it: the next handler
  // receives the value, never a promise of a promise (TS agrees --
  // `Promise<Promise<T>>` is not a type you can produce here). That unwrapping
  // is what makes multi-step async work read as one flat list of steps.
  readUser("u1")
    .then((u) => {
      console.log("  step 1 gave us a user:", u.name);
      return readOrders(u.id); // a Promise<string[]>...
    })
    .then((orders) => {
      // ...and yet this parameter is string[]
      console.log("  step 2 waited for it, and unwrapped it:", orders);
      sectionThree();
    });
}

// --------------------------------------------------------------------------

function sectionThree(): void {
  console.log("\n--- 3. chaining vs nesting ---\n");

  // Nesting works, and is the usual way to throw the benefit away: 4.2's
  // pyramid again, one `.then` deeper per step. The one thing it buys is
  // scope -- `u` is still visible inside the inner handler, via a closure.
  readUser("u2").then((u) => {
    readOrders(u.id).then((os) => console.log("  nested :", u.name, os.length));
  });

  // The same steps, chained: flat, but each handler sees only the previous
  // step's result. Watch for the missing `return` -- without it the handler
  // returns undefined, the chain does not wait, and the next one gets it.
  readUser("u2")
    .then((u) => readOrders(u.id)) // concise arrow body: the return is implicit
    .then((os) => console.log("  chained:", os.length));
}

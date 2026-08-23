// Run me:  npx tsx src/04-async/03-promises/01-state-machine.ts
//
// Unit 4.3, file 1. 4.2 ended with the problem: hand your function to someone
// else's code and you lose `return`, `throw` and `try/catch`. A promise hands
// you back an *object* instead -- one you hold, and attach handlers to when
// you like. No `await` in this unit: it is sugar (4.5) over these rules.

console.log("--- 1. three states, and settling happens once ---\n");

// `new Promise` takes an "executor": a function that runs IMMEDIATELY, on the
// current stack, handed two functions to call once the answer is known.
const user = new Promise<string>((resolve, reject) => {
  console.log("  the executor body runs synchronously, right now");
  setTimeout(() => resolve("ada"), 10);
  setTimeout(() => reject(new Error("too late")), 20);
});

//     pending  ──resolve(v)──▶  fulfilled, holding a value
//        └──────reject(e) ───▶  rejected,  holding a reason
//
// "Settled" means fulfilled or rejected, and it is a one-way door: the reject
// above fires 10ms after the resolve and is silently ignored. That is the
// guarantee 4.2's retrying `payWithRetry` could not give you -- your handler
// runs at most once, whatever the API author does.

// `.then` does not block. It registers a handler and returns straight away.
user.then((name) => {
  console.log("  settled, exactly once, with:", name);
  sectionTwo();
});

console.log("  ...and we carry on while it is still pending");

// --------------------------------------------------------------------------

function sectionTwo(): void {
  console.log("\n--- 2. handlers always run as microtasks ---\n");

  // `Promise.resolve(v)` is shorthand for an already-fulfilled promise.
  const ready = Promise.resolve(1);

  // Its value exists *now*, so this handler could run on this stack. It never
  // does: a `.then` callback is queued as a microtask (4.1), always. There is
  // no sometimes-sync, sometimes-async promise -- 4.2's trap is gone.
  ready.then((n) => console.log("  2nd -- the handler, drained off the microtask queue:", n));
  console.log("  1st -- the line written after .then, still on this stack");

  // A promise *keeps* its result, so a second handler -- attached now or in an
  // hour -- gets the same value. Miss a callback and it is gone for good.
  ready.then(sectionThree);
}

// --------------------------------------------------------------------------

type User = { id: string; name: string };

// The error-first callback API from 4.2, unchanged.
function readUserCb(id: string, cb: (err: Error | null, user?: User) => void): void {
  setTimeout(() => (id === "" ? cb(new Error("empty id")) : cb(null, { id, name: "ada" })), 0);
}

// Wrapping it is the canonical -- and nearly the only -- reason to write
// `new Promise` yourself. Everything else hands you promises already made.
function readUser(id: string): Promise<User> {
  return new Promise((resolve, reject) => {
    readUserCb(id, (err, value) => {
      if (err || !value) return reject(err ?? new Error("no user"));
      resolve(value);
    });
  });
}

function sectionThree(): void {
  console.log("\n--- 3. promisifying a callback API ---\n");

  // `util.promisify` does this for any error-first function, and Node's own
  // libraries now ship promise versions (`node:fs/promises`) -- look there
  // before hand-rolling one.
  readUser("u1").then((u) => console.log("  resolved:", u.name));
  readUser("").catch((err: Error) => console.log("  rejected:", err.message));
}

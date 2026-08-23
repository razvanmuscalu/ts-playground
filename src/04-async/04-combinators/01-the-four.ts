// Run me:  npx tsx src/04-async/04-combinators/01-the-four.ts
//
// Unit 4.4. Four static methods, each taking an array of promises and
// returning one promise. Nothing new about promises here -- 4.3 already has
// all the rules. This is the vocabulary for "several at once".
//
// Still no `await` (4.5). These combinators are the reason it matters that a
// promise is an object: you can put objects in an array.

// A fake API call. `ms` says how long, `fail` says whether it rejects.
function fetchIn(label: string, ms: number, fail = false): Promise<string> {
  return new Promise((resolve, reject) => {
    setTimeout(() => (fail ? reject(new Error(`${label} failed`)) : resolve(label)), ms);
  });
}

console.log("--- 1. Promise.all -- everything, or nothing ---\n");

// The three calls start the moment `fetchIn` runs, i.e. right here, all three
// at once. `Promise.all` does not *start* anything; it just waits.
const user = fetchIn("user", 30);
const orders = fetchIn("orders", 10);
const count = new Promise<number>((resolve) => setTimeout(() => resolve(7), 20));

// Results come back in ARRAY order, not completion order -- `orders` finished
// first and is still second. And TS types the result as a *tuple*:
// [string, string, number]. Each slot keeps its own type, so destructuring
// works. That only happens for a fixed-length literal array like this one;
// `Promise.all(someStringPromises)` gives you plain `string[]`.
Promise.all([user, orders, count]).then(([u, o, c]) => {
  console.log("  all fulfilled:", u, o, c);
  sectionTwo();
});

// --------------------------------------------------------------------------

function sectionTwo(): void {
  console.log("\n--- 2. fail-fast, and what it does not do ---\n");

  // One rejection rejects the whole thing, immediately, with that one reason.
  // The others are not cancelled -- they keep running, their results are just
  // dropped on the floor. Nothing in JS can cancel work already started; 4.6
  // covers `AbortController`, which is co-operation, not cancellation.
  Promise.all([fetchIn("a", 40), fetchIn("b", 10, true), fetchIn("c", 50)])
    .catch((err: Error) => console.log("  all rejected at 10ms with:", err.message))
    .then(sectionThree);

  // Gotcha: an unhandled rejection among the *losers* still counts as handled,
  // because `Promise.all` attached a handler to every input.
}

// --------------------------------------------------------------------------

function sectionThree(): void {
  console.log("\n--- 3. allSettled -- when partial failure is fine ---\n");

  // Never rejects. You get one descriptor per input, and narrow on `.status`.
  // Reach for this when the inputs are independent: three widgets on a
  // dashboard, one dead endpoint, two widgets should still render.
  Promise.allSettled([fetchIn("a", 10), fetchIn("b", 20, true)]).then((results) => {
    for (const r of results) {
      if (r.status === "fulfilled") console.log("  ok:", r.value);
      else console.log("  failed:", (r.reason as Error).message);
    }
    sectionFour();
  });
}

// --------------------------------------------------------------------------

function sectionFour(): void {
  console.log("\n--- 4. race and any -- first past the post ---\n");

  // `race` settles as soon as ANY input settles, fulfilled or rejected. Its
  // one real use is a timeout: pit the work against a promise that rejects.
  const timeout = (ms: number) =>
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timed out")), ms));

  Promise.race([fetchIn("slow", 100), timeout(20)])
    .catch((err: Error) => console.log("  race:", err.message))
    .then(() => {
      // `any` ignores rejections and waits for the first FULFILLED one --
      // "try three mirrors, take whichever answers". It only rejects if they
      // all do, and then with an `AggregateError` holding every reason.
      Promise.any([fetchIn("mirror-1", 30, true), fetchIn("mirror-2", 50)]).then((first) =>
        console.log("  any:", first)
      );
    });
}

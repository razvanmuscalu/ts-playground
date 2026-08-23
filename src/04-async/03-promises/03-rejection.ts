// Run me:  npx tsx src/04-async/03-promises/03-rejection.ts
//
// Unit 4.3, file 3. Rejection is the half that pays for the whole design: a
// rejection travels *down* a chain the way a `throw` travels *up* a stack.
// 4.2 lost you `throw`; this is where you get it back.

const failing = (): Promise<number> =>
  new Promise((_resolve, reject) => setTimeout(() => reject(new Error("db down")), 0));

console.log("--- 1. a rejection skips every .then until a .catch ---\n");

failing()
  .then((n) => console.log("  NEVER PRINTS -- success handlers are skipped:", n))
  .then(() => console.log("  NEVER PRINTS either"))
  .catch((err: unknown) => {
    // Same shape as 3.4: anything can be thrown, so the reason arrives as
    // `unknown` and you narrow it. `.catch(fn)` is shorthand for
    // `.then(undefined, fn)` -- a rejection handler, nothing more.
    console.log("  caught at the bottom:", err instanceof Error ? err.message : err);
    sectionTwo();
  });

// --------------------------------------------------------------------------

function sectionTwo(): void {
  console.log("\n--- 2. .catch recovers, and a throw inside a handler rejects ---\n");

  Promise.resolve("u1")
    .then((id) => {
      // A `throw` inside a handler rejects the promise `.then` returned, so
      // both ways of failing -- reject() and throw -- land in the same place.
      throw new Error(`no record for ${id}`);
    })
    .catch(() => {
      console.log("  caught -- and returning a value here RESUMES the chain");
      return "fallback";
    })
    .then((value) => console.log("  back on the happy path with:", value))
    .finally(() => {
      // Runs on both paths, receives nothing, changes nothing: its return
      // value is ignored, the value or reason passes straight through.
      // 3.4's `finally` -- cleanup, not handling.
      console.log("  finally: cleanup runs either way");
      sectionThree();
    });
}

// --------------------------------------------------------------------------

function sectionThree(): void {
  console.log("\n--- 3. where a rejection escapes ---\n");

  process.once("unhandledRejection", (reason: unknown) => {
    console.log("  unhandled:", reason instanceof Error ? reason.message : reason);
    console.log("\n  Node prints a warning and, by default, kills the process.");
  });

  const source = failing();

  // This `.catch` covers `source`, and this branch is fine.
  source.catch(() => console.log("  the first branch handled its own rejection"));

  // But this is a SECOND branch off the same promise -- forking, not chaining.
  // The promise it creates rejects too, has no handler of its own, and so its
  // rejection reaches the process.
  source.then((n) => n * 2);

  // The rule: a `.catch` covers the promises *above it in its own chain*, and
  // two `.then`s on one promise are two chains. One chain, one `.catch` at the
  // end -- or you get a rejection with nowhere to go, which unlike an uncaught
  // callback error is fatal by default.
}

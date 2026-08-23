// Run me:  npx tsx src/04-async/05-async-await/03-edges.ts
//
// Unit 4.5, file 3. Three things that only turn up once you write `await` for
// real: awaiting outside a function, consuming a source that produces over
// time, and what happens when you mix the two styles in one place.

function delay<T>(value: T, ms: number): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

console.log("--- 1. top-level await ---\n");

// In an ES module (4.0) you can `await` outside any function: the module
// itself becomes async, finishing evaluation later, and importers wait for it.
// CommonJS cannot -- there is no module promise to hang it on.
const ready = await delay("ready", 10);
console.log("  awaited at the top level:", ready);

// Fine in a script or an entry point; a smell in a library, where it delays
// every importer, transitively.

console.log("\n--- 2. for await...of ---\n");

// 3.2's iteration protocol plus promises. An async generator (3.3's
// `function*`, with `async`) yields values that arrive over time, and
// `for await` pulls them one at a time.
async function* pages(): AsyncGenerator<string> {
  for (const n of [1, 2, 3]) {
    await delay(null, 20); // the next page does not exist until we ask
    yield `page-${n}`;
  }
}

// Deliberately sequential -- that is the point. It is for streams, where you
// cannot request chunk 2 before chunk 1 has arrived: HTTP response bodies,
// file reads, cursor-paginated APIs (4.6).
for await (const page of pages()) {
  console.log("  received:", page);
}

// It also accepts a plain array of promises, awaiting each in turn -- but for
// that you wanted Promise.all. `for await` is for sources that produce over
// time, not for promises you already hold.

console.log("\n--- 3. don't mix the two styles ---\n");

// This is legal: `await` unwraps whatever the chain ends up as.
const shouted = await delay("ada", 10).then((name) => name.toUpperCase());
console.log("  mixed  :", shouted);

// ...but pick one per function. The mixed line has two error paths to hold in
// your head -- a `.catch` inside it and a `try/catch` around it -- and reads at
// two levels at once. This says the same thing:
const name = await delay("ada", 10);
console.log("  awaited:", name.toUpperCase());

// The one place `.then`/`.catch` still wins is the edge of a script, where
// there is no async function to be inside and nobody to hand a rejection to:
// `main().catch((err) => { console.error(err); process.exit(1); })`.

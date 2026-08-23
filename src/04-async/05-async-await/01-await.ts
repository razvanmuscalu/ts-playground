// Run me:  npx tsx src/04-async/05-async-await/01-await.ts
//
// Unit 4.5, file 1. No new machinery: `async`/`await` is sugar over 4.3's
// promises, and 3.3 already built the mechanism -- a generator that yields
// promises, plus a runner that resumes it when they settle. `await` is the
// `yield`; the engine is the runner you no longer have to write.

function delay<T>(value: T, ms: number): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

console.log("--- 1. async always returns a promise; await unwraps one ---\n");

// `async` does exactly two things to a function:
//   - whatever it returns comes out wrapped in a fulfilled promise
//   - you are allowed to write `await` inside it
async function loadName(id: string): Promise<string> {
  return `name-for-${id}`; // a plain string -- the caller gets Promise<string>
}

// So calling it hands you an object, not a string. Forgetting the `await` and
// finding `[object Promise]` in a template literal is the classic first bug.
console.log("  calling it gives:", loadName("u1"));

// Returning a promise does NOT nest it -- the async function's promise adopts
// it, like `return somePromise` inside a `.then` (4.3). Promise<Promise<T>>
// cannot happen, so this is Promise<string>.
async function loadNameSlowly(id: string): Promise<string> {
  return delay(`name-for-${id}`, 10);
}

// TS names that unwrapping: `Awaited<Promise<T>>` is `T`. You rarely write it;
// it turns up in library types. (Awaiting a non-promise is legal and costs one
// microtask.)
type Name = Awaited<ReturnType<typeof loadName>>; // string

console.log("\n--- 2. await pauses the function, not the program ---\n");

async function greet(): Promise<void> {
  console.log("  1st -- an async body runs synchronously up to the first await");

  const name: Name = await loadNameSlowly("u1");
  //                 ^ here the function RETURNS to its caller, half-finished,
  //                 and the rest is queued to resume once the promise settles.
  //                 `name` is `string`, not `Promise<string>`. That is all
  //                 `await` does: unwrap, and mark where to continue.

  console.log("  3rd -- resumed with:", name);
  await sectionThree();
}

greet();
console.log("  2nd -- the caller carried on; the thread was never blocked");

// --------------------------------------------------------------------------

async function loadRows(): Promise<string[]> {
  await delay(null, 10);
  throw new Error("db down");
}

async function sectionThree(): Promise<void> {
  console.log("\n--- 3. try/catch works again ---\n");

  // Awaiting a rejected promise THROWS, at the await. That is the point of the
  // sugar: 4.2 lost you `try/catch`, 4.3 replaced it with `.catch`, and this
  // hands the language construct back -- same rules as 3.4.
  try {
    const rows = await loadRows();
    console.log("  never gets here:", rows);
  } catch (err: unknown) {
    // Still `unknown`, and it has to be: a rejection reason can be any value,
    // exactly as anything can be thrown (3.4). Narrow before using it.
    console.log("  caught:", err instanceof Error ? err.message : err);
  } finally {
    console.log("  finally still runs on both paths");
  }

  // From outside, a `throw` inside an async function and a rejection from
  // something it awaited are the same rejected promise. Callers cannot tell.
}

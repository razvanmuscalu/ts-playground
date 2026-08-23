// Run me:  npx tsx src/04-async/06-real-world/01-cancellation.ts
//
// Unit 4.6, file 1. A promise has no `.cancel()`, and never will: a promise is
// a *result*, and you cannot un-request a result. Cancellation is a separate
// object passed alongside the work -- AbortController -- and the work has to
// agree to listen.

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// A cancellable operation. Every real one (fetch, fs, DB drivers) has this
// shape: it takes a signal, and IT is responsible for reacting to it.
function fetchUser(id: string, signal: AbortSignal): Promise<string> {
  // A signal is sticky -- once aborted, always aborted -- so an operation handed
  // a dead one must fail, not start. (`signal.throwIfAborted()` is the sugar.)
  if (signal.aborted) return Promise.reject(signal.reason);

  console.log(`  -> ${id}: started`);
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort); // or the listener outlives us
      console.log(`  <- ${id}: response arrived`);
      resolve(`user:${id}`);
    }, 100);

    function onAbort(): void {
      clearTimeout(timer); // stop the actual work...
      console.log(`  x  ${id}: torn down`);
      reject(signal.reason); // ...then fail the promise
    }

    signal.addEventListener("abort", onAbort, { once: true });
  });
}

async function sectionOne(): Promise<void> {
  console.log("--- 1. controller, signal, reason ---\n");

  // The controller is the remote, the signal is the wire. You keep the
  // controller and hand out the signal, so the caller can cancel and the
  // callee cannot.
  const controller = new AbortController();
  const pending = fetchUser("u1", controller.signal);
  setTimeout(() => controller.abort(), 20);

  try {
    await pending;
  } catch (err: unknown) {
    // The default reason is a DOMException named "AbortError". Check `.name`,
    // not the class -- that is the convention every API follows.
    console.log(`  caught: ${err instanceof Error ? err.name : String(err)}`);
  }
}

async function sectionTwo(): Promise<void> {
  console.log("\n--- 2. a timeout that actually stops the work ---\n");

  // 4.4 used Promise.race for timeouts. It tells you when to give up, but the
  // loser is not cancelled -- only ignored. It still holds its socket, and it
  // still lands afterwards:
  const orphan = new AbortController();
  const raced = await Promise.race([
    fetchUser("raced", orphan.signal),
    sleep(20).then(() => "gave up"),
  ]);
  console.log(`  race gave "${raced}" -- now watch what still prints:`);
  await sleep(120);

  // The fix is to tell the work to stop, not to look away. AbortSignal.timeout
  // is a controller plus a timer; AbortSignal.any([userCancel, deadline])
  // merges two reasons into one signal.
  try {
    await fetchUser("deadline", AbortSignal.timeout(20));
  } catch (err: unknown) {
    console.log(`  caught: ${err instanceof Error ? err.name : String(err)}`);
  }
}

async function sectionThree(): Promise<void> {
  console.log("\n--- 3. cleanup that survives failure ---\n");

  // Anything acquired before an `await` must be released on every path out:
  // success, throw, and cancellation. `finally` (3.4) is the only construct
  // that guarantees all three.
  async function withConnection<T>(work: () => Promise<T>): Promise<T> {
    console.log("  acquired connection");
    try {
      return await work();
      //     ^^^^^ not redundant. Plain `return work()` leaves the try block
      //     immediately, so `finally` cleans up while the work is still
      //     running -- and a local `catch` would never see its rejection.
    } finally {
      console.log("  released connection");
    }
  }

  await withConnection(async () => {
    throw new Error("query failed");
  }).catch((err: unknown) => {
    console.log(`  caught after cleanup: ${err instanceof Error ? err.message : err}`);
  });
}

await sectionOne();
await sectionTwo();
await sectionThree();

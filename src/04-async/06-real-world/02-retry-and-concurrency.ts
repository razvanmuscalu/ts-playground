// Run me:  npx tsx src/04-async/06-real-world/02-retry-and-concurrency.ts
//
// Unit 4.6, file 2. Three patterns you will write by hand more often than you
// expect. All three are closures (2.3) over shared state plus 3.4's error
// rules -- there is no async machinery left to learn.

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function reason(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

async function sectionOne(): Promise<void> {
  console.log("--- 1. retry with exponential backoff ---\n");

  // Note the parameter: a FUNCTION returning a promise, not a promise. A
  // promise is work already started, and it settles once -- you cannot re-run
  // it. Retrying means holding the recipe, not the dish (2.1).
  async function retry<T>(operation: () => Promise<T>, tries: number): Promise<T> {
    let lastError: unknown;

    for (let attempt = 0; attempt < tries; attempt++) {
      try {
        return await operation();
      } catch (err: unknown) {
        lastError = err;
        // 100ms, 200ms, 400ms -- plus jitter, so a thousand clients that failed
        // together do not all come back together and re-flatten the service.
        const backoff = 100 * 2 ** attempt + Math.round(Math.random() * 50);
        console.log(`  ${reason(err)} -- retry ${attempt + 1} in ~${backoff}ms`);
        await sleep(backoff);
      }
    }

    throw lastError; // rethrow the real failure; don't invent a new one
  }

  let calls = 0;
  async function flaky(): Promise<string> {
    calls += 1;
    if (calls < 3) throw new Error(`attempt ${calls}: 503`);
    return `succeeded on attempt ${calls}`;
  }

  console.log(`  ${await retry(flaky, 5)}`);

  // Retry only what is safe to repeat (idempotent -- a GET, not a payment) and
  // only what might succeed next time (a 503 or a socket error, never a 400).
}

async function sectionTwo(): Promise<void> {
  console.log("\n--- 2. limiting concurrency ---\n");

  // Promise.all starts everything at once. With 500 items that is 500 open
  // sockets and a rate-limit ban. A pool runs `limit` at a time instead.
  async function pool<T, R>(
    items: T[],
    limit: number,
    worker: (item: T) => Promise<R>,
  ): Promise<R[]> {
    const results: R[] = new Array<R>(items.length);
    let next = 0; // the shared cursor every runner closes over

    async function runner(): Promise<void> {
      while (next < items.length) {
        const index = next;
        next += 1; // no lock needed: single-threaded (1.1), and there is no
        //            `await` between these two lines to interleave at
        const item = items[index];
        if (item === undefined) continue; // noUncheckedIndexedAccess tax
        results[index] = await worker(item);
      }
    }

    const runners: Promise<void>[] = [];
    for (let i = 0; i < limit; i++) runners.push(runner());
    await Promise.all(runners); // fail-fast: one throw kills the batch (4.4)
    return results;
  }

  const started = Date.now();
  const out = await pool([1, 2, 3, 4, 5, 6, 7], 2, async (id) => {
    console.log(`    ${Date.now() - started}ms: working on ${id}`);
    await sleep(50);
    return id * 10;
  });

  // Input order survives because each runner writes results[index], not push().
  console.log(`  results: ${out.join(",")}`);
}

async function sectionThree(): Promise<void> {
  console.log("\n--- 3. stale responses ---\n");

  function search(term: string, ms: number): Promise<string> {
    return sleep(ms).then(() => `results for "${term}"`);
  }

  // Type "a", then "ab". Two requests are in flight and nothing says they come
  // back in order: the slow older one lands last and overwrites the newer one,
  // so the screen shows results for what you already deleted.
  let screen = "";
  await Promise.all([
    search("a", 80).then((r) => void (screen = r)),
    search("ab", 20).then((r) => void (screen = r)),
  ]);
  console.log(`  broken: ${screen}   <- typed "ab", showing "a"`);

  // Fix: each request records which one it is, and may only write if it is
  // still the latest. `latest` is shared state again -- same trick as the pool.
  let latest = 0;
  screen = "";

  async function searchAndRender(term: string, ms: number): Promise<void> {
    latest += 1;
    const mine = latest;
    const result = await search(term, ms);
    if (mine !== latest) {
      console.log(`  dropping stale response for "${term}"`);
      return;
    }
    screen = result;
  }

  await Promise.all([searchAndRender("a", 80), searchAndRender("ab", 20)]);
  console.log(`  fixed : ${screen}`);

  // Better still, combine with file 1: abort the previous request when a new
  // one starts, so the dead one frees its socket instead of merely being ignored.
}

await sectionOne();
await sectionTwo();
await sectionThree();

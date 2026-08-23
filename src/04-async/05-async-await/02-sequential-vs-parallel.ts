// Run me:  npx tsx src/04-async/05-async-await/02-sequential-vs-parallel.ts
//
// Unit 4.5, file 2. The one part of this unit that is not just spelling.
// `await` makes concurrent code *read* sequentially, which is the feature --
// and the trap, because it also makes accidentally-sequential code read fine.

function fetchIn(label: string, ms: number): Promise<string> {
  return new Promise((resolve) => setTimeout(() => resolve(label), ms));
}

// A stopwatch. `since()` is reset before each measurement, so every number
// printed below is the duration of the thing on that line, rounded to 10ms.
let mark = Date.now();
const since = (): string => `${Math.round((Date.now() - mark) / 10) * 10}ms`;
const restart = (): void => void (mark = Date.now());

async function sectionOne(): Promise<void> {
  console.log("--- 1. one after another: the mistake ---\n");
  restart();

  const a = await fetchIn("a", 100);
  const b = await fetchIn("b", 100);
  const c = await fetchIn("c", 100);

  // 300ms. Each `await` parks the function, and the NEXT fetchIn is not even
  // called until the previous one finishes -- so nothing overlaps. Three
  // independent requests just became three round trips end to end.
  console.log(`  got ${a} ${b} ${c} -- took ${since()}`);

  // This shape is correct only when `b` genuinely needs `a`'s result -- and the
  // correct version and the wasteful one look identical. That is the whole bug.
}

async function sectionTwo(): Promise<void> {
  console.log("\n--- 2. all at once ---\n");
  restart();

  // The key fact: work starts when you CALL the function, not when you await
  // it. By the end of these three lines all three timers are already running.
  const pa = fetchIn("a", 100);
  const pb = fetchIn("b", 100);
  const pc = fetchIn("c", 100);

  // Now collect. We sit on `pa` for 100ms while the other two run alongside,
  // so by the time we reach them they are done: the total is the slowest, not
  // the sum. Moving the calls, not the awaits, is what fixed it.
  console.log(`  got ${await pa} ${await pb} ${await pc} -- took ${since()}`);

  // The idiomatic version: same timing, one expression, fail-fast (4.4).
  restart();
  const [x, y] = await Promise.all([fetchIn("x", 100), fetchIn("y", 100)]);
  console.log(`  got ${x} ${y} -- took ${since()}`);
}

async function sectionThree(): Promise<void> {
  console.log("\n--- 3. await inside a loop ---\n");
  const ids = ["a", "b", "c"];

  // `for...of` + await is sequential by design: the loop body belongs to the
  // async function, so each iteration parks the whole loop. Sometimes right --
  // rate limits, ordered writes -- but choose it, don't default into it.
  restart();
  const serial: string[] = [];
  for (const id of ids) {
    serial.push(await fetchIn(id, 50));
  }
  console.log(`  for...of  -> ${serial.join(",")} -- took ${since()}`);

  // Parallel: map to promises first (every call fires), then await the lot.
  // `ids.map(...)` is Promise<string>[]; Promise.all turns it into string[].
  restart();
  const all = await Promise.all(ids.map((id) => fetchIn(id, 50)));
  console.log(`  map + all -> ${all.join(",")} -- took ${since()}`);

  // The trap: forEach discards the promise its callback returns, so it does not
  // wait, and a throw inside becomes an uncatchable unhandled rejection. No
  // array method is async-aware; `for...of` is the only loop that is.
  restart();
  ids.forEach(async (id) => {
    await fetchIn(id, 50);
    console.log(`    ...forEach callback for ${id} finishing ${since()} later`);
  });
  console.log(`  forEach   -> fell straight through after ${since()}`);
}

// Awaiting at the top level, outside any function -- file 03 explains it.
await sectionOne();
await sectionTwo();
await sectionThree();

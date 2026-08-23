// Run me:  npx tsx src/04-async/04-combinators/02-build-all.ts
//
// Unit 4.4, file 2. `Promise.all` looks like a language feature. It is about
// fifteen lines of ordinary code, written with the rules from 4.3. Read it
// once and it stops being magic.

function fetchIn(label: string, ms: number, fail = false): Promise<string> {
  return new Promise((resolve, reject) => {
    setTimeout(() => (fail ? reject(new Error(`${label} failed`)) : resolve(label)), ms);
  });
}

// One type parameter, one array in, one promise out. No tuple typing here --
// the real signature uses overloads to keep [string, number] straight, and
// that is exactly the kind of type-level cleverness you read, not write.
function myAll<T>(promises: Promise<T>[]): Promise<T[]> {
  return new Promise((resolve, reject) => {
    // The results array is pre-sized so slot i can be filled whenever promise
    // i finishes. That is the whole trick behind "array order, not completion
    // order": index, don't push.
    const results: T[] = new Array(promises.length);

    // A counter, closed over by every handler below (2.3). Counting settled
    // promises is how we know when the last one lands -- there is no other
    // signal.
    let remaining = promises.length;

    // Edge case worth one line: an empty array must fulfil immediately, or
    // the counter never reaches zero and the promise hangs forever.
    if (remaining === 0) return resolve([]);

    promises.forEach((p, i) => {
      // `.then` on each input, straight away, in this loop. So all the work is
      // already in flight; we are only observing it.
      p.then(
        (value) => {
          results[i] = value;
          remaining -= 1;
          // Only the last one to settle resolves the outer promise.
          if (remaining === 0) resolve(results);
        },
        // Fail-fast is one line: reject the outer promise on the first
        // rejection. The other handlers still run later and still decrement
        // the counter -- they just call `resolve` on an already-settled
        // promise, which 4.3 said is silently ignored. That one-way door is
        // what makes this safe to write so carelessly.
        (err: unknown) => reject(err)
      );
    });
  });
}

myAll([fetchIn("a", 30), fetchIn("b", 10), fetchIn("c", 20)]).then((values) => {
  console.log("  myAll fulfilled, in array order:", values);

  myAll([fetchIn("x", 40), fetchIn("y", 10, true)]).catch((err: Error) =>
    console.log("  myAll rejected at 10ms with:", err.message)
  );
});

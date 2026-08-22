// Run me:  npx tsx src/03-iteration/04-errors/01-throwing.ts
//
// Unit 3.4. An error is not a special language feature -- it is a second way
// out of a function. `return` hands a value to your caller; `throw` hands a
// value to whoever is willing to catch it -- popping stack frames (1.1) until
// it finds a `try`.

console.log("--- 1. throw unwinds the stack ---\n");

function level3(): string {
  throw new Error("something broke in level3");
}

function level2(): string {
  const result = level3();
  console.log("   level2: NEVER PRINTS"); // the frame is discarded mid-function
  return result;
}

function level1(): string {
  return level2();
}

try {
  level1();
} catch (error) {
  // level2 and level1 were abandoned without returning anything. Nothing
  // between the throw and the catch gets a say -- it either has a `try`, or
  // it is gone.
  console.log("   caught in the caller:", (error as Error).message);
}

console.log("\n--- 2. finally is the guarantee ---\n");

// `finally` runs on the way out, whichever exit is taken: normal completion, a
// throw, or an early return. That is what makes it the place for cleanup --
// closing a file, releasing a lock, stopping a spinner.
function attempt(shouldFail: boolean): string {
  try {
    if (shouldFail) throw new Error("failed");
    return "ok"; // finally still runs, AFTER this return value is computed
  } catch {
    return "recovered"; // a catch with no binding: you don't need the value
  } finally {
    console.log("   finally ran (shouldFail =", shouldFail, ")");
  }
}

console.log("   ->", attempt(false), "/", attempt(true));

//    try/finally with no catch is a common shape: clean up, but let the error
//    keep travelling. (Never `return` from a finally block -- it overwrites the
//    pending return *and* swallows a pending throw.)

console.log("\n--- 3. catch what you can handle, rethrow the rest ---\n");

// readConfig stands in for code you do not control -- a library, a syscall.
function readConfig(name: string): string {
  if (name === "app") return "{ port: 8080 }";
  if (name === "user") throw new Error("ENOENT: no such file");
  throw new Error(`corrupt config: ${name}`);
}

function loadConfig(name: string): string {
  try {
    return readConfig(name);
  } catch (error) {
    // The decision is made from the ERROR. Deciding from something you already
    // knew before the `try` would be an `if` in a costume -- exceptions are
    // not control flow.
    if (error instanceof Error && error.message.startsWith("ENOENT")) return "{}";
    throw error; // not ours: up it goes, original stack intact
  }
}

console.log("   missing file -> default:", loadConfig("user"));
try {
  loadConfig("database");
} catch (error) {
  console.log("   corrupt file -> rethrown:", (error as Error).message);
}

//    The rethrow is not the bad practice -- these are: a catch that returns a
//    default for *every* error (the program runs on wrong data, cause erased),
//    and `catch (e) { throw new Error("failed") }`, which drops the original.
//    If you wrap, wrap with `{ cause: e }` (file 2). And a bare
//    `catch (e) { throw e }` with nothing else is noise -- delete the try.

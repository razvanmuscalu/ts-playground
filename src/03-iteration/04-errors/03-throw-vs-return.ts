// Run me:  npx tsx src/03-iteration/04-errors/03-throw-vs-return.ts
//
// Unit 3.4, third file: throwing is not the only way to report a failure, and
// which one you pick is a design decision. This matters more than it looks --
// a thrown error is invisible to the type system, a returned one is not.

console.log("--- 1. the problem with throwing ---\n");

// Nothing in this signature says it can fail. TS will happily let a caller
// ignore that, and the mistake only shows up at runtime.
function parsePortByThrowing(input: string): number {
  const value = Number(input);
  if (!Number.isInteger(value)) throw new Error(`not an integer: ${input}`);
  return value;
}

console.log("   signature says: (input: string) => number -- no hint of failure");
try {
  parsePortByThrowing("eighty");
} catch (error) {
  console.log("   but it throws:", (error as Error).message);
}

console.log("\n--- 2. returning the failure instead ---\n");

// A discriminated union: one shared literal field (`ok`) that TS narrows on.
// The success and failure shapes are different, so you cannot read `value`
// without first proving the call succeeded.
type Result<T> = { ok: true; value: T } | { ok: false; error: string };

function parsePort(input: string): Result<number> {
  const value = Number(input);
  if (!Number.isInteger(value)) return { ok: false, error: `not an integer: ${input}` };
  return { ok: true, value };
}

for (const input of ["8080", "eighty"]) {
  const result = parsePort(input);
  if (result.ok) {
    // Inside this branch TS knows the type is { ok: true; value: number }.
    console.log(`   ${input} -> port ${result.value}`);
  } else {
    // ...and here it knows there is an `error` and no `value`.
    console.log(`   ${input} -> rejected: ${result.error}`);
  }
}

// Without the `if`, this does not compile: on the union type, `value` exists on
// only one of the two members. The check is not a convention, it is the only
// way in.
//
//    const port = parsePort("8080").value;   // error: not on { ok: false }

//    This is Go's `value, err := f()` -- with one difference that matters. Go
//    returns a TUPLE: both slots always exist, the value slot holds a zero
//    value on failure, and `v, _ := f()` compiles fine. A union returns exactly
//    ONE of the two shapes, so there is no zero value to read by accident and
//    no way to ignore `err`. Go's ergonomics, Rust's enforcement. (Go's
//    `fmt.Errorf("...: %w", err)` is `{ cause }` from file 2; the same idea
//    also underpins Result/Either in neverthrow and Effect.)

console.log("\n--- 3. picking one, and crossing the boundary ---\n");

// Rule of thumb: return a Result when failure is an ordinary outcome the caller
// is expected to handle (invalid input, a missing record). Throw when it almost
// certainly cannot be handled -- a bug, a broken invariant, a missing env var
// at startup. A codebase needs both, so it needs both conversions:
function attempt<T>(fn: () => T): Result<T> {
  try {
    return { ok: true, value: fn() };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

function orThrow<T>(result: Result<T>): T {
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

console.log("   throwing fn -> Result:", attempt(() => parsePortByThrowing("eighty")));
console.log("   Result -> value      :", orThrow(parsePort("8080")));

//    These are not two styles to sprinkle -- each sits at one edge. `attempt`
//    goes at the INNER edge (a third-party call, a JSON.parse) so unpredictable
//    throwing stops there and the core deals in values. `orThrow` goes at the
//    OUTER edge -- a route handler, a script, a test -- where you have decided
//    you cannot recover and want it loud; it is Rust's .unwrap(), and having to
//    write the name is the point. Mixing both *within* one layer is the mess:
//    callers end up writing a try/catch AND an `ok` check for the same call.
//    Arc 4 revisits the choice -- a rejected promise IS a throw, and
//    `Promise.allSettled` (4.4) is this Result type applied to a list.

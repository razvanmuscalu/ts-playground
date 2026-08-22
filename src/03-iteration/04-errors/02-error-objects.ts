// Run me:  npx tsx src/03-iteration/04-errors/02-error-objects.ts
//
// Unit 3.4, second file: what you throw, and what you are allowed to assume
// about what you caught.

console.log("--- 1. the Error object ---\n");

const err = new Error("disk full");
console.log("   name   :", err.name); // "Error" -- set by the subclass, see below
console.log("   message:", err.message);
console.log("   stack  :", err.stack?.split("\n")[1]?.trim()); // where it was CONSTRUCTED

// `cause` attaches the original failure instead of throwing it away. Without
// it, wrapping an error at a layer boundary destroys the only useful detail.
try {
  try {
    throw new Error("ECONNREFUSED 5432");
  } catch (low) {
    throw new Error("could not save order", { cause: low });
  }
} catch (high) {
  const wrapper = high as Error;
  console.log("   wrapper:", wrapper.message, "| cause:", (wrapper.cause as Error).message);
}

console.log("\n--- 2. custom error classes ---\n");

// Subclassing (2.5) gives you two things: a type you can test for with
// `instanceof`, and typed fields carrying the data a handler needs.
class ValidationError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message);
    this.name = "ValidationError"; // otherwise it prints as a plain "Error"
  }
}

const invalid = new ValidationError("email", "missing @");
console.log("  ", invalid.name, "|", invalid.message, "| field:", invalid.field);
console.log("   still a real Error:", invalid instanceof Error);

console.log("\n--- 3. catch (e: unknown), and how to narrow it ---\n");

// TS types the catch binding as `unknown` (the useUnknownInCatchVariables flag)
// and it is right to: `throw` accepts any value, so `throw "oops"` and
// `throw undefined` are legal JS. You get nothing until you prove something.
function handle(thrown: unknown): string {
  // Specific classes FIRST -- a subclass also matches its base, so an
  // `instanceof Error` check placed above would swallow both.
  if (thrown instanceof ValidationError) return `bad field: ${thrown.field}`;
  if (thrown instanceof Error) return `unrecognised error: ${thrown.message}`;
  return `not even an Error: ${String(thrown)}`; // string, null, whatever
}

for (const value of [invalid, new Error("plain"), "a string"]) {
  try {
    throw value;
  } catch (error) {
    console.log("  ", handle(error));
  }
}

//    In practice: narrow to the classes you can act on, and normalise the rest
//    into an Error before logging, so downstream code has one shape to expect.
//    (`instanceof` is per-realm -- across a worker, or an npm package with its
//    own copy of a class, it can be false; checking `error.name` is the escape
//    hatch. To narrow a shape rather than a class, `"code" in error` works.)

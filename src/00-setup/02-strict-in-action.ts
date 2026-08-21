// Run me:  npx tsx src/00-setup/02-strict-in-action.ts
//
// What the strict flags in tsconfig.json actually buy you.
//
// Each section shows a real bug. The `@ts-expect-error` comment asserts that
// the line below it IS a compile error -- and if TypeScript ever stopped
// catching it, `npm run check` would fail instead of silently passing. So this
// file is both a demo and a test.

console.log("--- what strict mode catches ---\n");

// ---------------------------------------------------------------------------
// 1. noImplicitAny
// ---------------------------------------------------------------------------
// Without this flag, `word` would be `any`, and TS would let you call anything
// on it -- .toUpperCase(), .flatMap(), .banana() -- with no complaint.

// @ts-expect-error  Parameter 'word' implicitly has an 'any' type.
function shoutUntyped(word) {
  return word.toUpperCase();
}

function shout(word: string): string {
  return word.toUpperCase();
}
console.log("1. noImplicitAny      ->", shout("typed"));

// ---------------------------------------------------------------------------
// 2. strictNullChecks  -- the most valuable flag in the language
// ---------------------------------------------------------------------------
// `maybeName` is `string | null`. TS refuses to let you use it as a string
// until you've dealt with the null case.

const maybeName: string | null = null;

function broken(): string {
  // @ts-expect-error  'maybeName' is possibly 'null'.
  return maybeName.toUpperCase();
}

try {
  broken();
} catch (error) {
  // This is the crash TypeScript was trying to prevent.
  console.log("2. strictNullChecks   -> runtime crash:", (error as Error).message);
}

// The fix is to narrow first. After the `if`, TS knows it's a string:
function safe(): string {
  if (maybeName === null) return "(no name)";
  return maybeName.toUpperCase(); // narrowed to string -- no error
}
console.log("                      -> narrowed instead:", safe());

// ---------------------------------------------------------------------------
// 3. useUnknownInCatchVariables
// ---------------------------------------------------------------------------
// In JavaScript you can throw ANYTHING -- a string, a number, null, an object
// that isn't an Error. So TS types the caught value as `unknown`, and makes
// you prove what it is before touching it. Unit 3.4 covers this properly.

try {
  throw "a plain string, not an Error";
} catch (error) {
  // @ts-expect-error  'error' is of type 'unknown'.
  error.message;

  // `error.message` would have been `undefined` here -- a string has no
  // .message. That's the bug this flag prevents.
  const described = error instanceof Error ? error.message : String(error);
  console.log("3. unknown in catch   ->", described);
}

// ---------------------------------------------------------------------------
// 4. noUncheckedIndexedAccess  (not part of `strict`, we opted in)
// ---------------------------------------------------------------------------
// Array indexing gives `T | undefined`, because `arr[999]` really is
// undefined at run time and pretending otherwise is how you get crashes.

const names: string[] = ["alice", "bob"];

const third = names[2]; // typed string | undefined, NOT string

function alsoBroken(): string {
  // @ts-expect-error  'third' is possibly 'undefined'.
  return third.toUpperCase();
}

try {
  alsoBroken();
} catch (error) {
  console.log("4. uncheckedIndexed   -> runtime crash:", (error as Error).message);
}
console.log("                      -> handled instead:", third ?? "(nothing at index 2)");

// ---------------------------------------------------------------------------
// 5. exactOptionalPropertyTypes  (also opt-in)
// ---------------------------------------------------------------------------
// Distinguishes "the property is absent" from "the property is present and set
// to undefined". Those are genuinely different: `"retries" in config` answers
// true for one and false for the other.

interface Config {
  retries?: number;
}

// @ts-expect-error  Type '{ retries: undefined; }' is not assignable...
const sloppy: Config = { retries: undefined };

const absent: Config = {};
const present: Config = { retries: 3 };

console.log(
  "5. exactOptional      -> 'retries' in absent:",
  "retries" in absent,
  "| in present:",
  "retries" in present,
);

console.log("\nAll five bugs above are compile errors, not runtime surprises.");
console.log("Run `npm run check` to see TypeScript verify that claim.");

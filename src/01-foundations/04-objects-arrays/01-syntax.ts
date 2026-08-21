// Run me:  npx tsx src/01-foundations/04-objects-arrays/01-syntax.ts
//
// A brisk tour of the syntax you will read in every codebase. None of it is
// conceptually deep -- it is notation over the reference model from 1.2. Read
// it once, then absorb it by use. The mechanism worth understanding is in
// 02-copying.ts.

console.log("--- access: dot vs bracket ---\n");

const user = { name: "Ada", "job-title": "engineer", 2: "two" };

console.log("  dot     :", user.name);
console.log("  bracket :", user["job-title"]);  // dot cannot express a hyphen
console.log("  numeric :", user[2]);            // keys are strings: 2 -> "2"

// Bracket access takes an EXPRESSION, which is the whole point of it:
const field = "name";
console.log("  dynamic :", user[field as keyof typeof user]);
//    Use dot when you know the key while writing. Use brackets when the key
//    is computed. `keyof typeof x` is how you tell TS a string is a real key.

// Computed keys work when building an object too:
const key = "status";
const built = { [key]: "active", [`${key}_at`]: "2026-01-01" };
console.log("  computed:", built);

console.log("\n--- spread and rest: same ... , opposite directions ---\n");

// SPREAD expands an existing thing into a new literal.
const base = { id: 1, theme: "dark" };
const patched = { ...base, theme: "light", extra: true };
console.log("  spread  :", patched, "-- later keys win");

const nums = [1, 2, 3];
console.log("  arrays  :", [0, ...nums, 4]);

// REST collects the leftovers. Same three dots, reading the other way.
const { id, ...withoutId } = patched;
console.log("  rest    :", { id }, withoutId, "-- the idiomatic 'omit a key'");

function sum(first: number, ...others: number[]): number {
  return others.reduce((a, b) => a + b, first);
}
console.log("  params  :", sum(1, 2, 3, 4));

console.log("\n--- destructuring ---\n");

const config = { host: "localhost", port: 8080, tls: { cert: "a.pem" } };

const { host } = config;                          // pull one out
const { port: portNumber } = config;              // rename
const { timeout = 30 } = config as { timeout?: number };  // default if absent
const { tls: { cert } } = config;                 // nested
console.log(" ", { host, portNumber, timeout, cert });

// The default fires on `undefined` ONLY -- not null, not 0, not "".
const present: { retries?: number | undefined } = { retries: undefined };
const nulled: { limit?: number | null } = { limit: null };
const { retries = 3 } = present;
const { limit = 3 } = nulled;
console.log("  default on undefined:", retries, "/ on null:", limit);

// In parameters it is the standard way to take named arguments:
function connect({ host, port = 80 }: { host: string; port?: number }): string {
  return `${host}:${port}`;
}
console.log("  as params:", connect({ host: "example.com" }));

// Arrays destructure by POSITION, objects by NAME:
const [firstNum, , thirdNum] = nums;
console.log("  by index :", { firstNum, thirdNum });

console.log("\n--- ?. and ?? ---\n");

type Maybe = { profile?: { email?: string; posts?: string[] } };
const empty: Maybe = {};

// `?.` short-circuits the whole chain to undefined the moment it hits
// null/undefined, instead of throwing "cannot read properties of undefined":
console.log("  optional chain:", empty.profile?.email);
console.log("  on calls/index:", empty.profile?.posts?.[0]);

// `??` supplies a fallback for null/undefined only. `||` supplies one for any
// falsy value -- which is the bug from 1.3, now in its most common form:
const displayCount = (n: number | undefined) => `${n ?? "unknown"} / ${n || "unknown"}`;
console.log("  n = 5 :", displayCount(5));
console.log("  n = 0 :", displayCount(0), "<- || threw away a real zero");

// Use `??` by default. `||` only when you genuinely mean "any falsy value",
// which is rarer than the habit suggests.

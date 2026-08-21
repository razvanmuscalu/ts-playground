// Run me:  npx tsx src/01-foundations/04-objects-arrays/02-copying.ts
//
// This is the part of 1.4 that is mechanism rather than notation, and it is
// 1.2 restated: a variable holds an arrow, and copying copies the arrow.
// Spread, Object.assign and slice all copy ONE LEVEL of arrows. Anything
// nested is still shared with the original.

console.log("--- where spread stops helping ---\n");

const original = {
  name: "Ada",
  tags: ["admin"],
  address: { city: "London" },
};

const copy = { ...original };

copy.name = "Grace";           // top level: a string, copied by value -> safe
copy.address.city = "Paris";   // one level down: same arrow -> NOT safe
copy.tags.push("owner");

console.log("  copy.name    :", copy.name, " original.name:", original.name);
console.log("  original.city:", original.address.city, "<- changed through the copy");
console.log("  original.tags:", original.tags, "  <- same array object");
console.log("  same address?:", copy.address === original.address);

//    Nothing surprising is happening. `{ ...original }` builds a new object
//    whose `address` property holds a copy of the ARROW, which points at the
//    one and only address object. "Shallow copy" is just the honest name for
//    "copied the arrows, not what they point to".

console.log("\n--- deep copy: structuredClone ---\n");

const deep = structuredClone(original);
deep.address.city = "Berlin";
console.log("  original.city:", original.address.city, "  deep.city:", deep.address.city);
console.log("  same address?:", deep.address === original.address);

// structuredClone is built into Node and browsers. It handles Date, Map, Set,
// RegExp, typed arrays, and cycles -- the JSON trick handles none of those:
const tricky = { when: new Date("2026-01-01"), seen: new Set([1, 2]), gone: undefined };
console.log("  structuredClone:", structuredClone(tricky));
console.log("  JSON round-trip:", JSON.parse(JSON.stringify(tricky)));
//    JSON turns the Date into a string, the Set into {}, and drops `gone`
//    entirely. It also throws on a cycle, and silently converts NaN/Infinity
//    to null. It is a deep copy only for data that is already plain JSON.

// What structuredClone cannot do is functions -- it throws rather than guess:
try {
  structuredClone({ run: () => 1 });
} catch (err) {
  console.log("  with a function:", (err as Error).constructor.name);
}

// Practical rule: mutate less and you need this less. A new object built from
// the old one is usually clearer than a clone you then edit.

console.log("\n--- TS: describing these shapes ---\n");

// `interface` and `type` overlap almost completely for object shapes. The
// real differences are two:
interface Point { x: number }
interface Point { y: number }        // 1. interfaces MERGE across declarations
type Coord = { x: number } & { y: number };  // types compose with & instead

type Id = string | number;           // 2. only `type` can be a union, a tuple,
type Pair = [number, number];        //    a primitive alias, or a mapped type

const p: Point = { x: 1, y: 2 };
const c: Coord = { x: 1, y: 2 };
console.log("  interface vs type:", p, c, "-- identical at runtime and to the checker");
//    Rule of thumb: `interface` for object shapes meant to be extended or
//    implemented, `type` for everything else. Merging is what makes it
//    possible to add properties to a library's types from outside.

// Optional vs explicitly-undefined. With `exactOptionalPropertyTypes` on
// (see tsconfig), these are genuinely different types:
type A = { label?: string };            // may be ABSENT
type B = { label: string | undefined }; // must be PRESENT, may hold undefined
const a: A = {};
const b: B = { label: undefined };
// @ts-expect-error -- TS2741: property 'label' is missing in type '{}'
const bBad: B = {};
// @ts-expect-error -- exactOptionalPropertyTypes: undefined is not a valid value
const aBad: A = { label: undefined };
console.log("  optional vs undefined:", a, b, "-- and the two lines above are errors");

// `readonly` on properties and arrays. Note this is compile-time ONLY: like
// `as const` in 1.2, it is erased before Node sees the code, so the two
// suppressed writes below really do happen at runtime:
type Frozen = { readonly id: number; readonly tags: readonly string[] };
const f: Frozen = { id: 1, tags: ["a"] };
// @ts-expect-error -- cannot assign to 'id' because it is read-only
f.id = 2;
// @ts-expect-error -- 'push' does not exist on 'readonly string[]'
f.tags.push("b");
console.log("  after readonly writes:", f, "<- they ran; readonly is not Object.freeze");

// Index signatures describe "any key of this kind". Because
// `noUncheckedIndexedAccess` is on, a lookup is typed `T | undefined` --
// which is the truth, and forces you to handle the miss:
type Scores = { [player: string]: number };
const scores: Scores = { ada: 10 };
const maybeScore = scores["grace"];     // typed number | undefined
console.log("  missing key   :", maybeScore, "-- typed as number | undefined");

// `as const` freezes the inferred type to the exact literal values, which is
// how you get a union out of an array instead of just string[]:
const ROLES = ["admin", "user"] as const;
type Role = typeof ROLES[number];       // "admin" | "user"
const role: Role = "admin";
// @ts-expect-error -- "guest" is not assignable to "admin" | "user"
const bad: Role = "guest";
console.log("  as const union:", ROLES, "->", role, `(rejected: ${bad})`);

// Run me:  npx tsx src/01-foundations/03-coercion/01-equality.ts
//
// `===` asks "same type, same value?" and stops there.
// `==`  is allowed to CONVERT one side first. That conversion is where the
// language's reputation comes from. Nobody memorises the table -- but the
// table is *generated* by four short rules, and those are worth knowing.

console.log("--- the table nobody memorises ---\n");

// Source text -> value, so the printout can show what was actually written.
const V: Record<string, unknown> = {
  "1": 1, "'1'": "1", "0": 0, "''": "", "'0'": "0",
  "false": false, "null": null, "undefined": undefined, "NaN": NaN,
  "[]": [], "[1]": [1], "[1,2]": [1, 2], "'1,2'": "1,2", "{}": {},
};

const rows: [string, string][] = [
  ["1", "'1'"], ["0", "false"], ["''", "false"], ["null", "undefined"],
  ["null", "0"], ["null", "false"], ["NaN", "NaN"],
  ["[]", "false"], ["[]", "''"], ["[1]", "1"], ["[1,2]", "'1,2'"],
];

for (const [a, b] of rows) {
  console.log(`  ${a.padStart(7)} == ${b.padEnd(11)} -> ${V[a] == V[b]}`);
}

// The four rules that produce every row above:
//
//   1. Same type on both sides  ->  behaves exactly like `===`.
//   2. null and undefined are `==` to EACH OTHER and to nothing else.
//      Not 0, not "", not false. They are outside the coercion system.
//   3. Otherwise, if the pair mixes number / string / boolean, everything
//      becomes a NUMBER.  false -> 0,  true -> 1,  "" -> 0,  "1" -> 1.
//   4. Object vs primitive  ->  the object is converted to a primitive first
//      (valueOf, then toString) and the rules re-run.  [] -> "" -> 0, which
//      is why `[] == false` is true while `[]` is itself truthy.

console.log("\n--- why == is not an equality relation ---\n");

console.log("  '' == 0    ->", "" == (0 as unknown));    // rule 3: "" -> 0
console.log("  0 == '0'   ->", (0 as unknown) == "0");   // rule 3: "0" -> 0
console.log("  '' == '0'  ->", "" == ("0" as unknown));  // rule 1: plain string compare

// Three claims, and the third contradicts the first two. `==` is not
// transitive, so it is not an equality relation in the mathematical sense.
// That alone is reason enough to reach for `===` by default.

console.log("\n--- === has exactly two quirks of its own ---\n");

// @ts-expect-error -- TS2845: "This condition will always return 'false'." TS
// knows the answer statically, and says so rather than letting you write it.
console.log("  NaN === NaN ->", NaN === NaN, "  (the only value unequal to itself)");
console.log("  0 === -0    ->", 0 === -0, "   (two distinct values, one answer)");

// Object.is fixes both -- it is `===` with those two special cases undone:
console.log("  Object.is(NaN, NaN) ->", Object.is(NaN, NaN));
console.log("  Object.is(0, -0)    ->", Object.is(0, -0));

// A third comparison exists, "SameValueZero": NaN equals NaN, but 0 equals -0.
// That is what array/Set searching uses -- hence this famous disagreement:
console.log("  [NaN].indexOf(NaN)  ->", [NaN].indexOf(NaN), " (uses ===)");
console.log("  [NaN].includes(NaN) ->", [NaN].includes(NaN), " (uses SameValueZero)");

console.log("\n--- the one == worth keeping ---\n");

function greet(name?: string | null): string {
  if (name == null) return "hello, stranger";  // catches BOTH null and undefined
  return `hello, ${name}`;
}
console.log(" ", greet(), "/", greet(null), "/", greet("Ada"));

// `x == null` is rule 2 used deliberately: one check for "no value of either
// kind". It is the single idiomatic use of `==`; every other case, use `===`.

// TS's contribution: it refuses to compile the footguns outright, because it
// knows the static types can never overlap.
// @ts-expect-error -- TS2367: types 'number' and 'string' have no overlap
console.log("  1 == '1'   ->", 1 == "1");
// @ts-expect-error -- TS2367: types 'number' and 'boolean' have no overlap
console.log("  0 == false ->", 0 == false);
//    So most of the table above is unreachable in typed code -- it only bites
//    where types are lost: `any`, `unknown`, JSON, or plain JS.

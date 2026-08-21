// Run me:  npx tsx src/01-foundations/03-coercion/02-truthiness.ts
//
// Every `if`, `&&`, `||`, `!` and ternary runs its operand through Boolean().
// The rule is stated backwards from how people expect: there is no list of
// truthy values. There is a short list of FALSY ones, and everything else --
// everything -- is truthy.

console.log("--- the complete falsy list: eight values ---\n");

const falsy: [string, unknown][] = [
  ["false", false], ["0", 0], ["-0", -0], ["0n", 0n],
  ['""', ""], ["null", null], ["undefined", undefined], ["NaN", NaN],
];
for (const [label, v] of falsy) console.log(`  ${label.padEnd(11)} -> ${Boolean(v)}`);

console.log("\n--- everything else, including these ---\n");

const surprising: [string, unknown][] = [
  ["[]", []], ["{}", {}], ['"0"', "0"], ['"false"', "false"],
  ['" "', " "], ["-1", -1], ["Infinity", Infinity], ["() => {}", () => {}],
];
for (const [label, v] of surprising) console.log(`  ${label.padEnd(11)} -> ${Boolean(v)}`);

//    `[]` is truthy but `[] == false` is true (see 01-equality). Two different
//    mechanisms: Boolean() never converts an object, it just says "an object
//    exists, therefore true". `==` converts it to a primitive first.
//    So: `if (arr)` is always true. To ask if an array is empty, ask
//    `arr.length === 0` -- the only honest question.

console.log("\n--- two kinds of nothing ---\n");

// `undefined` is what the LANGUAGE produces when a value is absent:
let unset;                                     // declared, never assigned
const obj: { a?: number } = {};                // property not there
function noReturn() {}                         // no return statement
function withParam(p?: string) { return p; }   // argument omitted

console.log("  declared, unassigned :", unset);
console.log("  missing property     :", obj.a);
console.log("  function with no ret :", noReturn());
console.log("  omitted argument     :", withParam());

// `null` is what a PROGRAMMER writes to mean "deliberately empty". The engine
// never hands you a null on its own -- someone chose it. It also survives
// serialisation, which undefined does not:
console.log("  JSON.stringify       :", JSON.stringify({ a: undefined, b: null }));
//    The `a` key vanishes entirely. Any round-trip through JSON turns your
//    "explicitly absent" into "not there at all". This is why APIs that need
//    to express "clear this field" send null, not undefined.

// The convention, and it is only a convention: undefined = "not set",
// null = "set to nothing". Recall from 1.2 that `typeof null === "object"`
// is a 1995 bug, not a clue about which one to use.

console.log("\n--- TS: strictNullChecks makes this a compile-time problem ---\n");

const maybeName: string | null = null;
try {
  // @ts-expect-error -- TS18047: 'maybeName' is possibly 'null'
  maybeName.trim();
} catch (err) {
  console.log("  unguarded  :", (err as Error).message);
}
//    Without strictNullChecks (the pre-2016 default) null and undefined were
//    assignable to every type, so the compiler waved that line through and you
//    met it in production instead. With the flag on, you must narrow first:

function initials(name: string | null): string {
  if (name === null) return "??";
  return name.trim()[0]?.toUpperCase() ?? "?";   // narrowed to string here
}
console.log("  narrowed   :", initials(null), "/", initials("ada"));

// And the trap that survives strictNullChecks, because it is a *logic* error
// rather than a type error: narrowing with truthiness instead of a null check.
function render(count: number | undefined): string {
  if (!count) return "no items";           // 0 is falsy -> swallowed
  return `${count} items`;
}
function renderFixed(count: number | undefined): string {
  if (count === undefined) return "unknown";
  return `${count} items`;
}
console.log("  render(0)      :", render(0), "  <- wrong");
console.log("  renderFixed(0) :", renderFixed(0), "  <- right");

//    Same shape as `""` for strings. The tool for this is `??`, which tests
//    for null/undefined only, where `||` tests for falsiness:
console.log("  0 || 10        :", 0 || 10, " (falsy -> replaced)");
// @ts-expect-error -- TS2869: right operand of ?? is unreachable, because `0`
// is never nullish. The compiler is making exactly the point of this section.
console.log("  0 ?? 10        :", 0 ?? 10, "  (not nullish -> kept)");
// Both get proper treatment in 1.4; the point here is that they ask different
// questions, and the falsy list is what makes the difference visible.

// Run me:  npx tsx src/01-foundations/03-coercion/03-conversion.ts
//
// Three conversions exist: to string, to number, to boolean. You can ask for
// them by name -- String(x), Number(x), Boolean(x) -- or an operator can
// perform one behind your back. Same functions either way; the difference is
// whether you chose it.

console.log("--- implicit conversion, by operator ---\n");

// TS blocks string arithmetic outright (last section), so the two lines that
// would not compile are written through this cast. The runtime behaviour is
// what plain JavaScript does.
const asNumber = (s: string) => s as unknown as number;

console.log("  1 + '1'   ->", 1 + "1", "  (+ prefers string if either side is one)");
console.log("  '3' * '4' ->", asNumber("3") * asNumber("4"), " (* has no string meaning -> both to number)");
console.log("  '10' - 1  ->", asNumber("10") - 1, "  (so - / * / / always go numeric)");
console.log("  +'42'     ->", +"42", " (unary + is Number() in one character)");
console.log("  `${null}` ->", `${null}`, " (template literals call String())");

//    `+` is the only arithmetic operator with a second job, and that job wins:
//    if either operand ends up a string, it concatenates. Every other operator
//    converts to number unconditionally. This one asymmetry is the source of
//    most "why is my total 231 instead of 6" bugs.

console.log("\n--- explicit conversion: Number() ---\n");

const inputs: [string, unknown][] = [
  ['""', ""], ['" 12 "', " 12 "], ['"12px"', "12px"], ['"0x10"', "0x10"],
  ["true", true], ["null", null], ["undefined", undefined],
  ["[]", []], ["[5]", [5]], ["[1,2]", [1, 2]], ["{}", {}],
];
for (const [label, v] of inputs) {
  console.log(`  ${`Number(${label})`.padEnd(21)} -> ${Number(v)}`);
}

//    Two rows deserve attention:
//      Number(null) is 0 but Number(undefined) is NaN. The two "nothings"
//      disagree, for no defensible reason. Arithmetic on a missing field is
//      therefore silently 0 or loudly NaN depending on which nothing you got.
//      Number("") is 0, so an empty form input reads as zero, not as absent.

// parseInt is a different tool, not a synonym: it scans a prefix and gives up
// at the first character it cannot use, where Number() is all-or-nothing.
console.log("\n  parseInt('12px') ->", parseInt("12px"), " vs Number('12px') ->", Number("12px"));
console.log("  parseInt('')     ->", parseInt(""), "vs Number('')     ->", Number(""));
console.log("  parseFloat('1.5.9') ->", parseFloat("1.5.9"));
//    Use Number() to validate ("is this string a number?"), parseInt/parseFloat
//    to extract ("pull the number off the front of '16px'").

console.log("\n--- NaN: the failure value that is a number ---\n");

const bad = Number("nope");
console.log("  typeof NaN     ->", typeof bad, " (it lives in the number type)");
console.log("  NaN + 1        ->", bad + 1, " (poisons everything downstream)");
console.log("  isNaN('hello') ->", isNaN("hello" as unknown as number), " <- coerces first: useless");
console.log("  Number.isNaN('hello') ->", Number.isNaN("hello"), "  <- asks the real question");
//    Global isNaN means "is this NaN *after conversion*", which is true for
//    anything non-numeric. Number.isNaN is the one you want, always.

console.log("\n--- 0.1 + 0.2, and why ---\n");

console.log("  0.1 + 0.2          ->", 0.1 + 0.2);
console.log("  === 0.3            ->", 0.1 + 0.2 === 0.3);
console.log("  within EPSILON     ->", Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON);

// Every JS number is an IEEE-754 double: a binary fraction. 0.1 is no more
// representable in binary than 1/3 is in decimal, so it is stored slightly
// wrong, and two slight wrongs add to a visible one. Nothing about JS is
// special here -- the same is true in Java, Python and C.
console.log("  MAX_SAFE_INTEGER   ->", Number.MAX_SAFE_INTEGER);
console.log("  +1 twice           ->", Number.MAX_SAFE_INTEGER + 1, Number.MAX_SAFE_INTEGER + 2);
//    Past 2^53 the gaps between representable integers exceed 1, so x+1 can
//    equal x. That is what `bigint` (see 1.2) exists for. For money: store
//    integer minor units (pence, cents), or use a decimal library. Never a
//    float.

console.log("\n--- TS: what it catches, and what it cannot ---\n");

// Caught. TS knows `-` has no string overload:
// @ts-expect-error -- TS2362: left-hand side must be of type 'any'/'number'/'bigint'
console.log("  '10' - 1 ->", "10" - 1, "-- correct answer, refused at compile time");

// NOT caught -- `+` with a string operand is legal JS and legal TS:
const price = "10";
const total = price + 5;
console.log("  '10' + 5 ->", total, "typed as", typeof total, "-- TS inferred string, correctly and unhelpfully");

// Also not caught: NaN has no type of its own, so a failed conversion is just
// a `number` as far as the compiler is concerned.
const parsed: number = Number("nope");
console.log("  Number('nope') is typed `number`, valued", parsed);

// What TS *does* add here is literal types: a `const` remembers its exact
// value, not just its type, which is what makes narrowing possible later.
const mode = "dark";           // type is "dark", not string
let mutable = "dark";          // type is string -- it could change
type Mode = "dark" | "light";  // a union of literals is a real type
const chosen: Mode = mode;     // assignable; `mutable` would not be
console.log("  literal type:", chosen, "-- see 5.1 for narrowing over unions");

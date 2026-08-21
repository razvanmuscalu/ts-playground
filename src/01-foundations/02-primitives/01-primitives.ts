// Run me:  npx tsx src/01-foundations/02-primitives/01-primitives.ts
//
// Rule: there are seven primitive types. EVERYTHING else -- objects, arrays,
// functions, dates, regexes, Maps -- is an object. That's the whole taxonomy.

console.log("--- the seven primitives ---\n");

const str: string = "Ada";
const num: number = 42;          // one number type: 1 and 1.5 are both `number`
const bool: boolean = true;
const nothing: null = null;
const missing: undefined = undefined;
const big: bigint = 9007199254740993n;
const key: symbol = Symbol("id");

for (const v of [str, num, bool, nothing, missing, big, key]) {
  console.log(`  ${String(v).padEnd(20)} typeof -> ${typeof v}`);
}

// Note `typeof null === "object"`. That is a bug from 1995 that can never be
// fixed without breaking the web. It is not a hint that null is an object.

console.log("\n--- everything else is an object ---\n");

for (const v of [{}, [], () => {}, new Date(), /x/, new Map()]) {
  console.log(`  ${v.constructor.name.padEnd(20)} typeof -> ${typeof v}`);
}
//    `typeof [] === "object"` and `typeof (() => {}) === "function"`. Functions
//    are objects that happen to be callable -- "function" is a convenience
//    answer, not an eighth primitive.

console.log("\n--- primitives are immutable ---\n");

let name = "ada";
name.toUpperCase();               // returns a NEW string; discards it
console.log("1. after name.toUpperCase():", name);

name = name.toUpperCase();        // reassigning the variable is the only way
console.log("2. after reassignment:      ", name);

// You cannot mutate a primitive. There is no operation that edits the string
// "ada" in place, because a string value has no interior to edit. Methods like
// .toUpperCase(), .trim(), .slice() all RETURN new values.

const s = "abc";
try {
  // @ts-expect-error -- TS blocks this at compile time...
  s[0] = "z";
} catch (err) {
  // ...and at runtime it THROWS, because ES modules are always strict mode.
  // In sloppy mode (a <script> tag, the REPL) the same line fails silently --
  // which is worse. Strict mode turning silent no-ops into loud errors is
  // exactly why the tsconfig has it on.
  console.log("3. s[0] = 'z' threw:        ", (err as Error).message);
}
console.log("4. s is unchanged:          ", s);

// This is why the copy-vs-reference question below never arises for
// primitives: even if two variables somehow shared one, neither could change
// it. Immutability makes "sharing" unobservable.

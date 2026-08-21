// Run me:  npx tsx src/01-foundations/02-primitives/02-references.ts
//
// One rule generates everything in this file:
//
//     Assignment always copies what the variable HOLDS.
//     A primitive variable holds a value.  An object variable holds a reference.
//
// Nothing is "passed by reference" in JS. The reference itself is copied by
// value -- you get a second arrow pointing at the same heap object.

console.log("--- 1. copying ---\n");

let a = 10;
let b = a;      // copies the number
b += 1;
console.log("primitive:", { a, b }, "-> independent");

const x = { n: 10 };
const y = x;    // copies the arrow, not the object
y.n += 1;
console.log("object:   ", { x, y }, "-> same object, seen twice");

console.log("\n--- 2. equality compares what the variable holds ---\n");

// @ts-expect-error -- TS2839: "This condition will always return 'false' since
// JavaScript compares objects by reference, not value." TS refuses to compile
// the classic footgun at all, which tells you how common it is.
console.log("[1,2] === [1,2]  ->", [1, 2] === [1, 2]);
//    false. Two separate array objects, two different addresses. `===` on
//    objects asks "same object?", never "same contents?". There is no built-in
//    deep equality; you write it, or you compare a derived primitive:
console.log("JSON.stringify eq ->", JSON.stringify([1, 2]) === JSON.stringify([1, 2]));

const arr = [1, 2];
console.log("arr === arr      ->", arr === arr, "(same arrow -> true)");
console.log("'ab' === 'ab'    ->", "ab" === "ab", "(primitives compare by value)");

console.log("\n--- 3. mutation through a shared reference ---\n");

const settings = { theme: "dark", fontSize: 14 };

function bumpFont(config: { fontSize: number }): void {
  config.fontSize += 2;    // reaches through the arrow -> caller sees it
}

function replaceConfig(config: { fontSize: number }): void {
  config = { fontSize: 99 }; // rebinds the LOCAL parameter -> caller sees nothing
}

bumpFont(settings);
replaceConfig(settings);
console.log("after both calls:", settings);
//    fontSize is 16, not 99. Arguments are copied arrows. You can follow the
//    arrow and edit the object; you cannot redirect the caller's arrow.

console.log("\n--- 4. const protects the binding, not the value ---\n");

const list = [1, 2, 3];
list.push(4);                    // fine: the arrow never moved
console.log("push on a const:", list);

try {
  // @ts-expect-error -- TS catches this; runtime throws too
  list = [];                     // not fine: this would move the arrow
} catch (err) {
  console.log("reassign a const:", (err as Error).message);
}

// `const` is a statement about the variable slot, not about the data. For
// shallow immutability of the data itself you need `Object.freeze` at runtime...
const frozen = Object.freeze({ n: 1 });
try {
  // @ts-expect-error -- readonly, per TS's typing of Object.freeze
  frozen.n = 2;
} catch (err) {
  console.log("write to frozen: ", (err as Error).message);
}

// ...or, more usefully in TS, `readonly` / `as const`, which cost nothing at
// runtime because they are erased before Node ever sees the code:
const point = { x: 1, y: 2 } as const;
// @ts-expect-error -- Cannot assign to 'x' because it is a read-only property
point.x = 5;
console.log("as const point:  ", point, "(compile-time only -- the write happened!)");

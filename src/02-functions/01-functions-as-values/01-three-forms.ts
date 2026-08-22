// Run me:  npx tsx src/02-functions/01-functions-as-values/01-three-forms.ts
//
// Unit 2.1. The single idea behind this whole arc: a function is a VALUE. It
// is an object that happens to be callable, and it lives on the heap like
// every other object from 1.2. Async depends entirely on that -- setTimeout,
// .then and await all work by being HANDED a function to keep for later.
//
// There are three ways to write one. They are not three spellings of the same
// thing: they differ in when they start existing, what name they get, and
// (in 2.4) what `this` means inside them.

console.log("--- 1. declaration ---\n");

// Callable BEFORE the line that defines it: the entire declaration is hoisted
// to the top of its scope, body and all. 2.2 explains the mechanism.
console.log("  called before defined:", double(21));

function double(n: number): number {
  return n * 2;
}

console.log("\n--- 2. expression ---\n");

// A function expression is just a value on the right-hand side of `=`. The
// binding is hoisted but not initialised, so touching it early throws --
// that is the temporal dead zone, also 2.2.
try {
  // @ts-expect-error -- TS2448: block-scoped variable used before its declaration
  console.log(triple(7));
} catch (err) {
  console.log("  called before defined:", (err as Error).name, "-", (err as Error).message);
}

const triple = function (n: number): number {
  return n * 3;
};
console.log("  called after defined :", triple(7));

// The expression may carry its own name. That name is visible ONLY inside the
// function -- useful for recursion that survives the outer name being reassigned:
const factorial = function fact(n: number): number {
  return n <= 1 ? 1 : n * fact(n - 1);
};
console.log("  named expression     :", factorial(5));
// @ts-expect-error -- TS2304: cannot find name 'fact' out here
console.log("  is `fact` visible?   :", typeof fact);

console.log("\n--- 3. arrow ---\n");

// Concise body: the expression IS the return value, no `return` keyword.
const quadruple = (n: number): number => n * 4;

// Block body: braces mean statements, so you must `return` explicitly.
const quadrupleLoudly = (n: number): number => {
  const result = n * 4;
  return result;
};

// Returning an object literal needs parentheses, or `{` reads as a block:
const wrap = (n: number) => ({ value: n });

console.log("  concise / block / object:", quadruple(2), quadrupleLoudly(2), wrap(2));

// Arrows are NOT constructors -- no [[Construct]] internal slot, no prototype:
const Arrow = () => {};
try {
  // @ts-expect-error -- TS2351: this expression is not constructable
  new Arrow();
} catch (err) {
  console.log("  new on an arrow         :", (err as Error).name, "-", (err as Error).message);
}
console.log("  arrow has .prototype?   :", "prototype" in Arrow, " declaration does?:", "prototype" in double);

console.log("\n--- functions really are objects ---\n");

// They have properties, and you can add your own:
console.log("  typeof double     :", typeof double, " instanceof Object:", double instanceof Object);
console.log("  .name             :", double.name, "/", triple.name, "/", factorial.name);
//    Note `triple.name` is "triple": the engine infers a name from the
//    variable it is assigned to. `factorial.name` is "fact" -- the explicit
//    name wins. Names exist for stack traces, and 1.1 is why you care.

console.log("  .length (arity)   :", double.length, "-- declared params before the first default/rest");

const counted = Object.assign((n: number) => n + 1, { calls: 0 });
counted.calls++;
console.log("  a function with a property:", counted(1), counted.calls);

// And, being values, they go anywhere a value goes:
const table = { inc: (n: number) => n + 1, dec: (n: number) => n - 1 };
const pipeline = [double, triple, quadruple];
console.log("  in an object      :", table.inc(1), table.dec(1));
console.log("  in an array       :", pipeline.map((f) => f(10)));

// Which form to use, practically: declarations for named top-level functions
// (hoisting means order in the file stops mattering), arrows for the small
// functions you hand to something else. That default gets its real
// justification in 2.4, where arrows turn out to be the ones that do not
// lose `this`.

// Run me:  npx tsx src/02-functions/02-scope-hoisting/01-scope.ts
//
// Unit 2.2. Scope answers one question: given a name, which variable is it?
// The rule is LEXICAL -- decided by where the code is written, so you can
// answer it by reading. (`this`, in 2.4, is the one thing that doesn't work
// this way.) This unit is short: it exists to make closures possible in 2.3.

console.log("--- 1. lookup goes outward ---\n");

const name = "module";

function outer() {
  const inside = "outer";
  function inner() {
    // Not found here? Look one scope out, then again, until you hit the top.
    // Never inward, never sideways.
    console.log("  inner sees:", inside, "/", name);
  }
  inner();
}
outer();

// @ts-expect-error -- TS2304: cannot find name 'inside'
console.log("  can we see `inside` out here?", typeof inside);
//    Nothing outside can look in. That is the whole mechanism behind private
//    state in 2.3.

console.log("\n--- 2. block scope vs function scope ---\n");

function scopeKinds() {
  if (true) {
    var functionScoped = "var: escapes the block";
    let blockScoped = "let/const: confined to the block";
    console.log("  in the block :", blockScoped);
  }

  // `var` ignores blocks -- it belongs to the nearest FUNCTION, so it lives on:
  console.log("  out of it    :", functionScoped);
  // @ts-expect-error -- TS2304: cannot find name 'blockScoped'
  console.log("  and the let? :", typeof blockScoped);
}
scopeKinds();
//    A block is any braces that aren't a function body or object literal:
//    if, for, while, try, or a bare { }.

console.log("\n--- 3. the difference that bites: loops ---\n");

// `let` in a for-header creates a NEW binding each iteration...
const lets: (() => number)[] = [];
for (let i = 0; i < 3; i++) lets.push(() => i);
console.log("  let:", lets.map((f) => f()), "-- three separate `i`s");

// ...`var` creates one, shared by everything in the loop. All three functions
// read the same box, and it ends at 3.
const vars: (() => number)[] = [];
for (var j = 0; j < 3; j++) vars.push(() => j);
console.log("  var:", vars.map((f) => f()), "-- one shared `j`");

//    Why those functions can still see `i` and `j` after the loop finished is
//    the closure question -- 2.3. The scoping half is all you need here.

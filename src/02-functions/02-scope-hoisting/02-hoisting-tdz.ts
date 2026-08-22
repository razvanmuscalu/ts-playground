// Run me:  npx tsx src/02-functions/02-scope-hoisting/02-hoisting-tdz.ts
//
// Hoisting is usually taught as "declarations move to the top". That's a lie
// that predicts the right output. What actually happens: entering a scope is
// two passes. First the engine creates a binding -- a named box -- for every
// declaration it finds. Then your code runs, and assignments happen.
//
// Nothing moves. The keywords differ only in what the box holds in between.

console.log("--- 1. function declaration: ready immediately ---\n");

// Created AND filled in pass one, so file order stops mattering for helpers.
console.log("  called before its line:", shout("early"));

function shout(s: string): string {
  return s.toUpperCase() + "!";
}

console.log("\n--- 2. var: created, holding undefined ---\n");

// @ts-expect-error -- TS2454: used before being assigned. Legal JS, though.
console.log("  before its line:", varName);
var varName = "assigned";
console.log("  after          :", varName);
//    The binding is early; the ASSIGNMENT stays where you wrote it. So a
//    use-before-define becomes a wrong VALUE, surfacing somewhere else.

console.log("\n--- 3. let / const: the temporal dead zone ---\n");

// Also hoisted, but left UNINITIALISED. Reading it before its declaration
// line throws. That gap is the TDZ. (TS catches the direct case, so we read
// it through a function to see the runtime behaviour.)
function read() {
  return letName;
}

try {
  read();
} catch (err) {
  console.log("  early:", (err as Error).name, "-", (err as Error).message);
}

let letName = "initialised";
console.log("  later:", read());

//    "Temporal", not spatial: same function, two results, depending on when
//    it runs relative to the declaration. `class` behaves the same way.
//    So: the mistake `var` turns into a silent undefined, the TDZ turns into
//    a loud error on the exact line. That is the case for const/let over var.

console.log("\n--- 4. shadowing ---\n");

// An inner declaration of an existing name wins for that whole inner scope.
// The outer variable isn't changed, just hidden. Usually that's what you want
// (a parameter named the obvious thing). Here it's a bug:
function applyDiscount(total: number, isMember: boolean) {
  let finalTotal = total;
  if (isMember) {
    // Meant to update the outer one. `let` declares a NEW variable that dies
    // at the closing brace -- so the discount is thrown away.
    let finalTotal = total * 0.9;
    console.log("  inside the block:", finalTotal);
  }
  return finalTotal;
}
console.log("  returned        :", applyDiscount(100, true), "<- discount lost");
console.log("  fix: drop the inner `let` and assign instead.");

//    Nothing warns: shadowing is legal. Worth recognising by sight, because
//    no tool will tell you.

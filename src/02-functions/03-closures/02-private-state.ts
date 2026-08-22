// Run me:  npx tsx src/02-functions/03-closures/02-private-state.ts
//
// The consequence of §1 and §2 of 01-mechanics: a closed-over variable is
// reachable by the functions that captured it and by nothing else. That is
// genuine privacy -- not a convention, not a naming rule. It is how most
// library internals are hidden, and it predates `class` entirely.

console.log("--- 1. state you cannot reach ---\n");

function makeAccount(initial: number) {
  let balance = initial;
  return {
    deposit(amount: number) {
      balance += amount;
    },
    getBalance() {
      return balance;
    },
  };
}

const acct = makeAccount(100);
acct.deposit(50);
console.log("  balance:", acct.getBalance());
console.log("  keys on the object:", Object.keys(acct));

// @ts-expect-error -- TS2339: property 'balance' does not exist
console.log("  can we poke at it?", acct.balance);

//    `balance` isn't a hidden property -- it isn't a property at all. There
//    is no path to it from outside except the two functions that closed over
//    it. Compare 2.5's `#private` fields: same goal, done in the language
//    instead of by scoping.

console.log("\n--- 2. several functions, ONE environment ---\n");

// Both methods above came from the same makeAccount call, so both see the
// same `balance` box. Sharing is per-call, and the pair moves together:
const { deposit, getBalance } = acct;
deposit(25);
console.log("  after extracting the methods:", getBalance());

//    Note these still work pulled off the object. In 2.4 you'll see methods
//    that break the moment you do this -- the difference is that a closure is
//    fixed when the function is created, and `this` is decided at the call.

console.log("\n--- 3. remembering that something already happened ---\n");

// The captured variable doesn't have to be data the caller cares about. Here
// it's a flag the closure keeps for its own bookkeeping.
function once(fn: () => void): () => void {
  let called = false;
  return () => {
    if (called) return;
    called = true;
    fn();
  };
}

const init = once(() => console.log("  initialising..."));
init();
init();
init();
console.log("  called three times, ran once");

//    `once` only accepts a no-argument, no-result function -- fine here,
//    useless in general. Typing a wrapper that works for ANY function is what
//    generics are for, next file.

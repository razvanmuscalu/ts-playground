// Run me:  npx tsx src/02-functions/04-this/02-losing-this.ts
//
// The call-site rule has one consequence you will actually hit: the moment a
// method is passed somewhere else, the call site changes, and `this` goes with
// it. This is the bug; arrow functions are the fix.

console.log("--- 1. handing the method away loses the receiver ---\n");

const button = {
  label: "Save",
  handleClick(): void {
    console.log("   clicked:", this.label);
  },
};

// Pretend this is a framework, or addEventListener, or setTimeout -- anything
// that takes your function and calls it later.
function onClick(handler: () => void): void {
  handler(); // <- the call site is HERE, and there is no dot
}

button.handleClick(); // fine: called with a receiver
try {
  onClick(button.handleClick);
} catch (error) {
  console.log("   threw:", (error as Error).message);
}

//    `button.handleClick` evaluated to the function, and the `button` part was
//    thrown away in the process -- it was never part of the function. What
//    onClick received is the bare function from §2 of the previous file.

console.log("\n--- 2. two fixes ---\n");

onClick(button.handleClick.bind(button)); // receiver locked in
onClick(() => button.handleClick()); // wrapper that keeps the dot

//    The wrapper works because the dot is written inside it, so the real call
//    still has a receiver. Both are common; `.bind` is what you'll see in
//    older code and in constructors.

console.log("\n--- 3. arrow functions have no `this` at all ---\n");

const timer = {
  seconds: 0,
  addAll(ticks: number[]): number {
    // A `function` here is a fresh function, called by forEach with no
    // receiver -- so the §1 bug, one level down:
    //     ticks.forEach(function (n) { this.seconds += n })   // throws
    //
    // An arrow doesn't define `this`. The name resolves outward by 2.2's
    // ordinary lexical rule, and finds addAll's -- which is `timer`.
    ticks.forEach((n) => {
      this.seconds += n;
    });
    return this.seconds;
  },
};

console.log("   total:", timer.addAll([1, 2, 3]));

//    The same rule says where NOT to use one: `read: () => this.seconds` as a
//    method captures whatever `this` was OUTSIDE the object literal -- at
//    module level, undefined -- and no call site can fix it afterwards.
//
//    Rule of thumb: arrow for callbacks, `function`/shorthand for methods.

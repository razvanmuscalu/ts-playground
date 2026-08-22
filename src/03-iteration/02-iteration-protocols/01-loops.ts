// Run me:  npx tsx src/03-iteration/02-iteration-protocols/01-loops.ts
//
// Unit 3.2. JS has three loops that look interchangeable and are not. Knowing
// which is which is 90% of this unit; the protocol underneath is file 2.

console.log("--- 1. for...of -- over VALUES of an iterable ---\n");

const colours = ["red", "green", "blue"];

for (const colour of colours) {
  if (colour === "green") continue; // break/continue/return all work here
  console.log("   for...of :", colour);
}

// Need the index too? Ask for it explicitly -- `entries()` yields [i, value]
// pairs, and destructuring (1.4) unpacks them.
for (const [i, colour] of colours.entries()) {
  console.log(`   entries  : ${i} -> ${colour}`);
}

console.log("\n--- 2. for...in -- over KEYS, and rarely what you want ---\n");

// for...in walks enumerable string keys, INCLUDING inherited ones. On an array
// that means "0", "1", "2" -- strings, not numbers:
for (const key in colours) {
  console.log("   for...in :", JSON.stringify(key), typeof key);
}

//    Rule of thumb: never `for...in` an array. On a plain object it works, but
//    the inherited-keys caveat means the modern form is preferred:
const config = { host: "localhost", port: 8080 };
for (const [key, value] of Object.entries(config)) {
  console.log("   entries  :", key, "=", value);
}
//    Object.keys / .values / .entries all return plain arrays of OWN keys.

console.log("\n--- 3. forEach -- a method, not a loop ---\n");

// forEach calls your function once per element. That's the difference that
// matters: `break` and `continue` are syntax, and there's no loop to apply
// them to. `return` just ends that one call, like `continue`.
colours.forEach((colour) => {
  if (colour === "green") return; // skips this element only
  console.log("   forEach  :", colour);
});

//    There is no way out of a forEach early -- `some`/`find` (3.1) are the
//    escape hatches, or use for...of. And an `async` callback passed to
//    forEach is not awaited: the loop finishes instantly and the work is left
//    running. That trap is 4.5; for now, just remember forEach is a method.

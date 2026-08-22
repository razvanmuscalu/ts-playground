// Run me:  npx tsx src/03-iteration/02-iteration-protocols/02-iterables-and-collections.ts
//
// Unit 3.2, second half: what `for...of` is actually calling, and the two
// collections that are usually the better answer than an object or an array.

console.log("--- 1. the protocol ---\n");

// An object is ITERABLE if it has a method under the key `Symbol.iterator`
// that returns an ITERATOR: an object with `next()`, returning
// { value, done }. That is the whole contract -- arrays, strings, Map and Set
// all just implement it.
const it = ["a", "b"][Symbol.iterator]();
console.log("   next():", it.next(), it.next(), it.next());

//    So `for (const x of xs)` desugars to: call xs[Symbol.iterator](), then
//    call next() until done, binding value to x. Spread (`[...xs]`),
//    destructuring and Promise.all (4.4) consume the same protocol -- which is
//    why they work on anything iterable, not just arrays.

console.log("\n--- 2. writing one ---\n");

// A countdown, written out longhand so the moving parts are visible.
class Countdown {
  constructor(private readonly from: number) {}

  [Symbol.iterator](): Iterator<number> {
    let current = this.from;
    // The closure (2.3) over `current` IS the iterator's state.
    return {
      next(): IteratorResult<number> {
        if (current <= 0) return { value: undefined, done: true };
        return { value: current--, done: false };
      },
    };
  }
}

console.log("   for...of:", [...new Countdown(3)]);
//    Generators (3.3) collapse all of that into `*[Symbol.iterator]() { ... }`
//    with a couple of `yield`s. This is what they're sugar for.

console.log("\n--- 3. Map and Set ---\n");

// A Set is a collection with no duplicates, compared by identity (SameValueZero
// -- so NaN counts as equal to itself, unlike ===).
const tags = new Set(["a", "b", "a"]);
tags.add("c");
console.log("   set:", [...tags], "has('a'):", tags.has("a"), "size:", tags.size);

// A Map is keyed by ANY value, not just strings. An object key is compared by
// reference (1.2), which a plain object can't do -- it stringifies every key
// to "[object Object]".
const ada = { name: "Ada" };
const seenAt = new Map<object, string>();
seenAt.set(ada, "line 1");
console.log("   map.get(ada):", seenAt.get(ada), " get({name:'Ada'}):", seenAt.get({ name: "Ada" }));

// Both keep insertion order, both are iterable (a Map yields [key, value]),
// and both have `.size` rather than `.length`.
const ages = new Map([
  ["Ada", 36],
  ["Grace", 45],
]);
for (const [name, age] of ages) console.log("   entry:", name, age);

//    Reach for Map when keys aren't strings, when you add and delete often, or
//    when you need a count; Set for membership and de-duplication. And note
//    `.get` returns `V | undefined` -- TS makes you handle the miss.
const missing: number | undefined = ages.get("Linus");
console.log("   missing key:", missing);

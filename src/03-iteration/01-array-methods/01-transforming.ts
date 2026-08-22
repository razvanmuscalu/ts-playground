// Run me:  npx tsx src/03-iteration/01-array-methods/01-transforming.ts
//
// Unit 3.1. These are the same map/filter/reduce you already know from other
// languages, so this file is deliberately quick: the shapes, then the handful
// of places JS behaves differently from what you'd expect.

interface Person {
  name: string;
  age: number;
  tags: string[];
}

const people: Person[] = [
  { name: "Ada", age: 36, tags: ["maths", "engines"] },
  { name: "Grace", age: 45, tags: ["compilers"] },
  { name: "Linus", age: 21, tags: [] },
];

console.log("--- 1. map / filter / reduce ---\n");

// Every callback here is passed (element, index, wholeArray); you nearly always
// use only the first. None of the three mutate -- each returns a new array.
const names = people.map((p) => p.name);
const adults = people.filter((p) => p.age >= 30);
const totalAge = people.reduce((sum, p) => sum + p.age, 0);

console.log("   map   :", names);
console.log("   filter:", adults.map((p) => p.name));
console.log("   reduce:", totalAge);

//    The one gotcha: `reduce` with no initial value uses element 0 as the seed
//    and THROWS on an empty array. Always pass the seed -- it's also what tells
//    TS the accumulator's type when it differs from the element's.

console.log("\n--- 2. the search family ---\n");

console.log("   find     :", people.find((p) => p.age > 40)?.name); // T | undefined
console.log("   findIndex:", people.findIndex((p) => p.age > 100)); // -1, not undefined
console.log("   some     :", people.some((p) => p.tags.length === 0));
console.log("   every    :", people.every((p) => p.age > 18));
console.log("   flatMap  :", people.flatMap((p) => p.tags)); // map, then flatten one level

// `includes` vs `indexOf`: includes uses SameValueZero, so it finds NaN.
// indexOf uses ===, and NaN === NaN is false (1.3).
console.log("   includes :", [NaN].includes(NaN), "  indexOf:", [NaN].indexOf(NaN));

//    `every` on an empty array is `true` (vacuously), `some` is `false`. That
//    surprises people exactly once, usually in a validation check.

console.log("\n--- 3. when reduce is the wrong tool ---\n");

// reduce earns its keep when you're folding a list down to ONE value that isn't
// a list: a sum, a min, a lookup table. This is fine:
const byName = people.reduce<Record<string, Person>>((acc, p) => {
  acc[p.name] = p;
  return acc;
}, {});
console.log("   index built with reduce:", Object.keys(byName));

// It is the wrong tool when the accumulator is an array you keep spreading --
// that's a quadratic rewrite of the whole array on every step, to express
// something `filter` + `map` already say more clearly:
//
//     xs.reduce((acc, x) => (keep(x) ? [...acc, f(x)] : acc), [])   // don't
//     xs.filter(keep).map(f)                                        // do
//
// And for the common "group these by a key" case there is now a built-in, so
// you don't need reduce at all. Note the type: TS can't know which keys exist,
// so every group is possibly undefined.
const byDecade = Object.groupBy(people, (p) => `${Math.floor(p.age / 10)}0s`);
console.log("   Object.groupBy         :", Object.keys(byDecade), "->", byDecade["30s"]?.length);

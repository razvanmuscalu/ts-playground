// Run me:  npx tsx src/03-iteration/01-array-methods/02-sorting-and-types.ts
//
// Unit 3.1, second half: the two array methods that mutate and catch people
// out, and how TS types all of this.

console.log("--- 1. sort: two surprises in one method ---\n");

// Surprise one: the default comparator converts every element to a STRING.
// So numbers sort lexicographically, and "10" < "9".
console.log("   [10, 9, 1].sort() ->", [10, 9, 1].sort());

// Surprise two: it sorts IN PLACE and returns the same array -- so the "copy"
// you thought you made is the original.
const scores = [10, 9, 1];
const sorted = scores.sort((a, b) => a - b); // comparator: negative / 0 / positive
sorted.push(999);
console.log("   sorted:", sorted, " original:", scores, " same array:", sorted === scores);

// The fix is the newer non-mutating twins -- toSorted, toReversed, toSpliced,
// and `with(i, v)`. Prefer these; reach for the mutating ones deliberately.
const original = [10, 9, 1];
console.log("   toSorted:", original.toSorted((a, b) => a - b), " original untouched:", original);

//    `sort` is guaranteed stable, and `reverse`/`splice`/`push`/`pop`/`shift`
//    are the other mutators worth remembering.

console.log("\n--- 2. chaining, and what it costs ---\n");

const nums = [1, 2, 3, 4, 5, 6, 7, 8];

// Each link allocates a whole new array and walks it end to end. Three links
// over 8 items is nothing; three links over a million items is three million
// extra allocations and three full passes.
const result = nums
  .filter((n) => n % 2 === 0)
  .map((n) => n * n)
  .reduce((a, b) => a + b, 0);
console.log("   sum of squares of evens:", result);

//    Chain freely for readability at ordinary sizes. At large sizes, or where
//    you need to stop early, a plain `for...of` (3.2) does one pass and can
//    `break` -- which no array method can.

console.log("\n--- 3. how TS sees all this ---\n");

// Inference flows through a chain: each step's return type feeds the next, so
// you annotate nothing. Hover `lengths` and it is string[] -> number[].
const lengths = ["alpha", "be", "gamma"].map((s) => s.length).filter((n) => n > 2);
console.log("   inferred number[]:", lengths);

// `find` and indexing both admit they can miss. Indexing only does so because
// `noUncheckedIndexedAccess` is on -- without it TS would claim `number`.
const first: number | undefined = lengths[0];
const hit: number | undefined = lengths.find((n) => n > 100);
console.log("   first:", first, " hit:", hit);

// `filter` narrows too, when the callback is a simple test TS can read as a
// type guard -- this comes out `string[]`, not `(string | undefined)[]`:
const maybe: (string | undefined)[] = ["a", undefined, "b"];
const present: string[] = maybe.filter((s) => s !== undefined);
console.log("   filtered to string[]:", present);

// `readonly T[]` blocks the mutating methods at compile time; a tuple fixes
// both length and the type at each position. `as const` gives you both.
const frozen: readonly number[] = [3, 1, 2];
// @ts-expect-error -- TS2339: 'sort' does not exist on a readonly array
frozen.sort();
const point: readonly [number, string] = [1, "x"] as const;
console.log("   readonly copy sorted:", frozen.toSorted(), " tuple:", point);

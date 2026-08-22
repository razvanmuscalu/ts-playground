// Run me:  npx tsx src/02-functions/01-functions-as-values/02-higher-order.ts
//
// If a function is a value, then it can be an ARGUMENT and it can be a RETURN
// VALUE. A function that does either is a "higher-order function" -- a scary
// name for something you already use every day.
//
// This is the shape of every async API you will meet in Arc 4. `setTimeout`,
// `.then`, `addEventListener` all take your function and call it later. So
// getting comfortable here is the whole point of the unit.

console.log("--- 1. passing a function in ---\n");

const nums = [1, 2, 3, 4, 5];

// `map` does not know what you want done. You supply that half:
console.log("  map    :", nums.map((n) => n * n));
console.log("  filter :", nums.filter((n) => n % 2 === 0));

// The callback is a plain value, so it does not have to be written inline:
const isEven = (n: number): boolean => n % 2 === 0;
console.log("  named  :", nums.filter(isEven));

// Careful: pass the function, don't CALL it. `isEven` is the value;
// `isEven(2)` is the boolean it returned. A classic typo:
//    nums.filter(isEven())   // wrong -- filter receives `false`, not a function

// Writing your own is unremarkable once you stop thinking of functions as
// special. `each` takes a list and something to do with each item:
function each<T>(items: T[], action: (item: T, index: number) => void): void {
  for (let i = 0; i < items.length; i++) {
    action(items[i]!, i);
  }
}
each(["a", "b"], (item, i) => console.log(`  each   : ${i} -> ${item}`));
//    Note what the caller of `each` gave up: WHEN their function runs, and
//    with what. `each` decides. That handover is called inversion of control,
//    and in 4.2 it is exactly why callback-based async is painful.

console.log("\n--- 2. getting a function out ---\n");

// A function that builds a function. `multiplyBy` runs once and returns
// something callable, configured by the argument it was given:
function multiplyBy(factor: number): (n: number) => number {
  return (n) => n * factor;
}

const twice = multiplyBy(2);
const tenfold = multiplyBy(10);
console.log("  twice(21)  :", twice(21));
console.log("  tenfold(21):", tenfold(21));

//    Stop and look at what just happened, because it is the most important
//    thing in this file. `multiplyBy(2)` finished. Its stack frame is gone
//    (1.1). Yet `twice` still knows that `factor` is 2, and `tenfold` still
//    knows it is 10 -- two independent, private copies.
//
//    So `factor` did not live on the stack. The returned function kept the
//    variable alive on the heap. That is a CLOSURE, and unit 2.3 does nothing
//    but this. For now: a returned function remembers where it was born.

console.log("\n--- 3. both at once ---\n");

// Take a function, return a modified function -- the usual way to add
// behaviour without editing the original:
function logged<T, R>(name: string, fn: (arg: T) => R): (arg: T) => R {
  return (arg) => {
    const result = fn(arg);
    console.log(`  ${name}(${JSON.stringify(arg)}) -> ${JSON.stringify(result)}`);
    return result;
  };
}

const slugify = (s: string) => s.toLowerCase().replaceAll(" ", "-");
const loudSlugify = logged("slugify", slugify);
loudSlugify("Functions As Values");

//    `loudSlugify` has the same call signature as `slugify`, so it is a
//    drop-in replacement. That is the whole idea behind decorators, retry
//    wrappers and middleware -- and 4.6 builds a real retry this way.

console.log("\n--- 4. composing ---\n");

// Since functions go in and out, they combine:
const compose =
  <A, B, C>(f: (b: B) => C, g: (a: A) => B) =>
  (a: A): C =>
    f(g(a));

const shout = (s: string) => s.toUpperCase() + "!";
const slugAndShout = compose(shout, slugify);
console.log("  composed:", slugAndShout("Functions As Values"));

// The `<T>` / `<A, B, C>` bits above are TS generics: "the type of the output
// depends on the type of the input". They are introduced properly in 2.3 --
// here they are just doing the obvious thing, keeping the types honest as a
// value passes through a function you were handed.

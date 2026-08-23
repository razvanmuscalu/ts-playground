// Run me:  npx tsx src/04-async/00-modules/02-dynamic-and-cycles.ts
//
// Unit 4.0, file 2. Two things static `import` cannot do: run conditionally,
// and be caught. Both need `import()` -- the first genuinely async thing in
// this curriculum.

console.log("--- 1. dynamic import() ---\n");

// `import(...)` is not the `import` statement -- it is an expression that
// returns a PROMISE for the module namespace object. Because it is a call, it
// can live inside an `if`, a function, or a try/catch.
//
// `await` at the top level of a module is legal in ESM (and only in ESM).
// Arc 4 explains what await actually does; for now, read it as "wait for it".
const counter = await import("./lib-counter.js");

// The namespace object holds every export: named ones by name, the default
// under the key `default`.
console.log("  named  :", counter.bump());
console.log("  default:", counter.default.name);

// Same module, second import: no re-evaluation, no second side effect. The
// module cache is keyed by resolved path, so you get the identical object.
const again = await import("./lib-counter.js");
console.log("  cached, same namespace object:", again === counter);

// What it is actually for: loading something only when you need it -- a heavy
// dependency, a plugin chosen at run time, a code-split route in a browser.
if (process.argv.includes("--verbose")) {
  const os = await import("node:os");
  console.log("  loaded node:os only because --verbose:", os.platform());
}

console.log("\n--- 2. circular imports ---\n");

// cycle-a imports cycle-b, and cycle-b imports cycle-a. Node does not deadlock
// and does not error at resolution time: it evaluates the graph depth-first,
// and any module already in progress is simply skipped rather than re-entered.
//
// The consequence is an evaluation ORDER, and one of the two modules always
// runs first -- with the other's exports declared but not yet initialised.
// (We load it dynamically here purely so the log lines land in reading order.)
const a = await import("./cycle-a.js");
const b = await import("./cycle-b.js");

console.log("  after both finished, bDescribe() ->", b.bDescribe());
console.log("  and aLabel is perfectly normal now:", a.aLabel);

// Read the two support files -- the failure and the fix are three lines apart.
//
// In practice: a cycle where every cross-reference happens inside a function
// works and you will never notice it. A cycle where one module reads the
// other's value at top level throws "Cannot access X before initialization",
// and the error points at the wrong file. Breaking the cycle -- usually by
// pulling the shared thing into a third module -- is the real fix.

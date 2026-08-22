// Run me:  npx tsx src/02-functions/01-functions-as-values/03-the-call.ts
//
// The last piece of 2.1: what happens at the call site. JS is famously
// relaxed here -- too many arguments is fine, too few is fine -- and TS
// exists largely to put that back under control.

console.log("--- 1. JS does not check your arguments ---\n");

function greet(name: string, greeting: string): string {
  return `${greeting}, ${name}`;
}

// TS stops both of these, but they are legal JS -- missing params are
// `undefined`, extra ones are dropped on the floor:
// @ts-expect-error -- TS2554: expected 2 arguments, but got 1
console.log("  too few :", greet("Ada"));
// @ts-expect-error -- TS2554: expected 2 arguments, but got 3
console.log("  too many:", greet("Ada", "Hello", "ignored"));

//    "undefined is not a function" and "cannot read properties of undefined"
//    are usually this: a parameter nobody passed. TS2554 is one of the
//    highest-value errors it gives you.

console.log("\n--- 2. defaults ---\n");

// A default fires when the argument is `undefined` -- and ONLY undefined.
// `null` is a value, so it wins:
function greetOrDefault(name: string, greeting = "Hello"): string {
  return `${greeting}, ${name}`;
}
console.log("  omitted   :", greetOrDefault("Ada"));
console.log("  undefined :", greetOrDefault("Ada", undefined));
console.log("  explicit  :", greetOrDefault("Ada", "Hi"));

// Defaults are expressions, evaluated fresh on every call, and may refer to
// earlier parameters:
function tag(text: string, label = text.length > 5 ? "long" : "short") {
  return `[${label}] ${text}`;
}
console.log("  computed  :", tag("hi"), "/", tag("hello there"));

//    Fresh-on-every-call matters for objects: `function f(opts = {})` gives
//    each call its own object. A default shared across calls would be a bug
//    factory -- Python users have met this one.

console.log("\n--- 3. rest and spread ---\n");

// `...rest` collects the leftovers into a REAL array (unlike the legacy
// `arguments` object, which is array-like and does not exist in arrows):
function sum(first: number, ...rest: number[]): number {
  return rest.reduce((acc, n) => acc + n, first);
}
console.log("  sum(1,2,3):", sum(1, 2, 3), " sum(1):", sum(1));

// The mirror image, at the call site: spread an array back OUT into arguments.
const pair: [number, number] = [3, 4];
console.log("  spread    :", sum(...pair), " Math.max:", Math.max(...[5, 9, 2]));
//    Same `...` token, opposite directions: rest packs, spread unpacks. Which
//    one it is depends on where it appears -- parameter list, or call.

// Two rules worth knowing: rest must be last, and it is invisible to arity.
console.log("  sum.length:", sum.length, "-- params before the first default/rest only");

console.log("\n--- 4. an options object ---\n");

// Once a call has more than ~3 parameters, positional arguments become a
// memory test. Destructuring a single object (1.4) is the standard fix, and
// it gives you names at the call site:
type RequestOptions = {
  method?: "GET" | "POST";
  timeoutMs?: number;
  retries?: number;
};

function request(url: string, { method = "GET", timeoutMs = 1000, retries = 0 }: RequestOptions = {}) {
  return `${method} ${url} (timeout ${timeoutMs}ms, ${retries} retries)`;
}
console.log("  bare      :", request("/users"));
console.log("  configured:", request("/users", { method: "POST", retries: 2 }));
//    The trailing `= {}` is what lets you omit the whole object -- without
//    it, destructuring `undefined` throws.

console.log("\n--- 5. TS: typing the function itself ---\n");

// Everything above annotated the parameters one at a time. You can also name
// the whole SIGNATURE as a type, which is what you need the moment a function
// is being passed around rather than called:
type Transform = (input: string) => string;

const upper: Transform = (s) => s.toUpperCase();
//    Note: no annotation on `s`. TS reads the type from the context it is
//    assigned into -- "contextual typing" -- which is why the callbacks in
//    file 02 never needed annotating either. Annotate a function's params
//    when you DECLARE it standalone; let inference do it when you hand it to
//    something whose signature is already known.

function applyAll(input: string, transforms: Transform[]): string {
  return transforms.reduce((acc, t) => t(acc), input);
}
console.log("  applyAll  :", applyAll("ada", [upper, (s) => s + "!"]));

// Return types: TS infers them accurately, so annotating is a choice. Do it
// on exported/public functions -- it pins the contract, and the error then
// lands on the broken function instead of on some caller three files away.
function parseAge(raw: string): number | null {
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;   // strictNullChecks makes `null` part of the type
}
console.log("  parseAge  :", parseAge("42"), parseAge("nope"));

// `void` means "the return value is not meaningful" -- and, usefully, a
// callback typed as returning void may still return something; TS just
// ignores it. That is why `[1,2].forEach(n => console.log(n))` type-checks
// even though console.log has a return value.
const noted: (n: number) => void = (n) => n * 2;
console.log("  void-typed:", noted(1), "-- the value exists, the type just says don't rely on it");

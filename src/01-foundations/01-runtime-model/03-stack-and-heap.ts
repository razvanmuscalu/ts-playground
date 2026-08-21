// Run me:  npx tsx src/01-foundations/01-runtime-model/03-stack-and-heap.ts
//
// The other half of the picture. The stack is small, ordered, and automatic.
// The heap is big, unordered, and garbage-collected. Which of the two a value
// lives in decides how assignment behaves -- which is the whole of unit 1.2.
//
// The model to hold (an idealisation -- see the caveat at the bottom):
//
//     STACK                        HEAP
//     -----                        ----
//     count | 42
//     name  | "Ada"
//     user  | ref  ------------->  { name: "Ada" }
//
// A primitive variable holds its value. An object variable holds a REFERENCE:
// a small fixed-size arrow pointing at something in the heap.

console.log("--- what the variable actually holds ---\n");

// ---------------------------------------------------------------------------
// 1. Primitives: the frame holds the value itself
// ---------------------------------------------------------------------------

let count = 42;
let copyOfCount = count; // the number 42 is duplicated into a second slot
copyOfCount += 1;

console.log("1. count:", count, "| copyOfCount:", copyOfCount);
//    Two independent slots. Changing one cannot touch the other.

// ---------------------------------------------------------------------------
// 2. Objects: the frame holds an arrow
// ---------------------------------------------------------------------------

const user = { name: "Ada" };
const alias = user; // the ARROW is duplicated -- both point at one object

alias.name = "Grace";

console.log("2. user.name:", user.name, "| alias.name:", alias.name);
//    One object, two arrows. Writing through either arrow is visible to both.
//
// This single fact is behind most "why did my data change?" bugs in JS. Unit
// 1.2 dissects it; here it's just the physical consequence of where the value
// lives.

// ---------------------------------------------------------------------------
// 3. Why the stack cannot hold objects
// ---------------------------------------------------------------------------
//
// A stack frame is created on call and destroyed on return. If the object
// lived in the frame, this function would return a pointer to memory that has
// just been thrown away:

function makeUser(name: string): { name: string } {
  const local = { name }; // object goes on the HEAP
  return local; //          only the arrow travels back on the stack
} //                        <- frame destroyed here; the object survives

const escaped = makeUser("Barbara");
console.log("3. survived its frame:", escaped);

// The object outlived the function that created it. That is only possible
// because it was never in the frame. Hold onto this -- it is exactly how
// closures work (unit 2.3), and closures are the prerequisite for async.

// ---------------------------------------------------------------------------
// 4. Nobody frees it: the garbage collector
// ---------------------------------------------------------------------------
//
// Stack memory is reclaimed by the pop -- free, instant, non-negotiable.
// Heap memory is reclaimed when nothing can reach it any more. "Reachable"
// means: traceable by following arrows from a root (the stack, globals).

function allocate(): void {
  const big = new Array(1_000_000).fill(0);
  // `big` is reachable from this frame while the frame exists.
  void big;
} // frame popped -> nothing points at the array -> it becomes garbage

const before = process.memoryUsage().heapUsed;
for (let i = 0; i < 20; i++) allocate();
const after = process.memoryUsage().heapUsed;

console.log(
  "4. allocated ~160MB across 20 calls; heap grew by",
  ((after - before) / 1024 / 1024).toFixed(1) + "MB",
);
console.log("   (most of it was collected while the loop was still running)");

// You never call free(). You make things unreachable, and the GC notices.
// The corollary -- the way you leak memory in JS is by accidentally keeping
// something reachable. Almost always via a closure. Unit 2.3 again.

// ---------------------------------------------------------------------------
// 5. `const` protects the arrow, not the thing it points to
// ---------------------------------------------------------------------------

const config = { retries: 3 };
config.retries = 5; // fine: we mutated the heap object

// config = { retries: 5 };
//   ^ TypeError: Assignment to constant variable.
//     We would be overwriting the SLOT, and the slot is what's const.

console.log("5. const object, mutated:", config);

// TypeScript can lock the object down where the runtime won't:
const frozenish = { retries: 3 } as const;
// @ts-expect-error  Cannot assign to 'retries' because it is a read-only property.
frozenish.retries = 5;
console.log("   after a compile-error-only write:", frozenish);
//   ^ It still says 5. `as const` is a compile-time claim, erased at runtime,
//     exactly like unit 0.1's `as number`. Object.freeze() is the runtime
//     version -- and it's shallow. Unit 1.4.

// ---------------------------------------------------------------------------
// The caveat
// ---------------------------------------------------------------------------
//
// "Primitives on the stack, objects on the heap" is the right MODEL and the
// wrong implementation detail. V8 does escape analysis, keeps small integers
// inline as tagged values (SMIs), interns strings, and will happily allocate
// an object in a register if it can prove nobody observes the difference.
//
// None of that changes the observable behaviour above. The model predicts the
// semantics correctly, which is all we need it for. Distrust anyone who tells
// you a specific JS value is "on the stack" as a fact about memory rather than
// as a fact about copying.

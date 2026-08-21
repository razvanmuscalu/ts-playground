// Run me:  npx tsx src/01-foundations/01-runtime-model/01-call-stack.ts
//
// Unit 1.1 -- the runtime mental model.
//
// One picture to hold for the rest of the curriculum:
//
//     +-------------------------------------------+
//     |  JavaScript engine (V8, inside Node)      |
//     |                                           |
//     |    CALL STACK           HEAP              |
//     |    ----------           ----              |
//     |    what is running      where objects     |
//     |    right now            live              |
//     |    (ordered, small)     (unordered, big)  |
//     +-------------------------------------------+
//
// The engine runs ONE call stack. One. There is no second thread quietly
// running your other function. Everything in Arc 4 -- the event loop,
// promises, await -- exists because of that single stack, and none of it
// makes sense until the stack does.

// ---------------------------------------------------------------------------
// What a stack frame is
// ---------------------------------------------------------------------------
//
// When you call a function, the engine pushes a FRAME onto the stack. The
// frame holds: which function is running, its arguments, its local variables,
// and -- crucially -- the return address, i.e. where to resume once it
// finishes.
//
// When the function returns, its frame is POPPED and thrown away. That is
// what "the variable goes out of scope" physically means.
//
// Stack = a pile of plates. You can only touch the top one.

// A depth counter, so we can watch the pile grow and shrink.
let depth = 0;

function enter(name: string): void {
  depth += 1;
  console.log(`${"  ".repeat(depth)}-> push ${name}   (stack depth ${depth})`);
}

function leave(name: string): void {
  console.log(`${"  ".repeat(depth)}<- pop  ${name}   (stack depth ${depth - 1})`);
  depth -= 1;
}

function third(): string {
  enter("third");
  const result = "done";
  leave("third");
  return result;
}

function second(): string {
  enter("second");
  const result = third(); // second's frame STAYS on the stack while third runs
  leave("second");
  return result;
}

function first(): string {
  enter("first");
  const result = second();
  leave("first");
  return result;
}

console.log("--- watching the stack grow and unwind ---\n");
console.log("(module body is itself a frame -- depth 0 here means 'just the module')\n");

const answer = first();
console.log("\nresult that bubbled all the way back up:", answer);

// Read the output as a shape. It goes down, then comes back up in exactly the
// reverse order. Nothing skips. `second` cannot finish before `third` does,
// because `second` is physically underneath it on the stack.

// ---------------------------------------------------------------------------
// You do not have to take my word for it: the engine will print the stack
// ---------------------------------------------------------------------------
//
// Creating an Error captures the current stack. We never throw this one --
// we just read it. (Unit 3.4 covers Error properly; here it's a probe.)

function inspectStackHere(): void {
  const snapshot = new Error("just a probe, not a real failure");

  // .stack is `string | undefined` -- it is not in the ECMAScript spec proper,
  // it's a de-facto standard. strictNullChecks makes us acknowledge that.
  const lines = (snapshot.stack ?? "").split("\n");

  console.log("\n--- the real stack, as V8 sees it, from inside deep() ---");
  for (const line of lines.slice(0, 6)) {
    console.log(line);
  }
}

function deep(): void {
  inspectStackHere();
}
function middle(): void {
  deep();
}
function shallow(): void {
  middle();
}

shallow();

// Top line is the innermost call; each line below is its caller. That listing
// IS the call stack -- the same pile the push/pop trace above simulated.
//
// This is also why a stack trace is useful and why an ASYNC stack trace is
// often useless: by the time a callback runs, the stack that scheduled it has
// already been popped and discarded. Unit 4.1.

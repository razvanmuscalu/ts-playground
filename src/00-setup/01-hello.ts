// Run me:  npx tsx src/00-setup/01-hello.ts
//
// Unit 0.1 -- the one fact about TypeScript that everything else depends on.

const message: string = "Arc 0: the runner works.";
console.log(message);

// ---------------------------------------------------------------------------
// TypeScript has NO runtime presence.
// ---------------------------------------------------------------------------
//
// `message` is annotated `: string` above. Now look at what Node actually
// executes. tsx strips every type annotation and hands Node plain JavaScript:
//
//     const message = "Arc 0: the runner works.";
//     console.log(message);
//
// That's it. The `: string` is gone. It never existed at run time.

console.log("typeof message at runtime:", typeof message);

// The same is true of interfaces. This describes a shape at compile time:

interface User {
  id: number;
  name: string;
}

const user: User = { id: 1, name: "Razvan" };
console.log("user:", user);

// ...but `User` is not a value. You cannot write:
//
//     if (user instanceof User)     // User is a type, not a value
//     console.log(User)             // ReferenceError
//
// Types describe your program. They do not participate in it.
//
// The practical consequence, which will matter a lot in Arc 4: TypeScript
// cannot check anything that only becomes knowable at run time. A JSON
// response from a server, a value parsed from a file, user input -- TS will
// happily believe whatever you tell it those are. Unit 5.2 deals with that.

// ---------------------------------------------------------------------------
// Proof that types are erased, not enforced:
// ---------------------------------------------------------------------------

const definitelyANumber = JSON.parse('"actually a string"') as number;

console.log("declared as number, actually:", typeof definitelyANumber);
//                                            ^ prints "string"
//
// `as` is an assertion, not a conversion. We told TypeScript to stop arguing,
// and it did. No error at compile time, no error at run time, wrong answer.

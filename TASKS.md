# JS & TS from the ground up

A worked-example curriculum. Not a tutorial to read — a set of small, runnable
files that get written, executed, and explained one at a time.

## How this works

- **Claude writes the code.** Every example is a small, heavily-commented `.ts`
  file. Nothing to implement.
- **Straight walkthrough.** Claude writes the file, runs it, shows the output,
  and explains it top to bottom. Ask follow-ups wherever you want more depth.
- **One unit per session-chunk.** A unit is a directory of 3–6 tiny files, each
  isolating exactly one idea.
- **TypeScript is woven in, never bolted on.** Each JS concept is paired with the
  TS feature that exists *because* of it — so types always have a motivating
  problem attached.

## Running

```
npx tsx src/01-foundations/02-primitives/01-copying.ts
```

Node + `tsx`. No build step, no bundler, no browser.

## Ordering principle

Async is the destination. The ordering is driven by **dependency**, not by topic
tidiness. Two deliberate, non-standard choices:

1. **Closures come before anything async.** A promise is an object holding *your
   function* for later. Without closures, async is memorised syntax.
2. **Errors and the event loop come *before* promises.** Most curricula teach
   promises first, which is why people end up able to write `await` but unable to
   debug it.

---

## Arc 0 — Setup

- [x] **0.1 Project bootstrap** — done (`src/00-setup/`)
  `package.json`, `tsconfig.json`, `tsx`, strict mode on.
  Minimal ESM `import`/`export` — just enough to run files. Modules are revisited
  properly in 4.0.
  *TS: what `strict` actually turns on, and why every flag is on from day one.*

---

## Arc 1 — Foundations: what a value is

- [x] **1.1 The runtime mental model** — done (`src/01-foundations/01-runtime-model/`)
  - Engine, call stack, heap, single thread
  - Watching the call stack grow and unwind
  - Stack overflow, on purpose
  - What "blocking" means, demonstrated with a busy loop
  *Everything later — `this`, closures, the event loop — is a footnote to this
  picture. Established before it's needed.*

- [x] **1.2 Primitives vs objects** — done (`src/01-foundations/02-primitives/`)
  - The seven primitives; everything else is an object
  - Copy-by-value vs copy-by-reference
  - Why `[1,2] === [1,2]` is `false`
  - Mutation through a shared reference
  - `const` protects the binding, not the value
  *TS: structural ("duck") typing — why TS compares shape, not identity.*

- [x] **1.3 Coercion and the footguns** — done (`src/01-foundations/03-coercion/`)
  - `==` vs `===`, and the coercion table nobody memorises
  - Truthy/falsy: the exact falsy list
  - `null` vs `undefined` — two kinds of nothing, and when each shows up
  - `NaN`, `typeof null`, `0.1 + 0.2`
  - `String()`/`Number()`/`Boolean()` vs implicit coercion
  *TS: `strictNullChecks`, literal types, and which of these TS catches vs
  silently permits.*

- [x] **1.4 Objects and arrays in practice** — done (`src/01-foundations/04-objects-arrays/`)
  - Literals, dot vs bracket access, dynamic keys
  - Spread and rest
  - Destructuring: defaults, renaming, nested, in parameters
  - Shallow vs deep copy — where spread stops helping
  - Optional chaining `?.` and nullish coalescing `??` (vs `||`)
  *TS: `interface` vs `type`, optional and `readonly` properties, index
  signatures, `as const`.*

---

## Arc 2 — Functions: the real prerequisite for async

- [x] **2.1 Functions as values** — done (`src/02-functions/01-functions-as-values/`)
  - Declaration vs expression vs arrow — three things, not one
  - Passing functions as arguments (callbacks)
  - Returning functions
  - Default, rest, and the shape of a call
  *TS: typing function parameters and return values, function type aliases.*

- [x] **2.2 Scope, hoisting, TDZ** — done (`src/02-functions/02-scope-hoisting/`)
  - Block vs function scope
  - `var` vs `let` vs `const`, and what hoisting actually does
  - The temporal dead zone
  - Shadowing
  *Prerequisite for closures. Short but load-bearing.*

- [x] **2.3 Closures** ⭐ — done (`src/02-functions/03-closures/`)
  - What a closure is, mechanically (the stack/heap picture from 1.1)
  - Counters and private state without classes
  - The classic `var`-in-a-loop trap, and why `let` fixes it
  - Practical uses: memoisation, once(), partial application
  - How closures leak memory
  *The single highest-leverage concept in JS. Every later async unit depends on
  it.*
  *TS: generics introduced here — a function whose type depends on its input.*

- [x] **2.4 `this`** — done (`src/02-functions/04-this/`)
  - `this` is determined by the **call site**, not the definition
  - The four rules: default, implicit, explicit, `new`
  - Losing `this` by extracting a method — the bug you'll hit in real code
  - Arrow functions have no `this` (lexical capture)
  - `call` / `apply` / `bind`
  *TS: typing `this`, and the `this` parameter.*

- [x] **2.5 Prototypes and classes** *(practical depth only)* — done (`src/02-functions/05-classes/`)
  - The prototype chain, briefly — enough to read library code
  - `class` as sugar over it
  - `#private` fields, getters/setters, `static`
  - `instanceof` and why it's fragile
  - Subclassing `Error` — needed for Arc 3
  *Skipped deliberately: `Object.create`, property descriptors, mixins, manual
  prototype surgery.*
  *TS: access modifiers, `abstract`, `implements`.*

---

## Arc 3 — Iteration and failure

- [x] **3.1 Array methods** — done (`src/03-iteration/01-array-methods/`)
  - `map` / `filter` / `reduce` — and when `reduce` is the wrong tool
  - `find` / `some` / `every` / `flatMap` / `includes`
  - `sort` mutates, and the comparator gotcha
  - Chaining, and the cost of chaining
  *Direct application of 2.1 and 2.3.*
  *TS: how inference flows through a chain; `readonly` arrays and tuples.*

- [x] **3.2 Iteration protocols** — done (`src/03-iteration/02-iteration-protocols/`)
  - `for...of` vs `for...in` vs `forEach` — three different things
  - The iterable and iterator protocols
  - Writing a custom iterable
  - `Map`, `Set`, and when to reach for them over objects/arrays
  *`for await...of` in Arc 4 is just this plus promises.*

- [x] **3.3 Generators** — done (`src/03-iteration/03-generators/`)
  - `function*`, `yield`, and pausable functions
  - Two-way communication: passing values back into `yield`
  - Infinite and lazy sequences
  - **Why this matters:** `async`/`await` is a generator plus a scheduler
  *Optional in principle, but it's what makes `await` stop being magic.*

- [x] **3.4 Errors** ⭐ — done (`src/03-iteration/04-errors/`)
  - `throw` / `try` / `catch` / `finally`, and what `finally` guarantees
  - The `Error` object: `message`, `stack`, `cause`
  - Custom error classes (uses 2.5)
  - `catch (e: unknown)` — why TS refuses to type it, and how to narrow it
  - Throwing vs returning a result — a design decision, not a rule
  *Must land before async. Async error handling is where people get burned, and
  you can't learn it while also learning what an error is.*

---

## Arc 4 — Async: the destination

- [x] **4.0 Modules, properly** — done (`src/04-async/00-modules/`)
  - ESM vs CommonJS, and why the split still hurts
  - Named vs default exports; circular imports
  - Side effects at import time
  - Dynamic `import()` — the first genuinely async thing
  *TS: module resolution, `import type`, why `.js` extensions show up in ESM
  TypeScript.*

- [x] **4.1 The event loop** ⭐ — done (`src/04-async/01-event-loop/`)
  - Call stack → task queue → microtask queue
  - `setTimeout(fn, 0)` does not mean "now"
  - Microtasks starve macrotasks — demonstrated
  - Predicting output order across sync / `.then()` / `setTimeout`
  - Node specifics: `process.nextTick`, `setImmediate`
  *Taught **before** promises, so promises arrive as an explanation rather than
  magic.*

- [x] **4.2 Callbacks** — done (`src/04-async/02-callbacks/`)
  - Node's error-first convention
  - Nesting, a.k.a. callback hell
  - Inversion of control: you handed someone else your function
  - Errors that `try/catch` cannot catch
  *Short stop. Exists to motivate why promises were invented.*

- [x] **4.3 Promises** ⭐ — done (`src/04-async/03-promises/`)
  - A promise is a state machine: pending → fulfilled / rejected, once
  - `.then` / `.catch` / `.finally`
  - Chaining vs nesting; what returning a value vs a promise does
  - How rejections propagate, and where they stop
  - Unhandled rejections
  - Constructing one with `new Promise`; promisifying a callback API
  *Learned as objects with rules — deliberately without `await`.*
  *TS: `Promise<T>`, and how inference flows through a chain.*

- [x] **4.4 Combinators** — done (`src/04-async/04-combinators/`)
  - `Promise.all` — and its fail-fast behaviour
  - `Promise.allSettled` — when partial failure is acceptable
  - `Promise.race` — timeouts
  - `Promise.any` — first success
  - Building `Promise.all` from scratch, to see there's no magic
  *TS: how `Promise.all` types a heterogeneous tuple.*

- [x] **4.5 `async` / `await`** ⭐ — done (`src/04-async/05-async-await/`)
  - What `await` actually does (callback to 3.3)
  - An `async` function always returns a promise
  - `try`/`catch` around `await`
  - **Sequential vs parallel** — the single most common production mistake
  - `await` inside loops; `for await...of`
  - Top-level `await`
  - Mixing `await` with `.then()` — and why not to
  *Introduced only once 4.3 is solid. It's sugar, and it should feel like sugar.*
  *TS: `Awaited<T>`, typing async functions, why `catch` is still `unknown`.*

- [x] **4.6 Async in the real world** — done (`src/04-async/06-real-world/`)
  - Cancellation with `AbortController`
  - Timeouts that actually stop work
  - Retry with exponential backoff
  - Limiting concurrency (a pool / semaphore)
  - Race conditions and stale responses — the out-of-order-results bug
  - Async iterators and streaming
  - Cleanup that survives failure
  *Where Arc 2's closures and Arc 3's errors finally pay off.*

---

## Arc 5 — TypeScript's own territory *(optional, after Arc 4)*

Concepts with no JavaScript counterpart. Only worth doing once the JS underneath
is solid.

- [ ] **5.1 Narrowing** — control-flow analysis, `typeof`/`in`/`instanceof`
  guards, user-defined type predicates, discriminated unions, exhaustiveness with
  `never`
- [ ] **5.2 `unknown` / `any` / `never`** — the three that get confused, and
  parsing untrusted input safely
- [ ] **5.3 Generics in depth** — constraints, defaults, inference sites, when a
  generic is actively wrong
- [ ] **5.4 Type-level programming** — conditional types, `infer`, mapped types,
  template literal types
- [ ] **5.5 Utility types** — `Partial`, `Pick`, `Omit`, `Record`, `Awaited`,
  `ReturnType`, and writing your own

---

## Progress

Arcs 0-4 complete. Next up: **Arc 5 — TypeScript's own territory**, starting
with **5.1 Narrowing** (optional).

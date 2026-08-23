# Callbacks — what you actually need

Unit 4.2 is a short stop. The two `.ts` files show the mechanics in detail;
this is the part worth keeping.

## Do you write this code? Mostly no.

New TypeScript is `async`/`await` over promises. You will never *write* an
error-first callback. Where callbacks still turn up:

- **Older Node code you have to read** — `fs.readFile(path, (err, data) => …)`.
  The modern equivalent is `import { readFile } from "node:fs/promises"`.
- **Event handlers** — `addEventListener`, `onClick`, `emitter.on("data", …)`.
  These are not going anywhere: they fire many times, and a promise settles
  once, so it does not fit.
- **Array methods** — `map` / `filter` / `sort` take callbacks too, but they
  are called *synchronously*, so none of the problems below apply.

## Why promises exist

When you pass a function to something that calls it back later, you lose four
things you normally get for free:

| Normally | With an async callback |
|---|---|
| `return` gives the value to your caller | the value arrives as an *argument*, later |
| `throw` unwinds to a `catch` | there is no stack left to unwind to |
| `try/catch` guards the work | it guards the *registration*, not the call |
| the function runs exactly once | the API decides — twice, or never |

A promise gives you back an **object you hold**, so the value and the error
have somewhere to go. That is the whole invention.

## Recognise the shape

```ts
readUser("u1", (err, user) => {
  if (err) return;   // error first; null when it worked
  //  …
});
```

When you meet one, don't nest it — wrap it: `util.promisify(fn)` turns an
error-first function into one that returns a promise, and you are back on
`await`.

## The one that still bites you with async/await

```ts
try {
  setTimeout(() => { throw new Error("boom"); }, 0);
} catch {
  // never runs -- the try was over before the callback fired
}
```

`try/catch` guards a stretch of *stack*. Anything that runs later runs on a
different stack, so the `catch` is no longer there. Same reason a promise you
forget to `await` can crash the process straight past a `try/catch` that looks
like it covers it (4.5).

## The takeaway, stated carefully

Not *"return errors as values instead of throwing"* — that is a separate design
decision (3.4), and one you make deliberately.

What actually happened: callbacks were **forced** to pass errors as values,
because throwing across the event loop cannot work. Promises **undid** that.
`await` re-throws a rejection into your function, so `try/catch` works again:

```ts
try {
  const user = await readUser("u1");   // throws if it rejects
} catch (err) { … }
```

So the arc is: `throw` works → callbacks break it → promises give it back.

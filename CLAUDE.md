# Working on this repo

See `TASKS.md` for the curriculum and progress. This file is about *how* to
write the units, not what's in them.

## The goal

Come out able to **read and write ordinary, vanilla TypeScript** and
**understand how JavaScript actually works underneath**. Being fluent with
types, interfaces and classes counts. Being able to write clever, "magicy" TS
does not — that is explicitly not the target.

## Depth calibration

Depth is reserved for **core mechanisms** — the things you cannot reason about
running code without:

- the runtime model: call stack, heap, single thread (1.1)
- values: primitives vs references (1.2)
- closures (2.3), `this` and the call site (2.4)
- errors (3.4), the event loop (4.1), promises as state machines (4.3),
  sequential vs parallel `await` (4.5)

Everything else stays **high-level**: enough to recognise it in real code and
know what it is called, then move on.

## Keep it short

- Mention edge cases, gotchas and syntactic sugar in **one line**, or leave
  them out. Do not build a section around them.
- No exhaustive tables, no numeric trivia, no engine internals.
- If something is a "nice to be aware of" rather than a "must understand to
  predict what this code does", it is a footnote at most.
- Prefer one clear example over three variations of the same idea.

Rationale, in his words: *the deeper I go into syntactic sugar or nitpicks, the
less I remember the core concepts.* Depth on peripheral detail actively costs
retention of the central material — so cutting is a feature, not a compromise.

## Modern TS filter

Before writing a section, ask: **does he write this, or only read it?**

- **Write** — lead with it, show it, it's the point of the unit.
- **Read only** — name it in one line so it isn't mysterious when it turns up in
  someone else's code, then move on. No section, no example.
- **Neither** — cut it.

Legacy mechanics are recognition-only by default: `var` semantics, sloppy mode,
`call`/`apply`, `arguments`, prototype surgery, pre-ESM module patterns.
Historical "why it's like this" is a clause, not a paragraph.

Some material is **diagnostic** — you need it to recognise a failure, not to
produce code (the four `this` rules are the type case). That's legitimate, but
say so explicitly, and keep it after the thing he'll actually type.

His words, after 2.4: *just tell me what i must know for modern TS, rather than
everything since 1995.*

## Size budget

This is a hard budget, not a target. Overshooting it is the failure mode this
file exists to prevent.

- **A unit is ~150 lines total.** Two files of 50–70 lines. Three only if the
  unit is starred (⭐) in `TASKS.md`, and still under ~200 lines total.
- Units `TASKS.md` calls short, or that exist as a prerequisite for a later
  unit (2.2 for closures, 4.2 for promises), get **two files and nothing more**.
- **Max 3–4 numbered sections per file.** A fifth section is the signal that
  peripheral material has crept in — cut it, don't renumber.
- Every bullet in a `TASKS.md` unit does *not* need its own section. The
  bullets are scope, not a checklist to exhaust.

If a unit wants to be longer, that is evidence it is covering something
peripheral, not evidence it needs more room.

## Format

- Small runnable `.ts` files, heavily commented, run with `npx tsx <path>`.
- Comments carry the teaching; the walkthrough afterwards stays brief.
- Forward-reference rather than pre-empt ("2.3 explains why") — each unit does
  one job.
- `npx tsc --noEmit` must stay clean.

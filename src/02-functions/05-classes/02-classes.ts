// Run me:  npx tsx src/02-functions/05-classes/02-classes.ts
//
// Unit 2.5, second half: the class syntax you will actually type, plus the
// TS-only keywords that come with it. Section 3 is the one Arc 3 needs.

console.log("--- 1. the parts of a class you'll write ---\n");

class Account {
  static readonly currency = "GBP"; // `static` -> on the class, not on instances
  readonly id: string; // TS-only: assignable in the constructor, frozen after
  private balance: number; // TS-only: erased at runtime, see below
  #pin: string; // real private: enforced by the runtime

  constructor(id: string, opening: number, pin: string) {
    this.id = id;
    this.balance = opening;
    this.#pin = pin;
  }

  deposit(amount: number): void {
    this.balance += amount;
  }

  // A getter is called like a property -- `acc.summary`, no parentheses. Good
  // for derived values; keep them cheap, since they look free at the call site.
  get summary(): string {
    return `${this.id}: ${this.balance} ${Account.currency}`;
  }
}

const acc = new Account("ACC-1", 100, "0000");
acc.deposit(50);
console.log("  ", acc.summary);

// TS blocks `acc.balance`, but it is an ordinary property at runtime, so a cast
// reaches it. `#pin` isn't a property at all -- nothing outside the class body
// can address it, which is why only two names show up here:
console.log("   balance, via a cast:", (acc as unknown as Record<string, number>)["balance"]);
console.log("   own properties:     ", Object.keys(acc).join(", "));

//    Use `#` when the boundary must hold at runtime, `private` when you only
//    want the compiler to stop you. And there is a shorthand for the
//    declare-then-assign boilerplate above -- parameter properties:
//    `constructor(readonly id: string, private balance: number) {}` declares
//    both fields and assigns them. TS-only, and very common in real code.

console.log("\n--- 2. implements and abstract ---\n");

// `implements` is a check, not a link: it asserts the class has the interface's
// shape, and changes nothing at runtime. `abstract` marks a base that cannot be
// instantiated and can demand members from its subclasses.
interface Formatter {
  format(value: number): string;
}

abstract class BaseFormatter implements Formatter {
  abstract format(value: number): string; // no body; subclasses must supply one

  formatAll(values: number[]): string {
    return values.map((v) => this.format(v)).join(", ");
  }
}

class Currency extends BaseFormatter {
  override format(value: number): string {
    return `£${value.toFixed(2)}`;
  }
}

// `new BaseFormatter()` is a compile error -- only concrete subclasses run.
console.log("  ", new Currency().formatAll([1, 2.5]));

console.log("\n--- 3. subclassing Error (Arc 3 needs this) ---\n");

class NotFoundError extends Error {
  constructor(
    readonly resource: string,
    options?: ErrorOptions,
  ) {
    super(`${resource} not found`, options); // sets .message and .cause
    this.name = "NotFoundError"; // otherwise it prints as a plain "Error"
  }
}

try {
  try {
    throw new Error("connection refused");
  } catch (cause) {
    // `cause` keeps the original error attached instead of discarding it.
    throw new NotFoundError("user 42", { cause });
  }
} catch (error) {
  // Why `unknown`: anything can be thrown, so TS refuses to assume. Narrowing
  // it -- and the instanceof caveat from 01-prototypes.ts -- is unit 3.4.
  if (error instanceof NotFoundError) {
    console.log("  ", error.name, "|", error.message, "|", error.resource);
    console.log("   caused by:", (error.cause as Error).message);
  }
}

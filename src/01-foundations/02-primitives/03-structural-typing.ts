// Run me:  npx tsx src/01-foundations/02-primitives/03-structural-typing.ts
//
// The TS half of this unit. At RUNTIME, `===` on objects compares identity
// (same arrow). In the TYPE SYSTEM, TypeScript does the opposite: it compares
// SHAPE, and ignores identity entirely.
//
// That is "structural typing", a.k.a. duck typing: if it has the members the
// type asks for, it IS that type. Java/C# are nominal -- there you must declare
// `implements Point`. Here, declarations are irrelevant.

type Point = { x: number; y: number };

function length(p: Point): number {
  return Math.round(Math.hypot(p.x, p.y) * 100) / 100;
}

// 1. Never mentions Point. Still assignable -- the shape matches.
const fromLiteral = { x: 3, y: 4 };
console.log("1. object literal:", length(fromLiteral));

// 2. A class that never heard of Point. Also fine.
class Vector {
  constructor(public x: number, public y: number) {}
}
console.log("2. unrelated class:", length(new Vector(6, 8)));

// 3. Extra properties are fine -- Point asks for x and y, not ONLY x and y.
const labelled = { x: 5, y: 12, label: "hypotenuse" };
console.log("3. extra props:   ", length(labelled));

// ...with one exception. A FRESH object literal passed directly gets "excess
// property checking", a deliberate special case to catch typos:
// @ts-expect-error -- 'label' does not exist in type 'Point'
console.log("4. inline literal:", length({ x: 5, y: 12, label: "typo-catcher" }));
//    Assigning it to a variable first (case 3) removes the freshness and the
//    check. The type rule never changed; only the typo heuristic applies.

console.log("\n--- when shape-matching is too permissive ---\n");

type UserId = string;
type OrderId = string;

function loadUser(id: UserId) { return `user:${id}`; }

const orderId: OrderId = "ord_99";
console.log("5. wrong id accepted:", loadUser(orderId));
//    UserId and OrderId are both `string`, so they are the SAME type. The
//    names are documentation, nothing more.

// The fix is "branding": add a phantom property that exists only in the type
// system, so the shapes genuinely differ.
type Branded<T, B extends string> = T & { readonly __brand: B };
type SafeUserId = Branded<string, "UserId">;
type SafeOrderId = Branded<string, "OrderId">;

const safeOrder = "ord_99" as SafeOrderId;   // a cast marks the trust boundary
function loadUserSafely(id: SafeUserId) { return `user:${id}`; }

// @ts-expect-error -- Type 'SafeOrderId' is not assignable to 'SafeUserId'
loadUserSafely(safeOrder);
console.log("6. branded ids: mixing them is now a compile error");

// Nothing above survives to runtime -- `safeOrder` is just the string
// "ord_99". Structural typing is a compile-time discipline layered over a
// language whose values only ever know their own shape.
console.log("   at runtime it is just:", typeof safeOrder, JSON.stringify(safeOrder));

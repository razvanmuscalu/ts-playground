// The other half. Node starts at cycle-a, sees it needs cycle-b, and evaluates
// b FIRST -- while a's body has not run yet. So a's exports exist as bindings
// but are still in the temporal dead zone (2.2).
import { aLabel } from "./cycle-a.js";

export const bLabel = "B";

try {
  console.log("  [b] aLabel at module top level:", aLabel);
} catch (err) {
  console.log("  [b] reading aLabel threw:", (err as Error).message);
}

// The fix, and why most cycles never bite: read the import INSIDE a function.
// By the time anyone calls this, both modules have finished evaluating.
export function bDescribe(): string {
  return `b, which can now see aLabel = ${aLabel}`;
}

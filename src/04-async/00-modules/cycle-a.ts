// Half of a circular import: a imports b, b imports a. Support file for
// 02-dynamic-and-cycles.ts.
import { bLabel } from "./cycle-b.js";

export const aLabel = "A";

// By the time a's body runs, b has finished evaluating, so this is fine.
console.log("  [a] body runs, and can see bLabel =", bLabel);

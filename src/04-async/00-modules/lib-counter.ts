// A support module for 01-shapes.ts. Nothing here runs on its own.

// This line is a SIDE EFFECT AT IMPORT TIME: it runs when this module is first
// imported, before the importer's own code. Modules are evaluated once and
// cached, so it prints exactly once no matter how many files import it.
console.log("  [lib-counter body evaluated]");

// A named export declared with `let`. Exports are LIVE BINDINGS, not copies:
// the importer sees a window onto this variable, not a snapshot of its value.
export let count = 0;

export function bump(): number {
  count += 1;
  return count;
}

// At most one default export per module. The importer picks the name.
export default { name: "counter", bump };

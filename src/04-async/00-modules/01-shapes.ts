// Run me:  npx tsx src/04-async/00-modules/01-shapes.ts
//
// Unit 4.0, file 1. What an import actually does. Unit 0.1 covered the syntax
// you need to run these files; this is the behaviour underneath it.

import counter, { bump, count } from "./lib-counter.js";
import type { Person } from "../../00-setup/03-greet.js";

console.log("--- 1. imports run before your code ---\n");

// The "[lib-counter body evaluated]" line above printed BEFORE this one.
// `import` is not a statement that runs in place: the engine parses the whole
// file, builds the dependency graph, evaluates every dependency, and only then
// runs this module's body. That is why imports cannot be conditional.
console.log("  01-shapes body starts here");

console.log("\n--- 2. named vs default ---\n");

// Named exports are matched by name, so they are spell-checked, renameable
// (`import { bump as increment }`), and tree-shakeable. Default exports are
// matched by position -- the importer invents the name, so two files can call
// the same thing different things. Prefer named; default is for the "this
// module is one thing" case (a React component, a config object).
console.log("  default export:", counter.name);
console.log("  named export bump() ->", bump());

console.log("\n--- 3. exports are live bindings, not copies ---\n");

// `count` was 0 when we imported it, and bump() has since changed it. If
// importing copied the value, this would still print 0.
console.log("  count after one bump():", count); // 1
bump();
console.log("  count after another  :", count); // 2

// You cannot assign to it from here -- the binding is read-only on the import
// side. Mutation lives with the module that owns the state:
//    count = 99   // TS: Cannot assign to 'count' because it is an import

console.log("\n--- 4. two things worth recognising ---\n");

// (a) `import type`. Person is an interface, so it does not exist at run time.
//     `import type` says so, and the line is erased entirely instead of
//     becoming a real import. Our `verbatimModuleSyntax` makes this mandatory.
const person: Person = { name: "Razvan" };
console.log("  type-only import, erased at run time:", person.name);

// (b) The `.js` extension on a `.ts` file, above. TS never rewrites import
//     paths, so you write the path as it will exist after compilation.
//
// And the split you will hit in someone else's code: CommonJS -- `require()`
// and `module.exports`, synchronous, Node's original system, still everywhere
// in older libraries and config files (`.cjs`). ESM is the standard one, is
// statically analysable, and is what everything above is. They interoperate
// badly enough that "ERR_REQUIRE_ESM" is a rite of passage. You write ESM.

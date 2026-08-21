// Run me:  npx tsx src/00-setup/04-modules.ts
//
// The minimum ESM you need to run multi-file examples. Unit 4.0 goes deeper --
// circular imports, dynamic import(), ESM vs CommonJS.

// -- Note the ".js" extension on a ".ts" file. --------------------------------
//
// The file on disk is 03-greet.ts. We import "./03-greet.js". This is correct,
// and it is the thing about TypeScript that most reliably makes people think
// they've misconfigured something.
//
// The reason: TypeScript never rewrites your import paths. Whatever string you
// write is the string that ends up in the emitted JavaScript -- and by then,
// 03-greet.ts has become 03-greet.js. So you write the path as it will exist
// at run time, not as it exists in your editor.
//
// Node's ESM loader requires the extension. No guessing, no trying "./x.js"
// then "./x/index.js" the way CommonJS did.

import farewell, { greet, VERSION } from "./03-greet.js";

// -- `import type` ------------------------------------------------------------
//
// Person is an interface -- it evaporates at compile time. `import type` says
// so explicitly, which means this line is erased entirely rather than becoming
// a real `import` of a module we don't otherwise need at run time.
//
// Our `verbatimModuleSyntax: true` setting makes this mandatory rather than
// optional: TS will not silently figure out which imports are type-only.

import type { Person } from "./03-greet.js";

const person: Person = { name: "Razvan" };

console.log(greet(person));
console.log(farewell(person)); // default export -- we chose the name "farewell"
console.log("VERSION:", VERSION);

// Importing again does NOT re-run the module body. Note that the
// "[03-greet.ts module body evaluated]" line above printed exactly once,
// before any of this -- imports are hoisted and resolved before the importing
// module's own code starts.
import { greet as greetAgain } from "./03-greet.js";
console.log(greetAgain({ name: "same module instance" }));

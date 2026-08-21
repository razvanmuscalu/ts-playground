// A module that exports things. Nothing here runs on its own -- it exists to
// be imported by 04-modules.ts.
//
// Every .ts file with an `import` or `export` is a MODULE: it has its own
// scope, and its top-level `const`s are private unless exported. A file with
// neither is a SCRIPT, and its top-level names leak into the global scope.
// That distinction is why you sometimes see a bare `export {}` in a file --
// it's forcing module-hood.

export interface Person {
  name: string;
}

// A named export.
export function greet(person: Person): string {
  return `hello, ${person.name}`;
}

// Also a named export. Exports are live bindings, not copies -- if this module
// reassigned VERSION later, importers would see the new value. Unit 4.0.
export const VERSION = "0.1.0";

// Not exported: private to this module. 04-modules.ts cannot see it.
const internalSecret = "you can't import me";

// A default export -- at most one per module. The importer chooses its name.
export default function farewell(person: Person): string {
  return `bye, ${person.name} (from a module that also hides "${internalSecret}")`;
}

// This line runs ONCE, the first time any file imports this module -- not once
// per import. Module bodies are evaluated exactly once and then cached.
console.log("  [03-greet.ts module body evaluated]");

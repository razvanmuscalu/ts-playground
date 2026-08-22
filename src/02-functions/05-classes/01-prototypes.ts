// Run me:  npx tsx src/02-functions/05-classes/01-prototypes.ts
//
// Unit 2.5, first half. You will write `class`, not prototypes -- but `class`
// is a thin skin over the prototype chain, and the chain is what explains where
// methods actually live and why `instanceof` sometimes lies. This file is the
// mechanism; 02-classes.ts is the syntax you'll type.

console.log("--- 1. objects delegate lookups to another object ---\n");

const nums = [1, 2, 3];

// `nums.map` works, but `map` is not a property OF nums -- it is on the object
// nums delegates to:
console.log("   own property on the array?", Object.hasOwn(nums, "map"));
console.log("   own property on the proto?", Object.hasOwn(Array.prototype, "map"));

//    Every object has a hidden link to another object -- its prototype. A
//    property miss follows that link, and keeps following, until it hits null.
//    That path is the prototype chain; for nums it is Array.prototype, then
//    Object.prototype, then null:
console.log("   nums -> Array.prototype:", Object.getPrototypeOf(nums) === Array.prototype);

//    That's the whole model: objects delegate to objects. Relinking by hand
//    (`Object.create`, `Object.setPrototypeOf`) is legacy -- recognise it,
//    don't write it.

console.log("\n--- 2. a class builds exactly that ---\n");

class Animal {
  name: string;

  constructor(name: string) {
    this.name = name;
  }

  speak(): string {
    return `${this.name} makes a sound`;
  }
}

const cat = new Animal("Tom");
const cow = new Animal("Bess");

console.log("  ", cat.speak());
console.log("   instance's prototype is Animal.prototype:", Object.getPrototypeOf(cat) === Animal.prototype);
console.log("   both instances share ONE speak function:  ", cat.speak === cow.speak);

//    Fields (`name`) are copied onto each instance. Methods are not -- they sit
//    once on `Animal.prototype`, found by delegation. That is the difference
//    from 2.3's closure-based objects, where each object got its own copy of
//    every function.

console.log("\n--- 3. extends makes the chain one link longer ---\n");

class Dog extends Animal {
  // `override` is required by the noImplicitOverride flag: rename Animal.speak
  // and this breaks loudly instead of silently orphaning.
  override speak(): string {
    // `super.speak` = "start the lookup one link further up".
    return `${super.speak()} -- specifically, a bark`;
  }
}

const rex = new Dog("Rex");
console.log("  ", rex.speak());

//    `rex.name` is found on rex, `rex.speak` on Dog.prototype, `super.speak` on
//    Animal.prototype, `rex.toString` on Object.prototype. One mechanism.

console.log("\n--- 4. instanceof walks that chain -- and that's its weakness ---\n");

console.log("   rex instanceof Dog:   ", rex instanceof Dog);
console.log("   rex instanceof Animal:", rex instanceof Animal);

// It asks a runtime identity question: "is THIS Dog.prototype anywhere in your
// chain?" -- which is not the same question TypeScript asks.
const lookalike = { name: "Ghost", speak: () => "boo" };
const asAnimal: Animal = lookalike; // TS: fine, the shape matches (1.2)
console.log("   structurally an Animal, but instanceof Animal:", asAnimal instanceof Animal);

//    Same failure in real code: an object from another realm (a worker, a `vm`
//    context) or from a second copy of a library in node_modules has its own
//    identical-looking Dog.prototype, and fails the check. 3.4 meets this again
//    as `err instanceof MyError`.

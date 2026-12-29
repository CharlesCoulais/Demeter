import assert from "node:assert/strict";
import { Demeter }from "../src/index.js";

const tests = [];

function test(name, fn) {
  tests.push([name, fn]);
}

function computed(
  dependencies,
  value = (_, [v]) => v
) {
  return { dependencies, value };
}

// 1. Dépendance simple entre deux states

test("Dépendance simple entre deux states", () => {
  const user = Demeter.createState({
    firstName: "Ada"
  });

  const greeting = Demeter.createState({
    value: computed(
      [user.firstName$],
      (_, [name]) => `Bonjour ${name}`
    )
  });

  assert.equal(greeting.value, "Bonjour Ada");
});

// 2. Chaîne entre trois states

test("Chaîne entre trois states", () => {
  const a = Demeter.createState({
    value: 10
  });

  const b = Demeter.createState({
    value: computed(
      [a.value$],
      (_, [v]) => v + 5
    )
  });

  const c = Demeter.createState({
    value: computed(
      [b.value$],
      (_, [v]) => v * 2
    )
  });

  assert.equal(a.value, 10);
  assert.equal(b.value, 15);
  assert.equal(c.value, 30);
});

// 3. Plusieurs dépendances externes

test("Plusieurs dépendances externes", () => {
  const a = Demeter.createState({
    first: 10
  });

  const b = Demeter.createState({
    second: 20
  });

  const c = Demeter.createState({
    result: computed(
      [a.first$, b.second$],
      (_, [x, y]) => x + y
    )
  });

  assert.equal(c.result, 30);
});

// 4. Chemins inter-states convergents

test("Chemins inter-states convergents", () => {
  const source = Demeter.createState({
    value: 10
  });

  const a = Demeter.createState({
    value: computed(
      [source.value$],
      (_, [v]) => v + 1
    )
  });

  const b = Demeter.createState({
    value: computed(
      [source.value$],
      (_, [v]) => v + 2
    )
  });

  const c = Demeter.createState({
    result: computed(
      [a.value$, b.value$],
      (_, [x, y]) => x + y
    )
  });

  assert.equal(a.value, 11);
  assert.equal(b.value, 12);
  assert.equal(c.result, 23);
});

// 5. Graphe complexe inter-states

test("Graphe complexe inter-states", () => {
  const sourceA = Demeter.createState({
    value: 2
  });

  const sourceB = Demeter.createState({
    value: 3
  });

  const a = Demeter.createState({
    value: computed(
      [sourceA.value$],
      (_, [v]) => v + 1
    )
  });

  const b = Demeter.createState({
    value: computed(
      [sourceB.value$],
      (_, [v]) => v + 2
    )
  });

  const c = Demeter.createState({
    value: computed(
      [a.value$, b.value$],
      (_, [x, y]) => x * y
    )
  });

  const d = Demeter.createState({
    value: computed(
      [c.value$, sourceA.value$],
      (_, [x, y]) => x + y
    )
  });

  assert.equal(a.value, 3);
  assert.equal(b.value, 5);
  assert.equal(c.value, 15);
  assert.equal(d.value, 17);
});

// 6. Réutilisation d'une dépendance externe

test("Réutilisation d'une dépendance externe", () => {
  const source = Demeter.createState({
    value: 5
  });

  const a = Demeter.createState({
    value: computed(
      [source.value$],
      (_, [v]) => v + 1
    )
  });

  const b = Demeter.createState({
    value: computed(
      [source.value$, a.value$],
      (_, [x, y]) => x + y
    )
  });

  const c = Demeter.createState({
    value: computed(
      [source.value$, b.value$],
      (_, [x, y]) => x * y
    )
  });

  assert.equal(a.value, 6);
  assert.equal(b.value, 11);
  assert.equal(c.value, 55);
});

// 7. Mélange de dépendances internes et externes

test("Dépendances internes et externes", () => {
  const source = Demeter.createState({
    value: 4
  });

  const state = Demeter.createState({
    a: computed(
      [source.value$],
      (_, [v]) => v + 1
    ),

    b: computed(
      ["a", source.value$],
      (_, [a, v]) => a + v
    )
  });

  assert.equal(state.b, 9);
});

// Exécution des tests

let failed = 0;

for (const [name, fn] of tests) {
  try {
    await fn();

    console.log(`✓ ${name}`);

  } catch (error) {
    failed++;

    console.error(`✗ ${name}`);
    console.error(error);
  }
}

console.log(
  `${tests.length - failed}/${tests.length} tests réussis`
);

if (failed) {
  process.exitCode = 1;
}
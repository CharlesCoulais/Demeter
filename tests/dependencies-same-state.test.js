import assert from "node:assert/strict";
import { Demeter } from "../src/index.js";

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

function expectCycle(config) {
  assert.throws(
    () => Demeter.createState(config),
    error => !(error instanceof RangeError)
  );
}

// 1. Propriété sans dépendance

test("Propriété sans dépendance", () => {
  const state = Demeter.createState({
    a: 10
  });

  assert.equal(state.a, 10);
});

// 2. Dépendance simple

test("Dépendance simple", () => {
  const state = Demeter.createState({
    firstName: "Ada",

    greeting: computed(
      ["firstName"],
      (_, [name]) => `Bonjour ${name}`
    )
  });

  assert.equal(state.greeting, "Bonjour Ada");
});

// 3. Dépendance déclarée plus loin

test("Dépendance déclarée plus loin", () => {
  const state = Demeter.createState({
    greeting: computed(
      ["firstName"],
      (_, [name]) => `Bonjour ${name}`
    ),

    firstName: "Ada"
  });

  assert.equal(state.greeting, "Bonjour Ada");
});

// 4. Auto-dépendance

test("Auto-dépendance", () => {
  expectCycle({
    a: computed(["a"])
  });
});

// 5. Cycle entre deux propriétés

test("Cycle entre deux propriétés", () => {
  expectCycle({
    a: computed(["b"]),
    b: computed(["a"])
  });
});

// 6. Cycle entre trois propriétés

test("Cycle entre trois propriétés", () => {
  expectCycle({
    a: computed(["b"]),
    b: computed(["c"]),
    c: computed(["a"])
  });
});

// 7. Cycle dans une chaîne de cinq propriétés

test("Cycle dans une chaîne", () => {
  expectCycle({
    a: computed(["b"]),
    b: computed(["c"]),
    c: computed(["d"]),
    d: computed(["e"]),
    e: computed(["a"])
  });
});

// 8. Plusieurs cycles indépendants

test("Plusieurs cycles indépendants", () => {
  expectCycle({
    a: computed(["b"]),
    b: computed(["a"]),

    c: computed(["d"]),
    d: computed(["c"])
  });
});

// 9. Cycle dans une composante déconnectée

test("Cycle dans une composante déconnectée", () => {
  expectCycle({
    source: 10,

    valid: computed(["source"]),

    a: computed(["b"]),
    b: computed(["a"])
  });
});

// 10. Chemins convergents sans cycle

test("Chemins convergents", () => {
  const state = Demeter.createState({
    source: 10,

    first: computed(
      ["source"],
      (_, [v]) => v + 1
    ),

    second: computed(
      ["source"],
      (_, [v]) => v + 2
    ),

    result: computed(
      ["first", "second"],
      (_, [a, b]) => a + b
    )
  });

  assert.equal(state.result, 23);
});

// 11. Graphe complexe sans cycle

test("Graphe complexe sans cycle", () => {
  const state = Demeter.createState({
    source: 2,

    a: computed(
      ["source"],
      (_, [v]) => v + 1
    ),

    b: computed(
      ["source"],
      (_, [v]) => v + 2
    ),

    c: computed(
      ["a", "b"],
      (_, [a, b]) => a + b
    ),

    d: computed(
      ["a", "c"],
      (_, [a, c]) => a * c
    ),

    result: computed(
      ["b", "d"],
      (_, [b, d]) => b + d
    )
  });

  assert.equal(state.result, 25);
});

// 12. Graphe complexe avec cycle

test("Graphe complexe avec cycle", () => {
  expectCycle({
    source: 1,

    a: computed(
      ["source", "b"],
      (_, [s, b]) => s + b
    ),

    b: computed(["c"]),
    c: computed(["d"]),
    d: computed(["a"])
  });
});

// 13. Chaîne profonde sans cycle

test("Chaîne profonde sans cycle", () => {
  const config = {
    p0: 0
  };

  for (let i = 1; i < 100; i++) {
    config[`p${i}`] = computed(
      [`p${i - 1}`],
      (_, [v]) => v + 1
    );
  }

  const state = Demeter.createState(config);

  assert.equal(state.p99, 99);
});

// 14. Chaîne profonde avec cycle

test("Chaîne profonde avec cycle", () => {
  const config = {};

  for (let i = 0; i < 50; i++) {
    config[`p${i}`] = computed([
      `p${(i + 1) % 50}`
    ]);
  }

  expectCycle(config);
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
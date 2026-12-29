import { AttrNodeGenerator, nodeGenerator, textNodeGenerator } from "./node.generators.js";



export class DescendantNodes {
  #root;
  #filterFn;

  constructor(rootNode, filterFn=()=>true) {
    this.#root = rootNode;
    this.#filterFn = filterFn;
  }

  *[Symbol.iterator]() {
    yield* nodeGenerator(this.#root, this.#filterFn);
  }
}

export class DescendantTextNodes {
  #root;
  #filterFn;

  constructor(rootNode, filterFn=()=>true) {
    this.#root = rootNode;
    this.#filterFn = filterFn;
  }

  *[Symbol.iterator]() {
    yield* textNodeGenerator(this.#root, this.#filterFn);
  }
}

export class AttrNodes {
  #root;
  #filterFn;

  constructor(rootNode, filterFn=()=>true) {
    this.#root = rootNode;
    this.#filterFn = filterFn;
  }

  *[Symbol.iterator]() {
    yield* AttrNodeGenerator(this.#root, this.#filterFn);
  }
}
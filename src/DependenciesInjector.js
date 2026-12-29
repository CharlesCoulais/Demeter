import { DataItemInterface } from "./DataItemInterface.js";
import { DependenciesCollection } from "./DependenciesCollection.js";


export class DependenciesInjector {
  #getItem;

  constructor(getItemsFn) {
    this.#getItem = getItemsFn;
  }

  inject(dependencyList) {
    return new DependenciesCollection(
      dependencyList.map(depKey => depKey[DataItemInterface] ??
        this.#getItem(depKey)
      )
    );
  }

  destroy() {
    this.#getItem = undefined;
  }
}
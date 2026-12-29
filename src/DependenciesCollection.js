export class DependenciesCollection {
  #items;
  #level;

  get level() {
    return this.#level;
  }

  get values() {
    return this.#items.map(depitem => depitem.value);
  }

  constructor(dependenciesItems) {
    this.#items = dependenciesItems;
    this.#level = Math.max(...dependenciesItems.map(dep => dep.level)) + 1;
  }

  subscribe(callback, dataName) {
    const subscriber = () => callback(this.values);
    
    const depsSync = this.#items.every(depItem =>  !depItem.isAsync);
    
    if (depsSync) {
      this.#items.forEach(depitem => depitem.subscribe(subscriber));
      return;
    }
    
    this.#items.forEach(depitem => {
      depitem.levelSubscribe(this.#level, subscriber, dataName);
    });
  }
}

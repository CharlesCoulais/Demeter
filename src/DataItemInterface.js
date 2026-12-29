const symbol = Symbol();

export class DataItemInterface {
  #item;

  get [symbol]() {
    return this.#item;
  }

  constructor(dataItem) {
    this.#item = dataItem;
  }

  subscribe(callback) {
    this.#item.subscribe(callback);
  }

  static toString() {
    return symbol;
  }
}
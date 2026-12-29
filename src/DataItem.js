import { DataItemInterface } from "./DataItemInterface.js";
import { LevelSubject } from "./LevelSubject.js";


export class DataItem {
  #subject = new LevelSubject();
  #name = '';
  #value;
  #isInit = false;
  
  get isInit() {
    return this.#isInit;
  }

  get name() {
    return this.#name;
  }

  get value() {
    return this.#value;
  }

  constructor(dataName) {
    this.#name = dataName;
  }

  setValue(value) {
    this.#value = value;
    this.#isInit = true;
    this.#subject.next(value);
  }

  subscribe(callback) {
    this.#subject.subscribe(callback);
  }

  levelSubscribe(level, callback, subscriberName) {
    this.#subject.levelSubscribe(level, callback);
  }

  destroy() {
    this.#subject.destroy();
  }

  getInterface() {
    return new DataItemInterface(this);
  }

  static createInstance(dataName, dataConfig, dependenciesInjector) {
    if (typeof dataConfig !== 'object') {
      return new RootDataItem(dataName, { value: dataConfig })
    }
    return dataConfig.dependencies?.length
      ? new CalculatedDataItem(dataName, dataConfig, dependenciesInjector)
      : new RootDataItem(dataName, dataConfig);
  }
}


class RootDataItem extends DataItem {
  
  get isAsync() {
    return false;
  }
  
  get level() {
    return -1;
  }

  constructor(dataName, dataConfig) {
    super(dataName);
    this.setValue(dataConfig.value);
  }
}


class CalculatedDataItem extends DataItem {
  #dependenciesCollection;
  #isAsync = false;
  
  get isAsync() {
    return this.#isAsync;
  }
  get level() {
    return this.#dependenciesCollection.level;
  }

  constructor(dataName, { value: reducer, dependencies}, dependenciesInjector) {
    super(dataName);
    this.#dependenciesCollection = dependenciesInjector.inject(dependencies)
    this.#dependenciesCollection.subscribe(depsValues => this.#callReducer(reducer, depsValues), dataName);
  }

  setValue() {
    throw new Error(`Data item '${this.name}' is calculated data and cannot be set`);
  }

  #callReducer(reducer, depsValues) {
    const value = reducer(undefined, depsValues);

    if (value instanceof Promise) {
      this.#isAsync = true;
      return value.then(v => super.setValue(v));
    }

    super.setValue(value);
  }
}




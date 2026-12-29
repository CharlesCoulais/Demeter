import { DataItemInterface } from "./DataItemInterface.js";
import { DataStore } from "./DataStore.js";
import { DependenciesCollection } from "./DependenciesCollection.js";
import { createStoreProxy, DEMETER_MARK } from "./storeProxy.js";


export class Demeter {
  static #MARK = Symbol(`DEMETER'S MARK`);

  static createStore(config) {
    const store = new DataStore(config);
    return new DemeterStore(store);
  }

  static createState(config, options) {
    return createStoreProxy(config, options);
  }

  static destroy(storeProxy) {
    storeProxy[DEMETER_MARK]?.destroy();
  }
}


class DemeterStore {
  #dataStore;
  #sourceProxy
  #actionProxy;
  #viewProxy;

  constructor(dataStore) {
    this.#dataStore = dataStore;
  }

  linkSource(callback) {
    if (!this.#sourceProxy) {
      const proxySettings = PROXY_OPTS.SETTER | PROXY_OPTS.GETTER;
      this.#sourceProxy = createStoreProxy(this.#dataStore, proxySettings);
    }

    callback(this.#sourceProxy);
  }

  createAction(callback) {
    if (!this.#actionProxy) {
      const proxySettings = PROXY_OPTS.SETTER | PROXY_OPTS.GETTER;
      this.#actionProxy = createStoreProxy(this.#dataStore, proxySettings);
    }

    return (...args) => {
      callback(this.#actionProxy, ...args);
    }
  }

  createView(callback) {
    if (!this.#viewProxy) {
      const viewProxySettings = PROXY_OPTS.GETTER | PROXY_OPTS.OBSERVABLE;
      this.#viewProxy = createStoreProxy(this.#dataStore, viewProxySettings);
    }
    
    callback(this.#viewProxy, ...args);
  }


  getState(config) {
    return createStoreProxy(this.#dataStore);
  }

  destroy() {
    this.#dataStore.destroy();
  }
}
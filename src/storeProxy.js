import { DataStore } from "./DataStore.js";


export const DEMETER_MARK = Symbol('Demeter Mark');

export const PROXY_OPTS = {
  GETTER: 1,
  SETTER: 2,
  OBSERVABLE: 4,
};

export function createStoreProxy(config, options = PROXY_OPTS.GETTER | PROXY_OPTS.SETTER | PROXY_OPTS.OBSERVABLE) {
  const store = new DataStore(config);

  return new Proxy(config, {
    ...((PROXY_OPTS.GETTER & options) && {
      get(target, dataKey, proxy) {
        if (dataKey === DEMETER_MARK) {
          return store;
        }
        if (dataKey === 'addInputAdapter') {
          return (callback) => callback(proxy);
        }
        if (isStorePublicMethod(store, dataKey)) {
          return getMethodInterface(store, dataKey);
        }
        if (isObservableDataName(store, dataKey)) {
          if (options & PROXY_OPTS.OBSERVABLE) {
            return getDataItemInterface(store, dataKey);
          }
          throw new Error('Action context do not allow subscribing');
        }
        
        return store.get(dataKey);
      },
    }),

    ...((PROXY_OPTS.SETTER & options) && {
      set(target, dataKey, value) {
        store.set(dataKey, value);
        return value;
      },
    }),
  });
}



function isStorePublicMethod(store, attrName) {
  return (typeof attrName === 'symbol' || /^[^_]/.test(attrName))
    && typeof store[attrName] === 'function';
}

function getMethodInterface(store, attrName) {
  return (...args) => store[attrName](...args);
}

function isObservableDataName(store, dataKey) {
  return /\$$/.test(dataKey)
    && store.has(dataKey.replace(/\$$/, ''));
}

function getDataItemInterface(store, dataKey) {
  return store.getItemInterface(dataKey.replace(/\$$/, ''));
}
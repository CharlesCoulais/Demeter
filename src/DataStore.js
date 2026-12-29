import { DataItem } from "./DataItem.js";
import { DataItemInterface } from "./DataItemInterface.js";
import { DependenciesInjector } from "./DependenciesInjector.js";
import { LevelSubject } from "./LevelSubject.js";


export class DataStore {
  #roots = Object.create(null);
  #calculateds = Object.create(null)
  #externals = new Set();
  #items = new Map();
  #depInjector = new DependenciesInjector(dependencyName => this.#getItem(dependencyName));

  constructor(dataConfig) {
    this.#normalizeConfig(dataConfig);
    this.#checkConfig();
  }

  #getItem(dataKey) {
    if (!this.#has(dataKey)) {
      throw new Error( `Unknown data item '${dataKey}'`);
    }

    if (!this.#items.has(dataKey)) {
      const item = this.#createDataItem(dataKey);
      this.#items.set(dataKey, item);
      LevelSubject.emit();
    }

    return this.#items.get(dataKey);
  }
  
  getItemInterface(key) {
    const dataKey = this.#normalizeKey(key);
    return this.#getItem(dataKey).getInterface();
  }
  
  #normalizeConfig(config) {
    Reflect.ownKeys(config).forEach(dataKey => {
      const dataConfig = config[dataKey];
      
      if (this.#isRootData(dataConfig)) {
        this.#roots[dataKey] = this.#normalizeRootDataConfig(dataConfig);
      } else if (this.#isCalculatedData(dataConfig)) {
        this.#calculateds[dataKey] = this.#normalizeCalculatedDataConfig(dataConfig);
      } else {
        this.#throwConfigError(dataKey, dataConfig);
      }
    });
  }
  
  #throwConfigError(key, dataConfig) {
    const dataKey = String(this.#normalizeKey(key));
    
    if (typeof dataConfig.value !== 'function') {
      throw new Error(`Value of '${String(dataKey)}' must be an functuon`);
    }
    if (!Array.isArray(dataConfig?.dependencies)) {
      throw new Error(`Dependencies of '${String(dataKey)}' must be an array`);
    }
    throw new Error(`Unknown bad data config error at ${dataKey}`);
  }
  
  #isRootData(dataConfig) {
    return dataConfig === null || typeof dataConfig !== 'object' || ('value' in dataConfig && !dataConfig?.dependencies?.length);
  }
  
  #isCalculatedData(dataConfig) {
    return 'value' in dataConfig && Array.isArray(dataConfig?.dependencies) && typeof dataConfig.value === 'function';
  }
  
  #isExternalDep(dep) {
    return dep instanceof DataItemInterface;
  }
  
  #normalizeRootDataConfig(dataConfig) {
    if (dataConfig === null || typeof dataConfig !== 'object') {
      return {
        value: dataConfig,
      };
    }
    return {
      value: dataConfig.value,
    };
  }
  
  #normalizeCalculatedDataConfig(dataConfig) {
    return {
      dependencies: this.#normalizeDependencies(dataConfig.dependencies),
      value: dataConfig.value,
    };
  }
  
  #normalizeDependencies(dependencies) {
    return dependencies.map(dep => {
      if (this.#isExternalDep(dep)) {
        this.#externals.add(dep);
        return dep;
      }
      return this.#normalizeKey(dep);
    });
  }

  #normalizeKey(dataKey) {
    return this.#isExternalDep(dataKey) ? dataKey : Reflect.ownKeys({ [dataKey]: undefined })[0];
  }

  #checkConfig() {
    // Check dependencies
   Reflect.ownKeys(this.#calculateds).forEach(dataName => {
			const dataConfig = this.#calculateds[dataName];
      const unknownDepIndex = dataConfig.dependencies.findIndex(dep => !this.#isExternalDep(dep) && !this.has(dep));
      
      if (unknownDepIndex !== -1) {
        throw new Error(`Unknown state dependency '${String(dataConfig.dependencies[unknownDepIndex])}' in '${String(dataName)}' data config`);
      }
    });


    // Check circular dependencies
		const validatedData = new Set([...Reflect.ownKeys(this.#roots), ...this.#externals]);
    const depPath = new Set();
    
		const checkCircularDependencies = dataName => {
			if (validatedData.has(dataName)) {
				return true;
			}
      
      if (depPath.has(dataName)) {
				return false;
			}
      
      depPath.add(dataName);
			const isValid =  this.#calculateds[dataName].dependencies.every(checkCircularDependencies);
      depPath.delete(dataName);
      
			if (isValid) {
				validatedData.add(dataName);
			}
      
			return isValid;
		};
		
		const hasCycle = !Reflect.ownKeys(this.#calculateds).every(dataName => checkCircularDependencies(dataName));
		
		if (hasCycle) {
			throw new Error('Circular dependencies detected');
		}
  }

  #createDataItem(dataKey) {
    const dataConfig = this.#roots[dataKey] ?? this.#calculateds[dataKey];

    return DataItem
      .createInstance(dataKey, dataConfig, this.#depInjector);
  }

  has(key) {
    const dataKey = this.#normalizeKey(key);
    return this.#has(dataKey);
  }
  
  #has(dataKey) {
    return Object.hasOwn(this.#roots, dataKey) || Object.hasOwn(this.#calculateds, dataKey);
  }

  get(key) {
    const dataKey = this.#normalizeKey(key);
    return this.#getItem(dataKey).value;
  }

  set(key, value) {
    const dataKey = this.#normalizeKey(key);
    this.#getItem(dataKey).setValue(value);
    LevelSubject.emit();
  }

  subscribeTo(key, callback) {
    const dataKey = this.#normalizeKey(key);
    return this.#getItem(dataKey).subscribe(callback);
  }

  destroy() {
    this.#roots = undefined;
    this.#calculateds = undefined;
    this.#items.forEach(item => item.destroy());
    this.#items = undefined;
    this.#depInjector.destroy();
    this.#depInjector = undefined;
  }

  *[Symbol.iterator]() {
    const items = [...Reflect.ownKeys(this.#roots), ...Reflect.ownKeys(this.#calculateds)]
      .map(dataKey => this.#getItem(dataKey).getInterface());

    for (const item of items) {
      yield item;
    }
  }
}


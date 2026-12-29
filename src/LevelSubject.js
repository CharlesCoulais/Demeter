const UNDEFINED = Symbol(undefined);

export class LevelSubject {
  #subscribers = [];
  #value = UNDEFINED;

  subscribe(callback) {
    this.#subscribers.push(callback);
    if (this.#value !== UNDEFINED) {
      callback(this.#value);
    }

    return {
      unsubscribe: () => this.#subscribers = this.#subscribers.filter(c => c !== callback),
    };
  }

  levelSubscribe(level, callback) {
    if (!LevelSubject.#stack[level]) {
      LevelSubject.#stack[level] = new Set();
    }

    return this.subscribe(() => {
      LevelSubject.#stack[level].add(callback);
    });
  }

  next(value) {
    this.#value = value;
    this.#subscribers.forEach(callback => callback(value));
  }

  destroy() {
    this.#subscribers = [];
  }

  static #stack = [];
  static #emittingLevel = null;

  static get isEmitting() {
    return this.#emittingLevel !== null;
  }

  static async emit() {
    if (this.isEmitting) {
      this.#emitRestart();
      return;
    }

    for (this.#emittingLevel = 0; this.#emittingLevel < this.#stack.length; ++this.#emittingLevel) {
      const level = this.#emittingLevel;
      const callbackList = [...this.#stack[level]];
      this.#stack[level].clear();

      await Promise.all(
        callbackList.map(callback => callback())
      );
    }
    
    this.#emittingLevel = null;
  }

  static #emitRestart() {
    this.#emittingLevel = -1;
  }
}


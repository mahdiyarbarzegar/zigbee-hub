module.exports = class Queue {
  #queue;
  #length;

  constructor() {
    this.#queue = [];
    this.#length = 0;
  }

  // add element
  enqueue(element) {
    this.#length = this.#queue.push(element);
  }

  // remove first element
  dequeue() {
    if (this.#length > 0) {
      this.#length--;
      return this.#queue.shift();
    } else return null;
  }

  peek() {
    return this.#queue[this.#length - 1];
  }

  size() {
    return this.#length;
  }

  isEmpty() {
    return this.#length == 0;
  }

  clear() {
    this.#queue = [];
    this.#length = 0;
  }
};

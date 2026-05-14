global.FormData = global.FormData || class {
  constructor() {
    this.parts = [];
  }

  append(name, value) {
    this.parts.push([name, value]);
  }
};
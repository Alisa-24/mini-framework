// framework/state.js — simple state store

// The actual state object (module-private).
let state = {};

// Every function registered via subscribe() goes here.
// They all get called whenever state changes.
let listeners = [];

// Initialize the store.
export function createStore(initialState) {
  state = deepClone(initialState);
}

// Return a deep copy of the current state.
export function getState() {
  return deepClone(state);
}

// Merge updates into state and notify subscribers.
export function setState(update) {
  const prev = deepClone(state);

  if (typeof update === "function") {
    state = { ...state, ...update(state) };
  } else {
    state = { ...state, ...update };
  }

  // Notify subscribers with (next, prev).
  const next = deepClone(state);
  listeners.forEach((fn) => fn(next, prev));
}

// Subscribe to changes. Returns an unsubscribe function.
export function subscribe(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

// Replace the state completely and notify.
export function resetState(newState = {}) {
  const prev = deepClone(state);
  state = deepClone(newState);
  listeners.forEach((fn) => fn(deepClone(state), prev));
}

// Internal: deep clone (uses structuredClone when available).
function deepClone(value) {
  if (typeof structuredClone === "function") {
    return structuredClone(value);
  }
  return JSON.parse(JSON.stringify(value));
}
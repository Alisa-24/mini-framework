// framework/state.js
// Global State Management

let state = {};
let listeners = [];

/**
 * Initializes the global state store
 * @param {object} initialState - Initial state object
 */
export function createStore(initialState) {
  state = { ...initialState };
}

/**
 * Gets the current state (returns a copy to prevent mutations)
 * @returns {object} Current state
 */
export function getState() {
  return { ...state };
}

/**
 * Updates the state and notifies all subscribers
 * @param {object|function} newState - New state object or updater function
 */
export function setState(newState) {
  const prevState = { ...state };

  // Support functional updates
  if (typeof newState === "function") {
    state = { ...state, ...newState(state) };
  } else {
    state = { ...state, ...newState };
  }

  // Notify all listeners with prev and current state
  listeners.forEach((fn) => fn(state, prevState));
}

/**
 * Subscribes to state changes
 * @param {Function} fn - Callback function called on state updates
 * @returns {Function} Unsubscribe function
 */
export function subscribe(fn) {
  listeners.push(fn);

  // Return unsubscribe function
  return () => {
    listeners = listeners.filter((listener) => listener !== fn);
  };
}

/**
 * Resets the state to initial or provided value
 * @param {object} newState - State to reset to
 */
export function resetState(newState = {}) {
  state = { ...newState };
  listeners.forEach((fn) => fn(state, {}));
}

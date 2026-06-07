// Re-exports everything public. Import from here, not from the individual
// files — that way if the internal structure changes, apps don't break.

// DOM abstraction and rendering
export { h, render, Fragment } from "./core.js";

// State management
export { createStore, getState, setState, subscribe, resetState } from "./state.js";

// Hash-based router
export { createRouter, getCurrentView, getCurrentPath, navigate, onRouteChange } from "./router.js";

// Custom pub/sub event system
export { on, off, emit, once, clearEvents } from "./events.js";
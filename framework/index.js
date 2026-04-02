// framework/index.js
// Main entry point - exports all framework features

// Core (DOM abstraction & rendering)
export { h, render, Fragment } from "./core.js";

// State management
export {
  createStore,
  getState,
  setState,
  subscribe,
  resetState,
} from "./state.js";

// Routing
export {
  createRouter,
  getCurrentView,
  getCurrentPath,
  navigate,
  onRouteChange,
} from "./router.js";

// Event system
export { on, off, emit, once, clearEvents } from "./events.js";

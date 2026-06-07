// app/main.js — application entry point

import {
  h,
  render,
  subscribe,
  createRouter,
  getCurrentView,
  onRouteChange,
} from "../framework/index.js";

import Home from "./views/Home.js";
import Todos from "./views/Todos.js";
import Hi from "./views/hi.js";

// Importing store.js runs its module-level setup code — createStore() and
// the on() calls that register the action handlers. We don't need anything
// it exports, just the side effects.
import "./store.js";

const root = document.getElementById("app");

// Register all routes. The Todos component reads the current path itself
// to figure out which filter is active — so three routes can share one component.
createRouter({
  "/": Home,
  "/todos": Todos,
  "/todos/active": Todos,
  "/todos/completed": Todos,
  "/hi": Hi,
});

function App() {
  const View = getCurrentView();
  return View();
}

function rerender() {
  render(App(), root);
}

// Re-render whenever state changes.
subscribe(rerender);

// Re-render whenever the route changes. We use onRouteChange() here instead
// of adding our own hashchange listener — the router already has one, and
// adding a second one would cause two renders per navigation.
onRouteChange(rerender);

// The router fires onRouteChange on init (see router.js), so this initial
// rerender just handles the very first paint before any events have fired.
rerender();
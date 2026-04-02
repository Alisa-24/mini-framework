import {
  h,
  render,
  subscribe,
  createRouter,
  getCurrentView,
  on,
} from "../framework/index.js";

import Home from "./views/Home.js";
import Todos from "./views/Todos.js";

import "./store.js";

const root = document.getElementById("app");

// Setup router with all todo filter routes
createRouter({
  "/": Home,
  "/todos": Todos,
  "/todos/active": Todos,
  "/todos/completed": Todos,
});

function App() {
  const View = getCurrentView();
  return View();
}

function rerender() {
  render(App(), root);
}

// Subscribe to state changes and route changes
subscribe(rerender);
window.addEventListener("hashchange", rerender);

// Initial render
rerender();

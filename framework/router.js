// framework/router.js — small hash-based router

let routes = {};
let currentPath = "/";
let notFoundHandler = null;
let listeners = [];
let routerInitialized = false;

// ─── Setup ───────────────────────────────────────────────────────────────────

// Initialize router with a route map.
export function createRouter(routeMap) {
  routes = { ...routeMap };

  if (routeMap["/404"]) {
    notFoundHandler = routeMap["/404"];
  }

  if (!routerInitialized) {
    window.addEventListener("hashchange", () => {
      const newPath = getPathFromHash();
      // Only do anything if the path actually changed. The browser can fire
      // hashchange for same-path navigations in some edge cases.
      if (currentPath !== newPath) {
        currentPath = newPath;
        notifyListeners();
      }
    });
    routerInitialized = true;
  }

  // Initialize current path and notify listeners once.
  currentPath = getPathFromHash();
  notifyListeners();
}

// ─── Reading current state ────────────────────────────────────────────────────

// Return the view component for the current path.
export function getCurrentView() {
  return routes[currentPath] || notFoundHandler || (() => null);
}

// Return the current path string.
export function getCurrentPath() {
  return currentPath;
}

// ─── Navigation ──────────────────────────────────────────────────────────────

// Programmatic navigation (updates location.hash).
export function navigate(path) {
  location.hash = path;
}

// ─── Subscriptions ───────────────────────────────────────────────────────────

// Subscribe to route changes. Returns unsubscribe.
export function onRouteChange(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getPathFromHash() {
  return location.hash.replace(/^#/, "") || "/";
}

function notifyListeners() {
  listeners.forEach((fn) => fn(currentPath));
}
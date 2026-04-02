// framework/router.js
// Client-side Routing System

let routes = {};
let currentPath = "/";
let notFoundRoute = null;
let listeners = [];

/**
 * Extracts the path from the URL hash
 * @returns {string} Current path
 */
function getPathFromURL() {
  return location.hash.replace("#", "") || "/";
}

/**
 * Initializes the router with route configuration
 * @param {object} routeMap - Map of paths to view components
 */
export function createRouter(routeMap) {
  routes = { ...routeMap };

  // Set up 404 handler if provided
  if (routeMap["/404"]) {
    notFoundRoute = routeMap["/404"];
  }

  // Listen for hash changes
  window.addEventListener("hashchange", () => {
    const newPath = getPathFromURL();
    if (currentPath !== newPath) {
      currentPath = newPath;
      // Notify all route change listeners
      listeners.forEach((fn) => fn(currentPath));
    }
  });

  // Initialize current path
  currentPath = getPathFromURL();
}

/**
 * Gets the current view component based on the route
 * @returns {Function} View component function
 */
export function getCurrentView() {
  const view = routes[currentPath];
  return view || notFoundRoute || (() => null);
}

/**
 * Gets the current path
 * @returns {string} Current path
 */
export function getCurrentPath() {
  return currentPath;
}

/**
 * Programmatically navigate to a path
 * @param {string} path - Path to navigate to
 */
export function navigate(path) {
  location.hash = path;
}

/**
 * Subscribe to route changes
 * @param {Function} fn - Callback function
 */
export function onRouteChange(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((listener) => listener !== fn);
  };
}

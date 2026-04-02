// framework/core.js
// DOM Abstraction Layer - Virtual DOM implementation

/**
 * Creates a virtual DOM node
 * @param {string} tag - HTML tag name
 * @param {object} attrs - Element attributes and event handlers
 * @param {...any} children - Child elements (can be vnodes or strings)
 * @returns {object} Virtual DOM node
 */
export function h(tag, attrs = {}, ...children) {
  return {
    tag,
    attrs,
    children: children.flat(), // Flatten to handle arrays of children
  };
}

/**
 * Creates a real DOM element from a virtual node
 * @param {object|string} vnode - Virtual DOM node or text
 * @returns {Node} DOM element or text node
 */
function createDom(vnode) {
  // Handle text nodes
  if (typeof vnode === "string" || typeof vnode === "number") {
    return document.createTextNode(String(vnode));
  }

  // Handle null/undefined
  if (!vnode) {
    return document.createTextNode("");
  }

  // Create element
  const el = document.createElement(vnode.tag);

  // Set attributes and event handlers
  for (const [key, value] of Object.entries(vnode.attrs || {})) {
    if (key.startsWith("on") && typeof value === "function") {
      // Custom event handling
      const eventType = key.slice(2).toLowerCase();
      el.addEventListener(eventType, value);
    } else if (key === "className") {
      // Handle className specially
      el.className = value;
    } else if (key === "class") {
      el.className = value;
    } else if (key === "autofocus" && value) {
      // Handle autofocus - set it and focus after a tick
      el.setAttribute("autofocus", "");
      setTimeout(() => el.focus(), 0);
    } else if (typeof value === "boolean") {
      // Handle boolean attributes (checked, disabled, etc.)
      if (value) {
        el.setAttribute(key, "");
      }
    } else if (value !== null && value !== undefined && value !== false) {
      el.setAttribute(key, value);
    }
  }

  // Recursively create and append children
  if (vnode.children) {
    vnode.children.forEach((child) => {
      if (child !== null && child !== undefined && child !== false) {
        el.appendChild(createDom(child));
      }
    });
  }

  return el;
}

/**
 * Renders a virtual DOM tree into a container
 * @param {object} vnode - Virtual DOM node to render
 * @param {HTMLElement} container - DOM container element
 */
export function render(vnode, container) {
  // Simple render - clears and re-renders everything
  // In a production framework, this would use diffing
  container.innerHTML = "";
  if (vnode) {
    container.appendChild(createDom(vnode));
  }
}

/**
 * Fragment helper - groups children without wrapper element
 * @param {object} attrs - Not used but kept for consistency
 * @param {...any} children - Child elements
 * @returns {array} Array of children
 */
export function Fragment(attrs, ...children) {
  return children.flat();
}

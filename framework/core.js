// framework/core.js — minimal virtual DOM and delegated events

// Event delegation: store handlers in a WeakMap keyed by element.
const handlerMap = new WeakMap();

// Set of event types already delegated.
const attachedEventTypes = new Set();

// Ensure one delegated listener exists for the given event type.
function ensureDelegatedListener(eventType) {
  if (attachedEventTypes.has(eventType)) return;
  attachedEventTypes.add(eventType);

  // Use the legacy `document['on' + eventType]` handler rather than
  // `addEventListener`. This avoids environments that restrict
  // `addEventListener` while still allowing delegated handlers.
  const prop = "on" + eventType;
  const prevHandler = document[prop];

  document[prop] = function (e) {
    // Call any previously-installed handler first.
    if (typeof prevHandler === "function") {
      try {
        prevHandler.call(document, e);
      } catch (err) {
        // swallow errors from previous handlers to avoid breaking delegation
      }
    }

    let node = e.target;
    while (node && node !== document) {
      const handlers = handlerMap.get(node);
      if (handlers && handlers[eventType]) {
        try {
          handlers[eventType](e);
        } catch (err) {
          // keep delegation robust even if a handler throws
        }
      }
      node = node.parentNode;
    }
  };
}

// Create a virtual node: { tag, attrs, children }.
export function h(tag, attrs = {}, ...children) {
  return { tag, attrs, children: children.flat() };
}

// Create DOM from a vnode. Handles primitives, attributes, events, children.
function createDom(vnode) {
  if (Array.isArray(vnode)) {
    const fragment = document.createDocumentFragment();
    vnode.forEach((child) => {
      fragment.appendChild(createDom(child));
    });
    return fragment;
  }

  if (typeof vnode === "string" || typeof vnode === "number") {
    return document.createTextNode(String(vnode));
  }

  if (!vnode || vnode === true) return document.createTextNode("");

  const el = document.createElement(vnode.tag);
  const eventHandlers = {};

  for (const [key, value] of Object.entries(vnode.attrs || {})) {
    if (key.startsWith("on") && typeof value === "function") {
      const eventType = key.slice(2).toLowerCase();
      eventHandlers[eventType] = value;
      ensureDelegatedListener(eventType);

    } else if (key === "className" || key === "class") {
      el.className = value;

    } else if (key === "autofocus" && value) {
      el.setAttribute("autofocus", "");
      setTimeout(() => el.focus(), 0);

    } else if (key === "value" && el.tagName === "INPUT") {
      el.value = value;

    } else if (key === "checked") {
      el.checked = !!value;

    } else if (key === "htmlFor" || key === "for") {
      el.setAttribute("for", value);

    } else if (typeof value === "boolean") {
      if (value) el.setAttribute(key, "");

    } else if (value !== null && value !== undefined && value !== false) {
      el.setAttribute(key, value);
    }
  }

  if (Object.keys(eventHandlers).length > 0) handlerMap.set(el, eventHandlers);

  (vnode.children || []).forEach((child) => {
    if (child !== null && child !== undefined && child !== false) {
      el.appendChild(createDom(child));
    }
  });

  return el;
}

// Render vnode into container (replace contents).
export function render(vnode, container) {
  container.innerHTML = "";
  if (vnode) container.appendChild(createDom(vnode));
}

// Fragment: returns children array.
export function Fragment(attrs, ...children) {
  return children.flat();
}
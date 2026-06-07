// framework/events.js — simple pub/sub bus

// Registry of handlers: { eventName: [fn, ...] }
let registry = {};

// Register a handler for an event. Returns unsubscribe.
export function on(eventName, handler) {
  if (!registry[eventName]) {
    registry[eventName] = [];
  }
  registry[eventName].push(handler);

  return () => off(eventName, handler);
}

// Remove a handler for an event.
export function off(eventName, handler) {
  if (!registry[eventName]) return;
  registry[eventName] = registry[eventName].filter((fn) => fn !== handler);
}

// Emit an event with optional payload.
export function emit(eventName, payload) {
  if (!registry[eventName]) return;

  const handlers = [...registry[eventName]];
  handlers.forEach((fn) => fn(payload));
}

// Register a one-time handler.
export function once(eventName, handler) {
  const wrapper = (payload) => {
    handler(payload);
    off(eventName, wrapper);
  };
  on(eventName, wrapper);
}

// Clear handlers for a specific event or all events.
export function clearEvents(eventName = null) {
  if (eventName) {
    delete registry[eventName];
  } else {
    registry = {};
  }
}
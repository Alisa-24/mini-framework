// framework/events.js
// Custom Event System (different from addEventListener)

let events = {};

/**
 * Registers an event handler for a custom event
 * @param {string} eventName - Name of the event
 * @param {Function} callback - Handler function
 * @returns {Function} Unsubscribe function
 */
export function on(eventName, callback) {
  if (!events[eventName]) {
    events[eventName] = [];
  }

  events[eventName].push(callback);

  return () => {
    off(eventName, callback);
  };
}

/**
 * Removes an event handler
 * @param {string} eventName - Name of the event
 * @param {Function} callback - Handler to remove
 */
export function off(eventName, callback) {
  if (!events[eventName]) return;

  events[eventName] = events[eventName].filter((fn) => fn !== callback);
}

/**
 * Emits a custom event with optional payload
 * @param {string} eventName - Name of the event to emit
 * @param {any} payload - Data to pass to handlers
 */
export function emit(eventName, payload = null) {
  if (!events[eventName]) return;

  events[eventName].forEach((fn) => fn(payload));
}

/**
 * Register a one-time event handler
 * @param {string} eventName - Name of the event
 * @param {Function} callback - Handler function
 */
export function once(eventName, callback) {
  const wrapper = (payload) => {
    callback(payload);
    off(eventName, wrapper);
  };

  on(eventName, wrapper);
}

/**
 * Removes all handlers for an event or all events
 * @param {string} eventName - Optional event name to clear
 */
export function clearEvents(eventName = null) {
  if (eventName) {
    events[eventName] = [];
  } else {
    events = {};
  }
}

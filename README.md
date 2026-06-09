# Mini Framework

A lightweight JavaScript framework built from scratch. No dependencies, no build step — just ES modules and a browser.

Covers the four pillars: DOM abstraction, state management, hash-based routing, and a custom event system.

---

## Table of Contents

- [Getting Started](#getting-started)
- [DOM Abstraction](#dom-abstraction)
- [State Management](#state-management)
- [Routing](#routing)
- [Event System](#event-system)
- [API Reference](#api-reference)
- [Architecture](#architecture)

---

## Getting Started

No install. No bundler. Clone the repo and open `index.html` with a local server (VS Code Live Server, `npx serve`, anything works — file:// won't load ES modules).

```
mini-framework/
├── index.html
├── style.css
├── framework/         ← the framework itself, don't edit this
│   ├── core.js
│   ├── events.js
│   ├── router.js
│   ├── state.js
│   └── index.js
└── app/               ← your code goes here
    ├── main.js
    ├── store.js
    ├── views/
    └── components/
```

The minimum wiring in `app/main.js`:

```js
import { h, render, subscribe, createRouter, getCurrentView, onRouteChange } from "../framework/index.js";
import "./store.js";
import Home from "./views/Home.js";

const root = document.getElementById("app");

createRouter({ "/": Home });

function App() {
  return getCurrentView()();
}

function rerender() {
  render(App(), root);
}

subscribe(rerender);    // re-render on state change
onRouteChange(rerender); // re-render on navigation
rerender();
```

> **Note:** use `onRouteChange()` — not `window.addEventListener("hashchange", ...)`. The router already has its own hashchange listener. Adding a second one causes every navigation to render twice.

---

## DOM Abstraction

### How it works

Instead of writing `document.createElement` by hand, you describe what you want as a plain JS object — a virtual node — and the framework turns it into real DOM.

Every virtual node has the same shape:

```js
{
  tag: "div",
  attrs: { class: "box" },
  children: [ ... ]
}
```

You never construct these objects directly. You call `h()`:

```js
h(tag, attrs, ...children)
```

### Creating an element

```js
import { h } from "../framework/index.js";

h("div", { class: "box" }, "Hello world")
// → <div class="box">Hello world</div>
```

### Nesting elements

Children are just more `h()` calls passed as arguments:

```js
h("ul", { class: "list" },
  h("li", {}, "first"),
  h("li", {}, "second"),
  h("li", {}, "third")
)
```

For dynamic lists, spread a `.map()`:

```js
h("ul", {},
  ...items.map((item) => h("li", { class: "item" }, item.name))
)
```

### Adding attributes

Anything in the attrs object that doesn't start with `on` becomes a DOM attribute:

```js
h("a",     { href: "#/todos", class: "link", id: "nav-link" }, "Todos")
h("input", { type: "text", placeholder: "Search...", disabled: true })
h("img",   { src: "./logo.png", alt: "Logo" })
```

Boolean attributes (`disabled`, `checked`, `readonly`, etc.) work naturally — pass `true` to add them, `false` or omit to leave them off.

### Adding event handlers

Any attribute starting with `on` becomes an event handler. The event name is the part after `on`, lowercased:

```js
h("button", { onClick: () => console.log("clicked") }, "Click me")
h("input",  { onInput: (e) => console.log(e.target.value) })
h("input",  { onKeydown: (e) => { if (e.key === "Enter") submit() } })
h("li",     { onDblclick: () => startEditing() }, "double-click me")
```

**How this works under the hood:** the framework does not call `addEventListener` on individual elements. Instead, one listener per event type sits at the `document` level and routes events to the right handler as they bubble up. This means no listener leaks when elements are removed, and no manual cleanup needed.

### Conditional rendering

`null`, `false`, and `undefined` children are silently ignored:

```js
h("div", {},
  isLoggedIn && h("span", {}, "Welcome back"),
  hasError   && h("p",    { class: "error" }, errorMessage)
)
```

### Rendering to the DOM

```js
import { render } from "../framework/index.js";

const root = document.getElementById("app");
render(h("div", {}, "Hello"), root);
```

`render()` replaces everything inside `root`. Call it again to update the UI — typically you don't call it directly, you use `subscribe()` to re-render automatically on state changes.

---

## State Management

### Why one global store

Multiple pages need to share data (a todo added on one page should show up on another). Keeping everything in a single store means there's one place to look when something is wrong, and no passing data down through chains of function arguments.

### Setting up the store

Call `createStore()` once with the initial shape of your data. Do this in a dedicated `store.js` file before anything tries to read from it:

```js
// app/store.js
import { createStore } from "../framework/index.js";

createStore({
  todos: [],
  user: null,
});
```

### Reading state

`getState()` always returns a deep clone — you can't accidentally mutate the real store:

```js
import { getState } from "../framework/index.js";

const { todos, user } = getState();
```

### Writing state

`setState()` merges your changes in (like `Object.assign`) and notifies all subscribers:

```js
import { setState } from "../framework/index.js";

// Plain object — merged in
setState({ user: { name: "Alice" } });

// Function — receives current state, returns changes
setState((s) => ({ todos: [...s.todos, newTodo] }));
```

The function form is important when the new value depends on the current value — it avoids stale closure bugs.

### Subscribing to changes

`subscribe()` registers a callback that fires after every `setState()` call. The main use case is triggering a re-render:

```js
import { subscribe } from "../framework/index.js";

subscribe(() => render(App(), root));
```

Returns an unsubscribe function if you ever need to stop listening.

---

## Routing

### How it works

The URL hash (the `#/todos` part) is used as the current route. Changing the hash doesn't reload the page, so navigation is instant. The router reads the hash, finds the matching view component, and your app renders it.

### Setting up routes

```js
import { createRouter } from "../framework/index.js";
import Home  from "./views/Home.js";
import About from "./views/About.js";
import Todos from "./views/Todos.js";

createRouter({
  "/":      Home,
  "/about": About,
  "/todos": Todos,
  "/404":   NotFound, // optional — catches unknown paths
});
```

### Listening for route changes

```js
import { onRouteChange } from "../framework/index.js";

onRouteChange((newPath) => {
  render(App(), root);
});
```

The router fires this immediately on `createRouter()` so the first render gets the correct view even if the user opens a deep link like `#/todos/active`.

### Rendering the current view

```js
import { getCurrentView, getCurrentPath } from "../framework/index.js";

function App() {
  const View = getCurrentView(); // returns the component for the current hash
  return View();
}
```

`getCurrentPath()` gives you the raw path string (e.g. `"/todos/active"`) — useful when a single component handles multiple routes and needs to know which one it's on:

```js
function Todos() {
  const path = getCurrentPath();
  const filter = path === "/todos/active"    ? "active"
               : path === "/todos/completed" ? "completed"
               : "all";
  // ...
}
```

### Navigation links

Just use normal anchor tags with hash hrefs:

```js
h("a", { href: "#/about" }, "About")
h("a", { href: "#/todos" }, "Todos")
```

### Programmatic navigation

```js
import { navigate } from "../framework/index.js";

navigate("/todos"); // same as setting location.hash = "/todos"
```

---

## Event System

### What it is

A pub/sub message bus for application-level events. It has nothing to do with DOM events — it's an in-memory system where any part of the app can broadcast a message and any other part can listen for it.

### Why it's different from addEventListener

```js
// addEventListener — wired to a specific DOM element, fires on browser events
button.addEventListener("click", handleClick);

// on/emit — wired to nothing, fires when your code calls emit()
on("TODO_ADDED", handleNewTodo);
emit("TODO_ADDED", { text: "Buy milk" });
```

`addEventListener` requires a DOM node and only handles events the browser knows about. `on/emit` works between any two pieces of code with no DOM involved.

### Emitting an event

```js
import { emit } from "../framework/index.js";

emit("ADD_TODO", "Buy milk");
emit("USER_LOGOUT");
emit("SET_FILTER", "active");
```

The second argument is the payload — whatever data the listeners should receive. It can be anything: a string, number, object, or omitted entirely.

### Listening for an event

```js
import { on } from "../framework/index.js";

on("ADD_TODO", (text) => {
  const { todos } = getState();
  setState({ todos: [...todos, { id: Date.now(), text, completed: false }] });
});
```

Returns an unsubscribe function:

```js
const stop = on("ADD_TODO", handler);
stop(); // removes this handler
```

### One-time listeners

```js
import { once } from "../framework/index.js";

once("APP_READY", () => {
  console.log("fires once, then removes itself");
});
```

### Typical pattern — actions through the bus

Components emit named actions. The store listens and updates state. The component doesn't import the store and the store doesn't import the component:

```js
// In a component:
h("button", { onClick: () => emit("REMOVE_TODO", todo.id) }, "Delete")

// In store.js:
on("REMOVE_TODO", (id) => {
  const { todos } = getState();
  setState({ todos: todos.filter((t) => t.id !== id) });
});
```

---

## API Reference

### `h(tag, attrs, ...children)`
Creates a virtual DOM node. `attrs` is a plain object — keys starting with `on` become event handlers, everything else becomes an attribute. Children can be vnodes, strings, numbers, arrays (flattened automatically), `null`, or `false` (ignored).

### `render(vnode, container)`
Renders a virtual node tree into a DOM element, replacing its current contents.

### `Fragment(attrs, ...children)`
Returns children as a flat array without wrapping them in an element. Useful when a component needs to return multiple top-level nodes.

---

### `createStore(initialState)`
Initialises the global store. Call once at startup.

### `getState()`
Returns a deep clone of the current state.

### `setState(update)`
Merges `update` into the current state and notifies all subscribers. Accepts a plain object or a function `(currentState) => changes`.

### `subscribe(fn)`
Registers a callback that fires after every `setState()`. Returns an unsubscribe function. `fn` receives `(newState, prevState)`.

### `resetState(newState)`
Replaces the entire state (no merge) and notifies subscribers. Useful for testing or resetting on logout.

---

### `createRouter(routeMap)`
Registers routes and sets up the hashchange listener. `routeMap` is `{ "/path": ComponentFn }`. Register `/404` to handle unknown paths.

### `getCurrentView()`
Returns the component function for the current URL hash. Falls back to `/404` handler, then a no-op.

### `getCurrentPath()`
Returns the current path string, e.g. `"/todos/active"`.

### `navigate(path)`
Navigates programmatically by setting `location.hash`.

### `onRouteChange(fn)`
Registers a callback that fires whenever the route changes. Also fires once immediately on `createRouter()` so the initial render gets the right view. Returns an unsubscribe function.

---

### `on(eventName, handler)`
Registers a handler for a named event. Returns an unsubscribe function.

### `off(eventName, handler)`
Removes a specific handler from an event.

### `emit(eventName, payload)`
Fires all handlers registered for `eventName`, passing them `payload`.

### `once(eventName, handler)`
Like `on()` but the handler removes itself after firing once.

### `clearEvents(eventName?)`
Removes all handlers for one event, or all events if no name is given.

---

## Architecture

### Data flow

```
User interaction
      │
      ▼
DOM event (click, keydown, etc.)
      │  handled by event delegation in core.js
      ▼
emit("ACTION", payload)
      │  custom event bus in events.js
      ▼
on("ACTION", handler) in store.js
      │
      ▼
setState({ ... })
      │  merges new values, notifies subscribers
      ▼
subscribe(rerender) fires
      │
      ▼
render(App(), root)
      │  rebuilds virtual DOM, replaces real DOM
      ▼
Updated UI
```

### Why hash routing

Hash changes don't trigger a server request. That means the framework works with any static file host — no server config, no catch-all routes needed. The tradeoff is `/` vs `/#/` in the URL, which is acceptable for a client-side-only app.

### Why full re-render instead of diffing

A proper virtual DOM diff (like React's reconciler) is hundreds of lines of complex code. For the scale this framework targets, wiping and rebuilding the DOM on each state change is fast enough and dramatically simpler to reason about. The real cost is losing input focus and scroll position — which the framework works around by keeping input values in local variables rather than state.

### Why a custom event bus alongside DOM events

DOM events handle *what the user did*. The event bus handles *what the app should do about it*. Keeping them separate means components don't need to import each other — a deeply nested button can say `emit("DELETE_ACCOUNT")` and the top-level store handles it, no prop drilling required.
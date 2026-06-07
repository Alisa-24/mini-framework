# Mini Framework Documentation

A lightweight JavaScript framework for building modern web applications with virtual DOM, state management, routing, and custom event handling.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Getting Started](#getting-started)
- [Core Concepts](#core-concepts)
  - [DOM Abstraction](#dom-abstraction)
  - [State Management](#state-management)
  - [Routing](#routing)
  - [Event System](#event-system)
- [API Reference](#api-reference)
- [Examples](#examples)
- [Architecture](#architecture)

## Overview

This framework follows the **Inversion of Control** principle - unlike a library where you call its methods, this framework calls your code through a structured lifecycle. It manages the rendering, state updates, and routing, while you focus on building components and business logic.

## Features

### 1. **DOM Abstraction (Virtual DOM)**

The framework uses a virtual DOM approach to efficiently update the UI. Instead of directly manipulating the DOM, you create JavaScript objects representing your desired UI state. The framework handles the actual DOM updates.

### 2. **State Management**

Global state that can be accessed and modified from anywhere in your application. When state changes, all subscribed components automatically re-render.

### 3. **Client-Side Routing**

Hash-based routing that synchronizes your application state with the URL, enabling navigation without page reloads.

### 4. **Custom Event System**

A pub/sub event system separate from DOM events, allowing components to communicate without tight coupling.

## Getting Started

### Installation

Simply include the framework in your HTML:

```html
<!DOCTYPE html>
<html>
  <head>
    <title>My App</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="./app/main.js"></script>
  </body>
</html>
```

### Basic Setup

```javascript
// app/main.js
import { h, render, createRouter, getCurrentView } from "./framework/index.js";

// Define your routes
createRouter({
  "/": HomePage,
  "/about": AboutPage,
});

// Root component
function App() {
  const View = getCurrentView();
  return View();
}

// Initial render
const root = document.getElementById("app");
render(App(), root);

// Listen to route changes
window.addEventListener("hashchange", () => {
  render(App(), root);
});
```

## Core Concepts

### DOM Abstraction

#### How It Works

The framework represents HTML as JavaScript objects (Virtual DOM nodes). When you create an element using `h()`, you're creating a lightweight JavaScript object, not a real DOM element:

```javascript
// This JavaScript object:
h('div', { class: 'container' },
  h('h1', {}, 'Hello World')
)

// Represents this HTML:
<div class="container">
  <h1>Hello World</h1>
</div>

// And is actually this object:
{
  tag: 'div',
  attrs: { class: 'container' },
  children: [
    {
      tag: 'h1',
      attrs: {},
      children: ['Hello World']
    }
  ]
}
```

The `render()` function converts these objects into real DOM elements and updates the page.

#### Creating Elements

**Basic Element:**

```javascript
import { h } from "./framework/index.js";

// Create a simple div
const element = h("div", { class: "my-class" }, "Hello");
```

**Element with Multiple Attributes:**

```javascript
const input = h("input", {
  type: "text",
  placeholder: "Enter name",
  id: "name-input",
  class: "form-input",
});
```

**Nested Elements:**

```javascript
const card = h(
  "div",
  { class: "card" },
  h("h2", { class: "card-title" }, "Title"),
  h("p", { class: "card-body" }, "Description"),
  h("button", { class: "card-button" }, "Click me"),
);
```

**Elements with Arrays of Children:**

```javascript
const items = ["Apple", "Banana", "Orange"];

const list = h(
  "ul",
  { class: "fruit-list" },
  ...items.map((item) => h("li", {}, item)),
);
```

#### Adding Event Handlers

Event handlers are added using the `on` prefix followed by the event name:

```javascript
const button = h(
  "button",
  {
    onClick: () => {
      alert("Button clicked!");
    },
    onMouseover: () => {
      console.log("Mouse over button");
    },
  },
  "Click Me",
);

// Common events:
// onClick, onInput, onChange, onSubmit, onFocus, onBlur
// onKeydown, onKeyup, onMouseover, onMouseout, etc.
```

**Handling Form Input:**

```javascript
let username = "";

const input = h("input", {
  type: "text",
  onInput: (e) => {
    username = e.target.value;
    console.log("Current value:", username);
  },
});
```

#### Adding Attributes

Attributes are added through the second parameter of `h()`:

```javascript
// HTML attributes
const link = h(
  "a",
  {
    href: "https://example.com",
    target: "_blank",
    rel: "noopener",
  },
  "Visit Example",
);

// Boolean attributes
const checkbox = h("input", {
  type: "checkbox",
  checked: true, // Will be checked
  disabled: false, // Won't be disabled
});

// Data attributes
const element = h(
  "div",
  {
    "data-id": "123",
    "data-user": "john",
  },
  "Content",
);

// CSS classes
const styled = h(
  "div",
  {
    class: "container bg-blue text-white",
  },
  "Styled Content",
);
```

### State Management

#### Why State Management?

State management keeps your data synchronized across different parts of your application. When state changes, all components that depend on it automatically update.

#### Creating a Store

```javascript
import {
  createStore,
  getState,
  setState,
  subscribe,
} from "./framework/index.js";

// Initialize your store
createStore({
  user: null,
  todos: [],
  count: 0,
});
```

#### Reading State

```javascript
function MyComponent() {
  const state = getState();

  return h(
    "div",
    {},
    h("p", {}, `Count: ${state.count}`),
    h("p", {}, `Todos: ${state.todos.length}`),
  );
}
```

#### Updating State

```javascript
// Simple update
setState({ count: 5 });

// Merge with existing state
setState({ user: { name: "John", age: 30 } });

// Functional update
setState((prevState) => ({
  count: prevState.count + 1,
}));
```

#### Subscribing to Changes

```javascript
// Subscribe to state changes
const unsubscribe = subscribe((newState, prevState) => {
  console.log("State changed!", newState);
  // Re-render your app
  render(App(), root);
});

// Later: unsubscribe
unsubscribe();
```

#### Complete Example

```javascript
import {
  createStore,
  getState,
  setState,
  subscribe,
  h,
  render,
} from "./framework/index.js";

// Create store
createStore({ count: 0 });

// Component
function Counter() {
  const { count } = getState();

  return h(
    "div",
    {},
    h("h1", {}, `Count: ${count}`),
    h(
      "button",
      {
        onClick: () => setState({ count: count + 1 }),
      },
      "Increment",
    ),
    h(
      "button",
      {
        onClick: () => setState({ count: count - 1 }),
      },
      "Decrement",
    ),
  );
}

// Render on state changes
const root = document.getElementById("app");
subscribe(() => render(Counter(), root));
render(Counter(), root);
```

### Routing

#### How Routing Works

The router uses URL hash fragments (e.g., `#/about`) to enable navigation without page reloads. When the hash changes, the router determines which component to render.

#### Setting Up Routes

```javascript
import { createRouter, getCurrentView } from "./framework/index.js";

// Define route -> component mapping
createRouter({
  "/": HomePage,
  "/about": AboutPage,
  "/contact": ContactPage,
  "/404": NotFoundPage, // Optional 404 handler
});
```

#### Creating Links

```javascript
function Navigation() {
  return h(
    "nav",
    {},
    h("a", { href: "#/" }, "Home"),
    h("a", { href: "#/about" }, "About"),
    h("a", { href: "#/contact" }, "Contact"),
  );
}
```

#### Rendering Routes

```javascript
function App() {
  const View = getCurrentView();
  return h(
    "div",
    {},
    Navigation(),
    View(), // Renders the current route's component
  );
}

// Listen for route changes
window.addEventListener("hashchange", () => {
  render(App(), root);
});
```

#### Programmatic Navigation

```javascript
import { navigate } from "./framework/index.js";

function LoginButton() {
  return h(
    "button",
    {
      onClick: () => {
        // Perform login logic
        login().then(() => {
          navigate("/dashboard");
        });
      },
    },
    "Login",
  );
}
```

### Event System

#### Why a Custom Event System?

While DOM events handle user interactions (clicks, inputs), the custom event system handles application-level events. This decouples components - they don't need to know about each other, just the events they emit and listen for.

#### Difference from addEventListener()

```javascript
// DOM events (built-in browser events)
button.addEventListener("click", handleClick);

// Custom events (application events)
on("USER_LOGGED_IN", handleUserLogin);
emit("USER_LOGGED_IN", userData);
```

#### Emitting Events

```javascript
import { emit } from "./framework/index.js";

function LoginForm() {
  let username = "";

  return h(
    "form",
    {
      onSubmit: (e) => {
        e.preventDefault();
        // Emit custom event
        emit("USER_LOGIN", { username });
      },
    },
    h("input", {
      onInput: (e) => (username = e.target.value),
    }),
    h("button", { type: "submit" }, "Login"),
  );
}
```

#### Listening to Events

```javascript
import { on } from "./framework/index.js";

// Listen for events
on("USER_LOGIN", (userData) => {
  console.log("User logging in:", userData);
  // Update state, make API calls, etc.
});

// With unsubscribe
const unsubscribe = on("USER_LOGIN", handleLogin);
// Later...
unsubscribe();
```

#### Event-Driven State Updates

```javascript
import { on, setState, getState } from "./framework/index.js";

// Set up event handlers
on("ADD_TODO", (text) => {
  const { todos } = getState();
  setState({
    todos: [...todos, { id: Date.now(), text, done: false }],
  });
});

on("TOGGLE_TODO", (id) => {
  const { todos } = getState();
  setState({
    todos: todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
  });
});

// In components, just emit events
function TodoInput() {
  let text = "";

  return h("input", {
    onKeydown: (e) => {
      if (e.key === "Enter" && text.trim()) {
        emit("ADD_TODO", text.trim());
        e.target.value = "";
        text = "";
      }
    },
    onInput: (e) => (text = e.target.value),
  });
}
```

## API Reference

### Core Module (`framework/core.js`)

#### `h(tag, attrs, ...children)`

Creates a virtual DOM node.

- **tag** `string` - HTML tag name
- **attrs** `object` - Element attributes and event handlers
- **children** `...any` - Child elements (strings, numbers, or vnodes)
- **Returns:** `object` - Virtual DOM node

#### `render(vnode, container)`

Renders a virtual DOM tree into a container.

- **vnode** `object|array` - Virtual DOM node or fragment array to render
- **container** `HTMLElement` - DOM container element

#### `Fragment(attrs, ...children)`

Groups children without a wrapper element.

- **attrs** `object` - Not used (for consistency)
- **children** `...any` - Child elements
- **Returns:** `array` - Flattened children array that `render()` can mount directly

### State Module (`framework/state.js`)

#### `createStore(initialState)`

Initializes the global state store.

- **initialState** `object` - Initial state

#### `getState()`

Gets a copy of the current state.

- **Returns:** `object` - Current state

#### `setState(newState)`

Updates the state and notifies subscribers.

- **newState** `object|function` - New state or updater function

#### `subscribe(fn)`

Subscribes to state changes.

- **fn** `function(state, prevState)` - Callback function
- **Returns:** `function` - Unsubscribe function

#### `resetState(newState)`

Resets the state.

- **newState** `object` - State to reset to

### Router Module (`framework/router.js`)

#### `createRouter(routeMap)`

Initializes the router.

- **routeMap** `object` - Map of paths to components

#### `getCurrentView()`

Gets the current view component.

- **Returns:** `function` - View component

#### `getCurrentPath()`

Gets the current path.

- **Returns:** `string` - Current path

#### `navigate(path)`

Programmatically navigates to a path.

- **path** `string` - Path to navigate to

#### `onRouteChange(fn)`

Subscribes to route changes.

- **fn** `function(path)` - Callback function
- **Returns:** `function` - Unsubscribe function

### Events Module (`framework/events.js`)

#### `on(eventName, callback)`

Registers an event handler.

- **eventName** `string` - Event name
- **callback** `function` - Handler function
- **Returns:** `function` - Unsubscribe function

#### `off(eventName, callback)`

Removes an event handler.

- **eventName** `string` - Event name
- **callback** `function` - Handler to remove

#### `emit(eventName, payload)`

Emits an event.

- **eventName** `string` - Event name
- **payload** `any` - Data to pass

#### `once(eventName, callback)`

Registers a one-time handler.

- **eventName** `string` - Event name
- **callback** `function` - Handler function

#### `clearEvents(eventName)`

Clears event handlers.

- **eventName** `string` - Optional specific event

## Examples

### Complete Todo App

```javascript
// store.js
import { createStore, getState, setState, on } from "./framework/index.js";

createStore({ todos: [] });

on("ADD_TODO", (text) => {
  const { todos } = getState();
  setState({ todos: [...todos, { id: Date.now(), text, done: false }] });
});

on("TOGGLE_TODO", (id) => {
  const { todos } = getState();
  setState({
    todos: todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
  });
});

// components/TodoItem.js
import { h, emit } from "./framework/index.js";

export function TodoItem(todo) {
  return h(
    "li",
    { class: todo.done ? "done" : "" },
    h("input", {
      type: "checkbox",
      checked: todo.done,
      onChange: () => emit("TOGGLE_TODO", todo.id),
    }),
    h("span", {}, todo.text),
  );
}

// views/TodoList.js
import { h, getState, emit } from "./framework/index.js";
import { TodoItem } from "../components/TodoItem.js";

export function TodoList() {
  const { todos } = getState();
  let input = "";

  return h(
    "div",
    {},
    h("h1", {}, "Todos"),
    h("input", {
      placeholder: "What needs to be done?",
      onInput: (e) => (input = e.target.value),
      onKeydown: (e) => {
        if (e.key === "Enter" && input.trim()) {
          emit("ADD_TODO", input.trim());
          e.target.value = "";
          input = "";
        }
      },
    }),
    h("ul", {}, ...todos.map(TodoItem)),
  );
}

// main.js
import { render, subscribe } from "./framework/index.js";
import { TodoList } from "./views/TodoList.js";
import "./store.js";

const root = document.getElementById("app");

function App() {
  return TodoList();
}

subscribe(() => render(App(), root));
render(App(), root);
```

### Multi-Page App with Routing

```javascript
// views/Home.js
export function Home() {
  return h(
    "div",
    {},
    h("h1", {}, "Home Page"),
    h("a", { href: "#/about" }, "About Us"),
  );
}

// views/About.js
export function About() {
  return h(
    "div",
    {},
    h("h1", {}, "About Page"),
    h("a", { href: "#/" }, "Back Home"),
  );
}

// main.js
import { h, render, createRouter, getCurrentView } from "./framework/index.js";
import { Home } from "./views/Home.js";
import { About } from "./views/About.js";

createRouter({
  "/": Home,
  "/about": About,
});

const root = document.getElementById("app");

function App() {
  const View = getCurrentView();
  return View();
}

window.addEventListener("hashchange", () => render(App(), root));
render(App(), root);
```

## Architecture

### Why It Works This Way

#### 1. **Virtual DOM for Performance**

Direct DOM manipulation is slow. By creating a JavaScript representation of the UI first, the framework can optimize updates. In this implementation, we use a simple re-render approach, but the structure allows for future optimization with DOM diffing.

#### 2. **Centralized State**

Having a single source of truth (the global state) makes it easier to:

- Debug (all data in one place)
- Share data between components
- Maintain consistency

#### 3. **Hash-Based Routing**

Using URL hash fragments (`#/path`) allows:

- Navigation without server requests
- Browser history integration
- Easy implementation without server configuration

#### 4. **Event-Driven Architecture**

The custom event system enables:

- Loose coupling between components
- Easier testing (mock events)
- Clear separation of concerns

### Data Flow

```
User Action (click, input, etc.)
    ↓
Event Handler / Component Logic
    ↓
emit() Custom Event
    ↓
Event Listener (in store.js)
    ↓
setState() Updates State
    ↓
State Change Triggers Subscribers
    ↓
render() Re-renders UI
    ↓
Updated DOM
```

### File Structure

```
mini-framework/
├── framework/           # Framework source code
│   ├── core.js         # Virtual DOM & rendering
│   ├── state.js        # State management
│   ├── router.js       # Client-side routing
│   ├── events.js       # Event system
│   └── index.js        # Main exports
├── app/                # Your application
│   ├── main.js         # App entry point
│   ├── store.js        # State & event handlers
│   ├── components/     # Reusable components
│   └── views/          # Page components
├── index.html          # HTML entry
└── style.css           # Styles
```

## Running the TodoMVC Demo

1. Open `index.html` in a browser (or use a local server)
2. Navigate to `#/todos` to see the TodoMVC implementation
3. The app demonstrates:
   - Adding todos
   - Toggling completion
   - Editing todos (double-click)
   - Filtering (All/Active/Completed)
   - Clearing completed todos
   - Toggle all todos

## License

MIT - Feel free to use this framework for learning and projects!

// app/views/Todos.js
//
// The main todo view. Handles the input, the list, and the footer.
//
// Filter state is derived from the URL — getCurrentPath() returns
// "/todos", "/todos/active", or "/todos/completed". We parse the active
// filter from that so the URL and the UI are always in sync.

import { h, getState, emit, getCurrentPath } from "../../framework/index.js";
import TodoItem from "../components/TodoItem.js";

export default function Todos() {
  const { todos, editingId } = getState();

  // Read the filter from the URL, not from state.
  // This is the single source of truth — no separate filter value to drift.
  const filter = getFilterFromPath(getCurrentPath());

  const visibleTodos = todos.filter((todo) => {
    if (filter === "active")    return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true;
  });

  const activeCount    = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeCount;
  const allCompleted   = todos.length > 0 && activeCount === 0;

  return h(
    "div",
    {},

    h(
      "section",
      { class: "todoapp" },

      // Header
      h(
        "header",
        { class: "header" },
        h("h1", {}, "todos"),
        NewTodoInput()
      ),

      // Main list — only rendered when there's something to show
      todos.length > 0 &&
        h(
          "section",
          { class: "main" },
          h("input", {
            id: "toggle-all",
            class: "toggle-all",
            type: "checkbox",
            checked: allCompleted,
            onChange: () => emit("TOGGLE_ALL", !allCompleted),
          }),
          h("label", { for: "toggle-all" }, "Mark all as complete"),
          h(
            "ul",
            { class: "todo-list" },
            ...visibleTodos.map((todo) => TodoItem(todo, editingId))
          )
        ),

      // Footer — only rendered when there's something to show
      todos.length > 0 &&
        h(
          "footer",
          { class: "footer" },

          h(
            "span",
            { class: "todo-count" },
            h("strong", {}, String(activeCount)),
            ` item${activeCount !== 1 ? "s" : ""} left`
          ),

          h(
            "ul",
            { class: "filters" },
            FilterLink("All",       "#/todos",           filter === "all"),
            FilterLink("Active",    "#/todos/active",    filter === "active"),
            FilterLink("Completed", "#/todos/completed", filter === "completed")
          ),

          completedCount > 0 &&
            h(
              "button",
              { class: "clear-completed", onClick: () => emit("CLEAR_COMPLETED") },
              "Clear completed"
            )
        )
    ),

    // Info footer — sits below the app card
    h(
      "footer",
      { class: "info" },
      h("p", {}, "Double-click to edit a todo"),
      h("p", {}, "Created with Mini Framework")
    )
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function NewTodoInput() {
  // Kept local — no need to put every keypress into state
  let inputText = "";

  return h("input", {
    class: "new-todo",
    placeholder: "What needs to be done?",
    autofocus: true,
    onInput: (e) => {
      inputText = e.target.value;
    },
    onKeydown: (e) => {
      if (e.key === "Enter" && inputText.trim()) {
        emit("ADD_TODO", inputText.trim());
        e.target.value = "";
        inputText = "";
      }
    },
  });
}

// active prop controls the .selected class — that's what makes the
// highlighted filter tab work visually
function FilterLink(label, href, active) {
  return h(
    "li",
    {},
    h("a", { href, class: active ? "selected" : "" }, label)
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getFilterFromPath(path) {
  if (path === "/todos/active")    return "active";
  if (path === "/todos/completed") return "completed";
  return "all"; // covers "/todos" and anything else
}
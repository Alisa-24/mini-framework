import { h, getState, emit } from "../../framework/index.js";
import TodoItem from "../components/TodoItem.js";

export default function Todos() {
  const { todos, filter } = getState();
  let inputText = "";

  // Filter todos based on current filter
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.completed;
    if (filter === "completed") return todo.completed;
    return true; // "all"
  });

  const activeTodoCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeTodoCount;
  const allCompleted = todos.length > 0 && activeTodoCount === 0;

  return h(
    "div",
    {},
    h(
      "section",
      { class: "todoapp" },
      h(
        "header",
        { class: "header" },
        h("h1", {}, "todos"),
        h("input", {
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
        })
      ),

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
          h("label", { for: "toggle-all" }),

          h(
            "ul",
            { class: "todo-list" },
            ...filteredTodos.map((todo) => TodoItem(todo))
          )
        ),

      todos.length > 0 &&
        h(
          "footer",
          { class: "footer" },
          h(
            "span",
            { class: "todo-count" },
            h("strong", {}, String(activeTodoCount)),
            ` item${activeTodoCount !== 1 ? "s" : ""} left`
          ),

          h(
            "ul",
            { class: "filters" },
            h(
              "li",
              {},
              h(
                "a",
                {
                  href: "#/todos",
                  class: filter === "all" ? "selected" : "",
                  onClick: () => emit("SET_FILTER", "all"),
                },
                "All"
              )
            ),
            h(
              "li",
              {},
              h(
                "a",
                {
                  href: "#/todos/active",
                  class: filter === "active" ? "selected" : "",
                  onClick: () => emit("SET_FILTER", "active"),
                },
                "Active"
              )
            ),
            h(
              "li",
              {},
              h(
                "a",
                {
                  href: "#/todos/completed",
                  class: filter === "completed" ? "selected" : "",
                  onClick: () => emit("SET_FILTER", "completed"),
                },
                "Completed"
              )
            )
          ),

          completedCount > 0 &&
            h(
              "button",
              {
                class: "clear-completed",
                onClick: () => emit("CLEAR_COMPLETED"),
              },
              "Clear completed"
            )
        )
    ),
    h(
      "div",
      { class: "back-nav" },
      h("a", { href: "#/", class: "back-button" }, "← Back to Home")
    )
  );
}

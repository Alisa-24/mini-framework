import { h, emit, getState } from "../../framework/index.js";

export default function TodoItem(todo) {
  const { editingId } = getState();
  const isEditing = editingId === todo.id;

  if (isEditing) {
    let editText = todo.text;

    return h(
      "li",
      { class: "editing" },
      h("input", {
        class: "edit",
        type: "text",
        value: todo.text,
        onInput: (e) => {
          editText = e.target.value;
        },
        onBlur: () => {
          if (editText.trim()) {
            emit("EDIT_TODO", { id: todo.id, text: editText.trim() });
          } else {
            emit("REMOVE_TODO", todo.id);
          }
        },
        onKeydown: (e) => {
          if (e.key === "Enter") {
            e.target.blur();
          } else if (e.key === "Escape") {
            emit("SET_EDITING", null);
          }
        },
      })
    );
  }

  return h(
    "li",
    {
      class: todo.completed ? "completed" : "",
    },
    h(
      "div",
      { class: "view" },
      h("input", {
        class: "toggle",
        type: "checkbox",
        checked: todo.completed,
        onChange: () => emit("TOGGLE_TODO", todo.id),
      }),

      h(
        "label",
        {
          onDblclick: () => emit("SET_EDITING", todo.id),
        },
        todo.text
      ),

      h("button", {
        class: "destroy",
        onClick: () => emit("REMOVE_TODO", todo.id),
      })
    )
  );
}

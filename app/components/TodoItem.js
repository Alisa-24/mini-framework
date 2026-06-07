// app/components/TodoItem.js
//
// Single todo row. Two modes: view (normal) and editing (double-click).
//
// The edit mode has a save button next to the input. The tricky part is
// that clicking the button fires onBlur on the input first (since focus
// moves away), so we can't let onBlur commit the save — it would fire
// before the button's onClick runs and we'd lose the button click entirely.
//
// Fix: onBlur only cancels editing (restores original text). Saving
// happens explicitly via Enter key or the save button's onClick.

import { h, emit } from "../../framework/index.js";

export default function TodoItem(todo, editingId) {
  const isEditing = editingId === todo.id;
  return isEditing ? EditingRow(todo) : ViewRow(todo);
}

// ─── View row ────────────────────────────────────────────────────────────────

function ViewRow(todo) {
  return h(
    "li",
    { class: todo.completed ? "completed" : "" },
    h(
      "div",
      { class: "view" },
      h("input", {
        class: "toggle",
        type: "checkbox",
        checked: todo.completed,
        onChange: () => emit("TOGGLE_TODO", todo.id),
      }),
      h("label", { onDblclick: () => emit("SET_EDITING", todo.id) }, todo.text),
      h("button", {
        class: "destroy",
        onClick: () => emit("REMOVE_TODO", todo.id),
      })
    )
  );
}

// ─── Edit row ────────────────────────────────────────────────────────────────

function EditingRow(todo) {
  let editText = todo.text;

  // Shared save logic used by both Enter key and the save button.
  function save() {
    const trimmed = editText.trim();
    if (trimmed) {
      emit("EDIT_TODO", { id: todo.id, text: trimmed });
    } else {
      // Empty = delete, same as standard TodoMVC behaviour.
      emit("REMOVE_TODO", todo.id);
    }
  }

  return h(
    "li",
    { class: "editing" },
    h(
      "div",
      { class: "edit-wrapper" },
      h("input", {
        class: "edit",
        type: "text",
        value: todo.text,
        autofocus: true,

        onInput: (e) => {
          editText = e.target.value;
        },

        onKeydown: (e) => {
          if (e.key === "Enter") {
            save();
          } else if (e.key === "Escape") {
            // Escape cancels — don't save, just exit edit mode.
            emit("SET_EDITING", null);
          }
        },

        // onBlur here only handles the case where the user clicks
        // somewhere completely outside the edit row (not the save button).
        // We use mousedown on the button + preventDefault to stop blur
        // firing before the click, so this only runs for real outside clicks.
        onBlur: () => {
          // If editingId is still this todo, the user clicked outside
          // without saving — treat that as a cancel.
          emit("SET_EDITING", null);
        },
      }),

      h("button", {
        class: "edit-save",
        // mousedown fires before blur. Calling preventDefault here stops
        // the input from losing focus before onClick runs, which means
        // the onBlur cancel above doesn't fire when the button is clicked.
        onMousedown: (e) => e.preventDefault(),
        onClick: save,
      }, "Save")
    )
  );
}
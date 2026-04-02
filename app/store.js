import { createStore, getState, setState, on } from "../framework/index.js";

createStore({
  todos: [],
  filter: "all",
  editingId: null,
});

function addTodo(text) {
  const { todos } = getState();
  setState({
    todos: [...todos, { id: Date.now(), text, completed: false }],
  });
}

function toggleTodo(id) {
  const { todos } = getState();
  setState({
    todos: todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ),
  });
}

function removeTodo(id) {
  const { todos } = getState();
  setState({
    todos: todos.filter((todo) => todo.id !== id),
  });
}

function editTodo({ id, text }) {
  const { todos } = getState();
  setState({
    todos: todos.map((todo) => (todo.id === id ? { ...todo, text } : todo)),
    editingId: null,
  });
}

function setEditing(id) {
  setState({ editingId: id });
}

function setFilter(filter) {
  setState({ filter });
}

function toggleAll(completed) {
  const { todos } = getState();
  setState({
    todos: todos.map((todo) => ({ ...todo, completed })),
  });
}

function clearCompleted() {
  const { todos } = getState();
  setState({
    todos: todos.filter((todo) => !todo.completed),
  });
}

on("ADD_TODO", addTodo);
on("TOGGLE_TODO", toggleTodo);
on("REMOVE_TODO", removeTodo);
on("EDIT_TODO", editTodo);
on("SET_EDITING", setEditing);
on("SET_FILTER", setFilter);
on("TOGGLE_ALL", toggleAll);
on("CLEAR_COMPLETED", clearCompleted);

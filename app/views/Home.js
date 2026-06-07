// app/views/Home.js
//
// Landing page — just an intro and a link to the todo list.
// Nothing interactive here; it's purely presentational.

import { h } from "../../framework/index.js";

export default function Home() {
  return h(
    "div",
    { class: "home-page" },
    h("h1", {}, "Mini Framework"),
    h(
      "p",
      {},
      "A lightweight JavaScript framework with DOM abstraction, routing, " +
        "state management, and a custom event system."
    ),
    h("a", { href: "#/todos", class: "go-todos" }, "Open TodoMVC →")
  );
}
import { h } from "../../framework/index.js";

export default function Home() {
  return h("div", { class: "home-page" },
    h("h1", {}, "Mini Framework TodoMVC"),
    h("p", {}, "This TodoMVC app is built using a custom JavaScript framework."),
    h("a", {
      href: "#/todos",
      class: "go-todos"
    }, "Go to Todos")
  );
}

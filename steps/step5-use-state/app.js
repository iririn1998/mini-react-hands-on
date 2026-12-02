// Step 5: useState で「状態を持つ」コンポーネントを作る
const { createElement: h, render, useState } = MiniReact;

function Counter({ label }) {
  const [count, setCount] = useState(0);

  return h(
    "div",
    { className: "counter" },
    h("span", null, `${label}: ${count}`),
    h("button", { onClick: () => setCount(count + 1) }, "+1"),
    h("button", { onClick: () => setCount((c) => c - 1) }, "-1")
  );
}

function TodoApp() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState([
    { title: "牛乳を買う", done: false },
    { title: "Mini React を作る", done: true },
  ]);

  const addTodo = (e) => {
    e.preventDefault(); // フォーム送信でページがリロードされないように
    if (!text.trim()) return;
    setTodos([...todos, { title: text, done: false }]);
    setText("");
  };

  const toggleTodo = (index) => {
    setTodos(todos.map((todo, i) => (i === index ? { ...todo, done: !todo.done } : todo)));
  };

  const removeTodo = (index) => {
    setTodos(todos.filter((_, i) => i !== index));
  };

  const remaining = todos.filter((todo) => !todo.done).length;

  return h(
    "div",
    null,
    h(
      "form",
      { onSubmit: addTodo },
      h("input", {
        value: text,
        placeholder: "やることを入力して Enter",
        onInput: (e) => setText(e.target.value),
      }),
      h("button", null, "追加")
    ),
    h(
      "ul",
      null,
      todos.map((todo, index) =>
        h(
          "li",
          null,
          h(
            "label",
            { className: todo.done ? "done" : "" },
            h("input", {
              type: "checkbox",
              checked: todo.done,
              onChange: () => toggleTodo(index),
            }),
            todo.title
          ),
          h("button", { onClick: () => removeTodo(index) }, "削除")
        )
      )
    ),
    h("p", null, `残り ${remaining} 件`)
  );
}

function App() {
  return h(
    "div",
    { className: "card" },
    h("h1", null, "Mini React"),
    h("h2", null, "カウンター"),
    h(Counter, { label: "A" }),
    h(Counter, { label: "B" }),
    h("h2", null, "Todo"),
    h(TodoApp)
  );
}

render(h(App), document.getElementById("root"));

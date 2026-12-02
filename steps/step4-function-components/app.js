// Step 4: 関数コンポーネントで UI を部品に分ける
const { createElement: h, render } = MiniReact;
const container = document.getElementById("root");

function Greeting({ name }) {
  return h("p", null, `こんにちは、${name} さん!`);
}

function Clock() {
  return h("p", null, "現在時刻: ", h("strong", null, new Date().toLocaleTimeString()));
}

function App() {
  return h(
    "div",
    { className: "card" },
    h("h1", null, "Mini React"),
    h(Greeting, { name: "React" }),
    h(Clock),
    h("input", { placeholder: "ここに文字を入力してみよう" })
  );
}

render(h(App), container);

// まだ state がないので、時刻の更新は外から render を呼んで行う(Step 5 で解決)
setInterval(() => {
  render(h(App), container);
}, 1000);

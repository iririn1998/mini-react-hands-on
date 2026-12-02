// Step 1: 仮想DOM を作って中身を覗いてみる
const h = MiniReact.createElement;

const element = h(
  "div",
  { id: "app" },
  h("h1", null, "Hello, Mini React!"),
  h("p", { className: "lead" }, "これは仮想DOMです")
);

// DevTools のコンソールで中身を確認しよう
console.log(element);

// 画面にも JSON で表示しておく(まだ render がないので)
const pre = document.createElement("pre");
pre.textContent = JSON.stringify(element, null, 2);
document.getElementById("root").appendChild(pre);

// Step 3: 差分更新で「変わったところだけ」DOM を書き換える
const { createElement: h, render } = MiniReact;
const container = document.getElementById("root");

function view() {
  return h(
    "div",
    { className: "card" },
    h("h1", null, "Mini React"),
    h("p", null, "現在時刻: ", h("strong", null, new Date().toLocaleTimeString())),
    h("input", { placeholder: "ここに文字を入力してみよう" }),
    h("button", { onClick: () => alert("クリックされました!") }, "クリック")
  );
}

render(view(), container);

// もう innerHTML = "" で消さない!
// 毎秒 render を呼ぶだけで、前回との差分(時刻の文字)だけが更新される
setInterval(() => {
  render(view(), container);
}, 1000);

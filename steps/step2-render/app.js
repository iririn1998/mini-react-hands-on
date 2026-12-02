// Step 2: 仮想DOM を本物の DOM として画面に表示する
const { createElement: h, render } = MiniReact;
const container = document.getElementById("root");

// 現在時刻を含む画面を「仮想DOM」として組み立てる関数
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

// 毎秒「全部消して作り直す」ナイーブな再描画
// → input に文字を入力すると…? (Step 3 でこの問題を解決します)
setInterval(() => {
  container.innerHTML = "";
  render(view(), container);
}, 1000);

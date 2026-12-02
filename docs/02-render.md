# Step 2: render — 仮想DOM を画面に表示する(8分)

## 🎯 ゴール

仮想DOM から本物の DOM を作って画面に表示する `render` を実装する。
そして「毎回ぜんぶ作り直す」やり方の **問題点** を体験する。

## 💡 解説

仮想DOM は木構造なので、**再帰** で本物の DOM に変換できます。1 つのノードに対してやることは 3 つだけです。

```
mount(vnode)
  ① type を見て DOM ノードを作る
       "TEXT_ELEMENT" → document.createTextNode("")
       それ以外        → document.createElement(type)    例: "div", "h1"
  ② props を DOM に設定する
       onXxx  → addEventListener("xxx", 関数)            例: onClick → "click"
       その他 → dom[key] = 値                            例: dom.className = "card"
  ③ children をそれぞれ mount して appendChild(再帰)
```

テキストノードの文字は `nodeValue` というプロパティで設定できます。
Step 1 で文字列を `{ nodeValue: "..." }` という props に包んでおいたので、② の `dom[key] = 値` がそのまま使えます。

> 💡 `class` ではなく `className` と書くのは、DOM のプロパティ名が `className` だからです。
> React で `className` と書く理由もこれです。

## ✍️ 書くコード

### `workspace/mini-react.js`

「Step 2」のコメントの下に追加し、`return` に `render` を追加します。

```js
  // ---------------------------------------------------------
  //  Step 2: mount — 仮想DOM から本物の DOM を作る
  // ---------------------------------------------------------
  function mount(vnode) {
    const dom =
      vnode.type === TEXT_ELEMENT
        ? document.createTextNode("")
        : document.createElement(vnode.type);

    updateProps(dom, {}, vnode.props);
    vnode.props.children.forEach((child) => dom.appendChild(mount(child)));

    return dom;
  }

  const isEvent = (key) => key.startsWith("on");
  const toEventType = (key) => key.slice(2).toLowerCase(); // onClick → click

  function updateProps(dom, prevProps, nextProps) {
    // ※ prevProps は Step 3 で使います
    for (const key in nextProps) {
      if (key === "children") continue;
      if (isEvent(key)) {
        dom.addEventListener(toEventType(key), nextProps[key]);
      } else {
        dom[key] = nextProps[key];
      }
    }
  }

  function render(element, container) {
    container.appendChild(mount(element));
  }
```

```js
  return { createElement, render };
```

### `workspace/app.js`

まるごと置き換えます。

```js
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
```

## ✅ 動作確認

- [ ] カードが表示され、時刻が毎秒更新される
- [ ] 「クリック」ボタンでアラートが出る(イベントが登録できている)
- [ ] DevTools の Elements パネルで、本物の DOM が作られていることを確認

### 🤔 問題を体験しよう

input に文字を入力してみてください。

**1 秒ごとに入力した文字が消えて、フォーカスも外れてしまいます。**

原因は `container.innerHTML = ""` で **DOM をまるごと捨てて作り直している** からです。
input の DOM ノードが毎回新品になるので、入力中の文字やフォーカス、スクロール位置などの「DOM が持っている状態」が失われます。
しかも、変わったのは時刻の文字だけなのに、全部の DOM を作り直すのは無駄です。

Elements パネルを見ると、毎秒 **カード全体** が紫色にハイライト(=再生成)されているのがわかります。

👉 **変わったところだけ更新したい** — これが次の Step のテーマです。

## 🔍 本家 React では

- 本家の `createRoot(container).render(<App />)` も、初回は同じように仮想DOM から DOM を作ります
- 本家は `onClick` を個々の DOM に登録せず、ルート要素でまとめて受け取る「イベント委譲」を使っています

---

完成コード: [`steps/step2-render/`](../steps/step2-render/)

次へ → [Step 3: 差分更新(reconcile)](./03-reconciliation.md)

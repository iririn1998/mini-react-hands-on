# Step 4: 関数コンポーネント — UI を部品にする(6分)

## 🎯 ゴール

`h(Greeting, { name: "React" })` のように、**関数をコンポーネントとして使える** ようにする。

## 💡 解説

### コンポーネントは「props を受け取って仮想DOM を返す関数」

```js
function Greeting({ name }) {
  return h("p", null, `こんにちは、${name} さん!`);
}

h(Greeting, { name: "React" });
// → { type: Greeting(関数そのもの), props: { name: "React", children: [] } }
```

`createElement` は Step 1 のままで OK。`type` に文字列ではなく **関数** が入るだけです。

### 関数コンポーネントには「自分の DOM」がない

`<Greeting>` という HTML タグは存在しません。なので処理はシンプルで、

1. 関数を実行して、返ってきた仮想DOM(`rendered`)を受け取る
2. その `rendered` を、これまで通り mount / reconcile する

```
 h(App)                      ← type が関数。DOM はない
   └ rendered: h("div")      ← App() を実行した結果。こっちが本物の DOM になる
        ├ h("h1")
        ├ h(Greeting)        ← type が関数
        │   └ rendered: h("p")
        └ h(Clock)           ← type が関数
            └ rendered: h("p")
```

コンポーネントの仮想DOM には、次回の差分計算のために 2 つを覚えさせておきます。

- `vnode.rendered` … 関数を実行した結果の仮想DOM
- `vnode.dom` … `rendered` の DOM(削除・置換のときに使う)

## ✍️ 書くコード

### `workspace/mini-react.js`

変更は 3 か所です。

**① `mount` の先頭に、関数コンポーネントの分岐を追加**

`function mount(vnode) {` の行の **直後**(`const dom =` より前)に、次の `if` ブロックを貼り付けます。

```js
    // 関数コンポーネントなら、関数を実行した結果をマウントする
    if (typeof vnode.type === "function") {
      const rendered = renderComponent(vnode);
      vnode.rendered = rendered;
      vnode.dom = mount(rendered);
      return vnode.dom;
    }
```

**② `reconcile` の【置換】と【更新】の間に、コンポーネントの分岐を追加**

`reconcile` の中の【置換】の `if` ブロックの **後**(`// 【更新】` のコメントより前)に、次の `if` ブロックを貼り付けます。

```js
    // 【コンポーネント】関数を実行して、その結果同士を比べる
    if (typeof newVNode.type === "function") {
      const rendered = renderComponent(newVNode);
      reconcile(parentDom, oldVNode.rendered, rendered);
      newVNode.rendered = rendered;
      newVNode.dom = rendered.dom;
      return;
    }
```

> 💡 貼り付けたあとの `mount` と `reconcile` の全体は、完成コード
> [`steps/step4-function-components/mini-react.js`](../steps/step4-function-components/mini-react.js) で確認できます。

**③ 「Step 4」のコメントの下に `renderComponent` を追加**

```js
  // ---------------------------------------------------------
  //  Step 4: 関数コンポーネント
  // ---------------------------------------------------------
  function renderComponent(vnode) {
    // 関数コンポーネントは「props を受け取って仮想DOM を返す関数」
    return vnode.type(vnode.props);
  }
```

> 💡 わざわざ関数に切り出しているのは、Step 5 でここに `useState` のための処理を足すからです。

### `workspace/app.js`

まるごと置き換えます。

```js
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
```

## ✅ 動作確認

- [ ] 「こんにちは、React さん!」と表示される
- [ ] 時刻が毎秒更新され、input の文字は消えない(差分更新はコンポーネントでも効いている)
- [ ] Elements パネルを見ると `<Greeting>` や `<Clock>` というタグは **存在しない**

## 🔍 本家 React では

- 本家でもコンポーネントは DOM を持たず、返した要素が DOM になります(React DevTools でだけコンポーネントが見えるのはこのため)
- このミニ版ではコンポーネントが必ず要素を 1 つ返す前提です。本家は `null` や Fragment(`<>...</>`)も返せます
- 本家は props が変わっていなければ再レンダリングをスキップする最適化(`React.memo`)なども持っています

---

完成コード: [`steps/step4-function-components/`](../steps/step4-function-components/)

次へ → [Step 5: useState](./05-use-state.md)

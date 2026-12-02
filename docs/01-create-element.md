# Step 1: createElement — 仮想DOM を作る(7分)

## 🎯 ゴール

`createElement` を実装して、「仮想DOM はただの JavaScript オブジェクト」だと体感する。

## 💡 解説

### JSX の正体

JSX はそのままではブラウザで動きません。ビルド時に Babel などが、**要素を作る関数の呼び出し** に変換します。
この教材では、変換先の関数を `h` にする方式を使います。

```jsx
// あなたが書く JSX
<div id="app">
  <h1>Hello</h1>
  テキスト
</div>
```

```js
// ビルド後(変換先を h にした場合)
h(
  "div",
  { id: "app" },
  h("h1", null, "Hello"),
  "テキスト"
);
```

つまり `createElement(type, props, ...children)` さえ作れば、JSX の受け皿ができます。
`h` は `createElement` の短い別名で、Vue や Preact でもよく使われる慣習です。
このハンズオンではビルドツールを使わないので、JSX の代わりに直接 `h(...)` と書きます
(Step 5 のおまけで、`/** @jsx h */` を使って本当に JSX から `h(...)` に変換してみます)。

> 💡 本家 React の変換先は、方式によって違います。以前の方式(クラシック)では `React.createElement(...)` でした。
> React 19 で必須になった新しい方式では、`react/jsx-runtime` の `jsx(...)` / `jsxs(...)` が自動で読み込まれ、
> children も props の中に入れて渡します。どちらも「JSX は関数呼び出しに変換されるだけ」という点は同じです。

### 仮想DOM の形

`createElement` が返すのは、こんな **ただのオブジェクト** です。DOM はまだ一切触りません。

```js
{
  type: "div",
  props: {
    id: "app",
    children: [
      { type: "h1", props: { children: [ { type: "TEXT_ELEMENT", props: { nodeValue: "Hello", children: [] } } ] } },
      { type: "TEXT_ELEMENT", props: { nodeValue: "テキスト", children: [] } },
    ],
  },
}
```

ポイントは **文字列も `TEXT_ELEMENT` という仮想DOM に包む** こと。
こうすると、子要素がすべて同じ形 `{ type, props }` になり、後の処理が単純になります。

## ✍️ 書くコード

### `workspace/mini-react.js`

「Step 1」のコメントの下に追加し、最後の `return` を更新します。

```js
  // ---------------------------------------------------------
  //  Step 1: createElement — 仮想DOM(ただのオブジェクト)を作る
  // ---------------------------------------------------------
  const TEXT_ELEMENT = "TEXT_ELEMENT";

  function createElement(type, props, ...children) {
    return {
      type,
      props: {
        ...props,
        children: children
          .flat() // map() で作った配列を平らにする
          .filter((child) => child != null && typeof child !== "boolean") // null / undefined / true / false は描画しない
          .map((child) => (typeof child === "object" ? child : createTextElement(child))),
      },
    };
  }

  function createTextElement(text) {
    return {
      type: TEXT_ELEMENT,
      props: { nodeValue: String(text), children: [] },
    };
  }
```

```js
  return { createElement };
```

<details>
<summary>📝 children の 3 つの処理について</summary>

| 処理           | 目的                                 | 例                                                          |
| -------------- | ------------------------------------ | ----------------------------------------------------------- |
| `.flat()`      | 配列の子を展開する                   | `todos.map(...)` は配列を返すので、そのままだと入れ子になる |
| `.filter(...)` | 描画しない値を捨てる                 | `isOpen && h("p", ...)` と書くと `false` が来ることがある   |
| `.map(...)`    | 文字列・数値を `TEXT_ELEMENT` に包む | `"Hello"` や `count`(数値)                                  |

</details>

### `workspace/app.js`

中身を **まるごと** 以下に置き換えます。

```js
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
```

## ✅ 動作確認

ブラウザをリロードして、

- [ ] 画面に仮想DOM の JSON が表示される
- [ ] コンソールの `console.log` を展開すると、`type` と `props.children` の入れ子構造が見える
- [ ] 文字列 `"Hello, Mini React!"` が `TEXT_ELEMENT` に包まれている

## 🔍 本家 React では

- 本家の要素オブジェクトにも `type` と `props` があり、`props.children` で子を持つ点は同じです
- 本家は文字列を `TEXT_ELEMENT` で包まず、そのまま扱います(ここでは実装を簡単にするために包んでいます)
- 実際に `console.log(<div />)` すると、`$$typeof`(React の要素であることを示す Symbol)や `key`、`ref` などのフィールドも見えます

---

完成コード: [`steps/step1-create-element/`](../steps/step1-create-element/)

次へ → [Step 2: render](./02-render.md)

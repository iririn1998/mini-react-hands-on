# Step 5: useState — 状態を持たせる(7分)

## 🎯 ゴール

`useState` を実装して、**state を更新すると自動で画面が再描画される** ようにする。
そして「Hooks をなぜ if の中で呼んではいけないのか」を理解する。

## 💡 解説

### state はどこに保存する?

関数コンポーネントは毎回ただ実行されるだけなので、関数の中の変数は毎回リセットされます。

```js
function Counter() {
  let count = 0; // ← 毎回 0 に戻ってしまう
  // ...
}
```

そこで、**コンポーネントの仮想DOM に `hooks` という配列を持たせて、そこに state を保存** します。
再レンダリングのたびに新しい仮想DOM ができますが、`reconcile` で **古い仮想DOM から `hooks` を引き継ぐ** ことで state が保たれます。

### どの state かは「呼び出し順」で決まる

`useState` には名前もキーもありません。**そのコンポーネントの中で何番目に呼ばれたか(`hookIndex`)** で、どの箱を使うかを決めます。

| `TodoApp()` の中           | 1 回目のレンダリング               | 2 回目のレンダリング                   |
| -------------------------- | ---------------------------------- | -------------------------------------- |
| 開始時の `hooks`           | `[]`(空)                           | `[{ state: "abc" }, { state: [...] }]` |
| 1 番目の `useState("")`    | `hooks[0]` を初期値 `""` で作る    | `hooks[0]` を読む → `"abc"`            |
| 2 番目の `useState([...])` | `hooks[1]` を初期値 `[...]` で作る | `hooks[1]` を読む → `[...]`            |

だから、もし `if` の中で `useState` を呼ぶと、条件によって番号がずれて **別の state を読んでしまいます**。
これが React の「**Hooks はトップレベルで呼ぶ**」というルールの理由です。

### setState の流れ

```
ボタンをクリック
  → setCount(count + 1)
  → hook.state を書き換える
  → rerender(): ルートからもう一度 render
      → reconcile で Counter の新しい vnode に古い hooks を引き継ぐ
      → Counter() が再実行され、useState が「更新後の値」を返す
      → 差分だけ DOM に反映(Step 3 の仕組み)
```

## ✍️ 書くコード

### `workspace/mini-react.js`

変更は 4 か所です。

**① 「Step 5」のコメントの下に `useState` と `rerender` を追加**

```js
  // ---------------------------------------------------------
  //  Step 5: useState
  // ---------------------------------------------------------
  let currentComponent = null; // いまレンダリング中のコンポーネント
  let hookIndex = 0; // そのコンポーネントで何番目の hook か

  function useState(initialValue) {
    const component = currentComponent;
    if (!component) {
      throw new Error("useState はコンポーネントの中で呼び出してください");
    }
    const index = hookIndex++;

    // 初回レンダリングなら、初期値で「箱」を作る
    if (!component.hooks[index]) {
      component.hooks[index] = { state: initialValue };
    }
    const hook = component.hooks[index];

    const setState = (action) => {
      hook.state = typeof action === "function" ? action(hook.state) : action;
      rerender();
    };

    return [hook.state, setState];
  }

  function rerender() {
    // ルートからもう一度レンダリングし、前回との差分だけを DOM に反映する
    render({ type: currentRoot.type, props: currentRoot.props }, rootContainer);
  }
```

**② `renderComponent` で「いまレンダリング中のコンポーネント」を記録する**

```js
  function renderComponent(vnode) {
    // ★追加: これからレンダリングするコンポーネントを覚えておく
    currentComponent = vnode;
    hookIndex = 0;
    vnode.hooks = vnode.hooks || [];

    const rendered = vnode.type(vnode.props);

    currentComponent = null; // ★追加
    return rendered;
  }
```

**③ `reconcile` の【コンポーネント】で、古い hooks を引き継ぐ**(1 行追加)

```js
    // 【コンポーネント】関数を実行して、その結果同士を比べる
    if (typeof newVNode.type === "function") {
      newVNode.hooks = oldVNode.hooks; // ★追加: state を引き継ぐ
      const rendered = renderComponent(newVNode);
      reconcile(parentDom, oldVNode.rendered, rendered);
      newVNode.rendered = rendered;
      newVNode.dom = rendered.dom;
      return;
    }
```

**④ `return` に `useState` を追加**

```js
  return { createElement, render, useState };
```

> 💡 `setState(c => c + 1)` のように **関数** も渡せるようにしています。本家 React と同じ書き方です。

### `workspace/app.js`

まるごと置き換えます。もう `setInterval` で外から `render` を呼ぶ必要はありません!

```js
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
```

> 💡 テキスト入力には `onInput` を使っています。ブラウザ標準の `change` イベントは、テキスト入力では
> **値が確定したとき(フォーカスが外れたときなど)** にしか発火しないからです。
> 本家 React の `onChange` は、名前は change でも 1 文字ごとに呼ばれるように作られています(標準の `input` イベント相当)。
> チェックボックスは標準の `change` がクリック直後に発火するので、`onChange` のままで OK です。

## ✅ 動作確認

- [ ] カウンター A と B が **それぞれ独立して** 増減する(state がコンポーネントごとに保存されている)
- [ ] Todo を入力して Enter で追加できる。入力中にフォーカスが外れない
- [ ] Todo のチェックボックス(またはテキスト)をクリックすると打ち消し線がつく / 「削除」で消える
- [ ] キーボードだけでも操作できる(Tab でチェックボックスに移動して Space で切り替え)
- [ ] 「残り n 件」が自動で更新される

### 🧪 やってみよう: Hooks のルールを破ると?(時間があれば)

`TodoApp` の 2 つの `useState` の間に、**条件付きの `useState`** を入れてみます。

```js
function TodoApp() {
  const [text, setText] = useState("");
  if (text === "") {
    useState("ダミー"); // ← 入力欄が空のときだけ呼ばれる hook(ルール違反!)
  }
  const [todos, setTodos] = useState([
  // ...
```

リロードして入力欄に 1 文字入力すると… **`todos.filter is not a function` というエラー** になります。

<details>
<summary>答え: なぜ?</summary>

|                         | `hooks[0]` | `hooks[1]`                            | `hooks[2]`   |
| ----------------------- | ---------- | ------------------------------------- | ------------ |
| 1 回目(`text` が空)     | `text`     | `"ダミー"`                            | `todos`      |
| 2 回目(`text` が `"a"`) | `text`     | **`todos` がここを読む → `"ダミー"`** | (使われない) |

`if` の中の `useState` が呼ばれなくなったせいで番号が 1 つずれ、`todos` が `"ダミー"` という文字列を読んでしまいました。
`useState` は名前ではなく **呼び出し順** で state を見分けているからです。

</details>

試したら、追加した `if` ブロックは消しておきましょう。

## 🎁 おまけ: JSX で書いてみる

[`steps/step5-use-state/jsx.html`](../steps/step5-use-state/jsx.html) を開くと、自作 Mini React を **JSX** で使えます
(ブラウザ版 Babel を CDN から読み込むため、インターネット接続が必要です)。

```jsx
/** @jsx h */
function Counter({ label }) {
  const [count, setCount] = useState(0);
  return (
    <div className="counter">
      <span>{label}: {count}</span>
      <button onClick={() => setCount(count + 1)}>+1</button>
    </div>
  );
}
```

`/** @jsx h */` は「JSX を `h(...)` に変換して」と Babel に伝える指示です。
**JSX は `h`(= `createElement`)の呼び出しに変換されるだけ** — Step 1 の話がここでつながります。

## 🔍 本家 React では

- 本家も hooks を「コンポーネントごとの連結リスト」に呼び出し順で保存しています。仕組みはほぼ同じです
- このミニ版は `setState` のたびに **アプリ全体** を即座に再レンダリングします。
  本家は state が変わったコンポーネント **以下だけ** を再レンダリングし、
  さらに 1 回のイベント中の複数の `setState` を **まとめて 1 回** にします(バッチ処理)
- 本家は同じ値で `setState` した場合、再レンダリングをスキップします

---

完成コード: [`steps/step5-use-state/`](../steps/step5-use-state/)

次へ → [まとめ](./06-wrap-up.md)

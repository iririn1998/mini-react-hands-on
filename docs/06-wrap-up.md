# まとめ(2分)+ 発展課題

## 🎉 作ったもの

約 130 行(コメント除く)で、React のコアとなる仕組みを一通り実装しました。

| Step | 作った関数                  | React の概念                             |
| ---- | --------------------------- | ---------------------------------------- |
| 1    | `createElement`             | JSX の変換先 / 仮想DOM(React Element)    |
| 2    | `mount` / `render`          | 仮想DOM → DOM への変換                   |
| 3    | `reconcile` / `updateProps` | Reconciliation(差分検出)/ DOM の使い回し |
| 4    | `renderComponent`           | 関数コンポーネント                       |
| 5    | `useState` / `rerender`     | Hooks / state 変更による再レンダリング   |

### 全体の流れ

```
render(h(App), root)          setState(newValue)
        │                             │ hook.state を更新して rerender()
        └──────────────┬──────────────┘
                       ▼
          App() を実行 → 新しい仮想DOM が返る
                       │
                       ▼
          reconcile(old, new)
            ・追加 / 削除 / 置換 / 更新
            ・コンポーネントなら関数を実行(hooks は old から引き継ぐ)
                       │
                       ▼
          変わったところだけ本物の DOM を更新
```

完成コード全体: [`steps/step5-use-state/mini-react.js`](../steps/step5-use-state/mini-react.js)

## 🔍 本家 React との主な違い

|                                | Mini React                                                                                                         | 本家 React                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| リストの比較                   | 位置(インデックス)で比較                                                                                           | `key` で対応関係を判断                                          |
| 条件付きの子(`show && h(...)`) | `false` / `null` を詰めてから比較するので、後ろの要素の位置がずれる(コンポーネントの state がリセットされることも) | 空きとして位置を残すので、後ろの要素はずれない                  |
| 再レンダリングの範囲           | 毎回アプリ全体                                                                                                     | state が変わったコンポーネント以下だけ                          |
| 複数の setState                | 1 回ごとに即再レンダリング                                                                                         | まとめて 1 回(自動バッチ処理)                                   |
| レンダリングの中断             | できない(再帰で一気に処理)                                                                                         | Fiber アーキテクチャで中断・再開・優先度付けが可能              |
| DOM 更新のタイミング           | 差分を見つけたらすぐ                                                                                               | render フェーズで全部計算 → commit フェーズで一気に反映         |
| イベント                       | 各 DOM に `addEventListener`                                                                                       | ルートでまとめて受け取る(イベント委譲)+ 合成イベント            |
| 副作用                         | なし                                                                                                               | `useEffect` / `useLayoutEffect`                                 |
| その他                         | —                                                                                                                  | Fragment、`null` を返す、Context、Suspense、Server Components … |

## 🔑 なぜ `key` が必要なのか(体験してみよう)

Mini React は子要素を **位置** で比較します。リストの途中を削除すると何が起きるでしょうか?

Step 5 の `app.js` に、自分の state を持つ ☆ ボタンを追加してみます。

```js
function Star() {
  const [on, setOn] = useState(false);
  return h("button", { onClick: () => setOn(!on) }, on ? "★" : "☆");
}
```

`TodoApp` の `li` の中、「削除」ボタンの前に `h(Star),` を追加します。

```js
          h(Star), // ★追加
```

> 💡 `li` の中は「チェックボックス付きの `label`」→ `h(Star)` → 「削除」ボタン、の順になります。

1 つ目の Todo「牛乳を買う」の ☆ を押して ★ にしてから、「牛乳を買う」を **削除** すると…
**★ にしていない「Mini React を作る」が ★ になってしまいます。**

```
削除前:  [0] 牛乳を買う ★     [1] Mini React を作る ☆
削除後:  [0] Mini React を作る ★   ← 位置 0 の Star の state が引き継がれた!
```

位置 0 どうしを比べて「同じ `Star` だから state を引き継ごう」と判断したためです。
チェックボックスや文字は props から毎回作られるので正しく表示されますが、`Star` の state だけが「位置」に残ってしまいます。
本家 React では `todos.map(todo => <li key={todo.id}>...)` と `key` を付けることで、
「位置」ではなく「**どのデータに対応する要素か**」で比較できるので、この問題が起きません。

> 💡 `key={index}` だとこの Mini React と同じ問題が起きます。`key` には並び替えや削除で変わらない ID を使いましょう。

> 💡 同じことは `show && h(...)` のような条件付きの子でも起きます。Mini React は `false` / `null` を詰めてから位置で比べるので、
> 要素が消えたり現れたりすると、その後ろにあるコンポーネントの位置がずれて state がリセットされます。

## 🚀 発展課題

時間があるとき・持ち帰りでチャレンジしてみてください。

### 1. バッチ処理(難易度 ★☆☆)

今は `addTodo` の中で `setTodos` と `setText` を呼ぶと **2 回** 再レンダリングされます。
`queueMicrotask` を使って、イベント処理が終わった直後に **1 回だけ** 再レンダリングするようにしてみましょう。

<details>
<summary>解答例</summary>

```js
  let rerenderScheduled = false;

  function rerender() {
    if (rerenderScheduled) return; // すでに予約済みなら何もしない
    rerenderScheduled = true;
    queueMicrotask(() => {
      // 今のイベント処理が終わった直後に 1 回だけ実行される
      rerenderScheduled = false;
      render({ type: currentRoot.type, props: currentRoot.props }, rootContainer);
    });
  }
```

</details>

### 2. style オブジェクト対応(難易度 ★☆☆)

`h("p", { style: { color: "red", fontSize: "20px" } }, "...")` と書けるようにしてみましょう。

> ヒント: `updateProps` で `key === "style"` のときだけ特別扱いし、`Object.assign(dom.style, value)` を使う。
> 前回あって今回ないスタイルを消すことも忘れずに。

### 3. `key` 対応(難易度 ★★☆)

上の ☆ の問題を `key` で解決してみましょう。

> ヒント: `reconcileChildren` で、古い子を `Map<key, vnode>` にしておき、新しい子の `key` で引く。
> 見つかったら【更新】、なければ【追加】、使われなかった古い子は【削除】。
> `key` を付けていない子(`h1` や `p` など)は、インデックスを key の代わりに使う(例: `child.props.key ?? i`)と、
> key のない兄弟どうしが同じ `undefined` でぶつからずに済む。
> DOM の並び順を合わせるには `parentDom.insertBefore(dom, 参照ノード)` を使う。

### 4. `useEffect`(難易度 ★★☆)

``useEffect(() => { document.title = `${count} 回`; }, [count]);`` を動くようにしてみましょう。

> ヒント: `useState` と同じく `hooks[index]` に `{ deps, effect, cleanup }` を保存する。
> deps が前回と変わったときだけ、**レンダリングが終わった後**(`render` の最後)に effect を実行する。

### 5. 部分的な再レンダリング(難易度 ★★★)

`setState` したコンポーネント **だけ** を再レンダリングしてみましょう。

> ヒント: `setState` が自分のコンポーネントの vnode と親の DOM を覚えておき、
> そのコンポーネントだけ `renderComponent` → `reconcile` する。
> 親が持っている `rendered` / `dom` の参照も更新が必要になるのが難しいポイント。
> ここまで来ると、本家が **Fiber** というデータ構造を導入した理由が見えてきます。

## 📚 参考資料

- [React 公式ドキュメント](https://ja.react.dev/) — 特に「[state:コンポーネントのメモリ](https://ja.react.dev/learn/state-a-components-memory)」は Step 5 の内容と直結しています
- [Build your own React](https://pomb.us/build-your-own-react/)(Rodrigo Pombo)— Fiber や Concurrent Mode まで含めて自作する有名な記事。このハンズオンの次のステップに最適です
- [Preact](https://github.com/preactjs/preact) — 約 3KB の React 互換ライブラリ。実用的な実装を読むならここから

---

お疲れさまでした! 🎉

[README に戻る](../README.md)

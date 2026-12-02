# Step 3: reconcile — 差分だけを更新する(10分)

## 🎯 ゴール

前回の仮想DOM と新しい仮想DOM を比べて、**変わったところだけ** 本物の DOM に反映する。
これが React の心臓部「**Reconciliation(差分検出)**」です。

## 💡 解説

### アイデア

1. 前回 `render` した仮想DOM を覚えておく(`currentRoot`)
2. 仮想DOM の各ノードに、対応する本物の DOM を覚えさせておく(`vnode.dom`)
3. 次の `render` では、新旧の仮想DOM を **同じ位置どうし** で比べて、必要な DOM 操作だけを行う

### 比べ方は 4 パターンだけ

「前回(old)→ 今回(new)」の組み合わせで、やることが決まります。

- **【追加】** なし → `<p>`
  - 新しく作って `appendChild`
- **【削除】** `<p>` → なし
  - `removeChild`
- **【置換】** `<p>` → `<span>`
  - type が違うので、作り直して `replaceChild`
- **【更新】** `<p class="a">` → `<p class="b">`
  - **DOM は使い回し!** props だけ更新して、子どもを再帰的に比べる

一番大事なのは **【更新】で DOM を使い回す** こと。input の DOM ノードがそのまま残るので、入力中の文字もフォーカスも消えません。

### Step 2 の時計の例だと…

1 秒前(old)と今回(new)の仮想DOM を同じ位置どうしで比べると、画面に表示される部分で違うのは 1 か所だけです。

```
div.card
├ h1 "Mini React"
├ p
│ ├ "現在時刻: "
│ └ strong
│   └ "12:00:00" → "12:00:01"   ← 表示が変わるのはここだけ!
├ input
└ button "クリック"             ← onClick も毎回新しい関数(後述)
```

→ 画面上で変わるのは **時刻の文字だけ**。テキストノードの `nodeValue` を書き換えるだけで済み、input も含めてほかの要素は作り直されません。

> 💡 実は裏で、もう 1 つ DOM 操作が起きています。`view()` は呼ばれるたびに `onClick: () => alert(...)` という **新しい関数** を作るので、
> 中身が同じでも「値が変わった props」と判断され、ボタンのリスナーが毎秒付け替えられています(下の `updateProps` を参照)。
> 画面の見た目は変わらないので、Elements パネルにはハイライトされません。

### props の更新(updateProps)

【更新】のときは、新旧の props を比べます。

- 前回あって今回ない props → 消す(イベントなら `removeEventListener`)
- 値が変わった props → 新しい値をセット(イベントなら古い関数を外して、新しい関数を登録)
- 値が同じ props → **何もしない**

## ✍️ 書くコード

### `workspace/mini-react.js`

変更は 3 か所です。

**① `mount` の最後で、作った DOM を仮想DOM に覚えさせる**(1 行追加)

```js
  function mount(vnode) {
    const dom =
      vnode.type === TEXT_ELEMENT
        ? document.createTextNode("")
        : document.createElement(vnode.type);

    updateProps(dom, {}, vnode.props);
    vnode.props.children.forEach((child) => dom.appendChild(mount(child)));

    vnode.dom = dom; // ★追加: 次回の差分計算のために覚えておく
    return dom;
  }
```

**② `updateProps` を「差分対応版」に書き換える**

```js
  function updateProps(dom, prevProps, nextProps) {
    // なくなった props / 変わったイベントを外す
    for (const key in prevProps) {
      if (key === "children") continue;
      if (isEvent(key)) {
        if (prevProps[key] !== nextProps[key]) {
          dom.removeEventListener(toEventType(key), prevProps[key]);
        }
      } else if (!(key in nextProps)) {
        dom[key] = "";
      }
    }

    // 新しい props / 変わった props をセットする
    for (const key in nextProps) {
      if (key === "children") continue;
      if (prevProps[key] === nextProps[key]) continue; // 変わっていなければ何もしない
      if (isEvent(key)) {
        dom.addEventListener(toEventType(key), nextProps[key]);
      } else {
        dom[key] = nextProps[key];
      }
    }
  }
```

**③ Step 2 の `render` を削除して、「Step 3」のコメントの下に以下を追加**

```js
  // ---------------------------------------------------------
  //  Step 3: reconcile — 前回との差分だけを DOM に反映する
  // ---------------------------------------------------------
  let currentRoot = null; // 前回 render した仮想DOM
  let rootContainer = null; // 描画先の DOM

  function render(element, container) {
    rootContainer = container;
    reconcile(container, currentRoot, element);
    currentRoot = element;
  }

  function reconcile(parentDom, oldVNode, newVNode) {
    // 【追加】前回はなかった → 新しく作って追加
    if (oldVNode == null) {
      parentDom.appendChild(mount(newVNode));
      return;
    }

    // 【削除】今回はなくなった → DOM から取り除く
    if (newVNode == null) {
      parentDom.removeChild(oldVNode.dom);
      return;
    }

    // 【置換】type が違う → 丸ごと作り直す
    if (oldVNode.type !== newVNode.type) {
      parentDom.replaceChild(mount(newVNode), oldVNode.dom);
      return;
    }

    // 【更新】type が同じ → DOM は使い回し、props と子だけ更新
    const dom = (newVNode.dom = oldVNode.dom);
    updateProps(dom, oldVNode.props, newVNode.props);
    reconcileChildren(dom, oldVNode.props.children, newVNode.props.children);
  }

  function reconcileChildren(parentDom, oldChildren, newChildren) {
    const length = Math.max(oldChildren.length, newChildren.length);
    for (let i = 0; i < length; i++) {
      reconcile(parentDom, oldChildren[i], newChildren[i]);
    }
  }
```

> ⚠️ Step 2 の `render` は必ず消してください。同じ名前の関数が 2 つあってもエラーにはならず、**後ろに書いた方** が黙って使われます。
> 古い `render` が後ろに残っていると差分更新が効かず、毎秒カードが増えていきます。

> 💡 初回の `render` は `currentRoot` が `null` なので【追加】に入り、Step 2 と同じく `mount` されます。

### `workspace/app.js`

`setInterval` の中の `container.innerHTML = "";` を **削除** するだけです。

```js
// もう innerHTML = "" で消さない!
// 毎秒 render を呼ぶだけで、前回との差分(時刻の文字)だけが更新される
setInterval(() => {
  render(view(), container);
}, 1000);
```

## ✅ 動作確認

- [ ] input に文字を入力しても **消えない**、フォーカスも外れない 🎉
- [ ] 時刻は毎秒更新される
- [ ] Elements パネルで、毎秒ハイライトされるのが **時刻のテキストだけ** になった
- [ ] 「クリック」ボタンを押してもアラートは 1 回だけ(古いリスナーがちゃんと外れている)

## 🔍 本家 React では

- 「type が違えば作り直す」「同じなら使い回す」という基本方針は本家も同じです
- このミニ版は子どもを **インデックス(位置)** で比べています。
  リストの先頭に要素を挿入すると、位置がずれて全部「更新」扱いになってしまいます。
  本家は **`key`** を使って「どの要素がどれに対応するか」を判断します → [まとめ](./06-wrap-up.md) で詳しく
- 本家は差分計算(render フェーズ)と DOM 操作(commit フェーズ)を分けて、DOM の更新を一気に行います
- 本家はイベントをルートでまとめて受け取る(イベント委譲)ので、上の「リスナーの付け替え」は起きません。
  ただし「毎回新しい関数を作ると、中身が同じでも『変わった』と判断される」点は本家も同じで、
  子コンポーネントの無駄な再レンダリングを防ぐ `useCallback` / `React.memo` はこの問題への対策です

---

完成コード: [`steps/step3-reconciliation/`](../steps/step3-reconciliation/)

次へ → [Step 4: 関数コンポーネント](./04-function-components.md)

# Step 0: イントロと準備(5分)

## このハンズオンで作るもの

React のコア部分を **約 130 行(コメント除く)の JavaScript** で自作します。
最後にはこんなアプリが、自作の Mini React の上で動きます。

![完成イメージ](./images/final.png)

```js
function Counter({ label }) {
  const [count, setCount] = useState(0);
  return h("div", null,
    h("span", null, `${label}: ${count}`),
    h("button", { onClick: () => setCount(count + 1) }, "+1")
  );
}
```

見た目は React そのものですが、`h`、`render`、`useState` は全部自分で書いたものです。

## ゴール

- 「JSX → 仮想DOM → 本物の DOM」の流れを説明できる
- React が「差分だけ更新する」仕組みのイメージを持てる
- `useState` がなぜ「呼び出し順」に依存するのか(Hooks のルール)を説明できる

## 作るものの全体像

```
app.js(あなたのアプリ)
   │  h("div", { id: "app" }, ...)
   ▼
仮想DOM(ただの JS オブジェクト)
   │
   ▼
本物の DOM(画面)
```

この流れを、5 つの Step で少しずつ作っていきます。

| Step | 作るもの              | 役割                                    |
| ---- | --------------------- | --------------------------------------- |
| 1    | `createElement`       | 仮想DOM(ただの JS オブジェクト)を作る   |
| 2    | `render`(`mount`)     | 仮想DOM から本物の DOM を作って表示する |
| 3    | `reconcile`(差分更新) | 前回との差分だけを DOM に反映する       |
| 4    | 関数コンポーネント    | UI を関数で部品化する                   |
| 5    | `useState`            | 状態が変わったら自動で再描画する        |

## 前提知識

- JavaScript の基本(アロー関数、スプレッド構文 `...`、分割代入)
- React を少し触ったことがあると、より楽しめます(必須ではありません)

## 準備

必要なのは **ブラウザ(Chrome / Edge / Firefox / Safari)とエディタだけ** です。
Node.js も pnpm install も不要です。

1. このリポジトリを clone(または ZIP でダウンロード)する
2. `workspace/index.html` をブラウザで開く(ダブルクリックで OK)
3. 画面に **「準備OK!」** と表示されれば成功
4. DevTools を開いておく(Mac: `Cmd + Option + I` / Windows: `F12`)

```
workspace/
├── index.html     … 開くだけ。編集しない
├── mini-react.js  … ★ ここに Mini React を実装していく
└── app.js         … Mini React を使うアプリ。Step ごとに置き換える
```

## 進め方のルール

- **コードはコピペで OK** です。大事なのは「何をしているか」を理解すること
- ファイルを保存したら、ブラウザを **リロード** して確認します
- 遅れてしまったら `steps/` フォルダに各 Step の完成コードがあります。
  `mini-react.js` と `app.js` を `workspace/` にコピーすれば追いつけます

```bash
cp steps/step2-render/*.js workspace/
```

コマンドを使わずに、エクスプローラーや Finder で 2 つのファイルを `workspace/` にコピー(上書き)しても OK です。

---

準備ができたら → [Step 1: createElement](./01-create-element.md)

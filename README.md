# 45 分で作る Mini React ハンズオン

React のコア部分 — **仮想DOM・差分更新・関数コンポーネント・useState** — を、
約 130 行(コメント除く)の JavaScript で自作するハンズオンです。

![完成イメージ](./docs/images/final.png)

```js
const { createElement: h, render, useState } = MiniReact; // ← 全部自作!

function Counter({ label }) {
  const [count, setCount] = useState(0);
  return h("div", null,
    h("span", null, `${label}: ${count}`),
    h("button", { onClick: () => setCount(count + 1) }, "+1")
  );
}

render(h(Counter, { label: "A" }), document.getElementById("root"));
```

## 必要なもの

- ブラウザ(Chrome / Edge / Firefox / Safari)
- エディタ

**Node.js も npm install も不要** です。`index.html` をダブルクリックで開けば動きます。

## はじめ方

1. このリポジトリを clone する
2. `workspace/index.html` をブラウザで開き、「準備OK!」と表示されることを確認する
3. [Step 0: イントロと準備](./docs/00-setup.md) から順番に進める

## タイムテーブル(45 分)

| 時間 | 内容 | 学ぶこと |
| --- | --- | --- |
| 0:00–0:05 | [Step 0: イントロと準備](./docs/00-setup.md) | 全体像 |
| 0:05–0:12 | [Step 1: createElement](./docs/01-create-element.md) | JSX の正体、仮想DOM |
| 0:12–0:20 | [Step 2: render](./docs/02-render.md) | 仮想DOM → 本物の DOM |
| 0:20–0:30 | [Step 3: reconcile(差分更新)](./docs/03-reconciliation.md) | 変わったところだけ更新する仕組み |
| 0:30–0:36 | [Step 4: 関数コンポーネント](./docs/04-function-components.md) | UI の部品化 |
| 0:36–0:43 | [Step 5: useState](./docs/05-use-state.md) | state と再レンダリング、Hooks のルール |
| 0:43–0:45 | [まとめ + 発展課題](./docs/06-wrap-up.md) | 本家 React との違い、`key` の必要性 |

講師の方は [講師向けガイド](./docs/facilitator-guide.md) もご覧ください。

## ディレクトリ構成

```
.
├── README.md
├── docs/                          … 各 Step の解説
│   ├── 00-setup.md
│   ├── 01-create-element.md
│   ├── 02-render.md
│   ├── 03-reconciliation.md
│   ├── 04-function-components.md
│   ├── 05-use-state.md
│   ├── 06-wrap-up.md
│   └── facilitator-guide.md       … 講師向けの進行メモ
├── workspace/                     … ★ 参加者はここで作業する
│   ├── index.html
│   ├── mini-react.js              … Mini React を実装するファイル(最初はほぼ空)
│   └── app.js                     … Mini React を使うアプリ(Step ごとに置き換える)
└── steps/                         … 各 Step 完了時点の完成コード(答え)
    ├── step1-create-element/
    ├── step2-render/
    ├── step3-reconciliation/
    ├── step4-function-components/
    └── step5-use-state/           … 完成版。jsx.html は JSX で書くおまけ
```

遅れてしまったときは、完成コードを `workspace/` にコピーすれば次の Step から合流できます。

```bash
cp steps/step3-reconciliation/*.js workspace/
```

## 完成形でできること / できないこと

このハンズオンは「仕組みの理解」が目的なので、あえて機能を絞っています。

- ✅ JSX 相当の `createElement`、DOM の差分更新、関数コンポーネント、`useState`
- ❌ `key`、`useEffect`、Fragment、バッチ処理、Fiber(中断可能なレンダリング)など

できないことの一部は [発展課題](./docs/06-wrap-up.md#-発展課題) として用意しています。

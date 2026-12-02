# 45 分で作る Mini React ハンズオン

React のコア部分 — **仮想DOM・差分更新・関数コンポーネント・useState** — を、
約 130 行(コメント除く)の JavaScript で自作するハンズオンです。

- 📖 **資料サイト**: https://iririn1998.github.io/mini-react-hands-on/
- ▶️ **完成デモ**: https://iririn1998.github.io/mini-react-hands-on/steps/step5-use-state/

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

**Node.js も pnpm install も不要** です。`index.html` をダブルクリックで開けば動きます。

> リポジトリにある `package.json` は資料サイトのビルドとコード整形用です。ハンズオン参加者は使いません。

## はじめ方

1. このリポジトリを clone する(Git を使わない場合は、GitHub の「Code」→「Download ZIP」でダウンロードして展開する)
2. `workspace/index.html` をブラウザで開き、「準備OK!」と表示されることを確認する
3. [Step 0: イントロと準備](./docs/00-setup.md) から順番に進める

## タイムテーブル(45 分)

| 時間      | 内容                                                           | 学ぶこと                               |
| --------- | -------------------------------------------------------------- | -------------------------------------- |
| 0:00–0:05 | [Step 0: イントロと準備](./docs/00-setup.md)                   | 全体像                                 |
| 0:05–0:12 | [Step 1: createElement](./docs/01-create-element.md)           | JSX の正体、仮想DOM                    |
| 0:12–0:20 | [Step 2: render](./docs/02-render.md)                          | 仮想DOM → 本物の DOM                   |
| 0:20–0:30 | [Step 3: reconcile(差分更新)](./docs/03-reconciliation.md)     | 変わったところだけ更新する仕組み       |
| 0:30–0:36 | [Step 4: 関数コンポーネント](./docs/04-function-components.md) | UI の部品化                            |
| 0:36–0:43 | [Step 5: useState](./docs/05-use-state.md)                     | state と再レンダリング、Hooks のルール |
| 0:43–0:45 | [まとめ + 発展課題](./docs/06-wrap-up.md)                      | 本家 React との違い、`key` の必要性    |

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

(以下は資料サイトのビルドとコード整形用。ハンズオンでは使いません)
├── .vitepress/config.mts          … 資料サイトの設定
├── .github/workflows/             … GitHub Pages への自動デプロイと整形チェック
├── .oxfmtrc.json                  … コード整形(oxfmt)の設定
└── package.json
```

遅れてしまったときは、完成コードを `workspace/` にコピーすれば次の Step から合流できます。

```bash
cp steps/step3-reconciliation/*.js workspace/
```

コマンドを使わずに、エクスプローラーや Finder で `mini-react.js` と `app.js` を `workspace/` にコピー(上書き)しても OK です。

## 完成形でできること / できないこと

このハンズオンは「仕組みの理解」が目的なので、あえて機能を絞っています。

- ✅ JSX 相当の `createElement`、DOM の差分更新、関数コンポーネント、`useState`
- ❌ `key`、`useEffect`、Fragment、バッチ処理、Fiber(中断可能なレンダリング)など
- ❌ 複数の描画先(`render` は前回の仮想DOM を 1 つだけ覚えているので、描画先のコンテナは 1 つだけ)

できないことの一部は [発展課題](./docs/06-wrap-up.md#-発展課題) として用意しています。

## 資料サイト(GitHub Pages)について

`docs/` と `README.md` は [VitePress](https://vitepress.dev/) でサイトにして GitHub Pages で公開しています。
`main` ブランチに push すると、GitHub Actions(`.github/workflows/deploy-pages.yml`)が自動でビルド・公開します。
各 Step の完成コード(`steps/`)もサイトに含まれるので、ブラウザでそのまま動かせます。

手元でサイトをプレビューする場合は、Node.js 22.12 以上と [pnpm](https://pnpm.io/ja/installation) が必要です(使う pnpm のバージョンは `package.json` の `packageManager` で指定しています):

```bash
pnpm install
```

```bash
pnpm docs:dev
```

初回だけ、リポジトリの **Settings → Pages → Build and deployment → Source** を **「GitHub Actions」** に設定してください。

## コードの整形(資料を編集する人向け)

コードと Markdown の整形には [oxfmt](https://oxc.rs/docs/guide/usage/formatter) を使っています(設定は `.oxfmtrc.json`)。
`pnpm install` したあと、次のコマンドでリポジトリ全体を整形できます:

```bash
pnpm fmt
```

整形済みかどうかの確認だけなら `pnpm fmt:check` です。`main` への push と Pull Request では、GitHub Actions(`.github/workflows/format.yml`)でもチェックしています。

> `docs/` のコードブロックは整形しない設定にしています。`steps/` のコードを変えたときは、対応する `docs/` のコードブロックも手で合わせてください。

## ライセンス

[MIT License](./LICENSE) です。勉強会や社内研修などで、自由に使ったり改変したりしてください。

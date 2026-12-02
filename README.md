# mini-react-hands-on

勉強会「30分でミニReactを作ろう」のサンプルコードです。
React の中身（JSX → Fiber → 差分更新 → Hooks）を、約190行の JavaScript で作ります。

ビルドツールもサーバーも不要。**HTML ファイルをブラウザで開くだけ**で動きます
（JSX 変換用の Babel を `vendor/` に同梱しているので、オフラインでも動きます）。

## 使い方

```sh
git clone https://github.com/iririn1998/mini-react-hands-on.git
cd mini-react-hands-on
open start.html   # Windows は start start.html、またはブラウザにドラッグ&ドロップ
```

Git を使わない場合は、GitHub の「Code」→「Download ZIP」でも取得できます。

## ファイル構成

```
start.html                         ← ライブコーディングの開始地点（MiniReact が空っぽ）
steps/
  step1-createElement.html         JSX の正体：createElement
  step2-render.html                再帰で DOM を作る render
  step3-fiber.html                 Fiber と作業ループ（requestIdleCallback で時間分割）
  step3-fiber-slowmo.html          ↑のスローモーション版（1 Fiber ずつ 400ms 間隔）
  step4-commit.html                render フェーズと commit フェーズを分ける
  step5-reconcile.html             前回の木と比べて差分だけ更新
  step6-function-component.html    関数コンポーネント
  step7-useState.html              useState
final/
  index.html                       完成版デモ（Counter + Todo）
  mini-react.js                    完成版ライブラリ（Step 7 + 小さな改良2点）
vendor/
  babel.min.js                     @babel/standalone 7（MIT, BABEL-LICENSE.txt）
```

各ステップの HTML は**それ単体で完結**しています。途中で遅れたら、そのステップの HTML を開けば追いつけます。
`diff steps/step4-commit.html steps/step5-reconcile.html` のように差分を取ると、
各ステップで何が増えたかが分かります（コード中の `★` がそのステップで増えた行です）。

## 各ファイルの中身

どの HTML も同じ形です。

1. `<script>` … ミニReact 本体（ふつうの JavaScript）
2. `<script type="text/babel">` … アプリ側（JSX）。先頭の `/** @jsx MiniReact.createElement */` で、
   JSX が `MiniReact.createElement(...)` に変換されます

## 動作確認

Chrome で全ステップを自動テスト済み（表示・クリック・入力・削除・連打）。
Safari には `requestIdleCallback` がないため、Step 3 以降は簡易版のフォールバックを入れています。

## 注意

- Step 1〜7 は説明しやすさのため関数をトップレベルに置いています。そのためアプリ側で
  `const { useState } = MiniReact;` と書くと名前が衝突します。`MiniReact.useState(...)` と書いてください。
  完成版（`final/mini-react.js`）は即時関数で包んであるので、分割代入して使えます。
- `key` による並べ替え、`useEffect`、`style={{...}}` オブジェクトなどは未対応です（発展課題）。

## 参考

- Rodrigo Pombo, "Build your own React" — https://pomb.us/build-your-own-react/
  （この教材のステップ構成はこの記事を参考にしています）
- React 公式ドキュメント — https://react.dev/

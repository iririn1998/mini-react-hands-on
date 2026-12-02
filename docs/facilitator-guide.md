# 講師向けガイド

45 分で終わらせるための進行メモです。

## 事前準備

- [ ] 参加者にリポジトリの URL を共有(clone できない人向けに ZIP も用意)
- [ ] **Node.js / pnpm は不要**。ブラウザとエディタがあれば OK と事前に伝える
- [ ] 自分の環境で `steps/` の各 `index.html` を開いて動作確認しておく
- [ ] おまけの `jsx.html` だけはインターネット接続(CDN)が必要。会場のネットワークを確認
- [ ] 画面共有では **エディタ・ブラウザ・DevTools** を並べて見せられるようにする

## タイムテーブル

| 時間 | Step | 話すこと(要点)と ✅ チェックポイント |
| --- | --- | --- |
| 0:00-0:05 | [0. イントロ](./00-setup.md) | 完成形のデモ → 「これを 130 行で作ります」/ 全体像の図<br>✅ 全員「準備OK!」が出た |
| 0:05-0:12 | [1. createElement](./01-create-element.md) | JSX は関数呼び出しに変換されるだけ / 仮想DOM はただのオブジェクト<br>✅ JSON が表示された |
| 0:12-0:20 | [2. render](./02-render.md) | 再帰で DOM を作る / `className` の理由 / **入力が消える問題を体験**<br>✅ 入力が消えるのを確認した |
| 0:20-0:30 | [3. reconcile](./03-reconciliation.md) | 4 パターンの比較 / DOM の使い回し / Elements パネルのハイライト<br>✅ 入力が消えなくなった |
| 0:30-0:36 | [4. 関数コンポーネント](./04-function-components.md) | コンポーネントは DOM を持たない / `rendered` を覚える<br>✅ 挨拶が表示された |
| 0:36-0:43 | [5. useState](./05-use-state.md) | state は vnode の `hooks` 配列に / **呼び出し順で識別 → Hooks のルール**<br>✅ カウンターが独立して動く |
| 0:43-0:45 | [まとめ](./06-wrap-up.md) | 本家との違い(key / Fiber / バッチ)/ 発展課題の紹介 |

**一番の山場は Step 3(10 分)** です。Step 2 で「入力が消える」問題をしっかり体験させてから入ると、差分更新のありがたみが伝わります。

## 時間が押したときの調整

- Step 1 の「本家 React では」や `<details>` の補足は口頭で軽く触れるだけにする
- Step 4 は「コードをコピペ → 動作確認」だけにして、解説は図 1 枚で済ませる
- Step 5 の「やってみよう(Hooks のルール違反)」と JSX のおまけは、講師のデモだけにする
- まとめの `key` の体験は、発展課題として持ち帰ってもらう

## 遅れている参加者へのフォロー

各 Step の完成コードを `workspace/` にコピーすれば、次の Step から合流できます。

```bash
cp steps/step3-reconciliation/*.js workspace/
```

コマンドに慣れていない参加者や、Windows のコマンドプロンプトの場合(`cp` が使えない)は、
エクスプローラーや Finder で `mini-react.js` と `app.js` を `workspace/` にコピー(上書き)してもらえば OK です。

`steps/` のフォルダは以下の通りです。

| フォルダ | 内容 |
| --- | --- |
| `steps/step1-create-element/` | Step 1 完了時点 |
| `steps/step2-render/` | Step 2 完了時点 |
| `steps/step3-reconciliation/` | Step 3 完了時点 |
| `steps/step4-function-components/` | Step 4 完了時点 |
| `steps/step5-use-state/` | 完成版(+ `jsx.html`) |

## よくあるつまずき

エラーメッセージは Chrome での表記です(ブラウザによって文言は異なります)。

| 症状 | 原因 | 対処 |
| --- | --- | --- |
| `h is not a function` / `render is not a function` / `useState is not a function` | 最後の `return { ... }` に追加し忘れ | Step ごとに `return` の中身を確認: Step 1 は `{ createElement }`、Step 2〜4 は `{ createElement, render }`、Step 5 は `{ createElement, render, useState }`(まだ書いていない関数を入れると `... is not defined` になる) |
| 毎秒カードが増えていく(Step 3) | `mini-react.js` が Step 2 の `render` のまま動いている(`app.js` だけ保存した / 古い `render` が新しい `render` より後ろに残っている) | `mini-react.js` を保存し、Step 2 の `render` を削除 |
| 変更が反映されない | 保存し忘れ / キャッシュ | 保存してリロード(`Cmd + Shift + R` / `Ctrl + Shift + R`)|
| 2 回目の描画で `Cannot set properties of undefined (setting 'nodeValue')` などのエラー(Step 3) | `mount` の最後に `vnode.dom = dom` を書き忘れ(DOM を使い回そうとしても `undefined`) | Step 3 の ① を確認 |
| `Cannot read properties of undefined (reading 'type')`(Step 4 以降) | コンポーネントが何も `return` していない | コンポーネントの `return` を確認 |
| ページを開いた直後(毎秒 `render` する Step 2・3 では毎秒)アラートが出て、クリックしても反応しない | `onClick: alert("...")` のように、関数ではなく **呼び出した結果** を渡している | `onClick: () => alert("...")` と関数を渡す |
| クラスが当たらない | `class` と書いている | `className` を使う |
| `useState はコンポーネントの中で呼び出してください` | `renderComponent` の `currentComponent = vnode` を書き忘れ | Step 5 の ② を確認 |
| カウンターを押しても数字が変わらない | `reconcile` で `newVNode.hooks = oldVNode.hooks` を書き忘れ(毎回 state が初期化される) | Step 5 の ③ を確認 |
| `todos.filter is not a function` | Step 5 の「やってみよう」の `if` ブロックが残っている | 追加した `if` ブロックを削除 |

## 盛り上がる質問の例

- 「`useState` に名前を付けないのに、なぜ 2 つ目の state と混ざらないの?」→ Step 5 で答え合わせ
- 「Virtual DOM って本当に速いの?」→ DOM を直接ピンポイントで書き換えるより速いわけではない。
  「宣言的に UI を書いても、更新は必要最小限で済む」のが価値、という話につなげる
- 「リストに `key` を付けないと警告が出るのはなぜ?」→ まとめの ☆ の体験で答え合わせ
- 「Step 3 で変わるのは時刻だけなのに、ボタンのリスナーも毎秒付け替わっているのはなぜ?」→ `view()` が毎回新しい関数を作るから。
  本家はイベント委譲なので付け替えは起きないが、「毎回新しい関数 = 変わった扱い」は本家も同じで、`useCallback` / `React.memo` の話につなげる

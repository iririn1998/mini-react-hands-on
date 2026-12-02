import { cpSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vitepress";

// ---------------------------------------------------------------
//  資料サイト(GitHub Pages)の設定
//  ※ ハンズオン本体はビルド不要です。このファイルはサイト公開用です。
// ---------------------------------------------------------------
const REPO_URL = "https://github.com/iririn1998/mini-react-hands-on";
const BRANCH = "main";
const BASE = "/mini-react-hands-on/"; // https://<user>.github.io/<repo>/ で公開する
const SITE_URL = `https://iririn1998.github.io${BASE}`;

/**
 * GitHub と同じ規則で見出しの id を作る(README の `#-発展課題` などのリンクを両方で有効にするため)
 *   "🚀 発展課題" → "-発展課題"
 */
function githubSlugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{Pc}\- ]/gu, "")
    .replace(/ /g, "-");
}

/**
 * Markdown は GitHub 上でも読めるようにリポジトリ内の相対パスで書いてあるので、
 * サイト用にリンク先を書き換える
 *   - README.md          → サイトのトップページ
 *   - steps/ の .html    → GitHub Pages 上で動くデモ(buildEnd でコピーしているのは steps/ だけ)
 *   - steps/ や workspace/ のその他 → GitHub のコード表示ページ
 *   - LICENSE            → GitHub のファイル表示ページ
 */
function rewriteRepoLinks(md: any) {
  const render =
    md.renderer.rules.link_open ??
    ((tokens: any, idx: number, options: any, _env: any, self: any) =>
      self.renderToken(tokens, idx, options));

  md.renderer.rules.link_open = (tokens: any, idx: number, options: any, env: any, self: any) => {
    const token = tokens[idx];
    const href: string = token.attrGet("href") ?? "";

    if (href && !/^([a-z]+:|#|\/)/i.test(href)) {
      const [target, hash = ""] = href.split("#");
      const pageDir = path.posix.dirname(env.relativePath ?? "");
      const resolved = path.posix.normalize(path.posix.join(pageDir, target));
      const anchor = hash ? `#${hash}` : "";

      if (resolved === "README.md") {
        token.attrSet("href", path.posix.relative(pageDir, "index.md") + anchor);
      } else if (resolved === "LICENSE") {
        token.attrSet("href", `${REPO_URL}/blob/${BRANCH}/LICENSE`);
      } else if (/^(steps|workspace)(\/|$)/.test(resolved)) {
        if (resolved.startsWith("steps/") && resolved.endsWith(".html")) {
          token.attrSet("href", SITE_URL + resolved);
        } else {
          const kind = target.endsWith("/") || !path.posix.extname(resolved) ? "tree" : "blob";
          token.attrSet("href", `${REPO_URL}/${kind}/${BRANCH}/${resolved}`);
        }
      }
    }
    return render(tokens, idx, options, env, self);
  };
}

export default defineConfig({
  lang: "ja",
  title: "Mini React ハンズオン",
  description: "45 分で React のコア(仮想DOM・差分更新・関数コンポーネント・useState)を自作するハンズオン",
  base: BASE,

  // README.md をサイトのトップページにする
  rewrites: { "README.md": "index.md" },

  markdown: {
    anchor: { slugify: githubSlugify },
    config: (md) => rewriteRepoLinks(md),
  },

  // 各 Step の完成コード(デモ)もサイトに含めて、ブラウザで動かせるようにする
  buildEnd(siteConfig) {
    cpSync(
      path.join(siteConfig.root, "steps"),
      path.join(siteConfig.outDir, "steps"),
      { recursive: true }
    );
  },

  // Markdown 末尾の「次へ →」リンクがあるので、VitePress の前後ページリンクは出さない
  transformPageData(pageData) {
    pageData.frontmatter.prev = false;
    pageData.frontmatter.next = false;
  },

  themeConfig: {
    nav: [
      { text: "はじめる", link: "/docs/00-setup" },
      { text: "完成デモ", link: `${SITE_URL}steps/step5-use-state/` },
      { text: "講師向けガイド", link: "/docs/facilitator-guide" },
    ],

    sidebar: [
      {
        text: "はじめに",
        items: [{ text: "概要・タイムテーブル", link: "/" }],
      },
      {
        text: "ハンズオン(45 分)",
        items: [
          { text: "Step 0: イントロと準備", link: "/docs/00-setup" },
          { text: "Step 1: createElement", link: "/docs/01-create-element" },
          { text: "Step 2: render", link: "/docs/02-render" },
          { text: "Step 3: reconcile(差分更新)", link: "/docs/03-reconciliation" },
          { text: "Step 4: 関数コンポーネント", link: "/docs/04-function-components" },
          { text: "Step 5: useState", link: "/docs/05-use-state" },
          { text: "まとめ + 発展課題", link: "/docs/06-wrap-up" },
        ],
      },
      {
        text: "講師向け",
        items: [{ text: "講師向けガイド", link: "/docs/facilitator-guide" }],
      },
    ],

    socialLinks: [{ icon: "github", link: REPO_URL }],

    search: {
      provider: "local",
      options: {
        translations: {
          button: { buttonText: "検索", buttonAriaLabel: "検索" },
          modal: {
            noResultsText: "見つかりませんでした",
            resetButtonTitle: "リセット",
            footer: { selectText: "選択", navigateText: "移動", closeText: "閉じる" },
          },
        },
      },
    },

    outline: { level: [2, 3], label: "このページの内容" },
    darkModeSwitchLabel: "テーマ",
    sidebarMenuLabel: "メニュー",
    returnToTopLabel: "トップへ戻る",
    notFound: {
      title: "ページが見つかりません",
      quote: "URL が間違っているか、ページが移動した可能性があります。",
      linkText: "トップへ戻る",
    },
  },
});

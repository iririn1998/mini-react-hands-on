// =============================================================
//  MiniReact 完成版 — 「30分でミニReactを作ろう」
//  createElement / render / Fiber + 時間分割 / commit / 差分更新 /
//  関数コンポーネント / useState を、コメント・空行を除いて約190行で実装したもの。
//  Step 7 のコードに、実際に遊べるよう2点だけ改良（★改良）を加えています。
//
//  ヒント: DevTools のコンソールで MiniReact.currentRoot と打つと Fiber の木が見られます。
//  参考: Rodrigo Pombo "Build your own React" (https://pomb.us/build-your-own-react/)
// =============================================================

// 完成版は即時関数（IIFE）で包んで、外に出す名前を MiniReact だけにしている。
// （Step 1〜7 のようにトップレベルに関数を置くと、アプリ側で
//   const { useState } = MiniReact; と書いたときに名前が衝突するため）
const MiniReact = (() => {
  // ---- Step 1: createElement ----
  function createElement(type, props, ...children) {
    return {
      type,
      props: {
        ...props,
        // ★改良: 配列（items.map(...) の結果）を平らにし、
        //        null / undefined / true / false は描画しない（{cond && <p/>} が書ける）
        children: children
          .flat()
          .filter((child) => child != null && typeof child !== "boolean")
          .map((child) =>
            typeof child === "object" ? child : createTextElement(child)
          ),
      },
    };
  }

  function createTextElement(text) {
    return {
      type: "TEXT_ELEMENT",
      props: { nodeValue: text, children: [] },
    };
  }

  function createDom(fiber) {
    const dom =
      fiber.type === "TEXT_ELEMENT"
        ? document.createTextNode("")
        : document.createElement(fiber.type);

    updateDom(dom, {}, fiber.props); // props のセットは updateDom に任せる
    return dom;
  }

  // 前回の props と今回の props を比べて、変わったところだけ DOM に反映
  function updateDom(dom, prevProps, nextProps) {
    // 消えた・変わった props を片付ける
    for (const key in prevProps) {
      if (key === "children") continue;
      if (key.startsWith("on")) {
        if (prevProps[key] !== nextProps[key]) {
          dom.removeEventListener(key.slice(2).toLowerCase(), prevProps[key]);
        }
      } else if (!(key in nextProps)) {
        dom[key] = "";
      }
    }
    // 新しい・変わった props をセットする
    for (const key in nextProps) {
      if (key === "children" || prevProps[key] === nextProps[key]) continue;
      if (key.startsWith("on")) {
        dom.addEventListener(key.slice(2).toLowerCase(), nextProps[key]); // onClick → "click"
      } else {
        dom[key] = nextProps[key];
      }
    }
  }

  // ---- Step 3: Fiber と作業ループ ----
  let nextUnitOfWork = null;
  let wipRoot = null;
  let currentRoot = null; // 前回コミットした木（比較の相手）
  let deletions = []; // 削除する Fiber のリスト

  function render(element, container) {
    wipRoot = {
      dom: container,
      props: { children: [element] },
      alternate: currentRoot, // 前回の木へのリンク
    };
    deletions = [];
    nextUnitOfWork = wipRoot;
  }

  window.requestIdleCallback ??= (cb) =>
    setTimeout(() => {
      const end = performance.now() + 5;
      cb({ timeRemaining: () => end - performance.now() });
    });

  function workLoop(deadline) {
    let shouldYield = false;
    while (nextUnitOfWork && !shouldYield) {
      nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
      shouldYield = deadline.timeRemaining() < 1;
    }
    if (!nextUnitOfWork && wipRoot) commitRoot();
    requestIdleCallback(workLoop);
  }
  requestIdleCallback(workLoop);

  function performUnitOfWork(fiber) {
    // type が関数なら関数コンポーネント、文字列ならふつうのタグ
    if (typeof fiber.type === "function") {
      updateFunctionComponent(fiber);
    } else {
      updateHostComponent(fiber);
    }

    if (fiber.child) return fiber.child;
    let next = fiber;
    while (next) {
      if (next.sibling) return next.sibling;
      next = next.parent;
    }
    return null;
  }

  // ---- Step 6: 関数コンポーネント ----
  let wipFiber = null; // いま処理中の関数コンポーネントの Fiber
  let hookIndex = 0; // その中で何番目のフックか

  // 関数を呼ぶと子要素が返ってくる。関数コンポーネント自身は DOM を持たない
  function updateFunctionComponent(fiber) {
    wipFiber = fiber;
    hookIndex = 0;
    wipFiber.hooks = []; // フックは Fiber に配列で持たせる
    const children = [fiber.type(fiber.props)];
    reconcileChildren(fiber, children);
  }

  // ---- Step 7: useState ----
  function useState(initial) {
    // 前回のレンダーで「同じ順番」にあったフックを取り出す
    const oldHook = wipFiber.alternate?.hooks?.[hookIndex];
    const hook = { state: oldHook ? oldHook.state : initial, queue: [] };

    // 前回から溜まっている更新を、順番に適用する
    const actions = oldHook ? oldHook.queue : [];
    actions.forEach((action) => {
      hook.state = typeof action === "function" ? action(hook.state) : action;
    });

    const setState = (action) => {
      hook.queue.push(action);
      // ルートからもう一度レンダーをやり直す（render と同じ形）
      wipRoot = {
        dom: currentRoot.dom,
        props: currentRoot.props,
        alternate: currentRoot,
      };
      nextUnitOfWork = wipRoot;
      deletions = [];
    };

    wipFiber.hooks.push(hook);
    hookIndex++;
    return [hook.state, setState];
  }

  // ふつうのタグ（div, h1 …）は今までどおり DOM を作る
  function updateHostComponent(fiber) {
    if (!fiber.dom) fiber.dom = createDom(fiber);
    reconcileChildren(fiber, fiber.props.children);
  }

  // ---- Step 5: 差分を取る（reconcile） ----
  // 前回の子 Fiber（oldFiber）と今回の子要素（element）を、先頭から順に並べて比べる
  function reconcileChildren(wipFiber, elements) {
    let oldFiber = wipFiber.alternate?.child;
    let prevSibling = null;

    for (let i = 0; i < elements.length || oldFiber; i++) {
      const element = elements[i];
      const sameType = oldFiber && element && element.type === oldFiber.type;
      let newFiber = null;

      if (sameType) {
        // 同じ型 → DOM は使い回して、props だけ更新
        newFiber = {
          type: oldFiber.type,
          props: element.props,
          dom: oldFiber.dom,
          parent: wipFiber,
          alternate: oldFiber,
          effectTag: "UPDATE",
        };
      }
      if (element && !sameType) {
        // 新しい要素 → DOM を新しく作って追加
        newFiber = {
          type: element.type,
          props: element.props,
          dom: null,
          parent: wipFiber,
          alternate: null,
          effectTag: "PLACEMENT",
        };
      }
      if (oldFiber && !sameType) {
        // 古い要素がもう要らない → 削除
        oldFiber.effectTag = "DELETION";
        deletions.push(oldFiber);
      }

      if (oldFiber) oldFiber = oldFiber.sibling;
      if (newFiber) {
        if (prevSibling) prevSibling.sibling = newFiber;
        else wipFiber.child = newFiber;
        prevSibling = newFiber;
      }
    }
  }

  // ---- Step 4: commit フェーズ ----
  function commitRoot() {
    deletions.forEach(commitWork); // 削除を先に反映
    commitWork(wipRoot.child);
    currentRoot = wipRoot; // 今回の木を「前回の木」として覚えておく
    currentRoot.alternate = null; // ★改良: 古い木への参照を切る（commitWork でも同様）
    wipRoot = null;
  }

  function commitWork(fiber) {
    if (!fiber) return;
    // 関数コンポーネントは DOM を持たないので、DOM を持つ親までさかのぼる
    let parentFiber = fiber.parent;
    while (!parentFiber.dom) parentFiber = parentFiber.parent;
    const parentDom = parentFiber.dom;

    if (fiber.effectTag === "PLACEMENT" && fiber.dom) {
      parentDom.appendChild(fiber.dom);
    } else if (fiber.effectTag === "UPDATE" && fiber.dom) {
      updateDom(fiber.dom, fiber.alternate.props, fiber.props);
    } else if (fiber.effectTag === "DELETION") {
      commitDeletion(fiber, parentDom);
      return; // 消した Fiber の子や兄弟はたどらない
    }

    fiber.alternate = null; // ★改良: もう要らない古い木への参照を切る（メモリリーク防止）
    commitWork(fiber.child);
    commitWork(fiber.sibling);
  }

  // DOM を持つ子孫まで降りていって消す
  function commitDeletion(fiber, parentDom) {
    if (fiber.dom) parentDom.removeChild(fiber.dom);
    else commitDeletion(fiber.child, parentDom);
  }

  return {
    createElement,
    render,
    useState,
    // デバッグ用: コンソールで MiniReact.currentRoot と打つと Fiber の木が見られる
    get currentRoot() {
      return currentRoot;
    },
  };
})();

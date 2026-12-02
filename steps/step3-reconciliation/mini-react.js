// =============================================================
//  Mini React — Step 3: 差分更新(reconcile)
// =============================================================
const MiniReact = (() => {
  // ---------------------------------------------------------
  //  Step 1: createElement — 仮想DOM(ただのオブジェクト)を作る
  // ---------------------------------------------------------
  const TEXT_ELEMENT = "TEXT_ELEMENT";

  function createElement(type, props, ...children) {
    return {
      type,
      props: {
        ...props,
        children: children
          .flat() // map() で作った配列を平らにする
          .filter((child) => child != null && typeof child !== "boolean") // null / undefined / true / false は描画しない
          .map((child) =>
            typeof child === "object" ? child : createTextElement(child)
          ),
      },
    };
  }

  function createTextElement(text) {
    return {
      type: TEXT_ELEMENT,
      props: { nodeValue: String(text), children: [] },
    };
  }

  // ---------------------------------------------------------
  //  Step 2: mount — 仮想DOM から本物の DOM を作る
  // ---------------------------------------------------------
  function mount(vnode) {
    const dom =
      vnode.type === TEXT_ELEMENT
        ? document.createTextNode("")
        : document.createElement(vnode.type);

    updateProps(dom, {}, vnode.props);
    vnode.props.children.forEach((child) => dom.appendChild(mount(child)));

    vnode.dom = dom; // Step 3: 次回の差分計算のために覚えておく
    return dom;
  }

  const isEvent = (key) => key.startsWith("on");
  const toEventType = (key) => key.slice(2).toLowerCase(); // onClick → click

  function updateProps(dom, prevProps, nextProps) {
    // Step 3: なくなった props / 変わったイベントを外す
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

    // Step 2: 新しい props / 変わった props をセットする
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

  return { createElement, render };
})();

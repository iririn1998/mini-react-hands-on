// =============================================================
//  Mini React — Step 2: render(初回描画)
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

    return dom;
  }

  const isEvent = (key) => key.startsWith("on");
  const toEventType = (key) => key.slice(2).toLowerCase(); // onClick → click

  function updateProps(dom, prevProps, nextProps) {
    // ※ prevProps は Step 3 で使います
    for (const key in nextProps) {
      if (key === "children") continue;
      if (isEvent(key)) {
        dom.addEventListener(toEventType(key), nextProps[key]);
      } else {
        dom[key] = nextProps[key];
      }
    }
  }

  function render(element, container) {
    container.appendChild(mount(element));
  }

  return { createElement, render };
})();

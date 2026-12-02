// =============================================================
//  Mini React — Step 1: createElement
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

  return { createElement };
})();

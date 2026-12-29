export function* nodeGenerator(rootNode, nodeFilter=NodeFilter.SHOW_ALL, filterFn=()=>true) {
  const treeWalker = document.createTreeWalker(
    rootNode,
    nodeFilter,
    filterFn,
  );

  while (treeWalker.nextNode()) {
    yield treeWalker.currentNode;
  }
}

export function* textNodeGenerator(rootNode, filterFn=()=>true) {
  yield* nodeGenerator(rootNode, NodeFilter.SHOW_TEXT, filterFn);
}

export function* elementNodeGenerator(rootNode, filterFn=()=>true) {
  yield* nodeGenerator(rootNode, NodeFilter.SHOW_ELEMENT, filterFn);
}

export function* attrNodeGenerator(elementNode, filterFn=()=>true) {
  yield* nodeGenerator(elementNode, NodeFilter.SHOW_ATTRIBUTE, filterFn);
}

export function* contentNodeGenerator(rootNode, filterFn=()=>true) {
  yield* nodeGenerator(rootNode, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, filterFn);
}

export function* dynamicNodeGenerator(rootNode) {
  const elements = contentNodeGenerator(rootNode);

  for(const el of elements) {
    if (el.nodeType === Node.TEXT_NODE) {
      dispatchDynamicNodeFilter(el) && (yield el);
      continue;
    }
    
    const attrNodes = attrNodeGenerator(el, dispatchDynamicNodeFilter);

    for (const attrNode of attrNodes) {
      yield attrNode;
    }
  }
}

function createNodeDispatcher(dispatchObject) {

  return node => {
    return dispatchObject[node.nodeType](node);
  }
}

const dynamicStrPattern = /\{\{[\w$]+\}\}/;
const delimitersPattern = /\{\{|\}\}/g;

const DynamicNodeFilter = {
  [Node.TEXT_NODE]:       node => dynamicStrPattern.test(node.textContent),
  [Node.ATTRIBUTE_NODE]:  node => dynamicStrPattern.test(node.value),
  [Node.ELEMENT_NODE]:    () => true,
};

const dispatchDynamicNodeFilter = createNodeDispatcher(DynamicNodeFilter);


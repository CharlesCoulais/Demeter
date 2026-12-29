import { DescendantTextNodes } from "./utils/node.iterables.js";
import { validateNodeElement } from "./utils/validateNodeElement.js";


export function textNodeAdapter(nodeArg) {
  validateNodeElement(nodeArg, [Node.TEXT_NODE, Node.ELEMENT_NODE], 'textNodeAdapter');
  const nodeList = nodeArg.length ? [...nodeArg] : [nodeArg];

  return store => {
    const dynamicTextNodes = toDynamicTextNodeList(nodeList, store);

    const unsubscribeList = dynamicTextNodes.map(textNode => {
      const dataName = textNode.textContent.replace(delimitersPattern, '');
      const subscriber = dataValue => textNode.textContent = dataValue;

      return store[dataName + '$'].subscribe(subscriber);
    });

    return {
      unsubscribe: () => unsubscribeList.forEach(unsub => unsub.unsubscribe()),
    };
  }
}


const dynamicStrPattern = /\{\{[\w$]+\}\}/;
const delimitersPattern = /\{\{|\}\}/g;

function dynamicTextNodeFilter(textNode) {
  return dynamicStrPattern.test(textNode.textContent);
}

function toDynamicTextNodeList(nodeList, store) {
  return nodeList
    .reduce((list, node) => [...list, ...(new DescendantTextNodes(node, dynamicTextNodeFilter))], [])
    .reduce((list, textNode) => [...list, ...cutTextNode(textNode)], [])
    .filter(dynamicTextNodeFilter)
    .filter(textNode => store.has(textNode.textContent.replace(delimitersPattern, '')));
}

function cutTextNode(textNode) {
  const nodes = textNode.textContent
    .split(/(\{\{[\w$]+\}\})/g)
    .filter(Boolean)
    .map(str => document.createTextNode(str));

  textNode.replaceWith(...nodes);
  return nodes;
}
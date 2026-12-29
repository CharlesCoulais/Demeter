import { AttrNodes } from "./utils/node.iterables.js";
import { validateNodeElement } from "./utils/validateNodeElement.js";


export function attrNodeAdapter(nodeArg) {
  validateNodeElement(nodeArg, [Node.ELEMENT_NODE, Node.ATTRIBUTE_NODE], 'attributeNodeAdapter');
  const nodeList = nodeArg.length ? [...nodeArg] : [nodeArg];



  return store => {
    const dynAttrNodes = [...getDynamicAttributes(nodeList)];
    
    dynAttrNodes.forEach(attrNode => {
      const tplStr = attrNode.value;

      const dataNameSet = new Set(tplStr
        .split(/(\{\{[\w$]+\}\})/g)
        .filter(str => dynamicStrPattern.test(str))
        .map(str => str.replace(delimitersPattern, ''))
        .filter(str => store.has(str))
      );

      const subscriber = value => {
        attrNode.value = [...dataNameSet]
          .reduce((str, dataName) => str.replace(`{{${dataName}}}`, value), tplStr);
      };
      dataNameSet.forEach(dataName => {
        store.subscribeTo(dataName, subscriber);
      })
    });
  }
}

const dynamicStrPattern = /\{\{[\w$]+\}\}/;
const delimitersPattern = /\{\{|\}\}/g;

function dynamicAttributeNodeFilter(attrNode) {
  return dynamicStrPattern.test(attrNode.value);
}

function getDynamicAttributes(nodeList) {
  return nodeList
    .reduce((list, node) => [...list, ...(new AttrNodes(node, dynamicAttributeNodeFilter))], [])
    .map(attrNode => /^\[.+\]$/.test(attrNode.name) ? replaceTempAttrNode(attrNode) : attrNode);
}

function replaceTempAttrNode(tempAttrNode) {
  const owner = tempAttrNode.ownerElement;
  owner.removeAttributeNode(tempAttrNode);
  const attrNode = document.createAttribute(tempAttrNode.name.replace(/^\[|\]$/g, ''));
  owner.setAttributeNode(attrNode);
  attrNode.value = tempAttrNode.value;

  return attrNode;
}

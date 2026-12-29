export function validateNodeElement(nodeArg, acceptTypes=[Node.ELEMENT_NODE], callerName='') {
  const isValid = !!nodeArg
    && (
      (
        nodeArg instanceof Node
        && acceptTypes.some(type => nodeArg.nodeType === type)
      )
      || (
        'length' in nodeArg
        && [...nodeArg].every(node => {
          return node instanceof Node
            && acceptTypes.some(type => node.nodeType === type)
        })
      )
    );

  if (isValid) {
    return;
  }
  
  throw new Error(callerName + ' argument must be a Node.');
}
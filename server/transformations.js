// Layout validation and transformation helpers

export function validateLayout(layout) {
  if (!layout || typeof layout !== "object") {
    return { valid: false, error: "Layout must be an object" };
  }

  if (!layout.artboard) {
    return { valid: false, error: "Layout missing artboard" };
  }

  if (
    typeof layout.artboard.width !== "number" ||
    typeof layout.artboard.height !== "number"
  ) {
    return {
      valid: false,
      error: "Artboard must have width and height numbers",
    };
  }

  if (!Array.isArray(layout.nodes)) {
    return { valid: false, error: "Layout.nodes must be an array" };
  }

  for (const node of layout.nodes) {
    if (!node.id || !node.type) {
      return { valid: false, error: "Each node must have id and type" };
    }
    if (
      typeof node.x !== "number" ||
      typeof node.y !== "number" ||
      typeof node.width !== "number" ||
      typeof node.height !== "number"
    ) {
      return {
        valid: false,
        error: `Node ${node.id} missing required numeric coordinates`,
      };
    }
  }

  return { valid: true };
}

export function recalculateNormalizedCoordinates(layout) {
  const { artboard, nodes } = layout;
  const artboardWidth = artboard.width;
  const artboardHeight = artboard.height;

  return {
    ...layout,
    nodes: nodes.map((node) => ({
      ...node,
      nx: Math.round((node.x / artboardWidth) * 1000) / 1000,
      ny: Math.round((node.y / artboardHeight) * 1000) / 1000,
      nw: Math.round((node.width / artboardWidth) * 1000) / 1000,
      nh: Math.round((node.height / artboardHeight) * 1000) / 1000,
    })),
  };
}

export function resizeArtboard(layout, newWidth, newHeight) {
  const oldWidth = layout.artboard.width;
  const oldHeight = layout.artboard.height;

  const newLayout = {
    ...layout,
    artboard: {
      ...layout.artboard,
      width: newWidth,
      height: newHeight,
    },
    nodes: layout.nodes.map((node) => {
      // Use normalized coordinates to recompute absolute coordinates
      const nx = node.nx || node.x / oldWidth;
      const ny = node.ny || node.y / oldHeight;
      const nw = node.nw || node.width / oldWidth;
      const nh = node.nh || node.height / oldHeight;

      return {
        ...node,
        x: Math.round(nx * newWidth),
        y: Math.round(ny * newHeight),
        width: Math.round(nw * newWidth),
        height: Math.round(nh * newHeight),
      };
    }),
  };

  return recalculateNormalizedCoordinates(newLayout);
}

export function moveNode(layout, nodeId, position) {
  const artboardWidth = layout.artboard.width;
  const artboardHeight = layout.artboard.height;
  const nodeIndex = layout.nodes.findIndex((n) => n.id === nodeId);

  if (nodeIndex === -1) {
    throw new Error(`Node ${nodeId} not found`);
  }

  const node = layout.nodes[nodeIndex];
  const newLayout = JSON.parse(JSON.stringify(layout));

  switch (position) {
    case "top":
      newLayout.nodes[nodeIndex].y = 0;
      newLayout.nodes[nodeIndex].ny = 0;
      break;
    case "bottom":
      newLayout.nodes[nodeIndex].y =
        artboardHeight - node.height;
      newLayout.nodes[nodeIndex].ny =
        (artboardHeight - node.height) / artboardHeight;
      break;
    case "center":
      newLayout.nodes[nodeIndex].x =
        (artboardWidth - node.width) / 2;
      newLayout.nodes[nodeIndex].y =
        (artboardHeight - node.height) / 2;
      newLayout.nodes[nodeIndex].nx =
        (artboardWidth - node.width) / 2 / artboardWidth;
      newLayout.nodes[nodeIndex].ny =
        (artboardHeight - node.height) / 2 / artboardHeight;
      break;
    case "left":
      newLayout.nodes[nodeIndex].x = 0;
      newLayout.nodes[nodeIndex].nx = 0;
      break;
    case "right":
      newLayout.nodes[nodeIndex].x = artboardWidth - node.width;
      newLayout.nodes[nodeIndex].nx =
        (artboardWidth - node.width) / artboardWidth;
      break;
  }

  return newLayout;
}

export function resizeNode(layout, nodeId, scale) {
  const nodeIndex = layout.nodes.findIndex((n) => n.id === nodeId);

  if (nodeIndex === -1) {
    throw new Error(`Node ${nodeId} not found`);
  }

  const newLayout = JSON.parse(JSON.stringify(layout));
  const node = newLayout.nodes[nodeIndex];

  node.width = Math.round(node.width * scale);
  node.height = Math.round(node.height * scale);

  if (node.style && typeof node.style.fontSize === "number") {
    node.style.fontSize = Math.round(node.style.fontSize * scale);
  }

  return recalculateNormalizedCoordinates(newLayout);
}

export const ASPECT_RATIOS = {
  "1:1": { width: 1080, height: 1080 },
  "9:16": { width: 1080, height: 1920 },
  "16:9": { width: 1920, height: 1080 },
  "4:5": { width: 1080, height: 1350 },
  "3:4": { width: 810, height: 1080 },
};

// Mock LLM transformations for demo/testing
// Provides instant responses without depending on slow Ollama

import { recalculateNormalizedCoordinates, validateLayout } from "./transformations.js";

const MOCK_TRANSFORMATIONS = {
  "Make the headline font size 64": (layout) => {
    const headline = layout.nodes.find(n => n.name === "Headline");
    if (headline && headline.style) {
      headline.style.fontSize = 64;
      return { success: true, explanation: "Increased headline font size to 64px" };
    }
    return { success: false };
  },
  
  "Make headline bigger": (layout) => {
    const headline = layout.nodes.find(n => n.name === "Headline");
    if (headline && headline.style) {
      headline.style.fontSize = Math.round((headline.style.fontSize || 48) * 1.3);
      headline.height = Math.round(headline.height * 1.2);
      headline.nh = headline.height / layout.artboard.height;
      return { success: true, explanation: `Increased headline font size to ${headline.style.fontSize}px and height` };
    }
    return { success: false };
  },

  "Make headline smaller": (layout) => {
    const headline = layout.nodes.find(n => n.name === "Headline");
    if (headline && headline.style) {
      headline.style.fontSize = Math.round((headline.style.fontSize || 48) * 0.75);
      headline.height = Math.round(headline.height * 0.85);
      headline.nh = headline.height / layout.artboard.height;
      return { success: true, explanation: `Decreased headline font size to ${headline.style.fontSize}px and height` };
    }
    return { success: false };
  },

  "Convert this to 9:16": (layout) => {
    // Instagram Story aspect ratio
    const oldWidth = layout.artboard.width;
    const oldHeight = layout.artboard.height;
    
    layout.artboard.width = 1080;
    layout.artboard.height = 1920;
    
    // Recalculate all coordinates from normalized
    for (const node of layout.nodes) {
      if (node.id !== "artboard-1") {
        node.x = Math.round(node.nx * layout.artboard.width);
        node.y = Math.round(node.ny * layout.artboard.height);
        node.width = Math.round(node.nw * layout.artboard.width);
        node.height = Math.round(node.nh * layout.artboard.height);
      }
    }
    
    return { success: true, explanation: "Converted layout to 9:16 aspect ratio (Instagram Story)" };
  },

  "Convert to 1:1": (layout) => {
    // Square format
    layout.artboard.width = 1080;
    layout.artboard.height = 1080;
    
    for (const node of layout.nodes) {
      if (node.id !== "artboard-1") {
        node.x = Math.round(node.nx * layout.artboard.width);
        node.y = Math.round(node.ny * layout.artboard.height);
        node.width = Math.round(node.nw * layout.artboard.width);
        node.height = Math.round(node.nh * layout.artboard.height);
      }
    }
    
    return { success: true, explanation: "Converted layout to 1:1 aspect ratio" };
  },

  "Move headline to top": (layout) => {
    const headline = layout.nodes.find(n => n.name === "Headline");
    if (headline) {
      headline.y = 100;
      headline.ny = headline.y / layout.artboard.height;
      return { success: true, explanation: "Moved headline to the top of the layout" };
    }
    return { success: false };
  },

  "Change discount badge color to blue": (layout) => {
    const badge = layout.nodes.find(n => n.name === "Discount Badge");
    if (badge && badge.style) {
      badge.style.fill = "#0066ff";
      return { success: true, explanation: "Changed discount badge color to blue" };
    }
    return { success: false };
  },

  "Move discount badge to top left": (layout) => {
    const badge = layout.nodes.find(n => n.name === "Discount Badge");
    if (badge) {
      badge.x = 20;
      badge.y = 20;
      badge.nx = badge.x / layout.artboard.width;
      badge.ny = badge.y / layout.artboard.height;
      return { success: true, explanation: "Moved discount badge to top left corner" };
    }
    return { success: false };
  },

  "Increase image size": (layout) => {
    const image = layout.nodes.find(n => n.name === "Product Image");
    if (image) {
      image.width = Math.round(image.width * 1.15);
      image.height = Math.round(image.height * 1.15);
      image.nw = image.width / layout.artboard.width;
      image.nh = image.height / layout.artboard.height;
      return { success: true, explanation: "Increased product image size by 15%" };
    }
    return { success: false };
  },
};

export async function applyMockTransformation(userMessage, layoutJSON) {
  const msg = userMessage.toLowerCase();
  
  // Smart pattern matching for transformations
  const patterns = [
    { keywords: ["9:16", "vertical", "story", "instagram"], transform: MOCK_TRANSFORMATIONS["Convert this to 9:16"] },
    { keywords: ["1:1", "square"], transform: MOCK_TRANSFORMATIONS["Convert to 1:1"] },
    { keywords: ["headline", "bigger", "larger", "increase"], transform: MOCK_TRANSFORMATIONS["Make headline bigger"] },
    { keywords: ["headline", "smaller", "decrease"], transform: MOCK_TRANSFORMATIONS["Make headline smaller"] },
    { keywords: ["badge", "color", "blue"], transform: MOCK_TRANSFORMATIONS["Change discount badge color to blue"] },
    { keywords: ["badge", "top", "left"], transform: MOCK_TRANSFORMATIONS["Move discount badge to top left"] },
    { keywords: ["headline", "top"], transform: MOCK_TRANSFORMATIONS["Move headline to top"] },
    { keywords: ["image", "bigger", "increase"], transform: MOCK_TRANSFORMATIONS["Increase image size"] },
  ];
  
  for (const pattern of patterns) {
    if (pattern.keywords.every(kw => msg.includes(kw))) {
      try {
        const newLayout = JSON.parse(JSON.stringify(layoutJSON));
        const result = pattern.transform(newLayout);
        
        if (result.success) {
          if (validateLayout(newLayout)) {
            recalculateNormalizedCoordinates(newLayout);
            return {
              success: true,
              updatedLayout: newLayout,
              explanation: result.explanation,
            };
          }
        }
      } catch (error) {
        console.error("Mock transform error:", error);
      }
    }
  }
  
  // Fallback: try exact pattern match
  for (const [pattern, transform] of Object.entries(MOCK_TRANSFORMATIONS)) {
    if (msg.includes(pattern.toLowerCase())) {
      try {
        const newLayout = JSON.parse(JSON.stringify(layoutJSON));
        const result = transform(newLayout);
        
        if (result.success) {
          if (validateLayout(newLayout)) {
            recalculateNormalizedCoordinates(newLayout);
            return {
              success: true,
              updatedLayout: newLayout,
              explanation: result.explanation,
            };
          }
        }
      } catch (error) {
        console.error("Mock transform error:", error);
      }
    }
  }
  
  // No matching transformation found
  return {
    success: false,
    error: "I didn't understand that transformation. Try: 'Make headline bigger', 'Convert to 9:16', 'Change badge color to blue', 'Move badge to top left', etc.",
    updatedLayout: layoutJSON,
  };
}

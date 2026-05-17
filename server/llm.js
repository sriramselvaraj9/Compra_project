// Ollama local LLM integration (FREE, no API key needed)
import { applyMockTransformation } from "./mock-transformations.js";

const OLLAMA_API_URL = "http://localhost:11434/api/generate";
const OLLAMA_MODEL = "mistral";

const SYSTEM_PROMPT = `You are an expert UI/UX layout transformation agent. Your role is to understand user instructions in natural language and transform a design layout JSON accordingly.

## Understanding the Layout JSON

The layout consists of:
1. **Artboard**: The root canvas with width and height (e.g., 1080×1080)
2. **Nodes**: Individual elements (images, text, shapes) with:
   - Absolute coordinates: x, y, width, height (in pixels)
   - Normalized coordinates: nx, ny, nw, nh (0 to 1, relative to artboard)
   - Type: "image", "text", "shape", or "artboard"
   - Style: colors, fonts, sizes, etc.
   - Data: content (text or image URL)

## Key Transformation Rules

1. **Aspect Ratio Conversion** (e.g., "Convert to 9:16"):
   - Update artboard width/height to new dimensions
   - For each child node, recompute absolute coordinates from normalized values:
     - new_x = nx × new_artboard_width
     - new_y = ny × new_artboard_height
     - new_width = nw × new_artboard_width
     - new_height = nh × new_artboard_height

2. **Moving Elements** (e.g., "Move headline to top"):
   - Identify the element by name/content
   - Update both absolute (x, y) and normalized (nx, ny) coordinates
   - Keep aspect ratio intact

3. **Resizing Elements** (e.g., "Make headline smaller"):
   - Update width, height
   - For text: also update fontSize proportionally
   - Recompute normalized values: nw = width / artboard_width, etc.

4. **Styling Changes** (e.g., "Change headline color to red"):
   - Update the style object for the target node
   - fontSize → style.fontSize
   - Colors → style.fill or style.backgroundColor

## Response Format

Return a JSON object with this exact structure:
{
  "success": true,
  "updatedLayout": { ... the updated layout JSON ... },
  "explanation": "A friendly, one-sentence explanation of what was changed."
}

If transformation fails or is unsafe, return:
{
  "success": false,
  "error": "Error message explaining why",
  "updatedLayout": { ... the original layout ... }
}

## Important Notes
- ALWAYS preserve the overall structure of the JSON
- ALWAYS validate that all required fields are present
- ALWAYS recalculate normalized values when coordinates change
- Maintain semantic meaning: don't delete nodes unless explicitly asked
- For multi-element changes, be smart about scaling and positioning
`;

export async function callLLM(userMessage, layoutJSON, conversationHistory = []) {
  try {
    // Build context from conversation history
    let context = "Previous conversation context:\\n";
    for (const msg of conversationHistory.slice(-4)) {
      context += `${msg.role}: ${msg.content}\\n`;
    }

    const prompt = `${SYSTEM_PROMPT}

${context}

Current layout JSON:
\`\`\`json
${JSON.stringify(layoutJSON, null, 2)}
\`\`\`

User instruction: ${userMessage}

Please transform the layout according to this instruction and respond with the updated JSON in the specified format.`;

    // Use AbortController for timeout (30 seconds max)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(OLLAMA_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          prompt: prompt,
          stream: false,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.status}`);
      }

      const data = await response.json();
      const responseText = data.response || "";

      // Extract JSON from response
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        return {
          success: false,
          error: "Could not parse LLM response",
          updatedLayout: layoutJSON,
        };
      }

      const parsedResponse = JSON.parse(jsonMatch[0]);
      return parsedResponse;
    } catch (error) {
      clearTimeout(timeoutId);
      console.error("LLM Error:", error);
      
      // If timeout or network error, use mock transformation
      if (error.name === "AbortError" || error.code === "ECONNRESET") {
        console.log("Ollama timeout/not responding, using mock transformation...");
        return await applyMockTransformation(userMessage, layoutJSON);
      }
      
      return {
        success: false,
        error: `LLM call failed: ${error.message}. Make sure Ollama is running: ollama serve`,
        updatedLayout: layoutJSON,
      };
    }
  } catch (error) {
    console.error("LLM Error:", error);
    // Fallback to mock if anything fails
    return await applyMockTransformation(userMessage, layoutJSON);
  }
}

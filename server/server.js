import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { callLLM } from "./llm.js";
import { validateLayout, recalculateNormalizedCoordinates } from "./transformations.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));

// Store conversation history per session (in production, use a database)
const conversationSessions = new Map();

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy" });
});

// Main chat endpoint
app.post("/api/chat", async (req, res) => {
  try {
    const { message, layout, sessionId = "default" } = req.body;

    if (!message || !layout) {
      return res.status(400).json({
        error: "Missing message or layout",
      });
    }

    // Validate incoming layout
    const validation = validateLayout(layout);
    if (!validation.valid) {
      return res.status(400).json({
        error: validation.error,
      });
    }

    // Get or initialize conversation history
    if (!conversationSessions.has(sessionId)) {
      conversationSessions.set(sessionId, []);
    }
    const history = conversationSessions.get(sessionId);

    // Call LLM with history
    const result = await callLLM(message, layout, history);

    if (result.success) {
      // Validate returned layout
      const returnValidation = validateLayout(result.updatedLayout);
      if (!returnValidation.valid) {
        return res.status(500).json({
          success: false,
          error: "LLM returned invalid layout: " + returnValidation.error,
          updatedLayout: layout,
        });
      }

      // Ensure normalized coordinates are correct
      const finalLayout = recalculateNormalizedCoordinates(
        result.updatedLayout
      );

      // Update conversation history
      history.push({
        role: "user",
        content: message,
      });
      history.push({
        role: "assistant",
        content: result.explanation,
      });

      // Keep only last 10 messages to avoid context explosion
      if (history.length > 20) {
        conversationSessions.set(sessionId, history.slice(-20));
      }

      res.json({
        success: true,
        updatedLayout: finalLayout,
        assistantMessage: result.explanation,
      });
    } else {
      res.json({
        success: false,
        error: result.error,
        updatedLayout: layout,
      });
    }
  } catch (error) {
    console.error("Chat endpoint error:", error);
    res.status(500).json({
      success: false,
      error: "Server error: " + error.message,
    });
  }
});

// Reset session
app.post("/api/session/reset", (req, res) => {
  const { sessionId = "default" } = req.body;
  conversationSessions.delete(sessionId);
  res.json({ message: "Session reset" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Layout Agent Server running on http://localhost:${PORT}`);
  console.log(`API endpoint: http://localhost:${PORT}/api/chat`);
});

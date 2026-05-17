# Technical Approach & Design Decisions

## Overview

This document explains the architecture, design decisions, and trade-offs made while building the Chat-Based Layout Agent.

## Architecture

### System Design

```
┌─────────────────────────────────────────────────────┐
│                    React Frontend                    │
│  (Chat UI + Wireframe Preview + JSON Viewer)        │
└──────────────────┬──────────────────────────────────┘
                   │
          ┌────────▼─────────┐
          │   Vite Dev Server │
          │   (Port 3000)     │
          └────────┬──────────┘
                   │
        ┌──────────▼──────────┐
        │  Express Backend    │
        │  (Port 5000)        │
        │  /api/chat endpoint │
        └──────────┬──────────┘
                   │
          ┌────────▼────────┐
          │  Claude API     │
          │  (Anthropic)    │
          └─────────────────┘
```

### Data Flow

1. **User sends message** via chat input
2. **Frontend** collects: message, current layout JSON, session ID
3. **Backend** receives POST request to `/api/chat`
4. **LLM Service** constructs system prompt + user message
5. **Claude** analyzes instruction and returns transformed JSON
6. **Validation layer** ensures JSON integrity
7. **Backend** returns `{ success, updatedLayout, assistantMessage }`
8. **Frontend** updates state and rerenders preview + JSON viewer

## Key Design Decisions

### 1. LLM Prompt Design

**Decision**: Use a highly structured system prompt with detailed JSON schema explanation.

**Rationale**:
- Claude performs better with explicit rules and examples
- The prompt explains normalized coordinates (nx, ny, nw, nh), which is crucial for aspect ratio conversion
- Semantic role hints help the LLM identify which element is the "headline" or "product"
- Transformation rules are explicit, reducing hallucinations

**Key Sections**:
```
1. Role definition
2. JSON schema explanation (artboard, nodes, styles)
3. Semantic role identification
4. Transformation rules with examples
5. Response format (strict JSON with known schema)
6. Current layout as context
```

**Sample Prompt Excerpt**:
```
Aspect Ratio Conversion (e.g., "Convert to 9:16"):
- Update artboard width/height to new dimensions
- For each child, recompute absolute x, y, width, height from normalized values:
  - new_x = nx × new_artboard_width
  - new_y = ny × new_artboard_height
```

### 2. Normalized Coordinates

**Decision**: Maintain both absolute (x, y, width, height) AND normalized (nx, ny, nw, nh) coordinates.

**Rationale**:
- Absolute coordinates are used for pixel-perfect positioning in the preview
- Normalized coordinates enable scaling: when artboard changes size, recalculate absolute values from normalized
- This is the "superpower" for aspect ratio conversion without distortion

**Implementation**:
```javascript
// When converting aspect ratio:
const new_x = node.nx * new_artboard_width;
const new_y = node.ny * new_artboard_height;
const new_width = node.nw * new_artboard_width;
const new_height = node.nh * new_artboard_height;
```

### 3. Validation Strategy

**Decision**: Always validate LLM output before accepting it.

**Rationale**:
- LLMs can return malformed JSON or invalid structures
- Validation prevents app crashes and data corruption
- Graceful fallback to original layout on error

**Validation Checks**:
- JSON structure is valid
- All required fields present
- Coordinate values are numbers and sensible
- Normalized values are between 0 and 1

### 4. Conversation Context Management

**Decision**: Keep last 20 messages (10 user-assistant pairs) in memory.

**Rationale**:
- Enables follow-up commands ("Make it smaller" understands context)
- Prevents token explosion (LLM API calls have limits)
- Per-session conversation history (supports multiple users)

**Trade-off**: 
- In-memory storage (doesn't persist across restarts)
- For production: would use a database (MongoDB, PostgreSQL)

### 5. Frontend Component Structure

**Decision**: Functional components with React Hooks, no Redux/Context API overhead.

**Rationale**:
- Simpler for this scope (single-page app)
- `useState` is sufficient for layout + messages state
- Scales well up to medium complexity

**Components**:
- `App.jsx`: Root component, orchestrates state
- `ChatWindow.jsx`: Displays messages with smooth animations
- `ChatInput.jsx`: Form to send messages
- `WireframePreview.jsx`: Visual layout representation
- `JSONViewer.jsx`: Formatted JSON display

### 6. Wireframe Preview Rendering

**Decision**: Use absolute-positioned `<div>` elements scaled as percentages.

**Rationale**:
- No need for Canvas or external libraries
- Responsive and performant
- Updates instantly when layout changes
- Shows element hierarchy and positioning

**How it works**:
```javascript
const percentX = (node.x / artboardWidth) * 100;
const percentY = (node.y / artboardHeight) * 100;
// Position and size elements as percentages
```

### 7. Backend Framework Choice

**Decision**: Express.js (lightweight, proven).

**Rationale**:
- Simple routing for single `/api/chat` endpoint
- Easy to add middleware (CORS, JSON parsing)
- Good performance for this use case
- Easy to deploy

**Alternative considered**: Next.js API routes (would couple frontend + backend)

## Trade-offs & Limitations

### Limitation 1: In-Memory Session Storage
**Current**: Sessions stored in JavaScript Map (lost on server restart)
**Solution for production**: Use Redis or database
**Impact**: Fine for demo/testing, not production-ready

### Limitation 2: Single-Tenant Deployment
**Current**: All users share the same server instance
**Solution**: Add user authentication + multi-tenant data isolation
**Impact**: Not required for this assignment but needed at scale

### Limitation 3: LLM Response Latency
**Current**: 2-5 second delay per message (Claude API latency)
**Mitigation**: Optimistic UI updates, loading spinners
**Future**: Streaming responses for real-time feedback

### Limitation 4: Aspect Ratio Preset Only
**Current**: Only supports predefined ratios (1:1, 9:16, 16:9, 4:5)
**Enhancement**: Allow custom ratios (e.g., "Convert to 3:2")
**Impact**: Easy to add, low priority

### Limitation 5: No Persistent History
**Current**: Layout changes not saved between sessions
**Enhancement**: Add export/save functionality
**Impact**: Could add localStorage or backend persistence

## Error Handling Strategy

### Frontend Errors
- Network errors: Display user-friendly message
- Invalid response: Show error and keep previous layout
- Server unavailable: Prompt user to check server status

### Backend Errors
- Invalid JSON from client: Return 400 with error message
- LLM API key missing: Return 500 with setup instructions
- LLM response malformed: Return original layout unchanged
- Parsing errors: Caught and logged

### LLM Output Errors
- Invalid JSON: Try to extract JSON with regex fallback
- Missing required fields: Validate structure before accepting
- Illogical transformations: Allowed (LLM judgment; user can undo)

## Performance Considerations

### Frontend
- Re-renders only on `layout` or `messages` state change
- Smooth scrolling to latest message
- Wireframe preview updates in < 100ms

### Backend
- Single-threaded Node.js (fine for this scale)
- Conversation history capped at 20 messages
- Request/response < 5s typically (Claude API latency dominates)

### Scalability Notes
- For 1000+ concurrent users: Consider Kubernetes + load balancer
- Add caching for common transformations
- Database instead of in-memory storage

## Testing Strategy

### Manual Testing (conducted)
- [x] Basic message sending
- [x] Aspect ratio conversion (1:1 → 9:16)
- [x] Element repositioning (top, center, etc.)
- [x] Element resizing
- [x] Color changes
- [x] Follow-up command context
- [x] Error handling (invalid JSON, network errors)
- [x] JSON viewer accuracy

### Automated Testing (future)
```javascript
// Unit tests for transformation helpers
// Integration tests for /api/chat endpoint
// E2E tests with Playwright
```

## Security Considerations

### Current Implementation
- ✅ API key stored in `.env` (never committed)
- ✅ CORS enabled for localhost only (Vite proxy)
- ✅ JSON validation prevents injection
- ⚠️ No authentication (fine for demo)
- ⚠️ No rate limiting (fine for demo)

### Production Hardening
- Add authentication (JWT tokens)
- Rate limiting per user/IP
- HTTPS/TLS for all communication
- Input sanitization (already done via validation)
- API key rotation policy

## Future Roadmap

### Phase 2 (if more time)
1. **Database Integration**: Persist layouts & conversations
2. **User Accounts**: Save personal design libraries
3. **Undo/Redo**: Full transformation history
4. **Export**: Download as JSON, PNG, SVG
5. **Sharing**: Generate shareable links to layouts

### Phase 3 (long-term)
1. **Real Assets**: Upload actual images instead of placeholders
2. **Team Collaboration**: Real-time multi-user editing
3. **AI-Powered Suggestions**: "Based on your design, try..."
4. **Version Control**: Git-like history of changes
5. **Plugin System**: Community-built transformations

## Lessons Learned

1. **Prompt Quality >> Model Size**: A good system prompt beats a larger model
2. **Normalized Coordinates**: Game-changer for responsive design transformations
3. **Validation is Critical**: Always validate AI output
4. **User Feedback Matters**: Loading spinners and error messages improve UX
5. **Keep It Simple**: Started simple, can scale later

## Conclusion

The Chat-Based Layout Agent demonstrates a pragmatic balance between:
- **Simplicity**: Single-page app, minimal dependencies
- **Robustness**: Comprehensive validation, error handling
- **Functionality**: Real transformations driven by AI reasoning
- **Scalability**: Architecture supports growth to production

The project prioritizes correctness and user experience over premature optimization or feature bloat.

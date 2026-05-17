# Project Architecture & Visual Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   END USER'S BROWSER                         │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              React Application (Port 3000)            │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │  App.jsx                                        │ │   │
│  │  │  - State: layout, messages, loading             │ │   │
│  │  │  - Orchestrates all components                  │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  │                         ↕                             │   │
│  │  ┌───────────────┐ ┌──────────────┐ ┌────────────┐   │   │
│  │  │ ChatWindow    │ │ ChatInput    │ │ JSONViewer │   │   │
│  │  │ - Messages    │ │ - Send form  │ │ - Pretty   │   │   │
│  │  │ - Auto scroll │ │ - Validate   │ │   JSON     │   │   │
│  │  └───────────────┘ └──────────────┘ └────────────┘   │   │
│  │                                                       │   │
│  │  ┌─────────────────────────────────────────────────┐ │   │
│  │  │       WireframePreview Component               │ │   │
│  │  │       - Real-time layout visualization         │ │   │
│  │  │       - Shows element positions & sizes        │ │   │
│  │  └─────────────────────────────────────────────────┘ │   │
│  │                                                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                            ↕
                      HTTP Requests
                      (CORS Proxy)
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                 Express Backend Server                       │
│                    (Port 5000)                              │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  POST /api/chat                                              │
│  ├─ Receives: {message, layout, sessionId}                   │
│  ├─ Validates: Input layout structure                        │
│  ├─ Manages: Conversation history per session                │
│  │                                                            │
│  └─► llm.js ◄──────────────────────────────────────────────┤
│      └─ callLLM(message, layout, history)                   │
│         │                                                    │
│         └─► Claude API (Anthropic)                          │
│             ├─ System Prompt: Layout transformation rules   │
│             ├─ User Message: Transformation request         │
│             ├─ Context: Previous messages (last 20)         │
│             └─ Response: {success, updatedLayout, message}  │
│                 │                                            │
│         ┌───────┴─────────────────────────────────────────┐ │
│         │                                                  │ │
│  └─► transformations.js                                  │ │
│      ├─ Validates JSON structure                          │ │
│      ├─ Recalculates normalized coordinates              │ │
│      ├─ Applies transformations:                          │ │
│      │  ├─ resizeArtboard(width, height)                 │ │
│      │  ├─ moveNode(nodeId, position)                    │ │
│      │  └─ resizeNode(nodeId, scale)                     │ │
│      └─ Returns: Valid JSON or error                      │ │
│                                                            │ │
│  Response: {success, updatedLayout, assistantMessage}     │
│                                                            │
└─────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram

```
USER ACTION
   │
   └─► "Convert this to 9:16" (chat input)
       │
       ├─► ChatInput Component
       │   ├─ Validates: Input not empty
       │   ├─ Updates: messages state
       │   ├─ Sets: isLoading = true
       │   └─► POST /api/chat
       │       {
       │         "message": "Convert this to 9:16",
       │         "layout": {...current layout...},
       │         "sessionId": "session-1234567890"
       │       }
       │
       ├─► Express Backend
       │   ├─ Receives request
       │   ├─ Validates: Input layout
       │   ├─ Gets: Conversation history
       │   └─► Claude API
       │       {
       │         "system": "You are a layout agent...",
       │         "messages": [
       │           {previous messages...},
       │           {
       │             "role": "user",
       │             "content": "Convert this to 9:16 + layout JSON"
       │           }
       │         ]
       │       }
       │
       ├─► Claude Processes
       │   ├─ Understands: "9:16" = 1080x1920
       │   ├─ Recognizes: All nodes have normalized coords
       │   ├─ Calculates: new x = nx * 1080, etc.
       │   └─ Returns: Updated JSON + explanation
       │
       ├─► Backend Processing
       │   ├─ Validates: Returned JSON structure
       │   ├─ Recalculates: Normalized coordinates
       │   ├─ Stores: New message in conversation history
       │   └─ Returns:
       │       {
       │         "success": true,
       │         "updatedLayout": {...new layout...},
       │         "assistantMessage": "Converted to 9:16 format..."
       │       }
       │
       ├─► Frontend Receives
       │   ├─ Parses response JSON
       │   ├─ Updates: layout state
       │   ├─ Updates: messages with assistant reply
       │   ├─ Sets: isLoading = false
       │   └─► React Re-renders
       │       ├─ ChatWindow: New message appears
       │       ├─ JSONViewer: New layout displayed
       │       └─ WireframePreview: Aspect ratio changed
       │
       └─► USER SEES RESULT
           ├─ Chat shows: "Converted to 9:16 format..."
           ├─ Preview shows: Taller artboard
           └─ JSON shows: New width/height values
```

## Component Hierarchy

```
App (Root Component)
├── State
│   ├── layout: {...}
│   ├── messages: [...]
│   ├── isLoading: boolean
│   └── sessionId: string
│
├── Render
│   ├── Header
│   │   ├── Title: "Chat-Based Layout Agent"
│   │   └── Subtitle: "Transform layouts..."
│   │
│   ├── LeftPanel
│   │   └── ChatSection
│   │       ├── ChatWindow
│   │       │   └── Messages
│   │       │       ├── Message (user)
│   │       │       ├── Message (assistant)
│   │       │       └── MessageBubble
│   │       │
│   │       └── ChatInput
│   │           ├── Input field
│   │           ├── Send button
│   │           └── Loading spinner
│   │
│   └── RightPanel
│       ├── PreviewSection
│       │   └── WireframePreview
│       │       ├── Artboard
│       │       │   ├── Node (shape)
│       │       │   ├── Node (image)
│       │       │   └── Node (text)
│       │       └── Labels
│       │
│       └── JSONSection
│           ├── Header
│           │   ├── Title: "Layout JSON"
│           │   └── Reset button
│           │
│           └── JSONViewer
│               └── <pre> with formatted JSON
```

## State Management Flow

```
Initial State
├── layout: initialLayout (from JSON file)
├── messages: [initial greeting]
├── isLoading: false
└── sessionId: unique ID

User Sends Message
├── layout: (unchanged)
├── messages: [...old, {user: "text"}]
├── isLoading: true
└── sessionId: (same)

Fetching from Backend
├── layout: (unchanged)
├── messages: (unchanged)
├── isLoading: true
└── sessionId: (same)

Response Received
├── layout: {...new layout from LLM}
├── messages: [...old, {assistant: "response"}]
├── isLoading: false
└── sessionId: (same)

Ready for Next Message
├── layout: (current)
├── messages: (full history)
├── isLoading: false
└── sessionId: (same)
```

## API Endpoints

```
GET /api/health
├── Purpose: Health check
├── Response: {"status": "healthy"}
└── Use: Verify server is running

POST /api/chat
├── Purpose: Transform layout via LLM
├── Request Body:
│   {
│     "message": "User instruction",
│     "layout": {...current layout...},
│     "sessionId": "session-id"
│   }
├── Response:
│   {
│     "success": true,
│     "updatedLayout": {...new layout...},
│     "assistantMessage": "Explanation"
│   }
└── Use: Main transformation endpoint

POST /api/session/reset
├── Purpose: Clear conversation history
├── Request Body: {"sessionId": "session-id"}
├── Response: {"message": "Session reset"}
└── Use: Start fresh conversation
```

## Layout JSON Structure

```json
{
  "artboard": {
    "id": "artboard-1",
    "width": 1080,           // Total canvas width in pixels
    "height": 1080,          // Total canvas height in pixels
    "name": "Instagram Post" // Aspect ratio name
  },
  "nodes": [
    {
      "id": "product-1",
      "name": "Product Image",
      "type": "image",        // Type: shape | image | text
      
      // Absolute coordinates (pixel positions)
      "x": 150,              // Left position
      "y": 200,              // Top position
      "width": 780,          // Element width
      "height": 500,         // Element height
      
      // Normalized coordinates (0 to 1, for scaling)
      "nx": 0.139,           // x / artboard_width
      "ny": 0.185,           // y / artboard_height
      "nw": 0.722,           // width / artboard_width
      "nh": 0.463,           // height / artboard_height
      
      // Styling
      "style": {
        "fill": "#e0e0e0",    // Background color
        "fontSize": 48,       // Text size
        "fontWeight": "bold", // Font weight
        "border": "2px..."    // Border
      },
      
      // Content
      "data": {
        "text": "...",        // For text nodes
        "src": "..."          // For image nodes
      }
    },
    // More nodes...
  ]
}
```

## Transformation Process

```
Input: User says "Convert to 9:16"

Step 1: Parse Request
└─ Extract: message, layout, history

Step 2: Construct Prompt
├─ System prompt: Layout transformation rules
├─ Layout context: Current JSON structure
├─ History: Last 20 messages
└─ User message: "Convert to 9:16"

Step 3: Call Claude
├─ Send: Prompt + layout JSON + history
├─ Claude analyzes: Understands 9:16 = 1080×1920
└─ Claude calculates: New coordinates using normalized values

Step 4: Parse Response
├─ Extract: JSON from Claude response
├─ Validate: All required fields present
└─ Check: Data types are correct

Step 5: Apply Transformation
├─ For each node:
│  ├─ new_x = node.nx * new_width
│  ├─ new_y = node.ny * new_height
│  ├─ new_width = node.nw * new_width
│  └─ new_height = node.nh * new_height
└─ Update artboard: width = 1080, height = 1920

Step 6: Validate Result
├─ Check: Valid JSON structure
├─ Verify: All coordinates are numbers
├─ Ensure: Normalized values between 0-1
└─ Test: No values are NaN or Infinity

Step 7: Return to Frontend
├─ success: true
├─ updatedLayout: {...new layout...}
└─ assistantMessage: "Converted to 9:16..."

Step 8: Frontend Updates
├─ Update React state
├─ Re-render all components
├─ Show new layout in preview
└─ Display new JSON
```

## Error Handling Flow

```
Error Points:

1. Invalid Input
   └─► Validate in backend
       └─► Return: {success: false, error: "..."}

2. LLM API Fails
   └─► Catch error
       └─► Return: {success: false, error: "LLM call failed"}

3. Invalid JSON Response
   └─► Try to parse
       └─► If fails: Return original layout

4. Validation Fails
   └─► Check structure
       └─► Return original layout

5. Network Error
   └─► Catch in frontend
       └─► Show error message to user
       └─► Keep previous layout intact

6. Missing API Key
   └─► Error on server startup
       └─► Show clear error message
```

## Performance Characteristics

```
Typical Response Timeline:

0ms  ├─ User clicks send
5ms  ├─ Message added to state
10ms ├─ POST request sent
500ms├─ Request received at backend
510ms├─ LLM API call begins
2000ms+ ├─ Claude processes (usually 2-5 seconds)
5000ms├─ Response received
5010ms├─ Validation completes
5020ms├─ Response sent to frontend
5030ms├─ Frontend parses JSON
5040ms├─ State updated
5060ms├─ Components re-render
5080ms├─ User sees result
      └─ (Perceived time: ~5 seconds)

Bottleneck: Claude API latency (2000-5000ms)
Frontend rendering: <100ms
Backend processing: <50ms
```

---

This architecture ensures:
- ✅ Clean separation of concerns
- ✅ Safe error handling
- ✅ Responsive UI with loading states
- ✅ Conversation context for follow-ups
- ✅ Scalable to production with minor changes

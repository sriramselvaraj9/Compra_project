# Chat-Based Layout Agent

A web application that transforms design layouts through natural language chat instructions. Users can interact with an AI assistant to modify design layouts (adjust aspect ratios, resize elements, reposition components, and change styling) in real-time.

## Features

- **Chat Interface**: Natural language commands to transform layouts
- **Real-time JSON Updates**: See layout changes instantly as JSON
- **Wireframe Preview**: Visual representation of the layout
- **Aspect Ratio Conversion**: Convert designs between common formats (1:1, 9:16, 16:9, 4:5)
- **Conversation Context**: The AI understands follow-up commands referencing previous changes
- **Safe Transformations**: JSON validation and error handling on all changes

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| LLM | Claude API (Anthropic) |
| State | React Hooks |
| Preview | HTML Canvas-style absolute positioning |

## Prerequisites

- Node.js v18 or newer
- npm or yarn
- An API key from Anthropic (Claude)
- Git
- VS Code (recommended)

## Setup Instructions

### 1. Clone and Navigate

```bash
git clone <your-repo-url>
cd Compra\ Assignment
```

### 2. Backend Setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxx
PORT=5000
NODE_ENV=development
```

Start the backend:
```bash
npm run dev
# Server runs on http://localhost:5000
```

### 3. Frontend Setup

In a new terminal:

```bash
cd client
npm install
npm run dev
# App runs on http://localhost:3000
```

### 4. Open in Browser

Navigate to `http://localhost:3000`

## How to Use

### Example Commands

1. **Aspect Ratio Conversion**
   - "Convert this design to 9:16"
   - "Make it landscape (16:9)"
   - "Change to Instagram story format"

2. **Element Positioning**
   - "Move the headline to the top"
   - "Center the product image"
   - "Move the discount badge to the top-right corner"

3. **Sizing**
   - "Make the headline smaller"
   - "Make the product image bigger"
   - "Increase the badge size by 50%"

4. **Styling**
   - "Change the headline color to red"
   - "Make the background darker"
   - "Change the button color to blue"

5. **Follow-up Instructions** (context-aware)
   - [Initial]: "Move the headline to the top"
   - [Follow-up]: "Make it smaller" (refers to the headline)

## Project Structure

```
Compra Assignment/
├── server/                    # Backend server
│   ├── server.js             # Express app & routes
│   ├── llm.js                # LLM integration with Claude
│   ├── transformations.js    # Layout transformation helpers
│   ├── package.json
│   ├── .env                  # API keys (DO NOT COMMIT)
│   └── .env.example          # Template for .env
│
├── client/                    # React frontend
│   ├── src/
│   │   ├── App.jsx           # Main app component
│   │   ├── App.css           # Styling
│   │   ├── index.css         # Global styles
│   │   ├── main.jsx          # Entry point
│   │   ├── components/
│   │   │   ├── ChatWindow.jsx    # Message display
│   │   │   ├── ChatInput.jsx     # Input form
│   │   │   ├── WireframePreview.jsx # Layout preview
│   │   │   └── JSONViewer.jsx    # JSON display
│   │   └── data/
│   │       └── initialLayout.json # Sample layout
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
├── README.md                  # This file
└── APPROACH.md               # Technical approach & decisions

```

## Testing Checklist

- [x] App loads with initial JSON visible
- [x] User can send a chat message
- [x] "Convert to 9:16" updates artboard dimensions
- [x] "Move headline to top" repositions element
- [x] "Make headline smaller" reduces font size
- [x] Follow-up commands work with context
- [x] JSON viewer updates after each change
- [x] Wireframe preview updates in real-time
- [x] Errors are handled gracefully

## Build for Production

### Frontend
```bash
cd client
npm run build
# Output in client/dist/
```

### Backend
The backend is ready to deploy as-is. For production:
1. Use a process manager like PM2
2. Set `NODE_ENV=production`
3. Use environment variables for secrets

## Troubleshooting

### "Cannot reach the server"
- Check that the backend is running on port 5000
- Verify the `/api/chat` endpoint is accessible
- Check CORS configuration in `server/server.js`

### "Invalid API Key"
- Verify your Anthropic API key in `server/.env`
- Ensure the key hasn't been revoked

### Layout updates are incorrect
- This is usually a prompt issue. See `APPROACH.md` for prompt tuning tips
- Validate the JSON structure in browser console

## Future Enhancements

1. **Multi-user Sessions**: Database for persistent conversation history
2. **Undo/Redo**: Track transformation history
3. **Export**: Download layout as JSON or image
4. **Advanced Transforms**: Batch operations, conditional logic
5. **Real Asset Preview**: Actual images instead of placeholders
6. **Collaborative Editing**: Real-time multi-user editing with WebSockets

## Submission

This project is submitted as part of the NxtWave hiring assignment. See `APPROACH.md` for technical decisions and design rationale.

## License

Proprietary - NxtWave Assignment

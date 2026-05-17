# Quick Start Guide

## 1-Minute Setup

### Prerequisites Check
```bash
node --version  # Should be v18+
npm --version   # Should be v8+
```

### Backend Setup (Terminal 1)
```bash
cd server
npm install
```

**IMPORTANT**: Edit `server/.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxx
```

Get your key from: https://console.anthropic.com/

Then start the server:
```bash
npm run dev
# Output: 🚀 Layout Agent Server running on http://localhost:5000
```

### Frontend Setup (Terminal 2)
```bash
cd client
npm install
npm run dev
# Output: Local: http://localhost:3000
```

### Open Browser
Navigate to: **http://localhost:3000**

---

## Try These Commands

Once the app is running, try these layout transformations:

### 1. Aspect Ratio Conversion
```
"Convert this design to 9:16"
```
Converts from Instagram square (1:1) to story format (9:16)

### 2. Move Elements
```
"Move the headline to the top"
```
Repositions the "Headline" node to the top of the canvas

### 3. Resize Elements
```
"Make the headline smaller"
```
Reduces the headline's font size and dimensions

### 4. Change Colors
```
"Change the discount badge color to blue"
```
Updates the badge styling

### 5. Follow-up Commands (Context Aware)
```
[First]: "Move the discount badge to the top right"
[Then]: "Make it bigger"  # Refers to the badge you just moved
```

---

## Troubleshooting

### "Cannot GET /api/chat"
- ✅ Backend running on port 5000? Check Terminal 1
- ✅ .env file has ANTHROPIC_API_KEY? Edit server/.env

### "Network Error"
- ✅ Frontend running on port 3000? Check Terminal 2
- ✅ Both terminals show no errors? Check browser console

### "Invalid API Key"
- ✅ Get your key from https://console.anthropic.com/
- ✅ Key format: sk-ant-xxxxxxxxxxxxxx
- ✅ Paste it in server/.env

### "JSON Parse Error"
- This means the LLM response was invalid
- Try rewording your command (e.g., be more specific)
- Check backend logs for details

---

## Project Files

```
Compra Assignment/
├── server/
│   ├── server.js           ← Main backend (Express + routing)
│   ├── llm.js              ← Claude API integration
│   ├── transformations.js  ← Layout math (resizing, moving)
│   ├── package.json
│   └── .env                ← YOUR API KEY GOES HERE
│
├── client/
│   ├── src/App.jsx         ← Main React component
│   ├── src/components/     ← Chat, Preview, JSON viewer
│   ├── src/data/initialLayout.json ← Sample design
│   └── package.json
│
├── README.md               ← Full documentation
├── APPROACH.md             ← Technical design decisions
└── QUICK_START.md          ← This file
```

---

## What's Happening Behind the Scenes

1. **You send a message** → "Make the headline bigger"
2. **Frontend sends** → { message, layout JSON, sessionId }
3. **Backend receives** → Passes to Claude with system prompt
4. **Claude analyzes** → "The user wants to increase the headline's fontSize"
5. **Claude returns** → { success: true, updatedLayout: {...}, explanation: "..." }
6. **Backend validates** → Checks JSON is valid
7. **Frontend updates** → Display new layout + preview
8. **You see result** → Headline is bigger in JSON + preview!

---

## Advanced: Run Production Build

```bash
# Build frontend
cd client
npm run build
# Creates client/dist/

# Then deploy:
# - Backend: Run with NODE_ENV=production
# - Frontend: Serve dist/ with any static server (nginx, etc.)
```

---

## Stopping the Servers

Press `Ctrl+C` in each terminal to stop the servers.

---

## Questions or Issues?

- Check README.md for full documentation
- Check APPROACH.md for design decisions
- Verify API key is valid at https://console.anthropic.com/
- All server logs go to Terminal 1
- All frontend errors shown in browser DevTools (F12)

Good luck! 🚀

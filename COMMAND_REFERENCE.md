# Command Reference Guide

## Quick Copy-Paste Commands

### Setup (First Time)

```bash
# Navigate to project
cd "c:\Projects\Compra Assignment"

# Backend setup
cd server
npm install

# IMPORTANT: Add your API key to server/.env
# Edit the file and replace: ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx

# Frontend setup (in a new terminal)
cd client
npm install
```

### Running the Application

```bash
# Terminal 1: Start Backend Server
cd server
npm run dev
# Should output: 🚀 Layout Agent Server running on http://localhost:5000

# Terminal 2: Start Frontend (in a new terminal)
cd client
npm run dev
# Should output: Local: http://localhost:3000
```

Then open: **http://localhost:3000**

### Git Commands (When Ready to Submit)

```bash
# Navigate to project root
cd "c:\Projects\Compra Assignment"

# Initialize Git
git init

# Add all files
git add .

# Create commit
git commit -m "Initial commit: Chat-Based Layout Agent"

# Set branch
git branch -M main

# Add remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/layout-agent.git

# Push to GitHub
git push -u origin main
```

### Verification Commands

```bash
# Check Node version (should be 18+)
node --version

# Check npm version
npm --version

# List installed packages (from server folder)
cd server
npm list

# Check if backend is running
curl http://localhost:5000/api/health

# Check if frontend is running
curl http://localhost:3000
```

### Troubleshooting Commands

```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
cd server && npm install
cd ../client && npm install

# Delete node_modules and reinstall
cd server
rmdir /s /q node_modules
npm install

# Kill process on port 5000 (Windows PowerShell)
Stop-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess

# Kill process on port 3000 (Windows PowerShell)
Stop-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess

# Check logs (see server terminal output)
# Errors will appear in the terminal where you ran "npm run dev"
```

### Clean Build

```bash
# Remove all caches and rebuild
cd client
rmdir /s /q node_modules
npm install
npm run build

cd ../server
rmdir /s /q node_modules
npm install
npm run dev
```

### Build for Production

```bash
# Build frontend
cd client
npm run build
# Output in: client/dist/

# Backend is ready as-is
# For production, set: NODE_ENV=production
```

---

## Environment Variables

### server/.env (Your file - DON'T commit)
```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxx
PORT=5000
NODE_ENV=development
```

### server/.env.example (Template - OK to commit)
```
ANTHROPIC_API_KEY=your_anthropic_api_key_here
PORT=5000
NODE_ENV=development
```

---

## Test Commands

### Manual Testing

After starting both servers:

```bash
# Terminal 3: Send test request to backend
curl -X POST http://localhost:5000/api/chat ^
  -H "Content-Type: application/json" ^
  -d "{\"message\":\"Convert this to 9:16\",\"layout\":{\"artboard\":{\"width\":1080,\"height\":1080},\"nodes\":[]},\"sessionId\":\"test\"}"

# Expected response: { success: true, updatedLayout: {...}, assistantMessage: "..." }
```

### Frontend Testing
1. Open http://localhost:3000
2. Try: "Convert this design to 9:16"
3. Try: "Move the headline to the top"
4. Try: "Make the headline smaller"
5. Try: "Change the discount badge color to red"

---

## Common Commands Cheat Sheet

| Action | Command |
|--------|---------|
| Start backend | `cd server && npm run dev` |
| Start frontend | `cd client && npm run dev` |
| Install all deps | `npm run install-all` (from root) |
| Build frontend | `cd client && npm run build` |
| Check Node version | `node --version` |
| Check npm version | `npm --version` |
| List processes on port 5000 | `netstat -ano \| findstr :5000` |
| Kill process on port 5000 | `taskkill /PID [PID] /F` |
| View git log | `git log --oneline` |
| Check git status | `git status` |
| View .env file | `type server\.env` |
| Reset to initial state | `git reset --hard HEAD` |

---

## When Something Goes Wrong

### Backend Won't Start
```bash
# Check port 5000 is free
netstat -ano | findstr :5000

# If something is using it
taskkill /PID [PID_NUMBER] /F

# Then try again
cd server && npm run dev
```

### Dependencies Won't Install
```bash
# Clear cache
npm cache clean --force

# Try again
npm install

# If still failing, use --verbose
npm install --verbose
```

### API Key Issues
```bash
# View your .env file
type server\.env

# Edit it (make sure API key is correct)
# Then restart the backend
# Kill existing process and run: npm run dev again
```

### Need to Start Fresh
```bash
# Complete reset
cd "c:\Projects\Compra Assignment"
git clean -fd
git reset --hard HEAD
npm cache clean --force

# Then reinstall
npm run install-all

# Edit .env with your API key
# Then start servers
```

---

## Before Submitting

```bash
# 1. Verify no uncommitted changes
git status
# (should say "nothing to commit, working tree clean")

# 2. Check .env is NOT in git
git ls-files | findstr ".env"
# (should only show .env.example, not .env)

# 3. Verify you're on main branch
git branch

# 4. View your commits
git log --oneline

# 5. Check remote URL
git remote -v

# 6. Make sure all changes are pushed
git push origin main
```

---

## Useful Paths

| Path | Purpose |
|------|---------|
| `c:\Projects\Compra Assignment\` | Project root |
| `c:\Projects\Compra Assignment\server\` | Backend folder |
| `c:\Projects\Compra Assignment\client\` | Frontend folder |
| `c:\Projects\Compra Assignment\client\src\` | React source code |
| `c:\Projects\Compra Assignment\client\src\data\initialLayout.json` | Sample layout |
| `c:\Projects\Compra Assignment\server\.env` | Your API key (DON'T commit) |
| `c:\Projects\Compra Assignment\server\.env.example` | Template (OK to commit) |

---

## Documentation Files to Read

| File | When to Read | Purpose |
|------|--------------|---------|
| `README.md` | Getting started | Complete overview |
| `QUICK_START.md` | First time setup | Step-by-step setup |
| `APPROACH.md` | Before submit | Understand design |
| `PROJECT_SUMMARY.md` | Before submit | Full project overview |
| `SUBMISSION_CHECKLIST.md` | Pre-submission | Final verification |
| `GITHUB_SETUP.md` | Before pushing | Git instructions |
| `COMMAND_REFERENCE.md` | Anytime | This file |

---

## Getting Help

### If stuck:
1. Check browser console: F12
2. Check backend terminal: Look for error messages
3. Read QUICK_START.md: Section "Troubleshooting"
4. Read README.md: Full documentation
5. Read APPROACH.md: Technical details

### Common issues:
- **"Cannot reach server"** → Backend not running on port 5000
- **"Invalid API key"** → Check server/.env
- **"Port already in use"** → Kill process using: `taskkill /PID [PID] /F`
- **"Module not found"** → Run `npm install` in that directory

---

## Final Checklist Before Submit

```bash
# 1. Everything installed?
node --version        # v18+?
npm --version         # v8+?

# 2. Backend ready?
cd server
npm run dev           # Runs without error?

# 3. Frontend ready?
cd client
npm run dev           # Runs without error?

# 4. API key set?
type ../server\.env   # Has ANTHROPIC_API_KEY?

# 5. Tests pass?
# Open http://localhost:3000
# Send: "Convert this to 9:16"
# Verify: Wireframe changes shape, JSON updates

# 6. Git ready?
git status            # clean?
git log --oneline     # Has commits?
git remote -v         # Has origin?

# 7. Push ready?
git push origin main  # Succeeds?

# 8. Verify on GitHub
# Visit: https://github.com/YOUR_USERNAME/layout-agent
# See all files there?

# Then submit!
```

---

**Ready to go! 🚀**

# GitHub Setup & Submission Guide

## Creating a GitHub Repository

### Step 1: Create Repository on GitHub
1. Go to https://github.com/new
2. Repository name: `layout-agent` or `compra-assignment`
3. Description: "Chat-Based Layout Agent - AI-powered design layout transformation"
4. Choose: **Public** (so evaluators can view)
5. Do NOT initialize with README (we have one)
6. Click "Create repository"

### Step 2: Initialize Local Git Repository

```bash
cd Compra\ Assignment

# Initialize Git
git init

# Add all files
git add .

# Create first commit
git commit -m "Initial commit: Chat-Based Layout Agent

- React + Vite frontend with chat interface
- Node.js + Express backend with Claude API integration
- Layout JSON transformation system
- Wireframe preview and JSON viewer
- Comprehensive documentation"

# Add GitHub remote (replace YOUR_USERNAME)
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/layout-agent.git

# Push to GitHub
git push -u origin main
```

### Step 3: Verify on GitHub
- Visit: `https://github.com/YOUR_USERNAME/layout-agent`
- You should see all files and the README displayed

---

## Directory Structure in GitHub

Your repository should look like:

```
layout-agent/
├── README.md
├── APPROACH.md
├── QUICK_START.md
├── SUBMISSION_CHECKLIST.md
├── package.json
├── .gitignore
├── server/
│   ├── package.json
│   ├── .env.example
│   ├── server.js
│   ├── llm.js
│   └── transformations.js
└── client/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── components/
        └── data/
```

---

## Submission via NxtWave Form

### Form Link
https://forms.ccbp.in/form/interview-process-status?round=assignment&job_id=a7fbd9e8-258e-4c7a-8674-723ed04e641d

### What to Submit

1. **GitHub Repository URL**
   - Format: `https://github.com/YOUR_USERNAME/layout-agent`
   - Make sure it's PUBLIC

2. **Brief Summary**
   - "Chat-based layout agent using React, Express, and Claude API"
   - "Transforms design layouts via natural language commands"
   - "Features: aspect ratio conversion, element repositioning, real-time preview"

3. **Key Features (Optional)**
   - ✅ Chat interface with LLM integration
   - ✅ Real-time JSON transformations
   - ✅ Aspect ratio conversion
   - ✅ Wireframe preview
   - ✅ Conversation context management

4. **Setup Instructions** (if asked)
   - See QUICK_START.md
   - Need: Node.js v18+, Anthropic API key

5. **Video (Optional)**
   - 3-5 minute Loom walkthrough
   - Show: chat → command → layout update
   - Optional but impressive

---

## Git Best Practices

### Commit History Tips

After submission, good commit messages help:

```bash
git log --oneline
# Should show clear, descriptive commits
```

### Example Workflow (if making changes):

```bash
# Create a feature branch
git checkout -b feature/add-export

# Make changes
# Commit frequently
git add .
git commit -m "Add export to JSON feature"

# Merge back to main when ready
git checkout main
git merge feature/add-export

# Push
git push origin main
```

---

## Important: Before Pushing

### ✅ DO push:
- [x] All `.js`, `.jsx`, `.json` files
- [x] `README.md`, `APPROACH.md`, documentation
- [x] `package.json` files
- [x] `.gitignore`
- [x] `.env.example` (template only)
- [x] `index.html`, CSS files

### ❌ DON'T push:
- [ ] `server/.env` (contains API key!)
- [ ] `node_modules/` (listed in .gitignore)
- [ ] `dist/` directory
- [ ] `.DS_Store`, `*.log` files
- [ ] IDE files (`.vscode/`, `.idea/`)

### Verify .gitignore
The `.gitignore` file already has the right entries:
```
node_modules/
.env
.env.local
dist/
.DS_Store
*.log
```

---

## Troubleshooting Git

### "fatal: not a git repository"
```bash
cd Compra\ Assignment
git init
```

### "The current branch main has no upstream branch"
```bash
git push -u origin main
```

### "origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/layout-agent.git
```

### "Updates were rejected"
```bash
git pull origin main --rebase
git push origin main
```

---

## After Submission

### Stay Available
- Check email for follow-ups
- Have your API key ready to demonstrate
- Be ready to discuss architecture

### Possible Questions
- "How does the LLM know which element to transform?"
  → Answer: Semantic roles + conversation context

- "What happens if LLM returns invalid JSON?"
  → Answer: Validation layer rejects it, original layout preserved

- "How do you handle aspect ratios?"
  → Answer: Normalized coordinates scale proportionally

- "Why Express instead of Next.js?"
  → Answer: Simpler backend, cleaner separation of concerns

- "How would you scale this?"
  → Answer: Database for persistence, auth, multi-tenant, caching

---

## Final Checklist Before Submitting

- [ ] Code is in GitHub (public repo)
- [ ] README is clear and accurate
- [ ] QUICK_START.md has working setup instructions
- [ ] APPROACH.md explains technical decisions
- [ ] .env is NOT in the repo (only .env.example)
- [ ] All files are properly formatted
- [ ] No syntax errors in code
- [ ] Submission form has correct GitHub URL
- [ ] Deadline: Monday, May 18th, 9:00 AM

---

## Repository URL to Submit

```
https://github.com/YOUR_USERNAME/layout-agent
```

Replace `YOUR_USERNAME` with your actual GitHub username.

---

## Questions or Issues?

1. **Can't create GitHub repo?**
   - Go to https://github.com/signup
   - Create account if needed

2. **Forgot GitHub username?**
   - Check your email
   - Visit https://github.com/settings/profile

3. **API key issues?**
   - Get new key from https://console.anthropic.com/
   - Update server/.env before running

4. **Code won't run?**
   - Follow QUICK_START.md step by step
   - Check terminal for error messages
   - Verify Node.js version: `node --version`

---

Good luck with your submission! 🚀

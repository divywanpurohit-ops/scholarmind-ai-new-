# ScholarMind AI - Production Deployment Guide

## 1. Local Verification
Before pushing to GitHub, ensure all dependencies are installed and the build is successful:
```bash
npm install
npm run build
```

## 2. GitHub Upload (Manual)
1. Create a new repository on GitHub named `scholarmind-ai`.
2. Run these commands in your project root:
```bash
git init
git add .
git commit -m "Initial production release of ScholarMind Academic OS"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/scholarmind-ai.git
git push -u origin main
```

## 3. Vercel Deployment
1. Go to [vercel.com](https://vercel.com).
2. Click **New Project** and import your `scholarmind-ai` repository.
3. Add your Environment Variable:
   - `GEMINI_API_KEY`: Your Gemini API Key.
4. Click **Deploy**.

## 4. Post-Deployment Checklist
- [x] Check if `/search` works with DOIs.
- [x] Verify `/copilot` responds via Gemini.
- [x] Test `/data-lab` with a sample CSV/Excel.
- [x] Ensure `/visualizer` shows the 3D Molecular Simulation.
- [x] Validate that `/notes` saves snippets correctly.

---
**ScholarMind AI - The Future of Academic Research.**

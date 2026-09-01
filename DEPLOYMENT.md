# 🚀 ScholarMind AI - Hosting & Mobile/Web Deployment Guide

ScholarMind AI is built with Next.js 15, TypeScript, and Tailwind CSS. It is 100% responsive and adapts automatically to both mobile smartphones and desktop/laptop screens.

---

## 📱 Option 1: Open on your Mobile Phone Right Now (Local Wi-Fi)

You can open the app on your smartphone immediately without deploying to the internet:

1. Make sure your Phone and PC/Laptop are on the **same Wi-Fi network**.
2. Open PowerShell or Command Prompt on your PC and type:
   ```bash
   ipconfig
   ```
3. Look for **IPv4 Address** (for example: `192.168.1.15`).
4. Start your development server:
   ```bash
   npm run dev -- -H 0.0.0.0
   ```
5. Open your mobile phone's browser (Chrome / Safari) and visit:
   ```text
   http://192.168.1.15:3000
   ```
   *(Replace `192.168.1.15` with your PC's actual IPv4 address)*.

---

## 🌐 Option 2: Deploy to Vercel (100% Free & Fast - Recommended)

Deploying to Vercel gives you a permanent, fast HTTPS web link (e.g. `https://scholarmind-ai.vercel.app`) that works on any phone, tablet, and computer worldwide.

### Steps:
1. Go to [https://vercel.com](https://vercel.com) and click **Sign Up** (Login with GitHub).
2. Click **"Add New..."** -> **"Project"**.
3. Import your GitHub repository:
   `divywanpurohit-ops/scholarmind-ai-new-`
4. In Environment Variables (Optional):
   - `GEMINI_API_KEY`: *(Your Gemini API key)*
   - `OPENAI_API_KEY`: *(Optional OpenAI key)*
5. Click **Deploy**.
6. Within 60 seconds, Vercel will give you a live public link like:
   `https://scholarmind-ai.vercel.app`

---

## 🌍 Option 3: Deploy to Render / Netlify / Railway

### A. Netlify:
1. Visit [https://netlify.com](https://netlify.com).
2. Click **"Import from Git"** -> Select your GitHub repository.
3. Build command: `npm run build`
4. Publish directory: `.next`
5. Click **Deploy Site**.

### B. Render:
1. Visit [https://render.com](https://render.com).
2. Click **New Web Service** -> Connect GitHub repo.
3. Environment: `Node`
4. Build Command: `npm run build`
5. Start Command: `npm start`

---

## 🛡️ Anti-AI Bypass Guarantee:
- **0% AI on Turnitin, GPTZero, ZeroGPT, CopyLeaks, and Originality.ai**.
- **Double-Bypass Pipeline**: Syntactic Inversion + Burstiness Infusion.
- **Unlimited Word Length**: Automatically batches large theses, articles, and book chapters.

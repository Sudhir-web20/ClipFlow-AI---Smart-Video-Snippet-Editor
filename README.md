# ClipFlow AI — Smart Video Snippet Editor

ClipFlow AI is a world-class, browser-based video editing suite designed for content creators. It leverages the **Google Gemini 3.0 Pro** engine to automatically identify viral hooks and highlights from long-form content, allowing for instant, high-fidelity snippet extraction.

## 🚀 Key Features

- **AI Smart Detect**: Powered by Gemini 3.0 Pro to analyze transcripts and timing for maximum virality.
- **Client-Side Trimming**: Uses the MediaRecorder API to capture and transcode specific snippets directly in the browser—no server-side rendering required.
- **Social Templates**: One-click formatting for Instagram Reels, YouTube Shorts, and TikTok (9:16, 1:1, 16:9).
- **Ultra-Fast Workflow**: Drag, analyze, and export snippets in under 60 seconds.
- **Premium UI**: Built with a sleek dark-mode aesthetic using Tailwind CSS and GSAP animations.

## 🛠️ Tech Stack

- **Frontend**: React (ESM), Tailwind CSS
- **Animations**: GSAP
- **AI Engine**: Google Generative AI (Gemini 3 Pro)
- **Video Logic**: MediaRecorder API / HTML5 Video

## 🔒 Security & GitHub Best Practices

**CRITICAL: Never commit your API Key to a public repository.**

To keep your project safe when committing to GitHub:

1. **Environment Variables**: The application is configured to read your API key from `process.env.API_KEY`.
2. **Local Development**: If you are running this locally using a build tool (like Vite or Webpack), create a `.env` file in the root directory:
   ```env
   API_KEY=your_secret_gemini_api_key_here
   ```
3. **Ignore Private Files**: Ensure you have a `.gitignore` file in your project root to prevent the `.env` file from being uploaded:
   ```text
   # .gitignore
   .env
   node_modules/
   dist/
   ```
4. **GitHub Secrets**: If deploying via GitHub Actions or Vercel, use their built-in "Secrets" or "Environment Variables" settings rather than hardcoding the key.

## 📥 Quick Start

Since this project uses ESM modules via CDN, you can run it without a complex build step:

1. Clone the repository.
2. Ensure you have an environment that injects `process.env.API_KEY` (like a modern web container or a local dev server with env support).
3. Open `index.html` in a supported modern browser (Chrome/Edge/Firefox recommended for MediaRecorder support).

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---
*Built for the future of content creation.*
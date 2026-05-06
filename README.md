# AI Website Generator Agent 🤖

An AI-powered CLI agent that generates complete, structured websites from a single natural language instruction. Built with the **ReAct (Reasoning + Acting)** pattern using **Gemini 2.5 Flash**.

## Demo

```
❯ Clone the Scaler Academy website

  🧠 Planning website structure...
  ✅ Plan ready — 11 files to generate

  📁 Project: scaler-clone
  Generating files...

  ✅ [1/11] index.html (4.2 KB)
  ✅ [2/11] css/variables.css (1.1 KB)
  ✅ [3/11] css/reset.css (0.8 KB)
  ✅ [4/11] css/header.css (2.3 KB)
  ✅ [5/11] css/hero.css (3.1 KB)
  ...

  🌐 Opening in browser...
  🎉 Done! 11 files generated
```

## Project Structure

```
Ai_CLI_Agent/
├── index.js              ← CLI entry point (interactive chat loop)
├── agent.js              ← ReAct agent loop (plan → generate → open)
├── prompts.js            ← Short, focused Gemini prompts
├── fileHandler.js        ← Core file system utilities
├── tools/
│   ├── index.js          ← Tool registry
│   ├── writeFile.js      ← Write file to disk
│   ├── readFile.js       ← Read file from disk
│   ├── listFiles.js      ← List directory contents
│   └── openBrowser.js    ← Open in default browser
└── output/               ← Generated websites (auto-created)
    └── site-name/
        ├── index.html    ← Main HTML file
        ├── css/          ← Stylesheet per section (MVC: View)
        │   ├── variables.css
        │   ├── reset.css
        │   ├── header.css
        │   ├── hero.css
        │   └── footer.css
        └── js/           ← Script per behavior (MVC: Controller)
            ├── data.js   ← Content data (MVC: Model)
            ├── header.js
            ├── animations.js
            └── main.js
```

## How the Agent Works

The agent uses the **ReAct pattern** — it reasons then acts, looping until done:

```
Phase 1 — PLAN
  └─ One Gemini call → decides what files to generate

Phase 2 — GENERATE (loop)
  └─ One Gemini call per file → writes each file to disk

Phase 3 — OPEN
  └─ Opens output/site-name/index.html in your browser
```

Each Gemini call is **independent and short** — no conversation history is passed. This keeps token usage low and responses fast.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure API key
Create a `.env` file (already included if you cloned this):
```
GEMINI_API_KEY=your_key_here
```
Get a free key at [aistudio.google.com](https://aistudio.google.com).

### 3. Run the agent
```bash
node index.js
```

## Usage Examples

```
❯ Clone the Scaler Academy website
❯ Build a landing page for a SaaS startup called "Nexus"
❯ Create a portfolio site for a UX designer
❯ Make an e-commerce homepage for a sneaker brand
```

Type `exit` or press `Ctrl+C` to quit.

## Output

Generated websites follow an MVC-like structure:
- **Model** — `js/data.js` (site content, nav links, stats)
- **View** — `index.html` + `css/*.css` (markup and styles)
- **Controller** — `js/*.js` (behavior, animations, interactions)

## Tech Stack

| Package | Purpose |
|---|---|
| `@google/generative-ai` | Gemini 2.5 Flash API |
| `chalk` | Terminal colors |
| `ora` | Loading spinners |
| `open` | Open browser |
| `dotenv` | Load `.env` secrets |

## License

MIT

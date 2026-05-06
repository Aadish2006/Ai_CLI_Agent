/**
 * prompts.js
 * Short, focused prompts for each agent phase.
 * Uses a system-prompt style to guide the LLM.
 */

/**
 * Phase 1 prompt: Ask Gemini to plan the file structure.
 * @param {string} userInstruction - The user's website request
 * @returns {string} The planning prompt
 */
export function getPlanningPrompt(userInstruction) {
  return `You are a web developer agent. Plan the file structure for this website task.

Task: "${userInstruction}"

Respond with ONLY valid JSON (no markdown, no backticks):
{
  "siteName": "kebab-case-folder-name",
  "siteDescription": "concise description of the layout, colors, and structure",
  "files": [
    {"filename": "index.html", "description": "main HTML file with Header, Hero, and Footer"},
    {"filename": "style.css", "description": "CSS for clean structure, flexbox/grid alignments, no animations"},
    {"filename": "script.js", "description": "basic JS for interactive elements"}
  ]
}

Rules:
- Keep it simple: use exactly 3 files: index.html, style.css, script.js.
- siteName must be lowercase kebab-case.
- Focus on clean design and simple alignments. Avoid complex animations.
- Ensure the HTML includes a Header, Hero Section, and Footer.`;
}

/**
 * Phase 2 prompt: Generate content for a single file.
 * @param {string} siteDescription - What the site is
 * @param {string} filename - The file being generated (e.g. "style.css")
 * @param {string} description - What this file should contain
 * @param {string[]} allFiles - All filenames in the project
 * @returns {string} The generation prompt
 */
export function getGenerationPrompt(siteDescription, filename, description, allFiles) {
  const ext = filename.split('.').pop();
  
  const cssFiles = allFiles.filter(f => f.endsWith('.css'));
  const jsFiles = allFiles.filter(f => f.endsWith('.js'));

  const rules = {
    html: `- Semantic HTML5 structure. Must include Header, Hero Section, and Footer.
- IF building a "Scaler" clone, structure the layout EXACTLY like this:
  1. Header (Navbar): Logo on left, navigation links in center (Program, Masterclass, etc.), "Login" and Blue CTA Button on the right. Use flexbox (justify-content: space-between).
  2. Hero Section: Headline "Become the Professional Built for the Next Decade in AI.", with a subheading and a CTA button "REQUEST A CALLBACK". Center-aligned text.
  3. Features Section: "Built Different, Designed to Last" with a CSS Grid of 3-4 feature cards.
  4. Footer: Multi-column layout with links, copyright info, and social icons.
- Link CSS in <head>: ${cssFiles.map(f => `<link rel="stylesheet" href="${f}">`).join(', ')}
- Add JS before </body>: ${jsFiles.map(f => `<script src="${f}" defer></script>`).join(', ')}
- Clean, readable structure. Real text content, not placeholders.`,

    css: `- Focus on alignment, Flexbox, Grid, and clean spacing.
- Use simple, professional color patterns. For Scaler, use clean white backgrounds, very dark blue/black text, and a vibrant primary blue (#0a58eb or #0B60FF) for buttons and accents.
- Navbar must be sticky at the top, using flexbox for perfect horizontal alignment.
- Use CSS Grid for any feature card sections.
- Do NOT include any animations, transitions, or complex effects.
- Ensure the layout is responsive and clean.`,

    js: `- Keep JavaScript minimal and functional.
- Ensure no complex logic, just basic interactivity if needed (like a mobile menu toggle).`
  };

  return `System Prompt: You are an expert web developer.

Site Description: ${siteDescription}
File to generate: ${filename}
Purpose: ${description}

Rules for this file:
${rules[ext] || '- Write clean, well-structured code'}

Make this production-quality, visually clean, and faithful to the described site.
Return ONLY the raw code for this file. No markdown fences, no backticks, no explanation.`;
}

/**
 * agent.js
 * Core ReAct agent loop.
 *
 * Architecture (3-phase loop):
 *   Phase 1 — PLAN:    One Gemini call → get list of files to create
 *   Phase 2 — GENERATE: Loop → one Gemini call per file → write to disk
 *   Phase 3 — OPEN:    Open output/siteName/index.html in the browser
 *
 * No conversation history is passed between calls.
 * Each call is short and self-contained (low token usage).
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import chalk from 'chalk';
import ora from 'ora';
import dotenv from 'dotenv';
import path from 'path';

import { getPlanningPrompt, getGenerationPrompt } from './prompts.js';
import { writeFileTool } from './tools/writeFile.js';
import { openBrowserTool } from './tools/openBrowser.js';
import { getFileSize } from './fileHandler.js';

dotenv.config();

// ─── Gemini Client Setup ───────────────────────────────────────────────────

// Read all available API keys from the environment
const apiKeys = [
  process.env.GEMINI_API_KEY,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
  process.env.GEMINI_API_KEY_4,
  process.env.GEMINI_API_KEY_5
].filter(Boolean); // Filter out undefined/empty keys

if (apiKeys.length === 0) {
  console.error("❌ Error: No GEMINI_API_KEY found in .env file.");
  process.exit(1);
}

let currentKeyIndex = 0;

/**
 * Get a Gemini model instance using the current active API key.
 */
function getModel() {
  const modelName = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const genAI = new GoogleGenerativeAI(apiKeys[currentKeyIndex]);
  return genAI.getGenerativeModel({
    model: modelName,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 8192,
    },
  });
}

// ─── Helpers ───────────────────────────────────────────────────────────────

/**
 * Sleep for a given number of milliseconds.
 * @param {number} ms
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Extract retry delay in ms from a 429 error message.
 */
function parseRetryDelay(message) {
  const match = message.match(/retry in (\d+\.?\d*)s/);
  return match ? Math.ceil(parseFloat(match[1])) * 1000 + 5000 : 30000;
}

/**
 * Call Gemini with a plain string prompt. Retries and rotates keys on 503/429.
 */
async function callGemini(prompt, retries = 6) {
  let attemptsWithCurrentKey = 0;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const model = getModel(); // Fetches using the currently active key
      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (err) {
      const is429 = err.message.includes('429') || err.message.includes('quota');
      const is503 = err.message.includes('503') || err.message.includes('high demand') || err.message.includes('overloaded');

      if ((is429 || is503) && attempt < retries) {
        // If we have multiple keys and haven't tried all of them yet for this prompt
        if (apiKeys.length > 1 && attemptsWithCurrentKey < apiKeys.length - 1) {
          currentKeyIndex = (currentKeyIndex + 1) % apiKeys.length;
          console.log(chalk.yellow(`\n  ⚠️  Rate limit hit. Switching to backup API Key #${currentKeyIndex + 1}...`));
          attemptsWithCurrentKey++;
          continue; // Retry immediately with the new key
        }

        // If we already rotated through all keys, fallback to sleeping
        attemptsWithCurrentKey = 0;
        const waitMs = is429 ? parseRetryDelay(err.message) : attempt * 5000;
        console.log(chalk.cyan(`\n  ⏳ All keys hit limits. Sleeping for ${waitMs / 1000}s before retrying...`));
        await sleep(waitMs);
        continue;
      }
      throw err;
    }
  }
}

/**
 * Strip markdown code fences.
 */
function stripCodeFences(text) {
  return text
    .replace(/^```[\w-]*\s*/m, '')
    .replace(/\s*```\s*$/m, '')
    .trim();
}

/**
 * Parse JSON safely.
 */
function parseJSON(text) {
  const cleaned = stripCodeFences(text);
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error(`Could not parse JSON from response:\n${cleaned.slice(0, 200)}`);
  }
}

// ─── Phase 1: Plan ────────────────────────────────────────────────────────

async function planWebsite(userInstruction) {
  const prompt = getPlanningPrompt(userInstruction);
  const raw = await callGemini(prompt);
  return parseJSON(raw);
}

// ─── Phase 2: Generate ────────────────────────────────────────────────────

async function generateFile(file, siteDescription, allFilenames, outputDir) {
  // Adding a small mandatory delay between calls to respect RPM limits (15 RPM = 1 call every 4s)
  // We wait 2s here, plus the time Gemini takes to respond, usually keeps us safe.
  await sleep(2000);

  const prompt = getGenerationPrompt(
    siteDescription,
    file.filename,
    file.description,
    allFilenames
  );

  const raw = await callGemini(prompt);
  const content = stripCodeFences(raw);

  const outputPath = path.join(outputDir, file.filename);
  await writeFileTool({ filename: outputPath, content });

  return outputPath;
}

// ─── Main Agent Runner ────────────────────────────────────────────────────

export async function runAgent(userInstruction) {
  console.log('');

  // ── Phase 1: Plan ──
  const planSpinner = ora({
    text: chalk.yellow('  🧠 Planning website structure...'),
    color: 'yellow',
  }).start();

  let plan;
  try {
    plan = await planWebsite(userInstruction);
    planSpinner.succeed(chalk.green(`  ✅ Plan ready — ${plan.files.length} files to generate`));
  } catch (err) {
    planSpinner.fail(chalk.red(`  ❌ Planning failed: ${err.message}`));
    throw err;
  }

  console.log('');
  console.log(chalk.bold(`  📁 Project: `) + chalk.cyan(plan.siteName));
  console.log(chalk.gray(`  ${plan.siteDescription}`));
  console.log('');

  const outputDir = `output/${plan.siteName}`;
  const allFilenames = plan.files.map(f => f.filename);
  const generatedFiles = [];
  let failedFiles = 0;

  console.log(chalk.bold('  Generating files...\n'));

  for (let i = 0; i < plan.files.length; i++) {
    const file = plan.files[i];
    const label = `[${i + 1}/${plan.files.length}] ${file.filename}`;

    const fileSpinner = ora({
      text: chalk.yellow(`  ⚙️  ${label}`),
      color: 'yellow',
      indent: 2,
    }).start();

    try {
      const outputPath = await generateFile(file, plan.siteDescription, allFilenames, outputDir);
      const sizeKB = (getFileSize(outputPath) / 1024).toFixed(1);

      fileSpinner.succeed(
        chalk.green(`  ✅ ${label}`) + chalk.gray(` (${sizeKB} KB)`)
      );
      generatedFiles.push(outputPath);
    } catch (err) {
      fileSpinner.fail(chalk.red(`  ❌ ${label} — ${err.message}`));
      failedFiles++;
    }
  }

  console.log('');

  // ── Phase 3: Open browser ──
  const indexPath = path.join(outputDir, 'index.html');
  const browserSpinner = ora({
    text: chalk.yellow('  🌐 Opening in browser...'),
    color: 'cyan',
  }).start();

  try {
    await openBrowserTool({ filename: indexPath });
    browserSpinner.succeed(chalk.green('  ✅ Opened in browser!'));
  } catch (err) {
    browserSpinner.fail(chalk.red(`  ❌ Could not open browser: ${err.message}`));
    console.log(chalk.yellow(`\n  Open manually: file://${path.resolve(indexPath)}\n`));
  }

  // ── Summary ──
  console.log('');
  console.log(
    chalk.bold.green('  🎉 Done! ') +
    chalk.white(`${generatedFiles.length} files generated`) +
    (failedFiles > 0 ? chalk.red(`, ${failedFiles} failed`) : '')
  );
  console.log(chalk.gray(`  📂 Location: ${path.resolve(outputDir)}`));
  console.log('');
}

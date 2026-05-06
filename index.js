/**
 * index.js
 * CLI entry point — interactive chat loop with Gemini website generator agent.
 *
 * Usage: node index.js
 */

import readline from 'readline';
import chalk from 'chalk';
import { runAgent } from './agent.js';

// ─── Banner ───────────────────────────────────────────────────────────────

function printBanner() {
  console.clear();
  console.log(chalk.cyan.bold(`
  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   ⚡  AI Website Generator Agent                      ║
  ║       Powered by Gemini 2.0 Flash                     ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝
  `));
  console.log(chalk.gray('  Describe any website to build or clone.'));
  console.log(chalk.gray('  The agent will plan, generate files, and open in browser.\n'));
  console.log(chalk.dim('  ─────────────────────────────────────────────────────'));
  console.log(chalk.yellow('  Examples:'));
  console.log(chalk.dim('    > Clone the Scaler Academy website'));
  console.log(chalk.dim('    > Build a landing page for a fitness app'));
  console.log(chalk.dim('    > Create a portfolio site for a photographer'));
  console.log(chalk.dim('  ─────────────────────────────────────────────────────'));
  console.log(chalk.dim('  Type "exit" or "quit" to leave.\n'));
}

// ─── Input Helpers ────────────────────────────────────────────────────────

/**
 * Check if the user wants to quit.
 * @param {string} input
 * @returns {boolean}
 */
function isExitCommand(input) {
  return ['exit', 'quit', 'q', 'bye'].includes(input.toLowerCase());
}

/**
 * Format and print the user's prompt.
 * @param {string} text
 */
function printUserMessage(text) {
  console.log('');
  console.log(chalk.cyan.bold('  You: ') + chalk.white(text));
}

/**
 * Print an error message to the terminal.
 * @param {string} message
 */
function printError(message) {
  console.log('');
  console.log(chalk.red('  ❌ Error: ') + chalk.white(message));
  console.log('');
}

// ─── Main Loop ────────────────────────────────────────────────────────────

async function main() {
  printBanner();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
  });

  // Handle Ctrl+C gracefully
  rl.on('SIGINT', () => {
    console.log(chalk.yellow('\n\n  Goodbye! 👋\n'));
    process.exit(0);
  });

  let isClosed = false;
  rl.on('close', () => { isClosed = true; });

  /**
   * Recursive prompt loop — waits for input, runs agent, then asks again.
   */
  const prompt = () => {
    // Guard: don't prompt if readline is already closed (e.g. piped stdin ended)
    if (isClosed) return;

    rl.question(chalk.cyan.bold('\n  ❯ '), async (rawInput) => {
      const input = rawInput.trim();

      // Skip blank input
      if (!input) {
        prompt();
        return;
      }

      // Handle exit
      if (isExitCommand(input)) {
        console.log(chalk.yellow('\n  Goodbye! 👋\n'));
        rl.close();
        process.exit(0);
      }

      printUserMessage(input);

      try {
        // Run the agent loop
        await runAgent(input);
      } catch (err) {
        printError(err.message);
      }

      // Ask for the next instruction (only if still open)
      if (!isClosed) prompt();
    });
  };

  prompt();
}

main();

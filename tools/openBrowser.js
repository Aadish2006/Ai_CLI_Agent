/**
 * tools/openBrowser.js
 * Tool: Open a file in the system's default browser.
 */

import open from 'open';
import path from 'path';
import { fileExists } from '../fileHandler.js';

/**
 * Open a file in the default browser.
 * @param {{ filename: string }} params
 * @returns {Promise<string>} Status message
 */
export async function openBrowserTool({ filename }) {
  const absPath = path.resolve(filename);
  if (!fileExists(absPath)) {
    return `Error: File not found — ${absPath}`;
  }
  await open(absPath);
  return `Opened in browser: ${absPath}`;
}

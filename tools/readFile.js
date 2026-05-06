/**
 * tools/readFile.js
 * Tool: Read a file from disk and return its content.
 */

import { readFile } from '../fileHandler.js';

/**
 * Read a file's content.
 * @param {{ filename: string }} params
 * @returns {Promise<string>} File content or error message
 */
export async function readFileTool({ filename }) {
  return readFile(filename);
}

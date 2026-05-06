/**
 * tools/writeFile.js
 * Tool: Write content to a file on disk.
 */

import { writeFile, getFileSize } from '../fileHandler.js';

/**
 * Write a file to disk.
 * @param {{ filename: string, content: string }} params
 * @returns {Promise<string>} Status message
 */
export async function writeFileTool({ filename, content }) {
  writeFile(filename, content);
  const size = getFileSize(filename);
  return `Written: ${filename} (${(size / 1024).toFixed(1)} KB)`;
}

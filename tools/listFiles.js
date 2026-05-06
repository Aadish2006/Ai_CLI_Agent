/**
 * tools/listFiles.js
 * Tool: List all files in a directory recursively.
 */

import { listDirectory, fileExists } from '../fileHandler.js';

/**
 * List files in a directory.
 * @param {{ directory: string }} params
 * @returns {Promise<string>} Newline-separated list of files
 */
export async function listFilesTool({ directory = '.' }) {
  if (!fileExists(directory)) {
    return `Directory not found: ${directory}`;
  }
  const files = listDirectory(directory);
  return files.length > 0 ? files.join('\n') : '(empty directory)';
}

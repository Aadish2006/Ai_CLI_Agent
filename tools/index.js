/**
 * tools/index.js
 * Tool registry — maps tool names to their executor functions.
 */

import { writeFileTool } from './writeFile.js';
import { readFileTool } from './readFile.js';
import { listFilesTool } from './listFiles.js';
import { openBrowserTool } from './openBrowser.js';

/** @type {Record<string, Function>} */
const tools = {
  writeFile: writeFileTool,
  readFile: readFileTool,
  listFiles: listFilesTool,
  openBrowser: openBrowserTool,
};

/**
 * Execute a tool by name with the given parameters.
 * @param {string} name - Tool name
 * @param {object} params - Tool parameters
 * @returns {Promise<string>} Tool result
 * @throws {Error} If the tool name is unknown
 */
export async function executeTool(name, params) {
  if (!tools[name]) {
    throw new Error(`Unknown tool: "${name}". Available: ${Object.keys(tools).join(', ')}`);
  }
  return await tools[name](params);
}

export { tools };

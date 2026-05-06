/**
 * fileHandler.js
 * Core file system utilities used by tools.
 */

import fs from 'fs';
import path from 'path';

/**
 * Write content to a file, creating parent directories if needed.
 * @param {string} filePath - Relative or absolute path to the file
 * @param {string} content - Content to write
 */
export function writeFile(filePath, content) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, 'utf-8');
}

/**
 * Read a file's content as a UTF-8 string.
 * @param {string} filePath - Path to the file
 * @returns {string} File content, or an error message string
 */
export function readFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return `Error: File not found — ${filePath}`;
  }
  return fs.readFileSync(filePath, 'utf-8');
}

/**
 * Check if a file or directory exists.
 * @param {string} filePath - Path to check
 * @returns {boolean}
 */
export function fileExists(filePath) {
  return fs.existsSync(filePath);
}

/**
 * List all files recursively in a directory.
 * @param {string} dirPath - Directory to list
 * @returns {string[]} Array of relative file paths
 */
export function listDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) return [];
  return fs.readdirSync(dirPath, { recursive: true, withFileTypes: false });
}

/**
 * Get the size of a file in bytes.
 * @param {string} filePath - Path to the file
 * @returns {number} File size in bytes
 */
export function getFileSize(filePath) {
  if (!fs.existsSync(filePath)) return 0;
  return fs.statSync(filePath).size;
}

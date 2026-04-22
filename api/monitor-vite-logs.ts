/**
 * Monitor Vite Logs API
 * Polls E2B sandbox stdout for Vite errors and surfaces structured error objects
 */

import type { VercelRequest, VercelResponse } from '@vercel/node';

interface ViteError {
  type: 'syntax' | 'import' | 'hmr' | 'runtime';
  message: string;
  file?: string;
  line?: number;
  column?: number;
  stack?: string;
}

// In-memory cache of sandbox logs (in production, use Redis)
const logCache = new Map<string, string[]>();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { sandboxId } = req.query;

  if (!sandboxId || typeof sandboxId !== 'string') {
    return res.status(400).json({ error: 'sandboxId required' });
  }

  try {
    // In a real implementation, this would tail the E2B sandbox process stdout
    // For now, we'll check the cache
    const logs = logCache.get(sandboxId) || [];
    const errors = parseViteErrors(logs);

    return res.status(200).json({
      sandboxId,
      errors,
      timestamp: Date.now(),
    });
  } catch (error) {
    console.error('[monitor-vite-logs] Error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
}

/**
 * Parse Vite error output with regex
 * Handles different Vite failure modes: syntax errors, missing modules, HMR failures
 */
function parseViteErrors(logs: string[]): ViteError[] {
  const errors: ViteError[] = [];
  const logText = logs.join('\n');

  // Syntax errors
  const syntaxMatches = logText.matchAll(/SyntaxError: (.+?)\n\s+at (.+?):(\d+):(\d+)/g);
  for (const match of syntaxMatches) {
    errors.push({
      type: 'syntax',
      message: match[1],
      file: match[2],
      line: parseInt(match[3]),
      column: parseInt(match[4]),
    });
  }

  // Import errors
  const importMatches = logText.matchAll(/Failed to resolve import "([^"]+)" from "([^"]+)"/g);
  for (const match of importMatches) {
    errors.push({
      type: 'import',
      message: `Failed to resolve import "${match[1]}"`,
      file: match[2],
    });
  }

  // HMR update failures
  const hmrMatches = logText.matchAll(/\[vite\] hmr update (.+?) failed: (.+)/g);
  for (const match of hmrMatches) {
    errors.push({
      type: 'hmr',
      message: match[2],
      file: match[1],
    });
  }

  // Runtime errors
  const runtimeMatches = logText.matchAll(/Uncaught \w+Error: (.+?)\n\s+at (.+?):(\d+):(\d+)/g);
  for (const match of runtimeMatches) {
    errors.push({
      type: 'runtime',
      message: match[1],
      file: match[2],
      line: parseInt(match[3]),
      column: parseInt(match[4]),
    });
  }

  return errors;
}

/**
 * Store logs for a sandbox (called by E2B webhook or polling)
 */
export function storeSandboxLogs(sandboxId: string, logs: string[]) {
  logCache.set(sandboxId, logs);
}

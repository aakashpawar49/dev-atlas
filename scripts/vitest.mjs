/**
 * Starts Vitest from the project's canonical path.
 *
 * On Windows a terminal can open in `c:\…` instead of `C:\…` (VS Code does this).
 * Vitest then loads itself under both spellings, and every suite fails with
 * "Vitest failed to find the current suite". `realpathSync.native` returns the
 * spelling the file system uses. Vitest takes its own location from the path it
 * is started with, so setting `root` in vite.config.ts is too late.
 */
import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = realpathSync.native(fileURLToPath(new URL('..', import.meta.url)));
const cli = path.join(root, 'node_modules', 'vitest', 'vitest.mjs');

process.chdir(root);
process.argv[1] = cli;
await import(pathToFileURL(cli).href);

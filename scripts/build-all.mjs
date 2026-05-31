#!/usr/bin/env node
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

/**
 * Build all TypeScript projects in the monorepo.
 *
 * This script iterates over the packages and apps directories as well as the
 * scripts directory and runs the TypeScript compiler for each tsconfig. It
 * preserves the exit code of the first failing compilation.
 */
function run(cmd) {
  execSync(cmd, { stdio: 'inherit' });
}

function findTsconfigs() {
  const configs = [];
  const root = process.cwd();
  const dirs = [
    'packages/core',
    'packages/data',
    'packages/providers',
    'packages/agents',
    'packages/workflows',
    'packages/reports',
    'packages/server',
    'packages/worker',
    'apps/web',
    'scripts'
  ];
  for (const dir of dirs) {
    const tsconfigPath = path.join(root, dir, 'tsconfig.json');
    if (fs.existsSync(tsconfigPath)) {
      configs.push({ dir, tsconfig: tsconfigPath });
    }
  }
  return configs;
}

try {
  // Use TypeScript build mode to compile the project references defined in
  // tsconfig.json. This ensures that inter‑dependent packages resolve
  // correctly without requiring local node_modules symlinks. The root
  // tsconfig contains references to all packages and scripts.
  console.log('Compiling monorepo with tsc -b...');
  run(`./node_modules/.bin/tsc -b`);

  // After compilation, populate a local node_modules directory under dist
  // so that runtime code can resolve @dislocation/* packages without
  // installing them via npm. Node's module resolution algorithm will look
  // for node_modules in parent directories, so copying compiled outputs
  // into dist/node_modules/@dislocation/* allows compiled scripts in dist
  // to require('@dislocation/...').
  const distRoot = path.resolve('dist');
  const modRoot = path.join(distRoot, 'node_modules', '@dislocation');
  fs.mkdirSync(modRoot, { recursive: true });
  const packagesDir = path.resolve('packages');
  const pkgs = fs.readdirSync(packagesDir);
  for (const pkg of pkgs) {
    const pkgPath = path.join(packagesDir, pkg);
    const distPath = path.join(pkgPath, 'dist');
    const pkgModDir = path.join(modRoot, pkg);
    if (fs.existsSync(distPath)) {
      fs.mkdirSync(pkgModDir, { recursive: true });
      // Copy all compiled files (js, d.ts, json) into the module folder.
      const files = fs.readdirSync(distPath);
      for (const file of files) {
        const srcFile = path.join(distPath, file);
        const destFile = path.join(pkgModDir, file);
        fs.copyFileSync(srcFile, destFile);
      }
    }
  }
} catch (err) {
  console.error(err);
  process.exit(1);
}

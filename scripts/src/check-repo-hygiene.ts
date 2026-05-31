import * as fs from 'fs';
import * as path from 'path';

/**
 * Simple hygiene check to ensure that generated artifacts are not committed.
 *
 * This script scans the repository for JavaScript or declaration files within
 * source directories (e.g. packages/<pkg>/src, apps/<app>/src, scripts/src) and flags an
 * error if any are found. It also checks for .tsbuildinfo files. Dist
 * directories created by the build are ignored. The script is intended to
 * run as part of CI and will exit with a non‑zero code on failure.
 */
function walk(dir: string, callback: (file: string) => void) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      // Skip node_modules and dist directories.
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      walk(full, callback);
    } else {
      callback(full);
    }
  }
}

function run() {
  const repoRoot = path.resolve(__dirname, '..', '..');
  const srcDirs = [
    path.join(repoRoot, 'packages'),
    path.join(repoRoot, 'apps'),
    path.join(repoRoot, 'scripts')
  ];
  const violations: string[] = [];
  for (const base of srcDirs) {
    if (!fs.existsSync(base)) continue;
    const packages = fs.readdirSync(base);
    for (const pkg of packages) {
      const srcPath = path.join(base, pkg, 'src');
      if (!fs.existsSync(srcPath)) continue;
      walk(srcPath, file => {
        const rel = path.relative(repoRoot, file);
        if (file.endsWith('.js') || file.endsWith('.d.ts') || file.endsWith('.js.map')) {
          violations.push(rel);
        }
        if (file.endsWith('.tsbuildinfo')) {
          violations.push(rel);
        }
      });
    }
  }
  if (violations.length > 0) {
    console.error('Repository hygiene check failed. Forbidden artifacts detected:');
    for (const v of violations) console.error(' - ' + v);
    process.exit(1);
  } else {
    console.log('Repository hygiene check passed.');
  }
}
run();

/**
 * Full build pipeline:
 *   1. next build  (creates .next/standalone)
 *   2. Copy static assets into standalone folder
 *   3. electron-builder  (packages into dist/Lexio Setup x.x.x.exe)
 */
const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs   = require('fs');

const ROOT     = path.join(__dirname, '..');
const FRONTEND = path.join(ROOT, 'frontend');
const ELECTRON = path.join(ROOT, 'electron');
const DIST     = path.join(ROOT, 'dist');

function run(cmd, cwd = ROOT) {
  console.log(`\n▶  ${cmd}`);
  const r = spawnSync(cmd, { cwd, shell: true, stdio: 'inherit' });
  if (r.status !== 0) { console.error(`✗ Failed: ${cmd}`); process.exit(1); }
}

function copyDir(src, dst) {
  if (!fs.existsSync(src)) { console.warn(`  skip (not found): ${src}`); return; }
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

console.log('\n=== Lexio Desktop Build ===\n');

// 1. Build Next.js
console.log('[1/3] Building Next.js frontend...');
run('npm run build', FRONTEND);

// 2. Copy static assets into standalone (required by Next.js standalone docs)
console.log('\n[2/3] Copying static assets into standalone...');
const standalone = path.join(FRONTEND, '.next', 'standalone');
if (!fs.existsSync(standalone)) {
  console.error('ERROR: .next/standalone not found. Make sure next.config.js has output: "standalone"');
  process.exit(1);
}
copyDir(path.join(FRONTEND, '.next', 'static'),  path.join(standalone, '.next', 'static'));
copyDir(path.join(FRONTEND, 'public'),            path.join(standalone, 'public'));
console.log('  ✓ static + public copied');

// 3. electron-builder
console.log('\n[3/3] Packaging with electron-builder...');
run('npx electron-builder build --win --x64', ELECTRON);

// Report
const files = fs.readdirSync(DIST).filter(f => f.endsWith('.exe'));
if (files.length) {
  console.log(`\n✅  Build complete!`);
  files.forEach(f => console.log(`    ${path.join(DIST, f)}`));
} else {
  console.log('\n✅  Build complete! Check the dist/ folder.');
}

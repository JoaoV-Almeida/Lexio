/**
 * First-time setup script. Run with: node scripts/setup.js
 * Installs all dependencies (frontend npm + electron npm + backend pip).
 */
const { execSync, spawnSync } = require('child_process');
const path = require('path');
const fs   = require('fs');

const ROOT     = path.join(__dirname, '..');
const FRONTEND = path.join(ROOT, 'frontend');
const BACKEND  = path.join(ROOT, 'backend');
const ELECTRON = path.join(ROOT, 'electron');

function run(cmd, cwd) {
  console.log(`\n▶  ${cmd}  (${path.relative(ROOT, cwd)})`);
  const result = spawnSync(cmd, { cwd, shell: true, stdio: 'inherit' });
  if (result.status !== 0) {
    console.error(`✗  Command failed: ${cmd}`);
    process.exit(1);
  }
}

console.log('=== Lexio Setup ===\n');

// 1. Frontend
console.log('📦  Installing frontend dependencies...');
run('npm install', FRONTEND);

// 2. Electron
console.log('\n📦  Installing Electron dependencies...');
run('npm install', ELECTRON);

// 3. Backend Python venv
console.log('\n🐍  Setting up Python virtual environment...');
const venvPath = path.join(BACKEND, 'venv');
if (!fs.existsSync(venvPath)) {
  run('python -m venv venv', BACKEND);
}

const pip = process.platform === 'win32'
  ? path.join(venvPath, 'Scripts', 'pip')
  : path.join(venvPath, 'bin', 'pip');

run(`"${pip}" install -r requirements.txt`, BACKEND);

// 4. Check Ollama
console.log('\n🤖  Checking Ollama...');
try {
  execSync('ollama --version', { stdio: 'ignore' });
  console.log('✓  Ollama is installed.');
} catch {
  console.log('⚠   Ollama not found. Download it from https://ollama.com/download');
  console.log('    The app will also offer to install it automatically on first launch.');
}

console.log('\n✅  Setup complete!\n');
console.log('To run in desktop mode:  cd electron && npm start -- --dev');
console.log('To run manually:');
console.log('  Terminal 1:  cd backend && venv\\Scripts\\activate && uvicorn app.main:app --reload');
console.log('  Terminal 2:  cd frontend && npm run dev');

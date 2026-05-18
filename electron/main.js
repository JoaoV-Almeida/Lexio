/**
 * Lexio Desktop — Electron main process
 *
 * Boot sequence:
 *   1. Show splash screen
 *   2. Check / start Ollama daemon
 *   3. Start FastAPI backend (Python subprocess)
 *   4. Start Next.js frontend (Node subprocess)
 *   5. Poll until both are healthy
 *   6. Close splash, open main window
 */

const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const { spawn, execSync } = require('child_process');
const path  = require('path');
const http  = require('http');
const https = require('https');
const fs    = require('fs');
const os    = require('os');

/* ─── paths ─── */
const isDev        = process.argv.includes('--dev');
const ROOT         = isDev
  ? path.join(__dirname, '..')
  : path.join(process.resourcesPath);

const BACKEND_DIR  = path.join(ROOT, 'backend');
const FRONTEND_DIR = path.join(ROOT, 'frontend');

const BACKEND_PORT  = 8000;
const FRONTEND_PORT = 3000;
const BACKEND_URL   = `http://localhost:${BACKEND_PORT}`;
const FRONTEND_URL  = `http://localhost:${FRONTEND_PORT}`;

/* ─── child processes ─── */
let backendProc  = null;
let frontendProc = null;
let splashWin    = null;
let mainWin      = null;

/* ─── utils ─── */
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

function pollHttp(url, timeoutMs = 60000) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + timeoutMs;
    function attempt() {
      http.get(url, (res) => {
        if (res.statusCode < 500) return resolve();
        if (Date.now() > deadline) return reject(new Error('timeout'));
        setTimeout(attempt, 1000);
      }).on('error', () => {
        if (Date.now() > deadline) return reject(new Error('timeout'));
        setTimeout(attempt, 1000);
      });
    }
    attempt();
  });
}

function sendSplash(message, progress) {
  if (splashWin && !splashWin.isDestroyed()) {
    splashWin.webContents.send('splash-status', { message, progress });
  }
}

/* ─── Ollama helpers ─── */

// Resolve the full path to the ollama executable.
// On Windows the installer puts ollama in %LOCALAPPDATA%\Programs\Ollama which
// is in the user PATH but not in the elevated (Administrator) PATH, so bare
// "ollama" fails even though the binary exists.
function ollamaExePath() {
  // Try the bare name first (works in dev / non-elevated)
  try { execSync('ollama --version', { stdio: 'ignore' }); return 'ollama'; } catch {}

  if (process.platform === 'win32') {
    const candidates = [];
    // USERPROFILE is always the real user home, even under UAC elevation
    const userProfile  = process.env.USERPROFILE  || '';
    const localAppData = process.env.LOCALAPPDATA || '';
    if (userProfile)  candidates.push(path.join(userProfile,  'AppData', 'Local', 'Programs', 'Ollama', 'ollama.exe'));
    if (localAppData) candidates.push(path.join(localAppData, 'Programs', 'Ollama', 'ollama.exe'));
    // Machine-wide installs
    for (const pf of [process.env['ProgramFiles'], process.env['ProgramFiles(x86)'], 'C:\\Program Files']) {
      if (pf) candidates.push(path.join(pf, 'Ollama', 'ollama.exe'));
    }
    for (const c of candidates) { if (fs.existsSync(c)) return c; }
  }
  return null;
}

function isOllamaInstalled() {
  return ollamaExePath() !== null;
}

function isOllamaRunning() {
  return new Promise(resolve => {
    http.get('http://localhost:11434/api/tags', res => {
      resolve(res.statusCode === 200);
    }).on('error', () => resolve(false));
  });
}

function startOllama() {
  const exe = ollamaExePath() || 'ollama';
  return new Promise(resolve => {
    const proc = spawn(exe, ['serve'], {
      detached: true,
      stdio:    'ignore',
      windowsHide: true,
    });
    proc.unref();
    let tries = 0;
    const check = async () => {
      if (await isOllamaRunning()) return resolve(true);
      if (++tries >= 10) return resolve(false);
      setTimeout(check, 500);
    };
    setTimeout(check, 500);
  });
}

async function installOllama(win) {
  const tmpDir     = os.tmpdir();
  const installerPath = path.join(tmpDir, 'OllamaSetup.exe');
  const downloadUrl = 'https://ollama.com/download/OllamaSetup.exe';

  sendSplash('Baixando instalador do Ollama...', 15);

  await new Promise((resolve, reject) => {
    const file = fs.createWriteStream(installerPath);
    https.get(downloadUrl, { headers: { 'User-Agent': 'Lexio-Desktop' } }, (res) => {
      const total = parseInt(res.headers['content-length'] || '0', 10);
      let received = 0;
      res.on('data', (chunk) => {
        received += chunk.length;
        if (total > 0) {
          const pct = Math.round((received / total) * 100);
          sendSplash(`Baixando Ollama... ${pct}%`, 15 + Math.round(pct * 0.2));
        }
      });
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', reject);
  });

  sendSplash('Instalando Ollama...', 38);

  await new Promise((resolve, reject) => {
    const proc = spawn(installerPath, ['/S'], { windowsHide: true });
    proc.on('close', code => code === 0 ? resolve() : reject(new Error(`Installer exited with ${code}`)));
  });
}

/* ─── port-in-use check ─── */
function isPortBusy(port) {
  return new Promise(resolve => {
    http.get(`http://localhost:${port}`, () => resolve(true)).on('error', () => resolve(false));
  });
}

/* ─── backend subprocess ─── */
async function startBackend() {
  // If already running (e.g. developer has it open), reuse it
  if (await isPortBusy(BACKEND_PORT)) {
    console.log('[backend] already running on port', BACKEND_PORT);
    return null;
  }

  // Prefer a bundled backend.exe (PyInstaller); fall back to system Python for dev
  const exePath = path.join(ROOT, 'backend.exe');
  let proc;

  if (!isDev && fs.existsSync(exePath)) {
    proc = spawn(exePath, [], { cwd: ROOT, windowsHide: true });
  } else {
    const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
    // Must run from project ROOT so that `backend.app.*` imports resolve
    proc = spawn(
      pythonCmd,
      ['-m', 'uvicorn', 'backend.app.main:app', '--host', '127.0.0.1', '--port', String(BACKEND_PORT)],
      { cwd: ROOT, windowsHide: true }
    );
  }

  proc.stdout?.on('data', d => console.log('[backend]', d.toString().trim()));
  proc.stderr?.on('data', d => console.error('[backend]', d.toString().trim()));
  proc.on('exit', code => console.log('[backend] exited', code));
  return proc;
}

/* ─── frontend subprocess ─── */
async function startFrontend() {
  if (await isPortBusy(FRONTEND_PORT)) {
    console.log('[frontend] already running on port', FRONTEND_PORT);
    return null;
  }

  let proc;

  if (isDev) {
    // Dev: use the running Next.js dev server via npm
    const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
    proc = spawn(npmCmd, ['run', 'dev'], {
      cwd: FRONTEND_DIR,
      windowsHide: true,
      env: { ...process.env, PORT: String(FRONTEND_PORT) },
    });
  } else {
    // Production: run the self-contained Next.js standalone server.
    // ELECTRON_RUN_AS_NODE=1 makes the Electron binary behave as plain Node.js
    // instead of launching another Electron app window (which would cause an
    // infinite spawn loop).
    const standaloneDir = path.join(ROOT, 'frontend', 'standalone');
    proc = spawn(process.execPath, ['server.js'], {
      cwd: standaloneDir,
      windowsHide: true,
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE:    '1',
        PORT:                    String(FRONTEND_PORT),
        HOSTNAME:                '127.0.0.1',
        NEXT_PUBLIC_API_URL:     `http://localhost:${BACKEND_PORT}/api/v1`,
      },
    });
  }

  proc.stdout?.on('data', d => console.log('[frontend]', d.toString().trim()));
  proc.stderr?.on('data', d => console.error('[frontend]', d.toString().trim()));
  proc.on('exit', code => console.log('[frontend] exited', code));
  return proc;
}

/* ─── windows ─── */
function createSplash() {
  splashWin = new BrowserWindow({
    width:           420,
    height:          280,
    frame:           false,
    transparent:     true,
    resizable:       false,
    center:          true,
    alwaysOnTop:     true,
    webPreferences:  { nodeIntegration: true, contextIsolation: false },
  });
  splashWin.loadFile(path.join(__dirname, 'splash.html'));
}

function createMainWindow() {
  mainWin = new BrowserWindow({
    width:          1280,
    height:         820,
    minWidth:       900,
    minHeight:      600,
    show:           false,
    frame:          false,       // custom titlebar
    titleBarStyle:  'hidden',
    title:          'Lexio',
    backgroundColor:'#0E0C09',  // matches sidebar while loading
    webPreferences: {
      preload:          path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration:  false,
    },
  });

  mainWin.loadURL(`${FRONTEND_URL}/login`);

  mainWin.once('ready-to-show', () => {
    if (splashWin && !splashWin.isDestroyed()) splashWin.close();
    mainWin.show();
    if (isDev) mainWin.webContents.openDevTools({ mode: 'detach' });
  });

  // Forward maximize state to renderer so titlebar button updates
  mainWin.on('maximize',   () => mainWin.webContents.send('window:maximized'));
  mainWin.on('unmaximize', () => mainWin.webContents.send('window:unmaximized'));

  mainWin.on('closed', () => { mainWin = null; });
}

/* ─── boot sequence ─── */
async function boot() {
  createSplash();

  await wait(400); // let splash render
  sendSplash('Verificando Ollama...', 5);

  // 1. Ollama check
  if (!isOllamaInstalled()) {
    sendSplash('Ollama não encontrado. Iniciando instalação automática...', 10);
    try {
      await installOllama(splashWin);
      sendSplash('Ollama instalado com sucesso.', 40);
    } catch (err) {
      // Non-fatal — user can install manually from Settings
      console.error('Ollama install failed:', err);
      sendSplash('Ollama não pôde ser instalado. Continue sem IA local.', 40);
      await wait(2000);
    }
  } else {
    sendSplash('Ollama detectado.', 10);
    if (!(await isOllamaRunning())) {
      sendSplash('Iniciando Ollama...', 15);
      await startOllama();
    }
    sendSplash('Ollama ativo.', 20);
  }

  // 2. Backend
  sendSplash('Iniciando servidor jurídico...', 25);
  backendProc = await startBackend();
  try {
    await pollHttp(`${BACKEND_URL}/api/v1/auth/login`, 45000);
    sendSplash('Backend pronto.', 55);
  } catch {
    sendSplash('Backend demorou — continuando mesmo assim...', 55);
  }

  // 3. Frontend
  sendSplash('Iniciando interface...', 60);
  frontendProc = await startFrontend();
  try {
    await pollHttp(FRONTEND_URL, 60000);
    sendSplash('Interface pronta.', 90);
  } catch {
    sendSplash('Interface demorou — continuando mesmo assim...', 90);
  }

  // 4. Open main window
  sendSplash('Abrindo Lexio...', 100);
  await wait(400);
  createMainWindow();
}

/* ─── IPC handlers ─── */
ipcMain.handle('ollama:install',   () => installOllama(mainWin));
ipcMain.handle('ollama:isRunning', () => isOllamaRunning());
ipcMain.handle('ollama:start',     () => startOllama());
ipcMain.handle('app:version',      () => app.getVersion());
ipcMain.handle('app:openExternal', (_, url) => shell.openExternal(url));

// Window controls (used by custom titlebar)
ipcMain.on('window:minimize',    () => mainWin?.minimize());
ipcMain.on('window:maximize',    () => mainWin?.isMaximized() ? mainWin.unmaximize() : mainWin.maximize());
ipcMain.on('window:close',       () => mainWin?.close());
ipcMain.handle('window:isMaximized', () => mainWin?.isMaximized() ?? false);

/* ─── lifecycle ─── */
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWin) {
      if (mainWin.isMinimized()) mainWin.restore();
      mainWin.focus();
    }
  });
  app.whenReady().then(boot);
}

app.on('window-all-closed', () => {
  backendProc?.kill();
  frontendProc?.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => {
  backendProc?.kill();
  frontendProc?.kill();
});

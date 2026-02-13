const { app, BrowserWindow, ipcMain, globalShortcut, protocol, net } = require('electron');
const path = require('path');
const fs = require('fs');

const preloadPath = path.join(__dirname, 'preload.js');

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

const isDev = !app.isPackaged;

function getURL(routePath) {
  if (isDev) {
    return `http://localhost:3000${routePath}`;
  }
  return `app://.${routePath}`;
}

function resolveFilePath(urlPath) {
  const outDir = isDev
    ? path.join(__dirname, '..', 'out')
    : path.join(process.resourcesPath, 'out');

  // Remove leading slash
  let filePath = urlPath.startsWith('/') ? urlPath.slice(1) : urlPath;

  // Root → index.html
  if (!filePath || filePath === '') {
    return path.join(outDir, 'index.html');
  }

  // Check if it's a file with extension
  if (path.extname(filePath)) {
    return path.join(outDir, filePath);
  }

  // Try as directory with index.html (e.g., /overlay → overlay/index.html)
  const asDir = path.join(outDir, filePath, 'index.html');
  if (fs.existsSync(asDir)) {
    return asDir;
  }

  // Try with .html extension
  const asHtml = path.join(outDir, filePath + '.html');
  if (fs.existsSync(asHtml)) {
    return asHtml;
  }

  // Fallback
  return path.join(outDir, filePath);
}

let mainWindow = null;
let overlayWindow = null;
let overlayLocked = false;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadURL(getURL('/'));

  mainWindow.on('closed', () => {
    mainWindow = null;
    if (overlayWindow) overlayWindow.close();
  });
}

function createOverlayWindow() {
  if (overlayWindow) {
    overlayWindow.focus();
    return;
  }

  overlayWindow = new BrowserWindow({
    width: 800,
    height: 200,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    hasShadow: false,
    resizable: true,
    skipTaskbar: true,
    minWidth: 300,
    minHeight: 80,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // macOS: persist across Spaces / full-screen apps
  if (process.platform === 'darwin') {
    overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    overlayWindow.setAlwaysOnTop(true, 'screen-saver');
  }

  overlayWindow.loadURL(getURL('/overlay'));

  overlayWindow.on('closed', () => {
    overlayWindow = null;
    if (mainWindow) mainWindow.webContents.send('overlay-closed');
  });
}

// ─── IPC Handlers ──────────────────────────────

ipcMain.handle('open-overlay', () => {
  createOverlayWindow();
});

ipcMain.handle('close-overlay', () => {
  if (overlayWindow) overlayWindow.close();
});

ipcMain.handle('set-overlay-click-through', (_event, enabled) => {
  if (!overlayWindow) return;
  overlayLocked = enabled;
  if (enabled) {
    overlayWindow.setIgnoreMouseEvents(true, { forward: true });
  } else {
    overlayWindow.setIgnoreMouseEvents(false);
  }
  // Notify both windows of lock state
  overlayWindow.webContents.send('overlay-lock-changed', overlayLocked);
  if (mainWindow) mainWindow.webContents.send('overlay-lock-changed', overlayLocked);
});

function toggleOverlayLock() {
  if (!overlayWindow) return;
  overlayLocked = !overlayLocked;
  if (overlayLocked) {
    overlayWindow.setIgnoreMouseEvents(true, { forward: true });
  } else {
    overlayWindow.setIgnoreMouseEvents(false);
  }
  overlayWindow.webContents.send('overlay-lock-changed', overlayLocked);
  if (mainWindow) mainWindow.webContents.send('overlay-lock-changed', overlayLocked);
}

// ─── App lifecycle ─────────────────────────────

app.whenReady().then(() => {
  protocol.handle('app', (request) => {
    const url = new URL(request.url);
    const filePath = resolveFilePath(url.pathname);
    return net.fetch(`file://${filePath}`);
  });

  createMainWindow();

  // Global shortcut: Cmd+Shift+L toggles overlay lock (works from any app)
  globalShortcut.register('CommandOrControl+Shift+L', toggleOverlayLock);
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
  globalShortcut.unregisterAll();
  app.quit();
});

app.on('activate', () => {
  if (!mainWindow) createMainWindow();
});

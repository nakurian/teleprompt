const { app, BrowserWindow, ipcMain, globalShortcut } = require('electron');
const path = require('path');

const DEV_URL = 'http://localhost:3000';
const preloadPath = path.join(__dirname, 'preload.js');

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

  mainWindow.loadURL(DEV_URL);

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

  overlayWindow.loadURL(`${DEV_URL}/overlay`);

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

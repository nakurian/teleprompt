const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openOverlay: () => ipcRenderer.invoke('open-overlay'),
  closeOverlay: () => ipcRenderer.invoke('close-overlay'),
  setOverlayClickThrough: (enabled) => ipcRenderer.invoke('set-overlay-click-through', enabled),
  onOverlayClosed: (callback) => {
    const handler = () => callback();
    ipcRenderer.on('overlay-closed', handler);
    return () => ipcRenderer.removeListener('overlay-closed', handler);
  },
  onOverlayLockChanged: (callback) => {
    const handler = (_event, locked) => callback(locked);
    ipcRenderer.on('overlay-lock-changed', handler);
    return () => ipcRenderer.removeListener('overlay-lock-changed', handler);
  },
});

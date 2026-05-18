const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('lexio', {
  // Window controls (custom titlebar)
  window: {
    minimize:    () => ipcRenderer.send('window:minimize'),
    maximize:    () => ipcRenderer.send('window:maximize'),
    close:       () => ipcRenderer.send('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized'),
    onMaximizeChange: (cb) => {
      ipcRenderer.on('window:maximized',   () => cb(true));
      ipcRenderer.on('window:unmaximized', () => cb(false));
    },
  },
  // Ollama management
  ollama: {
    install:    () => ipcRenderer.invoke('ollama:install'),
    isRunning:  () => ipcRenderer.invoke('ollama:isRunning'),
    start:      () => ipcRenderer.invoke('ollama:start'),
  },
  // App
  getVersion:   () => ipcRenderer.invoke('app:version'),
  openExternal: (url) => ipcRenderer.invoke('app:openExternal', url),
  on: (channel, cb) => {
    const allowed = ['splash-status', 'ollama-install-progress'];
    if (allowed.includes(channel)) ipcRenderer.on(channel, (_, data) => cb(data));
  },
});

const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  });

  const indexPath = path.join(__dirname, 'index.html');
  const preloadPath = path.join(__dirname, 'preload.js');
  let reloadTimeout;

  win.loadFile(indexPath);

  if (process.argv.includes('--dev')) {
    const watchedFiles = [indexPath, preloadPath];
    const reloadWindow = () => {
      clearTimeout(reloadTimeout);
      reloadTimeout = setTimeout(() => {
        if (!win.isDestroyed()) win.webContents.reload();
      }, 100);
    };

    watchedFiles.forEach((filePath) => fs.watchFile(filePath, { interval: 250 }, reloadWindow));
    win.on('closed', () => {
      clearTimeout(reloadTimeout);
      watchedFiles.forEach((filePath) => fs.unwatchFile(filePath, reloadWindow));
    });
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
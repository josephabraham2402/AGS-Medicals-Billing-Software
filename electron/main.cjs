const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

// FIX 1: Use synchronous require instead of await import
// This ensures 'db' is ready immediately.
const db = require('./db.cjs');

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
  });
  win.maximize();

  if (process.env.NODE_ENV === 'development') {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  // FIX 2: Connect handlers directly to the db module
  ipcMain.handle('add-medicine', async (event, data) => {
    return await db.addMedicine(data);
  });

  ipcMain.handle('get-medicines', async () => {
    return await db.getMedicines();
  });

  ipcMain.handle('search-medicines', async (event, query) => {
    return await db.searchMedicines(query);
  });

  ipcMain.handle('get-dashboard-stats', async () => {
    return await db.getDashboardStats();
  });
  ipcMain.handle('save-batches', async (event, data) => {
    return await db.saveBatches(data);
  });

  ipcMain.handle('update-medicine', async (event, data) => {
    return await db.updateMedicine(data);
  });
  ipcMain.handle('get-settings', async () => {
    return await db.getSettings();
  });

  ipcMain.handle('save-settings', async (event, data) => {
    return await db.saveSettings(data);
  });
  ipcMain.handle('create-invoice', async (event, data) => {
    return await db.createInvoice(data);
  });
  ipcMain.handle('print-silent', async (event) => {
    try {
      // silent: true = No dialog, printBackground: true = Print colors/css
      await event.sender.print({ silent: true, printBackground: true });
      return { success: true };
    } catch (error) {
      console.error("Print failed:", error);
      return { success: false, error: error.message };
    }
  });

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
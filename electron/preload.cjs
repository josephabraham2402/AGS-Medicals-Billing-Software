const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  addMedicine: (data) => ipcRenderer.invoke('add-medicine', data),
  getMedicines: () => ipcRenderer.invoke('get-medicines'),
  searchMedicines: (query) => ipcRenderer.invoke('search-medicines', query),
  getDashboardStats: () => ipcRenderer.invoke('get-dashboard-stats'),
  saveBatches: (data) => ipcRenderer.invoke('save-batches', data),
  updateMedicine: (data) => ipcRenderer.invoke('update-medicine', data),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (data) => ipcRenderer.invoke('save-settings', data),
  printSilent: () => ipcRenderer.invoke('print-silent'),
  createInvoice: (data) => ipcRenderer.invoke('create-invoice', data),
});
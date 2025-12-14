const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 500,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');

  mainWindow.webContents.on('did-finish-load', () => {
    mainWindow.webContents.executeJavaScript(`
      (()=>{ 
        const infoDiv = document.getElementById('app-info');
        const processInfo = document.createElement('p');
        processInfo.innerText = "Pid: ${process.pid}";
        infoDiv.append(processInfo);

        // Button click listener for opening the sub-window
        document.getElementById('open-window-btn').addEventListener('click', () => {
          window.electronAPI.openSubWindow(); // Call the API exposed by preload.js
        });
      })();
    `);
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Create the sub-window
function createSubWindow() {
  const subWindow = new BrowserWindow({
    // width: 400,
    // height: 300,
    // parent: mainWindow,  // Make this a child of the main window
    // modal: true,         // This makes the sub-window behave like a modal
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')  // Optional: If you need to pass data to the sub-window
    }
  });
  subWindow.loadURL('https://www.google.com');  // You can load a different HTML file for the sub-window
}

// Listen for the event from renderer process to open sub window
ipcMain.handle('open-sub-window', () => {
  createSubWindow();
});

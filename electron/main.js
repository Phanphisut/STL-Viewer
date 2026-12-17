// STL Viewer desktop app (Electron main process)
const { app, BrowserWindow, Menu, ipcMain, shell } = require("electron");
const path = require("path");
const fs = require("fs");

let win = null;
let pending = []; // .stl paths waiting for the window to be ready

function stlPathsFrom(argv) {
  return argv.filter(a => /\.stl$/i.test(a) && fs.existsSync(a));
}

function sendFiles(paths) {
  if (!paths.length) return;
  if (win && win.webContents && !win.webContents.isLoading()) {
    win.webContents.send("open-paths", paths);
  } else {
    pending.push(...paths);
  }
}

function createWindow() {
  win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 560,
    backgroundColor: "#0a2540",
    title: "STL Viewer",
    icon: path.join(__dirname, "..", "build", "icon.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  const send = ch => () => win && win.webContents.send(ch);
  const menu = Menu.buildFromTemplate([
    {
      label: "ไฟล์",
      submenu: [
        { label: "เปิดไฟล์ STL…", accelerator: "CmdOrCtrl+O", click: send("menu-open-files") },
        { label: "เปิดโฟลเดอร์…", accelerator: "CmdOrCtrl+Shift+O", click: send("menu-open-folder") },
        { type: "separator" },
        { label: "ลบทั้งหมด", click: send("menu-clear") },
        { type: "separator" },
        { role: "quit", label: "ออก" }
      ]
    },
    {
      label: "มุมมอง",
      submenu: [
        { role: "reload", label: "โหลดใหม่" },
        { role: "togglefullscreen", label: "เต็มจอ" },
        { role: "zoomIn", label: "ขยายตัวหนังสือ" },
        { role: "zoomOut", label: "ย่อตัวหนังสือ" },
        { role: "resetZoom", label: "ขนาดปกติ" },
        { type: "separator" },
        { role: "toggleDevTools", label: "เครื่องมือนักพัฒนา" }
      ]
    },
    {
      label: "ช่วยเหลือ",
      submenu: [
        { label: "เกี่ยวกับ STL Viewer", click: () => shell.openExternal("https://threejs.org") }
      ]
    }
  ]);
  Menu.setApplicationMenu(menu);

  win.loadFile(path.join(__dirname, "..", "index.html"));
  win.webContents.on("did-finish-load", () => {
    if (pending.length) {
      win.webContents.send("open-paths", pending);
      pending = [];
    }
  });
  // links open in the normal browser, not inside the app
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

// read a file the renderer asked for (only .stl files)
ipcMain.handle("read-stl", async (_e, p) => {
  if (!/\.stl$/i.test(p)) throw new Error("not an STL file");
  const buf = await fs.promises.readFile(p);
  return { name: path.basename(p), group: path.basename(path.dirname(p)), data: buf };
});

// only one window: double-clicking another .stl sends it to the open app
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", (_e, argv) => {
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
    sendFiles(stlPathsFrom(argv));
  });

  app.whenReady().then(() => {
    pending.push(...stlPathsFrom(process.argv.slice(1)));
    createWindow();
  });

  app.on("window-all-closed", () => app.quit());
}

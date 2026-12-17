// Bridge between the desktop app and the web page (index.html)
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("stlApp", {
  isDesktop: true,
  readStl: p => ipcRenderer.invoke("read-stl", p),
  onOpenPaths: cb => ipcRenderer.on("open-paths", (_e, paths) => cb(paths)),
  onMenu: cb => {
    for (const ch of ["menu-open-files", "menu-open-folder", "menu-clear"]) {
      ipcRenderer.on(ch, () => cb(ch));
    }
  }
});

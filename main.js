const { app, BrowserWindow } = require("electron/main");
const axios = require("axios");

const createWindow = (xValue, yValue, ontop = false) => {
  const win = new BrowserWindow({
    width: 480,
    height: 480,
    minWidth: 480,
    minHeight: 480,
    maxHeight: 480,
    maxWidth: 480,
    x: xValue,
    y: yValue,
    titleBarStyle: "hidden",
    ...(process.platform !== "darwin" ? { titleBarOverlay: true } : {}),
    titleBarOverlay: {
      color: "#ffffff00",
    },
  });
  win.loadFile("./components/splash.html");
  win.setAlwaysOnTop(ontop);

  setTimeout(async () => {
    let isOnline;
    try {
      isOnline = await axios.get("http://localhost:9090");
    } catch (e) {
      console.error(e);
    }
    console.log("WebFMC Status: ", isOnline?.status);

    if (isOnline?.status == 200) {
      win.loadURL("http://localhost:9090/");
    } else {
      win.loadFile("./components/error.html");
    }
    win.webContents.executeJavaScript(`
        const cfg = JSON.parse(localStorage.getItem('webfmc') || '{}');
        cfg.cduActive = 0;
        localStorage.setItem('webfmc', JSON.stringify(cfg));
        location.reload();
      `);
  }, 5000);

  win.webContents.on("did-finish-load", async () => {
    await win.webContents.insertCSS(`
      // body {
      //     app-region: drag;
      // }
    `);
  });
};

app.whenReady().then(() => {
  // Create 3 windows, one for each CDU.
  createWindow(700, 800, true);
  createWindow(200, 800, true);
  createWindow(700, 300, true);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

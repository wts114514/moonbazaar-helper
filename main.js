// ============================================================
// MoonBazaar Helper · 开源版主进程（v1.0.15）
// 白名单生成版本：仅保留 Electron 壳、UI、基础浏览器框架、占位 AI/注入模块与便携版数据隔离。
// 闭源模块（云端 API 签名/卡密/核心答题注入/自动更新后端）已移除，接口以占位实现返回。
// ============================================================
const { app, BrowserWindow, ipcMain, Notification, session, shell, nativeTheme, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const Store = require('electron-store');
const { EXAMPLE_AI_PROVIDER, askExampleAI } = require('./src/ai-provider.example.js');

// 示例后端地址：开源版不连接任何私有服务，请按需替换为你自己的实现
const API_BASE = 'https://your-api.example.com';

const isPackaged = app.isPackaged;
const PORTABLE_EXE_DIR = process.env.PORTABLE_EXECUTABLE_DIR || '';
const PORTABLE_EXE_FILE = process.env.PORTABLE_EXECUTABLE_FILE || '';
const isPortable = !!(PORTABLE_EXE_DIR || PORTABLE_EXE_FILE);

function hasExplicitUserDataDirArg() {
  return process.argv.some(a => a === '--user-data-dir' || a.startsWith('--user-data-dir='));
}
function getPortableBaseDir() {
  if (PORTABLE_EXE_DIR) return path.resolve(PORTABLE_EXE_DIR);
  if (PORTABLE_EXE_FILE) return path.dirname(path.resolve(PORTABLE_EXE_FILE));
  return '';
}

// 便携版数据固定 <便携目录>/data；安装版固定 %APPDATA%/MoonBazaarHelper。
// 双向隔离，不复制/覆盖对方配置；显式 --user-data-dir 优先。
function stabilizeUserDataPath() {
  try {
    if (hasExplicitUserDataDirArg()) return;
    if (isPortable) {
      const base = getPortableBaseDir();
      if (!base) return;
      const dataDir = path.join(base, 'data');
      fs.mkdirSync(dataDir, { recursive: true });
      app.setPath('userData', dataDir);
      return;
    }
    const appData = app.getPath('appData');
    const canonical = path.join(appData, 'MoonBazaarHelper');
    if (!fs.existsSync(canonical)) fs.mkdirSync(canonical, { recursive: true });
    app.setPath('userData', canonical);
  } catch (e) {
    console.warn('[userData] 固定路径失败，使用默认路径:', e.message);
  }
}
stabilizeUserDataPath();

const store = new Store({
  defaults: {
    agreedToTerms: false, deviceId: '', autoLaunch: false, autoClearCookies: true,
    aiMode: 'custom', aiProvider: 'example', aiApiKey: '', aiModel: EXAMPLE_AI_PROVIDER.defaultModel,
    currentPersonaId: 1,
    personas: [
      { id: 1, name: '示例人设', content: '开源示例人设，可在设置页编辑。' },
      { id: 2, name: '人设2（待编辑）', content: '' },
      { id: 3, name: '人设3（待编辑）', content: '' },
    ],
    autoOpenChat: false, autoOpenSurvey: false, removeLottery: false,
    surveyThreshold: 500, isPremium: false, premiumLevel: null,
    theme: 'default', themeMode: 'light', customPrimary: '#2993c7', customAccent: '#f1c40f',
    nickname: '', gcTarget: 0, gcTargetNotifiedAt: 0,
    gooreplacerEnabled: false, autoCheckUpdate: true, history: [], customScript: '',
    autoUploadAnswer: false, autoExchange: false, answerTemplates: [],
    lastGcBalance: 0, lastGcRecordAt: 0, cloudAnnouncement: null, cloudFeatureFlags: {},
    firstRunDone: false, lastManualUpdateCheck: 0, minVersion: '1.0.0',
    language: 'zh-CN', autoProxyCheck: false, proxyCheckInterval: 180000,
    autoCleanLegacy: false, cloudConfigCache: null, notifyMode: 'toast', openTabs: [],
  },
});

let mainWindow = null;
let localServer = null;
let localServerPort = 0;

function safeSend(channel, data) {
  try {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, data);
  } catch (e) {}
}

function startLocalServer() {
  return new Promise((resolve) => {
    const srcRoot = path.join(__dirname, 'src');
    localServer = http.createServer((req, res) => {
      try {
        let urlPath = decodeURIComponent(req.url.split('?')[0]);
        if (urlPath === '/' || urlPath === '') urlPath = '/index.html';
        const filePath = path.resolve(srcRoot, '.' + urlPath);
        if (!filePath.startsWith(path.resolve(srcRoot))) { res.writeHead(403); res.end('Forbidden'); return; }
        fs.readFile(filePath, (err, data) => {
          if (err) { res.writeHead(404); res.end('Not found'); return; }
          const mime = {
            '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
            '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
            '.png': 'image/png', '.svg': 'image/svg+xml', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
          }[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
          res.writeHead(200, { 'Content-Type': mime });
          res.end(data);
        });
      } catch (e) { res.writeHead(500); res.end('Server Error'); }
    });
    localServer.on('error', () => resolve(0));
    localServer.listen(0, 'localhost', () => { localServerPort = localServer.address().port; resolve(localServerPort); });
  });
}

async function createWindow() {
  await startLocalServer();
  mainWindow = new BrowserWindow({
    width: 1280, height: 820, minWidth: 900, minHeight: 600,
    title: 'MoonBazaar Helper (Open Source)', backgroundColor: '#f1f5f9',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    frame: false, titleBarStyle: 'hidden',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false,
      webviewTag: true, webSecurity: false, allowRunningInsecureContent: true,
    },
  });
  mainWindow.webContents.on('will-attach-webview', (event, webPreferences, params) => {
    webPreferences.preload = path.join(__dirname, 'src', 'preload-inject.example.js');
    webPreferences.contextIsolation = true;
    webPreferences.nodeIntegration = false;
    webPreferences.allowRunningInsecureContent = true;
    webPreferences.additionalArguments = ['--mb-lang=' + (store.get('language') || 'zh-CN')];
  });
  const page = store.get('agreedToTerms', false) ? 'index.html' : 'welcome.html';
  if (localServerPort > 0) mainWindow.loadURL(`http://localhost:${localServerPort}/${page}`);
  else mainWindow.loadFile(path.join(__dirname, 'src', page));
  mainWindow.on('closed', () => { mainWindow = null; });
}

// ---------------- IPC：配置 ----------------
ipcMain.handle('get-config', () => store.store);
ipcMain.handle('set-config', (event, key, value) => { store.set(key, value); return true; });
const SETTINGS_BATCH_KEYS = [
  'language', 'aiMode', 'aiProvider', 'aiModel', 'aiApiKey', 'currentPersonaId', 'personas',
  'customScript', 'autoLaunch', 'autoOpenChat', 'autoOpenSurvey', 'notifyHighValue',
  'removeLottery', 'gooreplacerEnabled', 'autoCheckUpdate', 'autoUploadAnswer',
  'autoExchange', 'autoClearCookies', 'surveyThreshold', 'gcTarget', 'nickname', 'notifyMode',
];
ipcMain.handle('set-config-batch', (event, patch) => {
  if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return false;
  const data = {};
  for (const key of SETTINGS_BATCH_KEYS) {
    if (Object.prototype.hasOwnProperty.call(patch, key)) data[key] = patch[key];
  }
  store.set(data);
  if (Object.prototype.hasOwnProperty.call(data, 'language')) safeSend('language-changed', data.language);
  return true;
});
ipcMain.handle('get-device-id', () => {
  let id = store.get('deviceId');
  if (!id) { id = 'dev_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); store.set('deviceId', id); }
  return id;
});
ipcMain.on('terms-agreed', () => {
  store.set('agreedToTerms', true);
  if (mainWindow && localServerPort > 0) mainWindow.loadURL(`http://localhost:${localServerPort}/index.html`);
});
ipcMain.handle('get-system-theme', () => ({ isDark: nativeTheme.shouldUseDarkColors }));
ipcMain.handle('is-portable', () => isPortable);
ipcMain.handle('get-app-version', () => app.getVersion());
ipcMain.handle('get-min-version', () => store.get('minVersion', '1.0.0'));
ipcMain.handle('get-onboarding-status', () => ({ done: store.get('firstRunDone', false), hasAi: false, hasPremium: false }));
ipcMain.handle('set-onboarding-done', () => { store.set('firstRunDone', true); return true; });
ipcMain.handle('reset-onboarding', () => { store.set('firstRunDone', false); return true; });

// ---------------- IPC：Cookie / 快捷工具 ----------------
ipcMain.handle('clear-cookies-except', async () => ({ success: true, removed: 0 }));
ipcMain.handle('clear-cookies-for-domain', async () => ({ success: true, removed: 0 }));
ipcMain.handle('open-external', (event, url) => {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return false;
  shell.openExternal(url);
  return true;
});
ipcMain.handle('open-mailto', (event, { to, subject, body } = {}) => {
  shell.openExternal(`mailto:${to || ''}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(body || '')}`);
  return true;
});
ipcMain.handle('restore-factory', () => { const id = store.get('deviceId'); store.clear(); if (id) store.set('deviceId', id); return true; });
ipcMain.handle('window-minimize', () => { if (mainWindow) mainWindow.minimize(); return true; });
ipcMain.handle('window-maximize', () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) mainWindow.unmaximize(); else mainWindow.maximize();
  return mainWindow.isMaximized();
});
ipcMain.handle('window-close', () => { if (mainWindow) mainWindow.close(); return true; });
ipcMain.handle('window-is-maximized', () => !!(mainWindow && mainWindow.isMaximized()));

// ---------------- IPC：占位 AI（开源示例） ----------------
ipcMain.handle('ai-providers', () => ({ providers: [EXAMPLE_AI_PROVIDER], default: EXAMPLE_AI_PROVIDER.id }));
ipcMain.handle('ask-ai', async (event, payload = {}) => {
  if (store.get('aiMode') === 'custom' && store.get('aiProvider') === EXAMPLE_AI_PROVIDER.id) {
    return askExampleAI(payload, store.get('aiApiKey'));
  }
  return { error: '开源版未包含闭源云端 AI 服务，请使用示例提供商或自行接入后端' };
});
ipcMain.handle('ai-usage', async () => ({ used: 0, limit: 100, isPro: false }));
ipcMain.handle('test-ai-custom', async () => ({ error: '开源示例未实现真实连通性测试，请在 src/ai-provider.example.js 中扩展' }));

// ---------------- IPC：更新（开源版仅提供占位） ----------------
ipcMain.handle('check-update', async () => {
  const currentVersion = app.getVersion();
  return { success: true, latest: true, version: currentVersion, currentVersion, isPortable };
});
ipcMain.handle('retry-update', async () => {
  const currentVersion = app.getVersion();
  return { success: true, latest: true, version: currentVersion, currentVersion, isPortable };
});
ipcMain.handle('install-update', async () => ({ error: '开源版不包含自动更新安装器' }));

// ---------------- IPC：历史 / 模板 / 导出导入 ----------------
ipcMain.handle('get-templates', () => store.get('answerTemplates') || []);
ipcMain.handle('set-templates', (event, list) => { store.set('answerTemplates', Array.isArray(list) ? list : []); return true; });
ipcMain.handle('get-achievements', () => ({ achievements: [] }));
ipcMain.handle('unlock-achievement', () => ({ success: true }));
ipcMain.handle('history-list', () => store.get('history') || []);
ipcMain.handle('history-clear', () => { store.set('history', []); return true; });
ipcMain.handle('record-page-visit', (event, { title, url } = {}) => {
  if (!url || typeof url !== 'string') return false;
  const list = store.get('history') || [];
  list.unshift({ id: String(Date.now()), type: 'page', title: title || url, detail: url, time: new Date().toISOString() });
  if (list.length > 200) list.length = 200;
  store.set('history', list);
  return true;
});
ipcMain.handle('save-open-tabs', (event, urls) => {
  const clean = Array.isArray(urls) ? urls.filter(u => typeof u === 'string' && u.trim()).slice(0, 30) : [];
  store.set('openTabs', clean);
  return true;
});
ipcMain.on('close-check-response', (event, payload = {}) => {
  if (payload && payload.allow && mainWindow) mainWindow.destroy();
});
ipcMain.handle('get-open-tabs', () => {
  const list = store.get('openTabs') || [];
  return Array.isArray(list) ? list.filter(u => typeof u === 'string' && u.trim()) : [];
});
ipcMain.handle('get-custom-script', () => store.get('customScript') || '');
ipcMain.handle('set-custom-script', (event, script) => { if (typeof script !== 'string') return false; store.set('customScript', script); return true; });
ipcMain.handle('export-data', async () => {
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, { defaultPath: 'moonbazaar-config.json', filters: [{ name: 'JSON', extensions: ['json'] }] });
  if (canceled || !filePath) return { canceled: true };
  fs.writeFileSync(filePath, JSON.stringify({ __mb_export_version: 1, exportedAt: new Date().toISOString(), config: store.store }, null, 2));
  return { success: true, path: filePath };
});
ipcMain.handle('import-data', async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, { properties: ['openFile'], filters: [{ name: 'JSON', extensions: ['json'] }] });
  if (canceled || !filePaths || !filePaths[0]) return { canceled: true };
  try {
    const data = JSON.parse(fs.readFileSync(filePaths[0], 'utf8'));
    if (data && data.config && typeof data.config === 'object') store.set(data.config);
    return { success: true };
  } catch (e) { return { error: '导入失败: ' + e.message }; }
});

// ---------------- IPC：语言 / 代理 / 云端占位 ----------------
ipcMain.handle('get-language', () => store.get('language', 'zh-CN'));
ipcMain.handle('set-language', (event, lang) => { store.set('language', lang); safeSend('language-changed', lang); return true; });
ipcMain.handle('check-proxy', async () => ({ proxy: 'DIRECT', hasProxy: false, checkedAt: Date.now() }));
ipcMain.handle('get-proxy-status', () => ({ proxy: 'DIRECT', hasProxy: false, checkedAt: Date.now() }));
ipcMain.handle('get-proxy-settings', () => ({ autoProxyCheck: store.get('autoProxyCheck') === true, proxyCheckInterval: store.get('proxyCheckInterval') || 180000 }));
ipcMain.handle('set-proxy-settings', (event, settings = {}) => {
  if (settings.autoProxyCheck !== undefined) store.set('autoProxyCheck', settings.autoProxyCheck);
  if (settings.proxyCheckInterval !== undefined) store.set('proxyCheckInterval', settings.proxyCheckInterval);
  return true;
});
ipcMain.handle('sync-cloud-config', () => ({ ok: true, ready: true, pending: false, source: 'open-source', message: '开源版不连接私有云端' }));
ipcMain.handle('retry-cloud-config', () => ({ ok: true, ready: true, pending: false, source: 'open-source', message: '开源版不连接私有云端' }));
ipcMain.handle('get-cloud-config-status', () => ({ ok: true, ready: true, pending: false, source: 'open-source', message: '开源版不连接私有云端' }));
ipcMain.handle('show-notification', (event, payload = {}) => {
  try { new Notification({ title: payload.title || 'MoonBazaar Helper', body: payload.body || '' }).show(); return { success: true }; } catch (e) { return { success: false }; }
});
ipcMain.handle('report-crash', () => ({ success: true }));
ipcMain.handle('submit-feedback', () => ({ success: false, error: '开源版未包含反馈后端' }));

// 其余闭源能力对应的 IPC：统一占位返回，避免渲染层调用报未注册通道
const STUB_CHANNELS = [
  'activate-license', 'check-license', 'upload-kickout', 'lookup-kickouts', 'kickout-stats', 'kickout-stats-batch',
  'upload-survey', 'lookup-surveys', 'upload-attention', 'lookup-attention', 'upvote', 'report', 'echo-list',
  'echo-post', 'echo-like', 'check-gc', 'reset-gc-notify', 'record-gc', 'gc-history',
  'legacy-scan', 'legacy-cleanup', 'legacy-rollback', 'legacy-cleanup-status',
];
for (const channel of STUB_CHANNELS) {
  ipcMain.handle(channel, async () => ({ success: true, ok: true, list: [], items: [], achievements: [], stats: [], echo: [], candidates: [], cleaned: [] }));
}

app.whenReady().then(async () => {
  await createWindow();
});

app.on('window-all-closed', () => {
  if (localServer) { try { localServer.close(); } catch (e) {} }
  if (process.platform !== 'darwin') app.quit();
});

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // 配置
  getConfig: () => ipcRenderer.invoke('get-config'),
  setConfig: (key, value) => ipcRenderer.invoke('set-config', key, value),
  setConfigBatch: (patch) => ipcRenderer.invoke('set-config-batch', patch),
  getDeviceId: () => ipcRenderer.invoke('get-device-id'),
  agreeTerms: () => ipcRenderer.send('terms-agreed'),
  isPortable: () => ipcRenderer.invoke('is-portable'),
  getSystemTheme: () => ipcRenderer.invoke('get-system-theme'),
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getMinVersion: () => ipcRenderer.invoke('get-min-version'),

  // Cookie
  clearCookiesExcept: (domains) => ipcRenderer.invoke('clear-cookies-except', domains),
  clearCookiesForDomain: (domain) => ipcRenderer.invoke('clear-cookies-for-domain', domain),

  // 首次引导
  getOnboardingStatus: () => ipcRenderer.invoke('get-onboarding-status'),
  setOnboardingDone: () => ipcRenderer.invoke('set-onboarding-done'),
  resetOnboarding: () => ipcRenderer.invoke('reset-onboarding'),

  // AI
  askAI: (payload) => ipcRenderer.invoke('ask-ai', payload),
  aiUsage: () => ipcRenderer.invoke('ai-usage'),
  aiProviders: () => ipcRenderer.invoke('ai-providers'),
  testAiCustom: (payload) => ipcRenderer.invoke('test-ai-custom', payload),

  // 卡密
  activateLicense: (code) => ipcRenderer.invoke('activate-license', code),
  checkLicense: () => ipcRenderer.invoke('check-license'),

  // 被踢记录 / 问卷 / 注意力
  uploadKickout: (payload) => ipcRenderer.invoke('upload-kickout', payload),
  lookupKickouts: (code) => ipcRenderer.invoke('lookup-kickouts', code),
  kickoutStats: (code) => ipcRenderer.invoke('kickout-stats', code),
  kickoutStatsBatch: (codes) => ipcRenderer.invoke('kickout-stats-batch', codes),
  uploadSurvey: (payload) => ipcRenderer.invoke('upload-survey', payload),
  lookupSurveys: (code) => ipcRenderer.invoke('lookup-surveys', code),
  uploadAttention: (payload) => ipcRenderer.invoke('upload-attention', payload),
  lookupAttention: (question) => ipcRenderer.invoke('lookup-attention', question),

  // 点赞 / 举报 / 回声洞
  upvote: (payload) => ipcRenderer.invoke('upvote', payload),
  report: (payload) => ipcRenderer.invoke('report', payload),
  echoList: () => ipcRenderer.invoke('echo-list'),
  echoPost: (payload) => ipcRenderer.invoke('echo-post', payload),
  echoLike: (id) => ipcRenderer.invoke('echo-like', id),

  // GC
  checkGC: (balance) => ipcRenderer.invoke('check-gc', balance),
  resetGCNotify: () => ipcRenderer.invoke('reset-gc-notify'),
  recordGC: (balance) => ipcRenderer.invoke('record-gc', balance),
  gcHistory: (days) => ipcRenderer.invoke('gc-history', days),

  // 通知 / 崩溃 / 云端
  showNotification: (payload) => ipcRenderer.invoke('show-notification', payload),
  reportCrash: (payload) => ipcRenderer.invoke('report-crash', payload),
  syncCloudConfig: () => ipcRenderer.invoke('sync-cloud-config'),
  retryCloudConfig: () => ipcRenderer.invoke('retry-cloud-config'),
  getCloudConfigStatus: () => ipcRenderer.invoke('get-cloud-config-status'),
  onCloudConfigStatus: (cb) => ipcRenderer.on('cloud-config-status', (e, data) => cb(data)),
  onInAppNotification: (cb) => ipcRenderer.on('in-app-notification', (e, data) => cb(data)),

  // 导出 / 导入
  exportData: () => ipcRenderer.invoke('export-data'),
  importData: () => ipcRenderer.invoke('import-data'),

  // 答案模板
  getTemplates: () => ipcRenderer.invoke('get-templates'),
  setTemplates: (list) => ipcRenderer.invoke('set-templates', list),

  // 外部链接 / 恢复出厂 / 邮件
  submitFeedback: (payload) => ipcRenderer.invoke('submit-feedback', payload),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  restoreFactory: () => ipcRenderer.invoke('restore-factory'),
  openMailto: (payload) => ipcRenderer.invoke('open-mailto', payload),

  // 标准邮箱接入（IMAP/POP3/Exchange，v1.0.16）—— 凭据本地 safeStorage 加密，不上传服务器

  // 成就 / 历史
  getAchievements: () => ipcRenderer.invoke('get-achievements'),
  unlockAchievement: (payload) => ipcRenderer.invoke('unlock-achievement', payload),
  historyList: () => ipcRenderer.invoke('history-list'),
  historyClear: () => ipcRenderer.invoke('history-clear'),
  recordPageVisit: (payload) => ipcRenderer.invoke('record-page-visit', payload),
  saveOpenTabs: (urls) => ipcRenderer.invoke('save-open-tabs', urls),
  getOpenTabs: () => ipcRenderer.invoke('get-open-tabs'),
  closeCheckResponse: (payload) => ipcRenderer.send('close-check-response', payload),
  onRequestCloseCheck: (cb) => ipcRenderer.on('request-close-check', () => cb()),

  // 更新
  checkUpdate: () => ipcRenderer.invoke('check-update'),
  retryUpdate: () => ipcRenderer.invoke('retry-update'),
  installUpdate: () => ipcRenderer.invoke('install-update'),

  // 旧版本扫描与清理
  legacyScan: () => ipcRenderer.invoke('legacy-scan'),
  legacyCleanup: () => ipcRenderer.invoke('legacy-cleanup'),
  legacyRollback: () => ipcRenderer.invoke('legacy-rollback'),
  legacyCleanupStatus: () => ipcRenderer.invoke('legacy-cleanup-status'),

  // 代理
  checkProxy: () => ipcRenderer.invoke('check-proxy'),
  getProxyStatus: () => ipcRenderer.invoke('get-proxy-status'),
  getProxySettings: () => ipcRenderer.invoke('get-proxy-settings'),
  setProxySettings: (settings) => ipcRenderer.invoke('set-proxy-settings', settings),

  // 自定义脚本
  getCustomScript: () => ipcRenderer.invoke('get-custom-script'),
  setCustomScript: (script) => ipcRenderer.invoke('set-custom-script', script),

  // 窗口控制
  windowMinimize: () => ipcRenderer.invoke('window-minimize'),
  windowMaximize: () => ipcRenderer.invoke('window-maximize'),
  windowClose: () => ipcRenderer.invoke('window-close'),
  windowIsMaximized: () => ipcRenderer.invoke('window-is-maximized'),

  // 多语言
  getLanguage: () => ipcRenderer.invoke('get-language'),
  setLanguage: (lang) => ipcRenderer.invoke('set-language', lang),
  onLanguageChanged: (cb) => ipcRenderer.on('language-changed', (e, lang) => cb(lang)),

  // 代理推送
  onProxyStatus: (cb) => ipcRenderer.on('proxy-status', (e, data) => cb(data)),
  onProxyDetected: (cb) => ipcRenderer.on('proxy-detected', (e, data) => cb(data)),

  // v1.0.19 多账号 / 封禁 / 站点数据 / 游戏安全 / 完整性
  accountsList: () => ipcRenderer.invoke('accounts-list'),
  accountsCapture: (payload) => ipcRenderer.invoke('accounts-capture', payload),
  accountsSelect: (key) => ipcRenderer.invoke('accounts-select', key),
  accountsRemove: (key) => ipcRenderer.invoke('accounts-remove', key),
  accountBanCheck: () => ipcRenderer.invoke('account-ban-check'),
  siteDashboard: () => ipcRenderer.invoke('site-dashboard'),
  siteTransactions: (limit, offset) => ipcRenderer.invoke('site-transactions', limit, offset),
  gameStatus: () => ipcRenderer.invoke('game-status'),
  gameStart: (cfg) => ipcRenderer.invoke('game-start', cfg),
  gameStop: () => ipcRenderer.invoke('game-stop'),
  gameSpinOnce: () => ipcRenderer.invoke('game-spin-once'),
  gameClearLog: () => ipcRenderer.invoke('game-clear-log'),
  gameExportLog: () => ipcRenderer.invoke('game-export-log'),
  integrityStatus: () => ipcRenderer.invoke('integrity-status'),
  integrityRecheck: () => ipcRenderer.invoke('integrity-recheck'),
  integrityRestore: () => ipcRenderer.invoke('integrity-restore'),
  integrityExportLog: () => ipcRenderer.invoke('integrity-export-log'),
  onIntegrityStatus: (cb) => ipcRenderer.on('integrity-status', (e, data) => cb(data)),
  onGameState: (cb) => ipcRenderer.on('game-state', (e, data) => cb(data)),
  onGameLog: (cb) => ipcRenderer.on('game-log', (e, data) => cb(data)),

  // 主进程事件
  onUpdateStatus: (cb) => ipcRenderer.on('update-status', (e, data) => cb(data)),
  onOpenInWebview: (cb) => ipcRenderer.on('open-in-webview', (e, url) => cb(url)),
  onThemeSystemChanged: (cb) => ipcRenderer.on('theme-system-changed', (e, data) => cb(data)),
  onCloudAnnouncement: (cb) => ipcRenderer.on('cloud-announcement', (e, data) => cb(data)),
  onCloudFeatureFlags: (cb) => ipcRenderer.on('cloud-feature-flags', (e, data) => cb(data)),
  onCloudSponsors: (cb) => ipcRenderer.on('cloud-sponsors', (e, data) => cb(data)),
  onForceUpdate: (cb) => ipcRenderer.on('force-update', (e, data) => cb(data)),
});
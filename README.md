# MoonBazaar Helper（开源版 / Open Source Edition）

> ⚠️ **品牌与商标声明（请务必先阅读 [TRADEMARK.md](TRADEMARK.md)）**：本仓库代码按 [MIT](LICENSE) 开源，但 “MoonBazaar”、“MoonBazaar Helper”、“泓祈” 等名称、Logo、图标、官方域名与发布渠道标识归作者保留。未经书面许可，不得将修改版/衍生版以相同或易混淆名称发布、冒充官方、用于商业分发或作为官方安装包分发；二次分发必须保留本声明并明确标注「非官方修改版」。本声明不改变 MIT 许可证本身。
>
> 本仓库由白名单脚本从 v1.0.20 源码生成，只包含可公开部分；**核心业务模块闭源**，不在本仓库分发。

## 开源范围（白名单）

| 模块 | 状态 | 说明 |
| --- | --- | --- |
| Electron 主进程壳（`main.js`） | ✅ 开源 | 窗口、标题栏、本地资源服务、基础 IPC 占位 |
| 渲染层 UI（`src/index.html`、`src/renderer.js` 等） | ✅ 开源 | Tailwind + Font Awesome 界面与基础浏览器标签框架 |
| IPC 契约（`preload.js`） | ✅ 开源 | `window.api` 接口定义；闭源能力以占位返回 |
| 示例 AI 模块（`src/ai-provider.example.js`） | ✅ 示例 | 本地占位响应，可自行接入任意 OpenAI 兼容服务 |
| 示例注入模块（`src/preload-inject.example.js`） | ✅ 占位 | 安全空壳，仅用于验证 webview preload 装载 |
| 构建脚本与便携版配置 | ✅ 开源 | 含安装版与 Windows 便携版构建配置及数据隔离说明 |

## 闭源模块（不在本仓库）

- 核心答题注入脚本与题目提取/选项匹配/答案弹窗实现
- Cloudflare Worker 云端实现（签名校验、卡密、AI 代理、版本下发等）
- 卡密生成/校验/签名/验签核心算法与后台管理
- 旧版本清理器敏感实现、混淆脚本、Fuses 与完整性私有基线
- `core/` 下的多账号加密会话管理、站点 API 直连、游戏安全控制、运行时完整性校验
- IMAP/POP3/Exchange 邮件凭据处理与 Brevo 发信回复链路
- 私有后台地址、真实 API Key / Cookie / 用户数据、安装包与 `latest.yml`

详见 [CLOSED_MODULES.md](CLOSED_MODULES.md) 与 [TRADEMARK.md](TRADEMARK.md)。

## 开发与运行

```bash
npm install
npm start
```

> 首次运行会打开欢迎页；同意条款后进入主界面。开源版的 AI、卡密、反馈等接口为占位实现，不连接任何私有后端。

## 构建

### 安装版（NSIS）

```bash
npm run build:win
# 产物：dist-open/MoonBazaarHelperOpen-Setup-1.0.15.exe
```

### Windows 便携版（portable）

```bash
npm run build:portable
# 产物：dist-open-portable/MoonBazaarHelperOpen-Portable-1.0.15.exe
```

便携版运行时由 electron-builder 注入 `PORTABLE_EXECUTABLE_DIR` / `PORTABLE_EXECUTABLE_FILE` 环境变量：

- 数据目录固定为 `<便携版所在目录>/data`（`userData` 隔离），不会读取或覆盖安装版的 `%APPDATA%/MoonBazaarHelper`。
- 安装版也不会读取或覆盖便携版 `data/`；显式传入 `--user-data-dir=<dir>` 时两端都尊重该参数。
- 便携版不做原地替换更新，仅提示前往下载页手动下载新版便携包。

## 目录结构

```
.
├── main.js                          # Electron 壳（含便携版数据隔离）
├── preload.js                       # IPC 契约
├── src/
│   ├── index.html / renderer.js     # UI 与基础浏览器框架
│   ├── welcome.html                 # 首次运行欢迎页
│   ├── ai-provider.example.js       # 示例 AI 模块（占位）
│   ├── preload-inject.example.js    # 示例注入模块（占位）
│   ├── tailwind.min.js
│   └── fa/                          # Font Awesome 资源
├── assets/                          # 图标
├── electron-builder.installer.yml   # 安装版构建配置
├── electron-builder.portable.yml    # 便携版构建配置
├── CLOSED_MODULES.md                # 闭源模块清单
├── TRADEMARK.md                     # 品牌与商标使用限制声明
└── LICENSE                          # MIT
```

## 许可证

[MIT](LICENSE)

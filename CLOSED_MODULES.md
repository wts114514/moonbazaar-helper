# 闭源模块说明

本仓库是 MoonBazaar Helper 的**开源部分**，由白名单脚本从完整源码生成。以下模块不在本仓库中，任何公开文件均不包含其实现、密钥或真实服务地址：

1. **核心注入脚本**：`src/preload-inject.js` 的完整实现（答题辅助、题目提取、选项匹配、参考答案弹窗、工具箱等）。本仓库仅提供安全的 `src/preload-inject.example.js` 占位壳。
2. **云端 Worker**：`云端/worker.js` 及后台管理页面（AI 代理、请求签名、卡密激活、版本/配置下发、统计等）。
3. **卡密与签名体系**：卡密生成/校验、请求 HMAC 签名与验签、每日密钥等核心算法。
4. **旧版本清理器**：`legacy-cleaner.js` 的敏感实现（路径扫描、隔离/回滚策略）。
5. **加固与混淆**：`build-obfuscate.js`、`restore-obfuscate.js`、完整性基线及任何密钥材料。
6. **私有服务地址与凭据**：真实 API/网盘域名、合作伙伴鉴权、管理员令牌、上游模型密钥、Brevo Key、Cloudflare Token、各类 API Key/Cookie、真实用户数据、日志与构建产物。
7. **发布与更新链路**：国内网盘同步脚本、私有仓库工作流、签名更新源配置、`afterPack.js` 与完整性私有基线 `integrity.json`、安装包与 `latest.yml`。
8. **v1.0.19 核心业务模块**：`core/account-manager.js`（safeStorage 多账号加密会话）、`core/site-api.js`（站点 API 直连）、`core/game-guard.js`（游戏安全控制）、`core/integrity.js`（运行时完整性校验）、IMAP/POP3/Exchange 凭据处理与邮件收信/Brevo 回复链路。
9. **品牌使用限制**：见 [TRADEMARK.md](TRADEMARK.md)；代码按 MIT 开源，但官方名称、Logo、图标、域名与发布渠道标识保留，二次分发须标注非官方修改版。

## 开源版中的占位接口

- `window.api` 中与云端、卡密、反馈、统计、AI、旧版清理等相关的 IPC 在主进程中以占位返回，不发起任何私有网络请求。
- `src/ai-provider.example.js` 仅做本地文本回显，接入真实 AI 服务时请使用自己的密钥与端点，切勿提交到仓库。
- 更新相关 IPC 仅返回「已是最新版」；不含自动更新后端。

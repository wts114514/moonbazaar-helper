# Agensi.io 上架材料（Listing Kit）

## 标题（Name，≤60 字符，避免文件名式写法）
Questionnaire Reading & Option Matching Assistant

## 简介（Summary，≤300 字符）
Extracts questionnaire text, matches answer drafts to A–E options with negation protection, and drafts polite email templates and persona prompts — all locally, with no auto-submission or credential handling.

## 分类（Categories，最多 3 个）
Productivity · Writing · Developer Tools

## 价格建议（Pricing）
先以 **Free** 上架完成安全审计与口碑积累；审计通过后可选 **$3–$5 试用价**（Agensi 付费最低 $1，创作者分成 70%）。

## What it does（3–6 条，动词开头）
- Extracts question stems and A–E options from pasted text with automatic redaction of emails, phone numbers, and token-like strings.
- Matches answer drafts to options using Chinese numerals, letters, and negation protection for single- and multi-select items.
- Generates an optional local DOM snippet that fires input and change events on the user's own form fields.
- Drafts polite, editable email templates and consistent persona prompts without network access.

## Who it's for
- Students and researchers: read long questionnaires and verify option wording before answering manually.
- Accessibility users: get structured text and option summaries for screen readers or note-taking.
- Writers: draft polite follow-up, inquiry, and summary emails plus consistent persona prompts.

## See it in action（真实请求与输出示例）
Request: `Extract the question and options, then match "不满意" with negation protection.`
Input:
```
您对本次服务是否满意？（单选）
A. 非常满意
B. 满意
C. 不满意
D. 无法评价
```
Output (extract):
```json
{"question":"您对本次服务是否满意？（单选）","options":[{"key":"A","text":"非常满意"},{"key":"B","text":"满意"},{"key":"C","text":"不满意"},{"key":"D","text":"无法评价"}],"multiHint":false,"redacted":0}
```
Output (match):
```json
{"mode":"single","answer":"不满意","picks":[{"key":"C","text":"不满意","score":100,"negationProtected":false}],"needsReview":false}
```
The negation guard prevents a negative answer from matching a positive option such as "满意": a negative draft against "B. 满意" is penalized and rejected unless the text actually matches.

## Compatibility note
Requires Node.js 18+. Pure local scripts; no package dependencies. Optional user-supplied OpenAI-compatible endpoint via `MB_API_KEY` environment variable; scripts make no network calls by default.

## Permissions / 安全说明
- Files: reads only the user-provided input file or stdin; writes nothing to disk.
- Network: none by default; no hidden backend domains; no telemetry.
- Environment: reads `MB_API_KEY` only when the user explicitly configures an optional provider; never transmits credentials.
- Prohibited by design: no auto-submission, no CAPTCHA or risk-control bypass, no credential/password/license-key handling, no bundled binaries or dependencies.

## 无密钥扫描结果
`node scripts/mb_check_security.js` → 0 真实密钥、0 隐藏后台域名、0 闭源核心、0 上游项目名、0 提示注入措辞；单个根目录 `SKILL.md`，所有脚本 < 20 KB，无 symlink、无二进制可执行文件。

## 安装/使用步骤
1. 下载并解压 Agensi 分发的 Skill ZIP（含根目录 `SKILL.md` 与 `scripts/`）。
2. 在支持 SKILL.md 的代理中加载该 Skill（Claude Code、Codex CLI、Cursor、ChatGPT 等）。
3. 运行 `node scripts/mb_extract_question.js --input sample.txt` 提取题干与选项。
4. 运行 `node scripts/mb_match_options.js --options "A ...|B ...|C ..." --answer "草稿"` 获取匹配建议。
5. 需要邮件模板或人设提示词时运行对应脚本；所有结果请人工复核后再手动使用。

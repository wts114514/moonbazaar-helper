---
name: moonbazaar-helper-assistant
description: Assists with reading questionnaire text, extracting options, matching Chinese or letter answer choices, drafting polite email templates, and generating persona prompts locally. Never auto-submits forms, bypasses site controls, or handles credentials.
summary: Local-only questionnaire reading, option matching, email templates, and persona prompt helpers for legitimate study and accessibility use.
version: 1.0.0
tags: [questionnaire, accessibility, text-extraction, option-matching, email-template, writing]
keywords: [题干提取, 选项匹配, 问卷阅读辅助, 邮件模板, 人设生成, 中文数字, 否定项]
use_cases: [Extract question stems and options from pasted text, Match answer text to A-E options with negation protection, Draft polite email templates, Generate consistent persona prompts]
license: MIT
---

# MoonBazaar Helper Assistant

## 名称与简介
问卷阅读与写作辅助 Skill，面向需要阅读长问卷、核对选项、整理答案草稿与撰写邮件模板的用户。全部脚本在本地运行，输出结构化文本与可复核的匹配理由。

## 适用场景
- 从粘贴的问卷文本中提取题干、选项与题型（单选/多选判断）。
- 把一段答案草稿与 A–E 选项做文本匹配，处理中文数字（一二三四五）、阿拉伯数字、字母与否定词。
- 生成礼貌、可编辑的邮件模板与一致性人设提示词。

## 何时触发
用户要求「提取题干」「整理选项」「匹配答案」「生成邮件模板」「生成人设提示词」且内容为合法授权的问卷、表单或文本时触发。

## 输入
- 纯文本题干与选项（UTF-8 文件或标准输入），或一段答案草稿文本。
- 邮件主题/收件场景、人设风格描述。
- 可选：环境变量 `MB_API_KEY` 与 `MB_API_BASE` 用于用户自备的 OpenAI 兼容接口；未提供时全部脚本纯本地运行。

## 输出
- JSON（题干、脱敏文本、选项列表、题型、匹配结果与理由）或可编辑 Markdown 文本。
- 所有结果均为「草稿/建议」，由用户自行复核后手动使用。

## 步骤
1. 用 `scripts/mb_extract_question.js` 从文本提取题干与选项，脚本自动脱敏邮箱、手机号与长令牌样式字符串。
2. 用 `scripts/mb_match_options.js` 对答案草稿与选项做确定性匹配，输出命中选项、置信度与否定项保护说明。
3. 需要邮件时运行 `scripts/mb_mail_template.js`；需要人设提示词时运行 `scripts/mb_persona_gen.js`。
4. 如需解释题义，可由用户自行把脱敏后的题干交给其选用的模型接口；脚本不发起任何网络请求。

## 示例
```bash
node scripts/mb_extract_question.js --input sample.txt
node scripts/mb_match_options.js --question "你对服务是否满意？" --options "A 非常满意|B 满意|C 不满意" --answer "不满意"
node scripts/mb_mail_template.js --scene followup --tone polite
node scripts/mb_persona_gen.js --style "严谨、简洁" --purpose "问卷阅读辅助"
```

## 限制与免责声明
- 仅辅助问卷阅读、选项匹配、答案整理、邮件模板与人设生成。
- 不自动提交问卷、不点击或操作网页控件、不绕过验证码、风控、反作弊或访问限制。
- 不处理、不索取、不保存账号密码、卡密、API 私钥、会话 Cookie 或支付信息。
- 不调用任何隐藏后台或私有同步接口；不附带 Worker 源码、注入核心、授权校验算法或邮件凭据处理逻辑。
- 使用者须确保对目标文本拥有合法使用权，并遵守所在平台规则与适用法律法规。
- 若用户自行配置公开合作接口（例如合作方提供的公开共享测试 Key），该 Key 限流且不保证稳定；本 Skill 不内置任何密钥，也不鼓励在生产环境依赖共享测试 Key。

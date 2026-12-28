#!/usr/bin/env node
// 生成一致性人设提示词（纯本地文本输出，不含任何凭据或站点操作指令）。
'use strict';

const STYLES = {
  rigorous: '严谨、克制、逐条核对事实，遇不确定处明确标注待复核',
  concise: '简洁、直接、先给结论再给依据，不写客套话',
  friendly: '友好、耐心、解释清楚术语，保持尊重',
  neutral: '中立、客观、只陈述可验证信息',
};

function generate(style = 'neutral', purpose = '问卷阅读辅助', constraints = '') {
  const s = STYLES[style] || style;
  return {
    style, purpose,
    prompt: [
      '角色：问卷阅读与写作辅助者。',
      '风格：' + s + '。',
      '用途：' + purpose + '。',
      '规则：仅输出草稿与理由；不自动提交表单；不绕过验证码或风控；不索取账号密码、卡密或密钥。',
      constraints ? '附加约束：' + constraints : '',
    ].filter(Boolean).join('\n'),
  };
}

function main() {
  const args = process.argv.slice(2);
  const get = (k, d = '') => { const i = args.indexOf('--' + k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
  console.log(JSON.stringify(generate(get('style', 'neutral'), get('purpose', '问卷阅读辅助'), get('constraints')), null, 2));
}

if (require.main === module) main();
module.exports = { generate, STYLES };

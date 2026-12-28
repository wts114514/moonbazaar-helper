#!/usr/bin/env node
// 题干与选项提取（纯本地、自动脱敏），仅输出结构化草稿，不提交任何表单。
'use strict';
const fs = require('node:fs');

function desensitize(text) {
  let n = 0;
  const rep = (tag) => () => { n++; return tag; };
  text = text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, rep('[EMAIL]'));
  text = text.replace(/(?<!\d)1[3-9]\d{9}(?!\d)/g, rep('[PHONE]'));
  text = text.replace(/\b[A-Za-z0-9_-]{24,}\b/g, rep('[TOKEN]'));
  return { text, redacted: n };
}

function extract(raw) {
  const clean = String(raw || '').replace(/<[^>]*>/g, ' ').replace(/\r/g, '').trim();
  const { text, redacted } = desensitize(clean);
  const lines = text.split('\n').map(s => s.trim()).filter(Boolean);
  const optRe = /^[（(\[]?\s*([A-Ea-e])\s*[）)\].、:：\-]\s*(.+)$/;
  const options = [];
  const stem = [];
  for (const line of lines) {
    const m = optRe.exec(line);
    if (m) options.push({ key: m[1].toUpperCase(), text: m[2].trim() });
    else stem.push(line);
  }
  const joined = stem.join(' ').replace(/\s+/g, ' ').trim();
  const multiHint = /多选|可多选|多项|至少选|选择所有|select all/i.test(joined);
  return { question: joined, options, multiHint, redacted };
}

function main() {
  const args = process.argv.slice(2);
  const i = args.indexOf('--input');
  let raw = '';
  if (i >= 0 && args[i + 1]) raw = fs.readFileSync(args[i + 1], 'utf8');
  else raw = fs.readFileSync(0, 'utf8');
  console.log(JSON.stringify(extract(raw), null, 2));
}

if (require.main === module) main();
module.exports = { extract, desensitize };

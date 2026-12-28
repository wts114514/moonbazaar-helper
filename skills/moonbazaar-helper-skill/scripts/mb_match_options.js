#!/usr/bin/env node
// 答案草稿与 A-E 选项确定性匹配：中文数字、字母、否定项保护、单选/多选。
// 纯本地计算；不提交表单、不绕过风控、不读取凭据。
'use strict';

const CN_NUM = { '一': 1, '二': 2, '两': 2, '三': 3, '四': 4, '五': 5, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5 };
const CN_LETTER = { '甲': 'A', '乙': 'B', '丙': 'C', '丁': 'D', '戊': 'E' };
const NEG = ['不', '没', '无', '未', '非', '别', '拒绝', '否', 'never', 'not', 'no'];
const POS = ['非常满意', '满意', '喜欢', '同意', '是', '会', '愿意', 'yes', 'agree'];

function norm(s) {
  return String(s || '').normalize('NFKC').toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, '');
}

function hasNeg(s) {
  const t = norm(s);
  return NEG.some(k => t.includes(norm(k)));
}

function parseAnswerTokens(answer) {
  const raw = String(answer || '').trim();
  const parts = raw.split(/[,，、;；/|和与及]+/).map(s => s.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    const al = /^([A-Ea-e])$/.exec(p);
    if (al) { out.push({ type: 'key', value: al[1].toUpperCase() }); continue; }
    const cn = /^([一二两三四五1-5])$/.exec(p);
    if (cn) { out.push({ type: 'key', value: String.fromCharCode(64 + CN_NUM[cn[1]]) }); continue; }
    const cj = /^([甲乙丙丁戊])$/.exec(p);
    if (cj) { out.push({ type: 'key', value: CN_LETTER[cj[1]] }); continue; }
    out.push({ type: 'text', value: p });
  }
  return out;
}

function parseOptions(input) {
  if (Array.isArray(input)) return input;
  if (typeof input === 'string') {
    return input.split('|').map((part, idx) => {
      const m = /^\s*([A-Ea-e])[.、:：\-]?\s*(.*)$/.exec(part);
      return m ? { key: m[1].toUpperCase(), text: m[2].trim() } : { key: String.fromCharCode(65 + idx), text: part.trim() };
    }).filter(o => o.text);
  }
  return [];
}

function scoreOption(token, opt) {
  const t = norm(token.value);
  const o = norm(opt.text);
  if (token.type === 'key') return token.value === String(opt.key).toUpperCase() ? 100 : 0;
  let s = 0;
  if (o === t) s = 100;
  else if (o.includes(t) || t.includes(o)) s = 80;
  else {
    const chars = [...t].filter(c => o.includes(c));
    s = Math.round((chars.length / Math.max(1, [...new Set(t)].length)) * 60);
  }
  const negDiff = hasNeg(token.value) !== hasNeg(opt.text);
  if (negDiff && (hasNeg(token.value) || POS.some(p => o.includes(norm(p))))) s = Math.max(0, s - 45);
  return s;
}

function match(optionsInput, answer, multi = false) {
  const options = parseOptions(optionsInput);
  const tokens = parseAnswerTokens(answer);
  const scored = options.map(opt => {
    const best = Math.max(0, ...tokens.map(tok => scoreOption(tok, opt)));
    return { key: opt.key, text: opt.text, score: best, negationProtected: best === 0 && hasNeg(answer) };
  }).sort((a, b) => b.score - a.score);
  const threshold = 45;
  const picked = multi ? scored.filter(x => x.score >= threshold) : scored.slice(0, 1).filter(x => x.score >= threshold);
  return {
    mode: multi ? 'multi' : 'single',
    answer: String(answer || ''),
    picks: picked.map(x => ({ key: x.key, text: x.text, score: x.score, negationProtected: x.negationProtected })),
    allScores: scored,
    needsReview: picked.length === 0 || picked[0].score < 70,
  };
}

/** 仅为自有表单生成触发 input+change 的本地代码片段；不包含提交、点击或网络请求。 */
function buildDomTriggerSnippet(keys) {
  const list = JSON.stringify((keys || []).map(String));
  return `for (const k of ${list}) {
  const el = document.querySelector('[data-option="' + k + '"], input[value="' + k + '"]');
  if (el) {
    if (el.type === 'checkbox' || el.type === 'radio') el.checked = true;
    else el.value = k;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
}`;
}

function main() {
  const args = process.argv.slice(2);
  const get = (k, d = '') => { const i = args.indexOf('--' + k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
  const result = match(get('options'), get('answer'), args.includes('--multi') || get('mode') === 'multi');
  if (args.includes('--emit-dom')) result.domSnippet = buildDomTriggerSnippet(result.picks.map(p => p.key));
  console.log(JSON.stringify(result, null, 2));
}

if (require.main === module) main();
module.exports = { match, parseOptions, parseAnswerTokens, buildDomTriggerSnippet, norm, hasNeg };

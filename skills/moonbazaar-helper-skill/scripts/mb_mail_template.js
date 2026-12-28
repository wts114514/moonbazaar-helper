#!/usr/bin/env node
// 生成可编辑的礼貌邮件模板（纯本地，不含收件地址与凭据，不发送邮件）。
'use strict';

const SCENES = {
  followup: { subject: '关于「{topic}」的跟进', body: '您好：\n\n我想跟进一下关于「{topic}」的进展。若方便，请告知当前状态或需要我补充的材料。\n\n谢谢！\n{name}' },
  inquiry:  { subject: '关于「{topic}」的咨询', body: '您好：\n\n想咨询一下「{topic}」的相关说明，尤其是办理流程与时间安排。\n\n感谢您的时间。\n{name}' },
  thanks:   { subject: '感谢关于「{topic}」的帮助', body: '您好：\n\n感谢您在「{topic}」上给予的帮助，信息已收到并整理完毕。\n\n祝好！\n{name}' },
  summary:  { subject: '「{topic}」沟通纪要', body: '您好：\n\n现将「{topic}」的要点整理如下，供核对：\n\n1. \n2. \n\n如有遗漏请指正。\n{name}' },
};

function generate(scene = 'inquiry', topic = '相关事项', tone = 'polite', name = '') {
  const t = SCENES[scene] || SCENES.inquiry;
  let body = t.body.replace(/\{topic\}/g, topic).replace(/\{name\}/g, name || '（署名）');
  if (tone === 'concise') body = body.replace('感谢您的时间。\n', '').replace('谢谢！\n', '');
  return { subject: t.subject.replace(/\{topic\}/g, topic), tone, body };
}

function main() {
  const args = process.argv.slice(2);
  const get = (k, d = '') => { const i = args.indexOf('--' + k); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
  console.log(JSON.stringify(generate(get('scene', 'inquiry'), get('topic', '相关事项'), get('tone', 'polite'), get('name')), null, 2));
}

if (require.main === module) main();
module.exports = { generate, SCENES };

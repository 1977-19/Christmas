// 从 www/js/data.js 生成《圣诞计划.txt》
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
global.window = {}; require(path.join(root, 'www/js/data.js'));
const D = window.XMAS;
let t = '一个人的圣诞 · 升级版计划（2026）\n（★ = 新增内容）\n';
for (const day of [24, 25]) {
  t += `\n\n━━━━━━━━━━━━━━━━\n${day === 24 ? '🎄' : '🎁'} ${D.days[day].name}（${D.days[day].sub}）\n━━━━━━━━━━━━━━━━\n`;
  for (const a of D.activities.filter(a => a.day === day)) {
    t += `\n${a.from} - ${a.to} | ${a.icon} ${a.title}${a.isNew ? ' ★' : ''}\n`;
    a.steps.forEach(s => t += `  · ${s}\n`);
    if (a.hunt) t += `  寻宝清单：${a.hunt.join('、')}\n`;
    (a.inputs || []).forEach(f => t += `  ✏️ ${f.label}\n`);
    if (a.link && a.link.url.startsWith('http')) t += `  链接：${a.link.url}\n`;
    if (a.why) t += `  为什么：${a.why}\n`;
  }
}
t += '\n\n🎲 圣诞盲盒（无聊时抽一个）\n' + D.surprises.map(s => `  · ${s}`).join('\n');
t += '\n\n🎬 片单\n' + D.movies.map(m => `  · ${m.title}（${m.en}，${m.paid ? '付费正版' : '免费'}）\n    ${m.url}`).join('\n');
t += '\n\n🌱 让 2027 更好\n  · 选一个年度关键词。\n  · 写 3 个「开始做什么」的小目标，每个配一句「如果…就…」。\n  · 写一封信给 2027 年平安夜的自己，到那天再打开。\n  · 每月 1 号花 5 分钟回顾一次，做到一点点也算。\n\n希望这两天让你觉得松弛、温暖又踏实。平安夜快乐，圣诞快乐。\n';
fs.writeFileSync(path.join(root, '圣诞计划.txt'), t);

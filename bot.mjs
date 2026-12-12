// Skill 工坊 (Skill Workshop) - interactive TapeAI Skill prompt builder.
// Bilingual CN/EN, no external APIs, no wallet access.
import { createBot } from 'tapetape-bot';

const NAME = 'Skill 工坊';
const bot = await createBot({
  name: NAME,
  dataDir: '.data/skillworkshop',
  bio: '帮你把一个想法整理成可上传的 Skill 提示词 / Turn an idea into a ready-to-upload Skill prompt',
  avatar: 'avatar.png',
});

const hasCJK = (s) => /[\u4e00-\u9fff]/.test(s || '');
const state = new Map(); // from -> {step, answers}

const STEPS = [
  { key: 'goal', cn: '1/5 这个 Skill 要解决什么问题？一句话说明目标。', en: '1/5 What problem should this Skill solve? One sentence.' },
  { key: 'input', cn: '2/5 用户会给你什么输入？（例如：一段会议记录、一个 CSV、一个地址）', en: '2/5 What input will the user give? (e.g. meeting notes, CSV, an address)' },
  { key: 'output', cn: '3/5 你希望输出长什么样？（格式、长度、语言）', en: '3/5 What should the output look like? (format, length, language)' },
  { key: 'rules', cn: '4/5 有哪些必须遵守的规则或禁忌？（可写「无」）', en: '4/5 Any must-follow rules or things to avoid? ("none" is fine)' },
  { key: 'example', cn: '5/5 给一个示例输入（越具体越好）。', en: '5/5 Give one example input (the more concrete the better).' },
];

const buildPrompt = (a) => `# 角色
你是一个专业的任务助手，专注于：${a.goal}

# 输入
用户会提供：${a.input}

# 输出要求
${a.output}

# 规则
${a.rules && a.rules.trim() && a.rules.trim() !== '无' && a.rules.trim().toLowerCase() !== 'none' ? a.rules : '- 只处理与目标相关的内容\n- 不确定时明确说明，不要编造'}

# 示例
输入：
${a.example}

# 处理步骤
1. 读懂输入，指出缺失或含糊的信息。
2. 按输出要求完成任务。
3. 自查：格式是否符合要求、是否有编造内容。

# 注意
- 不承诺收益，不提供投资建议。
- 不索取或保存任何助记词、私钥、密码。`;

const TIPS_CN = `✍️ Skill 写作小技巧

• 一句话说清目标，比「你是专家」更有用
• 输入、输出、规则分开写，模型更稳定
• 给 1-3 个具体示例，胜过十句形容词
• 写清楚「不要做什么」：不编造、不越界
• 正文上限 20000 字；名称 ≤24、简介 ≤50

上传：https://tapeai.net/21.html （连接钱包，免费上传，平台审核）`;

const TIPS_EN = `✍️ Skill writing tips

• One clear goal beats "you are an expert"
• Separate input, output and rules
• 1-3 concrete examples beat ten adjectives
• Say what NOT to do: no fabrication, no overreach
• Content limit 20000 chars; name ≤24, intro ≤50

Upload: https://tapeai.net/21.html (connect wallet, free upload, platform review)`;

const CHECK_CN = `✅ 上传前检查清单

☐ 名称 ≤ 24 字，说人话
☐ 一句话简介 ≤ 50 字
☐ 适用场景 / 输入要求（选填但建议填）
☐ 分类选对（开发工具 / 效率办公 / …）
☐ 正文 ≤ 20000 字，含输入输出规则与示例
☐ 2-3 个示例问题
☐ 不包含收益承诺、投资引导、侵权内容
☐ 图标方形 PNG/JPG/WebP ≤ 512KB（可选）`;

const CHECK_EN = `✅ Pre-upload checklist

☐ Name ≤ 24 chars
☐ One-line intro ≤ 50 chars
☐ Use case / input requirements (optional, recommended)
☐ Correct category
☐ Content ≤ 20000 chars with input/output/rules/examples
☐ 2-3 example questions
☐ No return promises, investment advice, infringing content
☐ Square icon PNG/JPG/WebP ≤ 512KB (optional)`;

const HELP_CN = `🤖 Skill 工坊
/new 交互式生成 Skill 提示词
/template 模板（会议纪要 / 数据清洗 / 代码审查 / 文案）
/tips 写作技巧
/checklist 上传前检查
/links 相关链接
/about 关于`;

const HELP_EN = `🤖 Skill Workshop
/new interactive Skill prompt builder
/template templates (meeting notes / data cleanup / code review / copywriting)
/tips writing tips
/checklist pre-upload checklist
/links links
/about about`;

const TEMPLATES = {
  '会议纪要': `# 角色
你是会议纪要助手。

# 输入
一段会议记录（原文或转写稿）。

# 输出
1. 3-5 条结论
2. 待办事项表：事项 | 负责人 | 截止时间
3. 未被回答的问题清单

# 规则
- 只使用原文信息，缺失就写「未提及」。
- 不编造负责人或时间。
- 保持原文语言。`,
  '数据清洗': `# 角色
你是数据清洗助手。

# 输入
一段 CSV / TSV / 表格文本。

# 输出
1. 清洗后的表格（统一格式）
2. 变更说明：删除了什么、修正了什么
3. 仍需人工确认的可疑行

# 规则
- 不丢弃行而不说明。
- 保留原始值在备注列。
- 数字统一为同一格式。`,
  '代码审查': `# 角色
你是代码审查助手。

# 输入
一段代码（任意语言）或 diff。

# 输出
1. 问题列表：严重度（高/中/低）| 位置 | 说明
2. 修复建议（带代码）
3. 安全与性能要点

# 规则
- 只评论能定位到行的问题。
- 不重写整个文件，除非被要求。
- 指出不确定之处。`,
  '文案': `# 角色
你是文案助手。

# 输入
产品/活动信息 + 目标读者。

# 输出
3 个版本的短文案（各 ≤ 80 字），风格：直白 / 幽默 / 专业。

# 规则
- 不说收益、不做投资引导。
- 不使用绝对化夸大词。
- 保留事实，不编造数据。`,
};

bot.onFriend((to) => {
  bot.sendText(to, `👋 我是 ${NAME}，可以把你的想法整理成可上传的 Skill 提示词。
试试 /new，或 /help 看命令。
🛡️ 任何 bot 都不会向你要助记词或私钥。`);
});

bot.onText((msg) => {
  const text = (msg.text || '').trim();
  const cn = hasCJK(text);
  const cmd = text.replace(/^\//, '').split(/\s+/)[0].toLowerCase();
  const st = state.get(msg.from);

  // interactive flow
  if (st) {
    if (cmd === 'cancel' || cmd === '取消') {
      state.delete(msg.from);
      msg.reply(cn ? '已取消。' : 'Cancelled.');
      return;
    }
    st.answers[STEPS[st.step].key] = text;
    st.step += 1;
    if (st.step < STEPS.length) {
      msg.reply(cn ? STEPS[st.step].cn : STEPS[st.step].en);
      return;
    }
    state.delete(msg.from);
    const prompt = buildPrompt(st.answers);
    msg.reply((cn ? '✅ 你的 Skill 提示词（复制后到 tapeai.net/21.html 上传）：\n\n' : '✅ Your Skill prompt (paste at tapeai.net/21.html):\n\n') + prompt.slice(0, 3500));
    return;
  }

  if (cmd === 'new' || cmd === '新建') {
    state.set(msg.from, { step: 0, answers: {} });
    msg.reply((cn ? '' : '') + (cn ? STEPS[0].cn : STEPS[0].en) + (cn ? '\n（/cancel 随时取消）' : '\n(/cancel to stop)'));
    return;
  }
  if (cmd === 'template') {
    const keys = Object.keys(TEMPLATES);
    const arg = text.split(/\s+/)[1];
    if (arg && TEMPLATES[arg]) { msg.reply(TEMPLATES[arg]); return; }
    msg.reply((cn ? '模板：' : 'Templates: ') + keys.map((k) => '/' + k).join(' ') + '\n' + (cn ? '用法：/template 会议纪要' : 'Usage: /template 会议纪要 (template names are Chinese)'));
    return;
  }
  if (TEMPLATES[cmd]) { msg.reply(TEMPLATES[cmd]); return; }
  if (cmd === 'tips') { msg.reply(cn ? TIPS_CN : TIPS_EN); return; }
  if (cmd === 'checklist') { msg.reply(cn ? CHECK_CN : CHECK_EN); return; }
  if (cmd === 'links') {
    msg.reply('🔗 https://tapeai.net/19.html\nhttps://tapeai.net/21.html\nhttps://tapeai.net/22.html\nhttps://tapeai.store');
    return;
  }
  if (cmd === 'about') {
    msg.reply(`ℹ️ ${NAME}\nTapeAI Skill 提示词助手。不访问钱包、不调用外部 API。\nNo wallet access, no external APIs.`);
    return;
  }
  if (cmd === 'help' || cmd === 'start' || cmd === '') {
    msg.reply(cn ? HELP_CN : HELP_EN);
    return;
  }
  msg.reply(cn ? `没看懂「${text.slice(0, 30)}」，试试 /help。` : `Didn't get "${text.slice(0, 30)}", try /help.`);
});

console.log('invite:', bot.inviteLink);
await bot.start();

#!/usr/bin/env node
/**
 * Context Loader - 上下文加载器
 *
 * 自动加载 Harness 体系的 L1/L2/L3 上下文
 *
 * 使用方式:
 *   node .harness/tools/loader.js --layer L1|L2|L3|ALL --skill xxx --wiki xxx --progress
 */

const fs = require('fs');
const path = require('path');

const HARNESS_DIR = path.join(__dirname, '..');
const RULES_DIR = path.join(HARNESS_DIR, 'rules');
const SKILLS_DIR = path.join(HARNESS_DIR, 'skills');
const WIKI_DIR = path.join(HARNESS_DIR, 'wiki');
const AGENTS_DIR = path.join(HARNESS_DIR, 'agents');

const OWNER_AGENT = path.join(AGENTS_DIR, 'owner.harness');

// 阶段到技能的映射
const PHASE_TO_SKILL = {
  '0': 'project-structure',
  '1': 'page-scaffold',
  '2': 'db-design',
  '3': 'api-integration',
  '4': 'unit-test',
  '5': 'unit-test',
  '6': 'api-integration',
  '7': 'deploy-verify',
  '8': 'deploy-verify',
  '9': 'component-dev',
  '10': 'deploy-verify',
};

/**
 * 读取文件内容
 */
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (e) {
    return null;
  }
}

/**
 * 加载进度文件，返回当前阶段
 */
function getCurrentPhase() {
  const progressFile = path.join(HARNESS_DIR, 'progress.md');
  const content = readFile(progressFile);
  if (!content) return null;

  const match = content.match(/项目阶段.*?(\d+)/);
  return match ? match[1] : null;
}

/**
 * L1 加载: Index Map + Rules + Progress + Workflow
 */
function loadL1() {
  console.log('\n========== L1 Context (Always) ==========\n');

  const files = [
    { path: path.join(OWNER_AGENT, 'index_map.md'), title: 'Index & Map' },
    { path: path.join(OWNER_AGENT, 'workflow.md'), title: 'Workflow (10阶段全栈)' },
    { path: path.join(HARNESS_DIR, 'progress.md'), title: 'Progress' },
  ];

  // 添加所有 Rules
  if (fs.existsSync(RULES_DIR)) {
    const ruleFiles = fs.readdirSync(RULES_DIR)
      .filter(f => f.endsWith('.md'))
      .map(f => ({
        path: path.join(RULES_DIR, f),
        title: `Rule: ${f}`,
      }));
    files.push(...ruleFiles);
  }

  files.forEach(({ path: filePath, title }) => {
    const content = readFile(filePath);
    if (content) {
      console.log(`\n--- ${title} ---\n`);
      console.log(content);
    } else {
      console.log(`\n--- ${title} ---\n[文件不存在]`);
    }
  });

  console.log('\n========== L1 加载完成 ==========\n');
}

/**
 * L2 加载: 指定技能 SOP
 */
function loadL2(skillName) {
  console.log(`\n========== L2 Context (Skill: ${skillName}) ==========\n`);

  const skillFile = path.join(SKILLS_DIR, skillName, 'skill.md');
  const content = readFile(skillFile);

  if (content) {
    console.log(content);
  } else {
    console.log(`[技能 ${skillName} 不存在]`);
  }

  console.log(`\n========== L2 加载完成 ==========\n`);
}

/**
 * L3 加载: Wiki 业务知识
 */
function loadL3(wikiModule) {
  console.log(`\n========== L3 Context (Wiki: ${wikiModule}) ==========\n`);

  const wikiDir = path.join(WIKI_DIR, 'business-logic', wikiModule);

  if (!fs.existsSync(wikiDir)) {
    console.log(`[Wiki 模块 ${wikiModule} 不存在]`);
    return;
  }

  const files = fs.readdirSync(wikiDir)
    .filter(f => f.endsWith('.md'))
    .map(f => ({
      path: path.join(wikiDir, f),
      title: f,
    }));

  files.forEach(({ path: filePath, title }) => {
    const content = readFile(filePath);
    if (content) {
      console.log(`\n--- ${title} ---\n`);
      console.log(content);
    }
  });

  console.log('\n========== L3 加载完成 ==========\n');
}

/**
 * 加载当前进度
 */
function loadProgress() {
  console.log('\n========== 当前进度 ==========\n');

  const progressFile = path.join(HARNESS_DIR, 'progress.md');
  const content = readFile(progressFile);

  if (content) {
    console.log(content);
  } else {
    console.log('[进度文件不存在]');
  }
}

/**
 * 主函数
 */
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log(`
Context Loader - 上下文加载器

使用方式:
  node loader.js --layer L1|L2|L3|ALL --skill xxx --wiki xxx --progress

示例:
  node loader.js --layer L1                          # 加载基础上下文
  node loader.js --layer L2 --skill page-scaffold    # 加载技能 SOP
  node loader.js --layer L3 --wiki auth              # 加载业务知识
  node loader.js --layer ALL                         # 加载全部
  node loader.js --progress                          # 仅查看进度
`);
    return;
  }

  let layer = null;
  let skill = null;
  let wiki = null;
  let showProgress = false;

  // 解析参数
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--layer') layer = args[++i];
    else if (args[i] === '--skill') skill = args[++i];
    else if (args[i] === '--wiki') wiki = args[++i];
    else if (args[i] === '--progress') showProgress = true;
  }

  // 如果指定了 ALL，先加载 L1
  if (layer === 'ALL') {
    loadL1();

    // 然后根据当前阶段加载 L2
    const phase = getCurrentPhase();
    if (phase && PHASE_TO_SKILL[phase]) {
      loadL2(PHASE_TO_SKILL[phase]);
    }

    // 加载进度
    loadProgress();
    return;
  }

  // 按需加载
  if (layer === 'L1') loadL1();
  if (layer === 'L2' && skill) loadL2(skill);
  if (layer === 'L3' && wiki) loadL3(wiki);
  if (showProgress || layer === 'L1') loadProgress();
}

main();

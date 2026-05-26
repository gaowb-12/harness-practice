#!/usr/bin/env node
/**
 * Hook 安装脚本
 *
 * 运行此脚本安装 pre-commit hook:
 *   node .harness/hooks/install.js
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..', '..');
const GIT_HOOKS_DIR = path.join(PROJECT_ROOT, '.git', 'hooks');
const SOURCE_HOOK = path.resolve(__dirname, 'pre-commit');
const TARGET_HOOK = path.join(GIT_HOOKS_DIR, 'pre-commit');

console.log('================================================');
console.log('  HARNESS - 安装 Pre-commit Hook');
console.log('================================================');
console.log('');

// 检查 Git 仓库
if (!fs.existsSync(path.join(PROJECT_ROOT, '.git'))) {
  console.log('❌ 错误: 当前目录不是 Git 仓库');
  console.log('请在项目根目录运行此脚本');
  process.exit(1);
}

// 检查源文件
if (!fs.existsSync(SOURCE_HOOK)) {
  console.log(`❌ 错误: 找不到 hook 源文件: ${SOURCE_HOOK}`);
  process.exit(1);
}

// 检查 hooks 目录
if (!fs.existsSync(GIT_HOOKS_DIR)) {
  console.log('❌ 错误: 找不到 .git/hooks 目录');
  process.exit(1);
}

// 备份现有 hook（如果存在）
if (fs.existsSync(TARGET_HOOK)) {
  const backupPath = TARGET_HOOK + '.backup.' + Date.now();
  console.log(`⚠️  发现 existing pre-commit hook，备份到: pre-commit.backup`);
  fs.copyFileSync(TARGET_HOOK, backupPath);
}

// 复制 hook
fs.copyFileSync(SOURCE_HOOK, TARGET_HOOK);
fs.chmodSync(TARGET_HOOK, '755');

console.log('✅ Pre-commit hook 安装成功!');
console.log('');
console.log('现在每次 git commit 都会自动运行 Quality Gates 检查:');
console.log('  - Vue/TS 代码规范 (console.log, any)');
console.log('  - 组件代码行数 (≤300行)');
console.log('  - API 错误处理');
console.log('  - ESLint 检查 (如果可用)');
console.log('');
console.log('如果检查失败，commit 将被拒绝');
console.log('');
console.log('跳过检查 (不推荐): git commit --no-verify');
console.log('');

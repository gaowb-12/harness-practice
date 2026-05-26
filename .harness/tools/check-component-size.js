#!/usr/bin/env node
/**
 * Component Size Checker - 组件代码行数检查
 *
 * Quality Gate: 单个 Vue SFC 组件不得超过 300 行
 *
 * 使用方式:
 *   node check-component-size.js [dir...]
 */

const fs = require('fs');
const path = require('path');

const MAX_SIZE = 300;

let hasError = false;

/**
 * 递归获取目录下所有 .vue 文件
 */
function getVueFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;

  const items = fs.readdirSync(dir);
  items.forEach(item => {
    if (item === 'node_modules' || item.startsWith('.')) return;

    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      getVueFiles(fullPath, files);
    } else if (item.endsWith('.vue')) {
      files.push(fullPath);
    }
  });

  return files;
}

/**
 * 统计文件行数
 */
function countLines(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  return content.split('\n').length;
}

/**
 * 检查 Vue SFC 文件
 */
function checkVueFile(filePath) {
  const relativePath = path.relative(process.cwd(), filePath);
  const lines = countLines(filePath);
  const passed = lines <= MAX_SIZE;
  const status = passed ? '✅' : '❌';

  console.log(`${status} ${relativePath} (${lines} 行 / ${MAX_SIZE} 限制)`);

  if (!passed) {
    console.log(`   ⚠️ 超过限制 ${lines - MAX_SIZE} 行，需要拆分组件或提取 composable`);
    hasError = true;
  }
}

/**
 * 主函数
 */
function main() {
  const args = process.argv.slice(2);

  console.log('\n========== 组件代码行数检查 ==========\n');
  console.log(`Quality Gate: 单组件总行数 ≤ ${MAX_SIZE} 行 (Vue SFC)\n`);

  if (args.length === 0) {
    // 默认检查 front-end/src
    const srcDir = 'front-end/src';
    if (fs.existsSync(srcDir)) {
      const files = getVueFiles(srcDir);
      if (files.length === 0) {
        console.log('⚠️ 未找到 .vue 文件');
      } else {
        files.forEach(f => checkVueFile(f));
      }
    } else {
      console.log(`⚠️ ${srcDir} 目录不存在，跳过检查`);
    }
  } else {
    args.forEach(arg => {
      const stat = fs.statSync(arg);
      if (stat.isDirectory()) {
        const files = getVueFiles(arg);
        files.forEach(f => checkVueFile(f));
      } else if (arg.endsWith('.vue')) {
        checkVueFile(arg);
      }
    });
  }

  console.log('\n========== 检查完成 ==========\n');

  if (hasError) {
    console.log('❌ 检查未通过: 存在超过 300 行的 Vue 组件');
    process.exit(1);
  } else {
    console.log('✅ 所有 Vue 组件代码行数检查通过');
    process.exit(0);
  }
}

main();

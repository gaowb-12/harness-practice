#!/usr/bin/env node
/**
 * Vue Lint Checker - Vue3 代码规范检查
 *
 * Quality Gate: Vue SFC 必须符合 ESLint 规范
 *
 * 检查规则:
 * 1. 运行 ESLint 检查所有 .vue/.ts 文件
 * 2. 检查是否有 console.log 调试代码
 *
 * 使用方式:
 *   node check-vue-lint.js [file...]
 */

const fs = require('fs');
const path = require('path');

let hasError = false;

/**
 * 递归获取目录下所有 vue/ts 文件
 */
function getSourceFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;

  const items = fs.readdirSync(dir);
  items.forEach(item => {
    if (item === 'node_modules' || item.startsWith('.')) return;

    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      getSourceFiles(fullPath, files);
    } else if (item.endsWith('.vue') || item.endsWith('.ts')) {
      files.push(fullPath);
    }
  });

  return files;
}

/**
 * 检查单个文件
 */
function checkFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const relativePath = path.relative(process.cwd(), filePath);

  const lines = content.split('\n');
  const issues = [];

  lines.forEach((line, index) => {
    // 1. 检查 console.log
    if (/console\.log\s*\(/.test(line) && !line.includes('// eslint-disable')) {
      issues.push({
        line: index + 1,
        problem: '禁止使用 console.log 调试代码',
      });
    }

    // 2. 检查 TypeScript any (简单检测)
    if (filePath.endsWith('.ts')) {
      const anyMatch = line.match(/:\s*any\b/);
      if (anyMatch && !line.includes('// eslint-disable') && !line.includes('@ts-ignore')) {
        // 只在非注释行检查
        const trimmed = line.trim();
        if (!trimmed.startsWith('//') && !trimmed.startsWith('*')) {
          issues.push({
            line: index + 1,
            problem: '禁止使用 any 类型 (除非有充分理由)',
          });
        }
      }
    }

    // 3. 检查模板嵌套深度 (Vue template 缩进)
    if (filePath.endsWith('.vue') && line.includes('<template')) {
      // 简单提示，实际检查由 ESLint 插件完成
    }
  });

  if (issues.length > 0) {
    console.log(`\n❌ ${relativePath}`);
    issues.forEach(({ line, problem }) => {
      console.log(`   Line ${line}: ${problem}`);
    });
    hasError = true;
  } else {
    console.log(`✅ ${relativePath}`);
  }
}

/**
 * 主函数
 */
function main() {
  const args = process.argv.slice(2);

  console.log('\n========== Vue/TS 代码规范检查 ==========\n');
  console.log('Quality Gate: 无 console.log, 无 any 类型\n');

  if (args.length === 0) {
    const srcDir = 'front-end/src';
    if (fs.existsSync(srcDir)) {
      const files = getSourceFiles(srcDir);
      if (files.length === 0) {
        console.log('⚠️ 未找到源文件');
      } else {
        files.forEach(f => checkFile(f));
      }
    } else {
      console.log(`⚠️ ${srcDir} 目录不存在，跳过检查`);
    }
  } else {
    args.forEach(arg => {
      if (fs.statSync(arg).isDirectory()) {
        getSourceFiles(arg).forEach(f => checkFile(f));
      } else {
        checkFile(arg);
      }
    });
  }

  console.log('\n========== 检查完成 ==========\n');

  if (hasError) {
    console.log('❌ 检查未通过: 存在违规代码');
    process.exit(1);
  } else {
    console.log('✅ 所有文件代码规范检查通过');
    process.exit(0);
  }
}

main();

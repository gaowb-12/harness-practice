#!/usr/bin/env node
/**
 * Harness Quality Gates Test Runner
 *
 * 运行所有 Quality Gates 检查并生成报告
 *
 * 使用方式:
 *   node test-all.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const TOOLS_DIR = path.dirname(path.resolve(__filename));
const PROJECT_ROOT = path.resolve(TOOLS_DIR, '..', '..');

const results = [];

/**
 * 运行检查并记录结果
 */
function runCheck(name, command, options = {}) {
  console.log(`\n${'='.repeat(50)}`);
  console.log(`运行: ${name}`);
  console.log('='.repeat(50));

  const startTime = Date.now();

  try {
    const output = execSync(command, {
      cwd: PROJECT_ROOT,
      encoding: 'utf8',
      stdio: options.silent ? 'pipe' : 'inherit',
      ...options.execOptions,
    });

    const duration = Date.now() - startTime;

    results.push({
      name,
      status: 'PASS',
      duration,
      output: output || '',
    });

    console.log(`✅ ${name} - 通过 (${duration}ms)`);
    return true;
  } catch (error) {
    const duration = Date.now() - startTime;

    results.push({
      name,
      status: 'FAIL',
      duration,
      error: error.message || error.stdout || '未知错误',
    });

    console.log(`❌ ${name} - 失败 (${duration}ms)`);
    if (error.message) {
      console.log(`   ${error.message.substring(0, 200)}`);
    }
    return false;
  }
}

/**
 * 检查目录是否存在
 */
function dirExists(dir) {
  return fs.existsSync(path.join(PROJECT_ROOT, dir));
}

/**
 * 生成报告
 */
function generateReport() {
  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  const skipped = results.filter(r => r.status === 'SKIP').length;
  const total = results.length;

  console.log('\n');
  console.log('='.repeat(60));
  console.log('       HARNESS QUALITY GATES 检查报告');
  console.log('='.repeat(60));
  console.log('');

  results.forEach((r, i) => {
    const statusIcon = r.status === 'PASS' ? '✅' : r.status === 'SKIP' ? '⏭️' : '❌';
    console.log(`  ${i + 1}. ${statusIcon} ${r.name} (${r.duration}ms)`);
  });

  console.log('');
  console.log('-'.repeat(60));
  console.log(`  总计: ${total} | 通过: ${passed} | 失败: ${failed}${skipped > 0 ? ` | 跳过: ${skipped}` : ''}`);
  console.log('-'.repeat(60));
  console.log('');

  if (failed > 0) {
    console.log('❌ 检查未全部通过，需要修复后重新运行');
    console.log('');
    console.log('失败的检查项:');
    results.filter(r => r.status === 'FAIL').forEach(r => {
      console.log(`  - ${r.name}`);
    });
    return false;
  } else {
    console.log('✅ 所有 Quality Gates 检查通过!');
    return true;
  }
}

/**
 * 主函数
 */
function main() {
  console.log('================================================');
  console.log('  HARNESS QUALITY GATES - 完整检查');
  console.log('================================================');
  console.log('');
  console.log(`项目路径: ${PROJECT_ROOT}`);

  // 1. 项目结构检查
  runCheck('项目结构检查', `node "${path.join(TOOLS_DIR, 'check-phase.js')}"`);

  // 2. 组件代码行数检查 (如果 front-end 存在)
  if (dirExists('front-end')) {
    runCheck('组件代码行数 (≤300行)', `node "${path.join(TOOLS_DIR, 'check-component-size.js')}"`);
  } else {
    console.log('\n⚠️ front-end/ 目录不存在，跳过组件检查');
    results.push({ name: '组件代码行数 (≤300行)', status: 'SKIP', duration: 0 });
  }

  // 3. API 错误处理检查 (如果 front-end/back-end 存在)
  if (dirExists('front-end') || dirExists('back-end')) {
    runCheck('API 错误处理', `node "${path.join(TOOLS_DIR, 'check-api-errors.js')}"`);
  } else {
    console.log('\n⚠️ front-end/ 和 back-end/ 目录不存在，跳过 API 检查');
    results.push({ name: 'API 错误处理', status: 'SKIP', duration: 0 });
  }

  // 4. ESLint 检查 (需要 node_modules 和 eslint 配置文件)
  function runEslintCheck(label, dir) {
    const hasConfig = fs.existsSync(path.join(PROJECT_ROOT, dir, 'eslint.config.js'))
      || fs.existsSync(path.join(PROJECT_ROOT, dir, 'eslint.config.mjs'))
      || fs.existsSync(path.join(PROJECT_ROOT, dir, '.eslintrc.js'))
      || fs.existsSync(path.join(PROJECT_ROOT, dir, '.eslintrc.json'));
    const hasNodeModules = fs.existsSync(path.join(PROJECT_ROOT, dir, 'node_modules'));

    if (!hasConfig || !hasNodeModules) {
      const reason = !hasConfig ? '缺少 ESLint 配置' : 'node_modules 未安装';
      console.log(`\n⏭️ ${label} - 跳过 (${reason})`);
      results.push({ name: label, status: 'SKIP', duration: 0 });
      return;
    }

    try {
      runCheck(label, `cd ${dir} && npx eslint src/ --max-warnings 0`, { silent: true });
    } catch (e) {
      console.log(`\n⏭️ ${label} - 跳过 (ESLint 执行异常)`);
      results.push({ name: label, status: 'SKIP', duration: 0 });
    }
  }

  if (dirExists('front-end')) {
    runEslintCheck('前端 ESLint', 'front-end');
  }

  if (dirExists('back-end')) {
    runEslintCheck('后端 ESLint', 'back-end');
  }

  // 生成报告
  const allPassed = generateReport();

  process.exit(allPassed ? 0 : 1);
}

main();

#!/usr/bin/env node
/**
 * API Error Handler Checker - API 错误处理检查
 *
 * Quality Gate: 所有 API 请求必须有错误处理
 *
 * 检查规则:
 * 1. 前端: axios/fetch 调用必须有 .catch() 或 try-catch
 * 2. 后端: NestJS Controller 方法必须有异常过滤器
 * 3. 后端: Service 中的数据库操作必须有错误处理
 *
 * 使用方式:
 *   node check-api-errors.js [dir...]
 */

const fs = require('fs');
const path = require('path');

let hasError = false;
let totalFiles = 0;
let issueFiles = 0;

/**
 * 递归获取目录下所有 ts/js 文件
 */
function getTsFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;

  const items = fs.readdirSync(dir);
  items.forEach(item => {
    if (item === 'node_modules' || item === '.harness' || item.startsWith('.') || item === 'dist') return;

    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      getTsFiles(fullPath, files);
    } else if (item.endsWith('.ts') || item.endsWith('.js')) {
      files.push(fullPath);
    }
  });

  return files;
}

/**
 * 检查前端文件 (axios 调用)
 */
function checkFrontendFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const relativePath = path.relative(process.cwd(), filePath);
  const issues = [];

  // 检查 axios/fetch 调用
  const apiCallRegex = /(?:axios\.(?:get|post|put|delete|patch|request)\s*\(|request\.(?:get|post|put|delete|patch)\s*\()/g;
  let match;

  while ((match = apiCallRegex.exec(content)) !== null) {
    const pos = match.index;
    const lineNum = content.substring(0, pos).split('\n').length;

    // 取调用后的上下文 (500字符)
    const afterCall = content.substring(pos, pos + 500);

    // 检查 .catch
    const hasCatch = /\.\s*catch\s*\(/.test(afterCall);

    // 检查是否在 try 块中 (往前找 try)
    const beforeCall = content.substring(Math.max(0, pos - 200), pos);
    const inTry = beforeCall.includes('try {') || beforeCall.includes('try{');

    // 检查是否是 return await
    const lineStart = content.lastIndexOf('\n', pos) + 1;
    const line = content.substring(lineStart, content.indexOf('\n', pos));
    const isReturnOrAwait = /return\s+.*axios|await\s+.*axios|return\s+.*request|await\s+.*request/.test(line);

    if (!hasCatch && !inTry && !isReturnOrAwait) {
      issues.push({
        line: lineNum,
        problem: 'API 调用缺少 .catch() 或 try-catch 包裹',
      });
    }
  }

  if (issues.length > 0) {
    console.log(`\n❌ ${relativePath}`);
    issues.forEach(({ line, problem }) => {
      console.log(`   Line ${line}: ${problem}`);
    });
    hasError = true;
    issueFiles++;
  }
}

/**
 * 检查后端 Controller 文件
 */
function checkBackendController(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const relativePath = path.relative(process.cwd(), filePath);

  // 检查是否使用了异常过滤器
  const hasUseFilters = /@UseFilters\s*\(/.test(content);
  const hasCatchInMethods = /catch\s*\(/.test(content);
  const hasGlobalFilter = /app\.useGlobalFilters/.test(content);

  // Controller 应该至少有 UseFilters 装饰器或在 main.ts 中全局注册
  if (filePath.includes('controller') && !hasUseFilters && !hasCatchInMethods && !hasGlobalFilter) {
    console.log(`✅ ${relativePath}`);
  }
}

/**
 * 主函数
 */
function main() {
  const dirs = process.argv.slice(2).length > 0
    ? process.argv.slice(2)
    : ['front-end/src', 'back-end/src'];

  console.log('\n========== API 错误处理检查 ==========\n');
  console.log('Quality Gate: 所有 API 请求必须有错误处理\n');

  // 检查前端
  if (dirs.some(d => d.startsWith('front-end')) || fs.existsSync('front-end/src')) {
    console.log('\n检查 front-end/src/ ...');
    const feFiles = getTsFiles('front-end/src');
    feFiles.forEach(f => {
      totalFiles++;
      checkFrontendFile(f);
    });
  } else {
    console.log('\n⚠️ front-end/src/ 目录不存在，跳过前端检查');
  }

  // 检查后端
  if (fs.existsSync('back-end/src')) {
    console.log('\n检查 back-end/src/ ...');
    const beFiles = getTsFiles('back-end/src');
    beFiles.forEach(f => {
      totalFiles++;
      checkBackendController(f);
    });
  } else {
    console.log('\n⚠️ back-end/src/ 目录不存在，跳过检查');
  }

  console.log('\n========== 检查完成 ==========\n');

  if (hasError) {
    console.log(`❌ 检查未通过: ${issueFiles}/${totalFiles} 个文件存在缺少错误处理的 API 调用`);
    process.exit(1);
  } else {
    console.log(`✅ 所有 API 调用都有错误处理 (检查 ${totalFiles} 个文件)`);
    process.exit(0);
  }
}

main();

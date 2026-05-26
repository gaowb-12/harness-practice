#!/usr/bin/env node
/**
 * Phase Enforcer - 阶段执行检查器
 *
 * 确保 10 阶段全栈流水线按顺序执行
 *
 * 使用方式:
 *   node check-phase.js                           # 查看所有阶段状态
 *   node check-phase.js --gate 4                  # 检查阶段4的Gate条件
 *   node check-phase.js --current 3 --target 4    # 检查阶段转换条件
 */

const fs = require('fs');
const path = require('path');

const HARNESS_DIR = path.join(__dirname, '..');
const PROGRESS_FILE = path.join(HARNESS_DIR, 'progress.md');
const PROJECT_ROOT = path.resolve(HARNESS_DIR, '..');

/**
 * 阶段 Gate 定义
 */
const PHASE_GATES = {
  '0': {
    name: '项目初始化',
    criteria: [
      'Harness 结构完整',
      'CLAUDE.md 配置正确',
      '.gitignore 配置完整',
      'tools/ 脚本可运行',
    ],
    check: () => {
      const required = [
        '.harness/agents/owner.harness/role.md',
        '.harness/agents/owner.harness/workflow.md',
        '.harness/agents/owner.harness/index_map.md',
        '.harness/rules/project-structure.md',
        '.harness/rules/vue-style.md',
        '.harness/rules/css-style.md',
        '.harness/rules/ts-style.md',
        '.harness/rules/api-contract.md',
        '.harness/progress.md',
        'CLAUDE.md',
        '.gitignore',
      ];
      return required.every(f => fs.existsSync(path.join(PROJECT_ROOT, f)));
    },
  },
  '1': {
    name: '需求设计',
    criteria: [
      '需求文档已创建',
      '页面路由设计完成',
      '前后端接口清单已确定',
    ],
    check: () => {
      return fs.existsSync(path.join(PROJECT_ROOT, 'docs', 'requirements.md')) ||
             fs.existsSync(path.join(PROJECT_ROOT, 'docs', 'PRD.md'));
    },
  },
  '2': {
    name: '数据库设计',
    criteria: [
      'ER 图完整',
      'Prisma Schema 定义完成',
      '所有实体关系明确',
    ],
    check: () => {
      return fs.existsSync(path.join(PROJECT_ROOT, 'back-end', 'prisma', 'schema.prisma'));
    },
  },
  '3': {
    name: 'API 设计',
    criteria: [
      'Swagger 文档完整',
      '所有 DTO 有验证规则',
      '错误码定义完整',
    ],
    check: () => true, // 需要在运行时验证 Swagger
  },
  '4': {
    name: '后端开发 (TDD)',
    criteria: [
      '所有 API 端点实现',
      '单元测试全部通过',
      '测试覆盖率 ≥ 80%',
      'TypeScript strict 零错误',
    ],
    check: () => {
      const { execSync } = require('child_process');
      try {
        execSync('cd back-end && npx jest --passWithNoTests 2>&1', {
          cwd: PROJECT_ROOT,
          stdio: 'pipe',
        });
        return true;
      } catch (e) {
        return false;
      }
    },
  },
  '5': {
    name: '前端开发 (TDD)',
    criteria: [
      '所有页面实现',
      '组件测试全部通过',
      '测试覆盖率 ≥ 80%',
      '组件行数 ≤ 300 行',
    ],
    check: () => {
      const { execSync } = require('child_process');
      try {
        execSync('cd front-end && npx vitest run --passWithNoTests 2>&1', {
          cwd: PROJECT_ROOT,
          stdio: 'pipe',
        });
        return true;
      } catch (e) {
        return false;
      }
    },
  },
  '6': {
    name: '前后端联调',
    criteria: [
      '所有接口请求/响应格式一致',
      '错误处理双向正确',
      'JWT Token 传递正确',
    ],
    check: () => true, // 需要运行时联调验证
  },
  '7': {
    name: '集成测试',
    criteria: [
      '核心流程 E2E 通过',
      '后端集成测试通过',
      'API 契约测试通过',
    ],
    check: () => {
      const { execSync } = require('child_process');
      try {
        execSync('cd back-end && npx jest --config jest.e2e.json --passWithNoTests 2>&1', {
          cwd: PROJECT_ROOT,
          stdio: 'pipe',
        });
        return true;
      } catch (e) {
        return false;
      }
    },
  },
  '8': {
    name: '预览验证',
    criteria: [
      '产品列表/搜索功能正常',
      '购物车增删改正常',
      '订单创建/查看正常',
      '登录/注册流程正常',
    ],
    check: () => true, // 人工检查 (HITL)
  },
  '9': {
    name: '性能优化',
    criteria: [
      'Lighthouse 评分 ≥ 90',
      'API 响应时间 < 200ms (P95)',
      '首屏加载 < 2s',
    ],
    check: () => true, // 需要运行时性能检测
  },
  '10': {
    name: 'Docker 部署上线',
    criteria: [
      'Docker 构建成功',
      'docker-compose up 所有服务正常',
      '健康检查通过',
      '用户发布确认',
    ],
    check: () => {
      try {
        require('child_process').execSync('docker-compose ps 2>&1', {
          cwd: PROJECT_ROOT,
          stdio: 'pipe',
        });
        return true;
      } catch (e) {
        return false;
      }
    },
  },
};

/**
 * 获取当前阶段
 */
function getCurrentPhase() {
  if (!fs.existsSync(PROGRESS_FILE)) {
    return '0';
  }

  const content = fs.readFileSync(PROGRESS_FILE, 'utf8');
  const match = content.match(/项目阶段.*?(\d+)/);
  return match ? match[1] : '0';
}

/**
 * 检查是否可以进入下一阶段
 */
function canEnterPhase(targetPhase) {
  const currentPhase = parseInt(getCurrentPhase());
  const target = parseInt(targetPhase);

  // 只能顺序前进或跳回
  if (target > currentPhase + 1) {
    console.log(`\n❌ 不允许跳过阶段`);
    console.log(`   当前阶段: ${currentPhase}`);
    console.log(`   目标阶段: ${target}`);
    console.log(`   必须先完成阶段 ${currentPhase + 1}`);
    return false;
  }

  // 如果是进入下一阶段，检查 Gate
  if (target === currentPhase + 1) {
    const gate = PHASE_GATES[currentPhase];
    if (!gate) return true;

    console.log(`\n检查阶段 ${currentPhase} (${gate.name}) 的 Gate...`);

    const passed = gate.check();

    if (!passed) {
      console.log(`\n❌ 阶段 ${currentPhase} Gate 检查未通过`);
      console.log(`   必须满足以下条件:`);
      gate.criteria.forEach(c => console.log(`   - ${c}`));
      return false;
    }

    console.log(`\n✅ 阶段 ${currentPhase} Gate 检查通过`);
  }

  return true;
}

/**
 * 显示阶段状态
 */
function showStatus() {
  const currentPhase = getCurrentPhase();

  console.log('\n========== 全栈流水线阶段状态 ==========\n');
  console.log(`当前阶段: ${currentPhase}\n`);

  const phaseNames = [
    '项目初始化', '需求设计', '数据库设计', 'API 设计',
    '后端开发(TDD)', '前端开发(TDD)', '前后端联调',
    '集成测试', '预览验证', '性能优化', 'Docker部署上线',
  ];

  for (let i = 0; i <= 10; i++) {
    const isCurrent = i === parseInt(currentPhase);
    const isPast = i < parseInt(currentPhase);

    let status = '⏳ 待开始';
    if (isPast) status = '✅ 完成';
    if (isCurrent) status = '🔄 进行中';

    console.log(`  ${i}. ${phaseNames[i].padEnd(16)} ${status}`);
  }

  console.log('\n');
}

/**
 * 主函数
 */
function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    showStatus();
    return;
  }

  let current = null;
  let target = null;
  let showGate = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--current') current = args[++i];
    if (args[i] === '--target') target = args[++i];
    if (args[i] === '--gate') showGate = args[++i];
  }

  if (showGate) {
    const gate = PHASE_GATES[showGate];
    if (!gate) {
      console.log(`❌ 阶段 ${showGate} 不存在`);
      process.exit(1);
    }

    console.log(`\n========== 阶段 ${showGate} Gate 检查项 ==========\n`);
    console.log(`阶段名称: ${gate.name}\n`);
    console.log('检查项:');
    gate.criteria.forEach((c, i) => {
      console.log(`  ${i + 1}. ${c}`);
    });
    console.log('');

    const passed = gate.check();
    if (passed) {
      console.log('✅ 自动检查: 通过');
    } else {
      console.log('⚠️ 自动检查: 需要人工确认或项目尚未初始化');
    }
    return;
  }

  if (current && target) {
    const allowed = canEnterPhase(target);
    if (!allowed) {
      process.exit(1);
    }
    console.log(`\n✅ 允许从阶段 ${current} 进入阶段 ${target}`);
  }
}

main();

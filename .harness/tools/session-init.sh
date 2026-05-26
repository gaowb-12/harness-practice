#!/bin/bash
# session-init.sh - 会话初始化脚本
#
# 在 Claude Code 对话开始时运行此脚本，加载 Harness 上下文
#
# 使用方式:
#   bash .harness/tools/session-init.sh

cd "$(dirname "$0")/.." || exit 1

echo "================================================"
echo "  HARNESS - 会话初始化"
echo "================================================"
echo ""

echo "▶ 加载 L1 上下文 (Index Map + Rules + Progress)..."
node .harness/tools/loader.js --layer L1

echo ""
echo "▶ 检查 Quality Gates 状态..."
node .harness/tools/test-all.js

echo ""
echo "▶ 当前阶段..."
node .harness/tools/check-phase.js

echo ""
echo "================================================"
echo "  初始化完成 - 可以开始工作了"
echo "================================================"

# CSS Style - CSS/SCSS 样式规范

## 样式语言

优先使用 SCSS，所有 Vue SFC 样式使用 `scoped`。

```vue
<style lang="scss" scoped>
.component-name {
  /* ... */
}
</style>
```

## 命名规范

### BEM 规范

```scss
/* Block */
.product-card {}

/* Element */
.product-card__image {}
.product-card__title {}
.product-card__price {}

/* Modifier */
.product-card--featured {}
.product-card--disabled {}
```

### 页面/组件前缀

```scss
/* 页面级别 */
.page-home {}
.page-cart {}
.page-orders {}

/* 组件级别 */
.comp-header {}
.comp-product-card {}

/* 布局级别 */
.layout-default {}
.layout-sidebar {}
```

## 选择器规范

### 优先级限制

| 选择器类型 | 使用建议 | 原因 |
|------------|----------|------|
| 类选择器 `.class` | ✅ 推荐 | 可复用，优先级适中 |
| 属性选择器 `[attr]` | ✅ 可用 | 适用于状态 |
| 元素选择器 `div` | ⚠️ 谨慎 | 过于宽泛 |
| ID 选择器 `#id` | ❌ 禁止 | 优先级过高 |

### 嵌套限制

```scss
// ✅ 最多 3 层
.product-card {
  &__header {
    &-title {}
  }
}

// ❌ 超过 3 层
.page .wrapper .container .content .item {}
```

## Element Plus 变量覆盖

```scss
// styles/element-override.scss
// 覆盖 Element Plus 默认主题
:root {
  --el-color-primary: #409eff;
  --el-color-success: #67c23a;
  --el-color-warning: #e6a23c;
  --el-color-danger: #f56c6c;
}
```

## Flex / Grid 布局

### 常用 Flex 工具类

```scss
.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.flex-col {
  display: flex;
  flex-direction: column;
}

.flex-1 {
  flex: 1;
}
```

### Grid 布局

```scss
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.product-detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}
```

## 响应式设计

```scss
// 断点定义
$breakpoints: (
  'sm': 640px,
  'md': 768px,
  'lg': 1024px,
  'xl': 1280px,
);

// 移动优先
.product-grid {
  grid-template-columns: 1fr;  // 默认移动端

  @media (min-width: 768px) {
    grid-template-columns: repeat(2, 1fr);  // 平板
  }

  @media (min-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);  // 桌面
  }
}
```

## 颜色/字体变量

```scss
// styles/variables.scss
// 主色
$color-primary: #409eff;
$color-success: #67c23a;
$color-warning: #e6a23c;
$color-danger: #f56c6c;

// 文字色
$text-primary: #303133;
$text-regular: #606266;
$text-secondary: #909399;
$text-placeholder: #c0c4cc;

// 边框色
$border-base: #dcdfe6;
$border-light: #e4e7ed;

// 背景色
$bg-white: #ffffff;
$bg-page: #f2f3f5;
$bg-gray: #f5f7fa;

// 字体
$font-size-base: 14px;
$font-size-lg: 16px;
$font-size-sm: 12px;
```

## 间距规范

```scss
// 使用 4px 基准
$spacing-xs: 4px;
$spacing-sm: 8px;
$spacing-md: 12px;
$spacing-base: 16px;
$spacing-lg: 24px;
$spacing-xl: 32px;

// 使用
.card {
  padding: $spacing-base;
  margin-bottom: $spacing-lg;
}
```

## 禁止事项

```scss
// ❌ 禁止: !important (除非覆盖第三方)
.element { color: red !important; }

// ❌ 禁止: ID 选择器
#unique-id { color: red; }

// ❌ 禁止: 深层嵌套 > 3 层
.a .b .c .d {}

// ❌ 禁止: 魔法数字
.element { margin-top: 37px; }

// ❌ 禁止: 硬编码尺寸
// ✅ 使用变量或响应式单位
```

## 检查清单

- [ ] 使用 scoped 样式
- [ ] 选择器嵌套 ≤ 3 层
- [ ] 使用 SCSS 变量管理颜色/间距
- [ ] 响应式适配完整 (移动/平板/桌面)
- [ ] 无 !important (除非必要)
- [ ] 类命名符合 BEM 或项目约定

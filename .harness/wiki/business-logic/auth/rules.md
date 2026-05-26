# Auth 模块业务规则速查

## 快速规则

| 规则 | 描述 | 关键点 |
|------|------|--------|
| 密码强度 | ≥8位 含大小写字母数字 | 前后端双重校验 |
| JWT Token | accessToken 2h + refreshToken 7d | 自动刷新机制 |
| 状态检查 | 路由守卫检查登录态 | router beforeEach |
| 用户唯一性 | 用户名/邮箱全局唯一 | 40901/40902 错误码 |
| Token过期 | 401 → 刷新 → 跳转登录 | 响应拦截器处理 |

## 关键文件

```
front-end/
├── src/stores/auth.ts          # 认证状态 (Pinia)
├── src/api/auth.ts             # 认证 API
└── src/router/index.ts          # 路由守卫

back-end/
├── src/modules/auth/           # 认证模块
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── strategies/jwt.strategy.ts
└── src/common/guards/          # JWT 守卫
    └── jwt-auth.guard.ts
```

## 核心函数

```typescript
// front-end/src/stores/auth.ts
authStore.login(username, password)  // 登录
authStore.register(data)             // 注册
authStore.logout()                   // 退出
authStore.refreshToken()             // 刷新 token
authStore.isLoggedIn                 // 登录状态 (computed)

// back-end/src/modules/auth/auth.service.ts
authService.register(dto)            // 注册
authService.login(dto)               // 登录
authService.validateUser(u, p)       // 验证用户
authService.refreshToken(token)      // 刷新 token
```

## 状态流转

```
未登录 → [注册] → 注册成功 → 登录页
未登录 → [登录] → 获取Token → 已登录 → [API调用]
已登录 → [Token过期] → 刷新Token → 成功 → 继续
                      → 失败 → 未登录
已登录 → [退出] → 清除Token → 未登录
```

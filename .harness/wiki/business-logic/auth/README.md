# 用户认证模块业务规则

## 概述

用户认证模块负责用户的注册、登录、Token 管理和身份验证，是所有功能的前置模块。

## 技术方案

- **认证方式**: JWT (JSON Web Token)
- **Token 存储**: HttpOnly Cookie (推荐) 或 localStorage
- **Token 刷新**: 双 Token 机制 (accessToken 短期 + refreshToken 长期)

## 业务流程

### 注册流程

```
用户进入注册页
    ↓
填写用户名/邮箱/密码
    ↓
前端表单校验
    ↓
POST /api/v1/auth/register
    ↓
后端验证: 用户名/邮箱唯一性
    ↓
密码 bcrypt 加密存储
    ↓
返回注册成功
    ↓
自动登录或跳转登录页
```

### 登录流程

```
用户进入登录页
    ↓
填写用户名/密码
    ↓
POST /api/v1/auth/login
    ↓
后端验证: 用户名 + 密码
    ↓
生成 JWT accessToken + refreshToken
    ↓
返回 token 和用户信息
    ↓
前端存储 token (Pinia + localStorage)
    ↓
跳转首页
```

### 退出流程

```
用户点击"退出登录"
    ↓
清除前端 token 和用户状态
    ↓
POST /api/v1/auth/logout (可选: 后端 token 黑名单)
    ↓
跳转登录页
```

## 业务规则

### 规则 1: 密码强度

**描述：** 密码必须满足强度要求

**触发条件：** 用户注册/修改密码时

**处理逻辑：**
1. 密码长度 ≥ 8 位
2. 包含大写字母、小写字母、数字
3. 前端实时显示密码强度
4. 后端再次校验

### 规则 2: JWT Token 管理

**描述：** 登录成功后管理 JWT Token

**触发条件：** 登录成功 / API 请求

**处理逻辑：**
1. accessToken 有效期 2 小时
2. refreshToken 有效期 7 天
3. 每次 API 请求携带 `Authorization: Bearer <accessToken>`
4. accessToken 过期时用 refreshToken 刷新
5. refreshToken 也过期时跳转登录页

### 规则 3: 登录状态检查

**描述：** 需要登录的页面检查登录状态

**触发条件：** 路由导航 (Vue Router beforeEach)

**处理逻辑：**
1. 检查 Pinia store 中是否有 token
2. 如果没有，跳转登录页
3. 如果有，允许访问
4. API 返回 401 时清除登录态并跳转

### 规则 4: 用户唯一性

**描述：** 用户名和邮箱全局唯一

**触发条件：** 用户注册时

**处理逻辑：**
1. 后端查询数据库验证唯一性
2. 重复时返回错误码 40901
3. 前端显示"用户名已被注册"

## 错误码

| 错误码 | 含义 | 前端处理 |
|--------|------|----------|
| 40101 | 未登录 | 跳转登录页 |
| 40102 | Token 过期 | 尝试刷新 Token |
| 40103 | Token 无效 | 清除登录态，跳转登录页 |
| 40901 | 用户名已存在 | 提示用户修改 |
| 40902 | 邮箱已注册 | 提示用户修改 |

## API 接口

### POST /api/v1/auth/register

**请求:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**响应:**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "id": 1,
    "username": "user1"
  }
}
```

### POST /api/v1/auth/login

**请求:**
```json
{
  "username": "string",
  "password": "string"
}
```

**响应:**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "accessToken": "xxx",
    "refreshToken": "yyy",
    "userInfo": {
      "id": 1,
      "username": "user1",
      "avatar": "https://..."
    }
  }
}
```

### POST /api/v1/auth/refresh

**请求:**
```json
{
  "refreshToken": "yyy"
}
```

**响应:**
```json
{
  "code": 0,
  "message": "success",
  "data": {
    "accessToken": "new_xxx"
  }
}
```

## 相关文件

- front-end/src/stores/auth.ts - Pinia 认证状态
- front-end/src/api/auth.ts - 认证 API
- front-end/src/router/index.ts - 路由守卫
- back-end/src/modules/auth/ - NestJS 认证模块
- back-end/src/common/guards/jwt-auth.guard.ts - JWT 守卫

## 更新记录

| 日期 | 更新内容 | 更新人 |
|------|----------|--------|
| 2026-05-26 | 初始创建 - JWT 认证方案 | Owner |

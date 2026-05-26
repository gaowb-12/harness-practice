# 订单管理模块业务规则

## 概述

订单管理模块负责订单创建、状态流转、订单列表/详情查看和取消订单。

## 订单状态流转

```
待付款 (PENDING) → 已付款 (PAID) → 已发货 (SHIPPED) → 已收货 (RECEIVED)
     ↓                  ↓
  已取消 (CANCELLED)  申请退款 (REFUNDING) → 已退款 (REFUNDED)
```

## 业务规则

### 规则 1: 创建订单

**描述：** 从购物车生成订单

**处理逻辑：**
1. 用户必须已登录
2. 购物车必须有已选中的商品
3. 校验所有商品库存
4. 生成订单号 (格式: yyyyMMddHHmmss + 6位随机数)
5. 订单状态初始为 PENDING
6. 创建成功后清空购物车中已下单的商品

**异常处理：**
- 库存不足: 提示具体哪些商品库存不足
- 地址为空: 提示"请先添加收货地址"

### 规则 2: 订单列表

**描述：** 查看用户的订单列表

**处理逻辑：**
1. 按时间倒序排列
2. 按状态 Tab 筛选（全部/待付款/已付款/已发货/已完成）
3. 分页加载，每页 10 条
4. 显示订单号、金额、状态、时间

### 规则 3: 订单详情

**描述：** 查看订单详细信息

**处理逻辑：**
1. 显示订单基本信息（编号/金额/状态/时间）
2. 显示商品列表（图片/名称/单价/数量）
3. 显示收货地址
4. 显示物流信息（如已发货）
5. 根据状态显示操作按钮（付款/确认收货/取消）

### 规则 4: 取消订单

**描述：** 用户主动取消订单

**处理逻辑：**
1. 仅 PENDING 和 PAID 状态可取消
2. 取消前二次确认
3. PAID 状态取消需触发退款流程
4. 取消后恢复商品库存
5. 状态变更为 CANCELLED

**异常处理：**
- 已发货订单: 提示"订单已发货，无法取消，请联系客服"
- 已取消订单: 提示"订单已取消"

### 规则 5: 确认收货

**描述：** 用户收到商品后确认收货

**处理逻辑：**
1. 仅 SHIPPED 状态可确认收货
2. 确认前二次提醒
3. 状态变更为 RECEIVED

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/v1/orders | 创建订单 |
| GET | /api/v1/orders | 订单列表 (page, status) |
| GET | /api/v1/orders/:id | 订单详情 |
| PUT | /api/v1/orders/:id/cancel | 取消订单 |
| PUT | /api/v1/orders/:id/receive | 确认收货 |

## 订单状态枚举

```typescript
enum OrderStatus {
  PENDING = 'pending',       // 待付款
  PAID = 'paid',             // 已付款
  SHIPPED = 'shipped',       // 已发货
  RECEIVED = 'received',     // 已收货
  CANCELLED = 'cancelled',   // 已取消
  REFUNDING = 'refunding',   // 退款中
  REFUNDED = 'refunded',     // 已退款
}
```

## 相关文件

- front-end/src/views/orders/list.vue - 订单列表
- front-end/src/views/orders/detail.vue - 订单详情
- front-end/src/api/order.ts - 订单 API
- back-end/src/modules/order/ - 订单模块

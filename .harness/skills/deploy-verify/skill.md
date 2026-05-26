# Deploy Verify Skill - Docker 部署验证技能

## 目标

确保前端和后端能通过 Docker 容器化部署，支持 CI/CD 自动发布。

## 触发场景

- 阶段 10 (Docker 部署上线)
- 准备发布前检查

## SOP 流程

### 阶段 1: 预检

**代码质量检查:**

```bash
# 前端
cd front-end
npx eslint src/
npx tsc --noEmit
npx vitest --coverage

# 后端
cd back-end
npx eslint src/
npx tsc --noEmit
npx jest --coverage
```

**文件完整性检查:**
- [ ] .env.example 包含所有必要配置项
- [ ] .env 已加入 .gitignore
- [ ] package.json scripts 完整
- [ ] no console.log 残留

### 阶段 2: Docker 配置

#### 前端 Dockerfile

```dockerfile
# front-end/Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### 后端 Dockerfile

```dockerfile
# back-end/Dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package*.json ./
COPY --from=build /app/prisma ./prisma
EXPOSE 3000
CMD ["node", "dist/main"]
```

#### Nginx 配置

```nginx
# docker/nginx.conf
server {
    listen 80;
    server_name localhost;

    # 前端静态文件
    location / {
        root /usr/share/nginx/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API 代理到后端
    location /api/ {
        proxy_pass http://backend:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### docker-compose.yml

```yaml
# docker-compose.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: ecommerce
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build: ./back-end
    depends_on:
      postgres:
        condition: service_healthy
    environment:
      DATABASE_URL: postgresql://postgres:postgres@postgres:5432/ecommerce
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "3000:3000"
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--spider", "http://localhost:3000/api/health"]
      interval: 10s
      timeout: 5s
      retries: 3

  frontend:
    build: ./front-end
    depends_on:
      - backend
    ports:
      - "80:80"
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--spider", "http://localhost:80"]
      interval: 10s
      timeout: 5s
      retries: 3

volumes:
  pgdata:
```

### 阶段 3: 构建与验证

#### 本地构建

```bash
# 构建镜像
docker build -t harness-fe ./front-end
docker build -t harness-be ./back-end

# 启动全部服务
docker-compose up -d

# 查看状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 验证健康检查
curl http://localhost:3000/api/health
curl http://localhost:80
```

#### 构建检查清单

| 检查项 | 命令 | 预期结果 |
|--------|------|----------|
| 前端镜像构建 | `docker build -t harness-fe ./front-end` | exit 0 |
| 后端镜像构建 | `docker build -t harness-be ./back-end` | exit 0 |
| 服务启动 | `docker-compose up -d` | 3/3 服务运行 |
| 后端健康检查 | `curl localhost:3000/api/health` | HTTP 200 |
| 前端可访问 | `curl localhost:80` | HTTP 200 |
| API 代理正常 | `curl localhost:80/api/v1/products` | JSON 响应 |

### 阶段 4: CI/CD 配置

#### GitHub Actions / Gitee CI

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Test Backend
        run: |
          cd back-end
          npm ci
          npm run test
          npm run test:e2e

      - name: Test Frontend
        run: |
          cd front-end
          npm ci
          npm run test

  build-and-deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Build & Push Docker Images
        run: |
          docker build -t harness-fe ./front-end
          docker build -t harness-be ./back-end
          # docker push ... (push to registry)

      - name: Deploy
        run: |
          docker-compose up -d
```

### 阶段 5: 发布确认

**Human-in-the-Loop:** 需要用户最终确认发布。

**确认清单:**
- [ ] 所有服务正常运行
- [ ] 前端页面可访问
- [ ] API 接口可调用
- [ ] 核心流程走通 (注册→登录→浏览→加购→下单)
- [ ] 无控制台错误

**回滚方案:**

| 情况 | 处理方式 |
|------|----------|
| Docker 构建失败 | 检查依赖和 Dockerfile 配置 |
| 服务启动失败 | 检查环境变量和数据库连接 |
| 功能异常 | docker-compose down → 修复 → 重新构建 |
| 性能问题 | 回到阶段 9 优化 |

### 健康检查端点

```typescript
// back-end/src/health.controller.ts
@Controller('health')
export class HealthController {
  @Get()
  check() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
```

## 产出清单

- [ ] 前端 Dockerfile
- [ ] 后端 Dockerfile
- [ ] Nginx 配置
- [ ] docker-compose.yml
- [ ] CI/CD 配置
- [ ] Docker 构建成功
- [ ] 用户发布确认 (HITL)

## 相关规范

- rules/project-structure.md

# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

COPY front-end/package.json front-end/package-lock.json* ./
RUN npm ci

COPY front-end/ .
RUN npm run build

# Stage 2: Production
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

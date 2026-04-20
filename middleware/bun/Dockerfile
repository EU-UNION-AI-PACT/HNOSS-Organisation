FROM oven/bun:1.1-alpine AS base
WORKDIR /app

COPY package.json ./
RUN bun install

COPY . .
RUN bun run build || echo "[hcos] build step skipped"

ENV NODE_ENV=production
EXPOSE 3000
CMD ["bun", "run", "src/server.ts"]

# MCP server image (the frontend is static — see wrangler.toml).
# Build:  docker build -t delta-build-cup-mcp .
# Run:    docker run -p 8787:8787 -e ALLOWED_ORIGINS=https://your-app.example.com delta-build-cup-mcp
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.server.json ./
COPY shared ./shared
COPY mcp-server ./mcp-server
RUN npm run build:server && npm prune --omit=dev

FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist-server ./dist-server
USER node
EXPOSE 8787
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:8787/healthz || exit 1
CMD ["node", "dist-server/mcp-server/server.js"]

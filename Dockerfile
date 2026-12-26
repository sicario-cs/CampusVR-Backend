# ---- 1) Install the production dependencies ----
FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# ---- 2) The image that runs: only the dependencies and the code ----
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
COPY --from=dependencies /app/node_modules ./node_modules
COPY src ./src

USER node
EXPOSE 4000

# Docker marks the container "healthy" once the API answers
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --start-interval=1s \
  CMD wget -qO /dev/null http://127.0.0.1:4000/api/health || exit 1

CMD ["node", "src/index.js"]

FROM node:22-alpine

WORKDIR /app
ENV NODE_ENV=production

# Install dependencies first so Docker can cache this layer
COPY package*.json ./
RUN npm ci --omit=dev

COPY src ./src

USER node
EXPOSE 4000

# Docker marks the container "healthy" once the API answers
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --start-interval=1s \
  CMD wget -qO /dev/null http://127.0.0.1:4000/api/health || exit 1

CMD ["node", "src/index.js"]

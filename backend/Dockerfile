# ---- Build stage ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# ---- Runtime stage ----
FROM node:20-alpine AS runtime
WORKDIR /app

# Add tini for proper signal handling
RUN apk add --no-cache tini

COPY --from=deps /app/node_modules ./node_modules
COPY src ./src
COPY package.json ./

# Create a non-root user
RUN addgroup -S apollo && adduser -S apollo -G apollo
RUN mkdir -p /data && chown apollo:apollo /data
USER apollo

ENV NODE_ENV=production
ENV PORT=3000
ENV DATABASE_PATH=/data/apollo.db

EXPOSE 3000

ENTRYPOINT ["/sbin/tini", "--"]
CMD ["node", "src/server.js"]

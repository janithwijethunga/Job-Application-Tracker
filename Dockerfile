# 1. Install packages
FROM node:22-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# 2. Build the app
FROM node:22-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Dummy values: the build only needs them to exist, and they stay in this stage.
RUN DOCKER_BUILD=1 \
    FIREBASE_PROJECT_ID=demo-jobright \
    FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 \
    BETTER_AUTH_SECRET=build-only-secret-that-is-not-used-anywhere \
    BETTER_AUTH_URL=http://localhost:3000 \
    npm run build

# 3. Run it, with only the files it needs
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]

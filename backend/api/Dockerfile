FROM node:22.21.0-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY backend/api/tsconfig.json ./backend/api/tsconfig.json
COPY backend/api/src ./backend/api/src
COPY backend/api/migrations ./backend/api/migrations
COPY scripts ./scripts
RUN npm run build

FROM node:22.21.0-bookworm-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/backend/api/dist ./backend/api/dist
COPY --from=build /app/scripts ./scripts
COPY --from=build /app/backend/api/migrations ./backend/api/migrations
USER node
EXPOSE 3000
CMD ["node", "backend/api/dist/server.js"]

# syntax=docker/dockerfile:1

FROM node:22-alpine

# Tini reaps zombies and forwards signals, so the container stops cleanly
# instead of waiting out the 10s SIGKILL timeout on every redeploy.
RUN apk add --no-cache tini wget

WORKDIR /app

# Copy manifests first so `npm ci` is cached and only re-runs when deps change.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

# The catalogue that ships with the image. On first boot the entrypoint copies
# this into the mounted data volume; after that the volume is authoritative so
# edits made in /admin survive redeploys.
RUN mkdir -p /app/seed && cp /app/data/products.json /app/seed/products.json

COPY docker-entrypoint.sh /usr/local/bin/
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

ENV NODE_ENV=production \
    PORT=3000

EXPOSE 3000

# Coolify marks a container healthy off this; without it a slow first boot can
# look like a failed deploy.
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/healthz || exit 1

ENTRYPOINT ["/sbin/tini", "--", "docker-entrypoint.sh"]
CMD ["node", "server.js"]

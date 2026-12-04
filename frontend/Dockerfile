# syntax=docker/dockerfile:1
# Frontend image: the Vite build served as static files by an unprivileged nginx on port 8080.
# VITE_* values are compiled into the bundle, so they are build arguments (public values only).

# --- build ----------------------------------------------------------------------------------
FROM node:24.22.3-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY . .
ARG VITE_API_BASE_URL
ARG VITE_TURNSTILE_SITE_KEY
# Build args are in the environment of `npm run build` (typecheck + vite build), which Vite reads.
# Both are required: an empty value would silently fall back to the development default in
# src/env.ts (localhost, Cloudflare's test key).
RUN for name in VITE_API_BASE_URL VITE_TURNSTILE_SITE_KEY; do \
      if [ -z "$(printenv "$name")" ]; then echo "build arg $name is required" >&2; exit 1; fi; \
    done \
    && npm run build

# --- runtime --------------------------------------------------------------------------------
# Pinned to 1.31.10 or later: the fixes for the November 2026 nginx advisories (CVE-2026-123007,
# CVE-2026-118899, CVE-2026-132779 and others). From 1.31.7 the image is published as
# nginx/nginx-unprivileged on Docker Hub (formerly nginxinc/nginx-unprivileged).
FROM nginx/nginx-unprivileged:1.31.10-alpine@sha256:2f67b750ab262c5821e067286dd0dc1adaee0ee8418fbe4956e751ac614b668a AS runtime
# The base image lags Alpine's package fixes (expat, libxml2, zlib and zstd in November 2026): take
# every current 3.24 package until it is rebuilt.
USER root
RUN apk upgrade --no-cache
USER 101
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=10s --retries=3 \
    CMD ["wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/healthz"]

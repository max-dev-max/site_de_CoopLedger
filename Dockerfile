# ============================================================
# CoopLedger Frontend — Dockerfile multi-stage (build + nginx)
# ============================================================

# ---- Stage 1 : build React/Vite ----
FROM node:20-alpine AS build
WORKDIR /app

# Dépendances d'abord (cache Docker)
COPY package.json package-lock.json* ./
RUN npm ci --prefer-offline

# Sources
COPY . .

# Variables d'env injectées au build
ARG VITE_API_URL=/api
ARG VITE_WS_URL=/ws
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_WS_URL=${VITE_WS_URL}

RUN npm run build

# ---- Stage 2 : Nginx ----
FROM nginx:1.25-alpine

# Supprimer la config par défaut
RUN rm /etc/nginx/conf.d/default.conf

# Config Nginx personnalisée
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copier le build Vite
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD wget -qO- http://localhost:80/ || exit 1

CMD ["nginx", "-g", "daemon off;"]

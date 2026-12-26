FROM node:22-slim
WORKDIR /app
COPY package*.json ./
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*
RUN npm install
COPY tsconfig.*json ./
COPY /src ./src
RUN npm run build
ENV DB_PATH=/data/map.db
RUN mkdir -p /data && chown node:node /data
EXPOSE 3000
CMD ["node", "dist/addon.js"]

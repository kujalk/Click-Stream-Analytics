FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json ./
RUN npm install --legacy-peer-deps
COPY public/ public/
COPY src/ src/
# CI=false: don't treat warnings as errors
# NODE_OPTIONS=--openssl-legacy-provider: fixes OpenSSL 3 compat issue with react-scripts 5 on Node 18
# --max-old-space-size: prevents OOM on memory-constrained build environments
RUN CI=false NODE_OPTIONS="--openssl-legacy-provider --max-old-space-size=1024" npm run build

FROM node:18-alpine
RUN npm install -g serve
COPY --from=builder /app/build /app/build
EXPOSE 3000
CMD ["serve", "-s", "/app/build", "-l", "3000"]

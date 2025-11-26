FROM oven/bun:latest

WORKDIR /app

# Instala ffmpeg no container (usa apt - imagem base Debian/Ubuntu)
RUN apt-get update && apt-get install -y ffmpeg ca-certificates && rm -rf /var/lib/apt/lists/*

COPY package.json tsconfig.json ./
RUN bun install --production

COPY ./src ./src

CMD ["bun", "src/server.ts"]

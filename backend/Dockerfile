FROM node:18-alpine

# Install OpenSSL and dependencies
RUN apk add --no-cache openssl openssl-dev ca-certificates

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm ci

RUN npx prisma generate

COPY . .

EXPOSE 3000

CMD ["sh", "-c", "npx prisma migrate deploy && node src/server.js"]

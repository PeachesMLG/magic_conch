FROM node:24.4.1 AS build

WORKDIR /app

COPY package*.json ./

RUN npm install
COPY . .
RUN npm install -g typescript

RUN tsc

FROM node:24.4.1

RUN apt-get update && apt-get install -y ffmpeg && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY --from=build /app/dist /app/dist
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/package*.json /app/
COPY --from=build /app/conch_large.gif /app/dist/
COPY --from=build /app/conch_small.gif /app/dist/
COPY --from=build /app/fonts /app/dist/fonts

CMD ["node", "dist/index.js"]

import "dotenv/config";
import { Redis } from "ioredis";

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  throw new Error("缺少 REDIS_URL 配置，请在环境变量中填写 Upstash Redis 连接串");
}

declare global {
  var __howDoYouSayRedis__: Redis | undefined;
  var __howDoYouSayRedisConnectPromise__: Promise<void> | null | undefined;
}

const createRedisClient = (): Redis =>
  new Redis(redisUrl, {
    maxRetriesPerRequest: 1,
    lazyConnect: true,
  });

export const redis = globalThis.__howDoYouSayRedis__ ?? createRedisClient();

if (!globalThis.__howDoYouSayRedis__) {
  globalThis.__howDoYouSayRedis__ = redis;
}

const getConnectPromise = (): Promise<void> | null =>
  globalThis.__howDoYouSayRedisConnectPromise__ ?? null;

const setConnectPromise = (promise: Promise<void> | null): void => {
  globalThis.__howDoYouSayRedisConnectPromise__ = promise;
};

export const ensureRedisConnected = async (): Promise<void> => {
  if (redis.status === "ready") {
    return;
  }

  const pendingPromise = getConnectPromise();
  if (pendingPromise) {
    await pendingPromise;
    return;
  }

  if (redis.status === "connecting" || redis.status === "connect") {
    return;
  }

  const connectPromise = redis.connect().finally(() => {
    setConnectPromise(null);
  });

  setConnectPromise(connectPromise);
  await connectPromise;
};

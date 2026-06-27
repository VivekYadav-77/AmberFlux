import dotenv from "dotenv";

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: Number(process.env.PORT ?? 3000),
  fastApiUrl: process.env.FASTAPI_URL ?? "http://127.0.0.1:8000",
  fastApiTimeoutMs: Number(process.env.FASTAPI_TIMEOUT_MS ?? 10000)
};

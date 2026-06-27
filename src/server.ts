import { createApp } from "./app";
import { closeDatabase } from "./config/database";
import { env } from "./config/env";

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(`Quote API listening on http://localhost:${env.port}`);
  console.log(`API docs available at http://localhost:${env.port}/docs`);
});

async function shutdown() {
  closeDatabase();
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

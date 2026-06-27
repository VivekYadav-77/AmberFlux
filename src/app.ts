import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./docs/openApi";
import { errorHandler, notFound } from "./middleware/errorHandler";
import { logger } from "./middleware/logger";
import { requestId } from "./middleware/requestId";
import { quoteRoutes } from "./routes/quoteRoutes";

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(cors());
  app.use(requestId);
  app.use(logger);

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));
  app.use("/quotes", quoteRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

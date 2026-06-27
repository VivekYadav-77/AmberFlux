import { Router } from "express";
import { QuoteController } from "../controllers/quoteController";
import { validateBody, validateQuery } from "../middleware/validate";
import { createQuoteSchema, quoteQuerySchema, updateStatusSchema } from "../validators/quoteSchemas";

export const quoteRoutes = Router();

quoteRoutes.get("/", validateQuery(quoteQuerySchema), QuoteController.list);
quoteRoutes.get("/:id", QuoteController.getById);
quoteRoutes.post("/", validateBody(createQuoteSchema), QuoteController.create);
quoteRoutes.post("/:id/analyze", QuoteController.analyze);
quoteRoutes.patch("/:id/status", validateBody(updateStatusSchema), QuoteController.updateStatus);

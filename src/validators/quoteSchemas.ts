import { z } from "zod";
import { quoteStatuses } from "../utils/quoteStatus";

export const createQuoteSchema = z.object({
  customer: z.string().trim().min(1, "customer is required"),
  project: z.string().trim().min(1, "project is required"),
  estimated_value: z
    .number({ error: "estimated_value must be a number" })
    .nonnegative("estimated_value cannot be negative"),
  status: z.enum(quoteStatuses).optional()
});

export const updateStatusSchema = z.object({
  status: z.enum(quoteStatuses, { error: "status must be New, In Review, Needs Info or Completed" })
});

export const quoteQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().optional()
});

export type CreateQuoteInput = z.infer<typeof createQuoteSchema>;
export type QuoteQueryInput = z.infer<typeof quoteQuerySchema>;

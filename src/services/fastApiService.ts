import axios from "axios";
import { z } from "zod";
import { env } from "../config/env";
import { AppError } from "../utils/appError";
import type { AnalysisPayload } from "../models/quote";

const analysisResponseSchema = z.object({
  risk: z.string().min(1),
  missing_items: z.array(z.string()),
  confidence: z.number().int().min(0).max(100)
});

export class FastApiService {
  async analyze(quoteId: string): Promise<AnalysisPayload> {
    try {
      const response = await axios.post(
        `${env.fastApiUrl}/analyze`,
        { quote_id: quoteId },
        { timeout: env.fastApiTimeoutMs }
      );

      const parsed = analysisResponseSchema.safeParse(response.data);
      if (!parsed.success) {
        throw new AppError(502, "FastAPI returned an invalid analysis response", parsed.error.flatten());
      }

      return parsed.data;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      if (axios.isAxiosError(error)) {
        const message = error.code === "ECONNABORTED" ? "FastAPI analysis timed out" : "FastAPI service unavailable";
        throw new AppError(502, message);
      }

      throw new AppError(502, "FastAPI service unavailable");
    }
  }
}

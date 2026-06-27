import { QuoteRepository } from "../repositories/quoteRepository";
import { FastApiService } from "./fastApiService";
import { AppError } from "../utils/appError";
import type { CreateQuoteInput, QuoteQueryInput } from "../validators/quoteSchemas";
import type { QuoteResponse, QuoteWithAnalysis } from "../models/quote";

export class QuoteService {
  constructor(
    private readonly quotes = new QuoteRepository(),
    private readonly fastApi = new FastApiService()
  ) {}

  async list(query: QuoteQueryInput) {
    const result = await this.quotes.findMany(query);
    return {
      data: result.items.map(toQuoteResponse),
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        total_pages: Math.ceil(result.total / result.limit)
      }
    };
  }

  async getById(id: string) {
    const quote = await this.quotes.findById(id);
    if (!quote) {
      throw new AppError(404, "Quote not found");
    }
    return toQuoteResponse(quote);
  }

  async create(input: CreateQuoteInput) {
    const id = await this.nextQuoteId();
    const quote = await this.quotes.create(id, input);
    return toQuoteResponse(quote);
  }

  async analyze(id: string) {
    const existing = await this.quotes.findById(id);
    if (!existing) {
      throw new AppError(404, "Quote not found");
    }

    const analysis = await this.fastApi.analyze(id);
    const updated = await this.quotes.saveAnalysis(id, analysis);
    return toQuoteResponse(updated);
  }

  async updateStatus(id: string, status: string) {
    const existing = await this.quotes.findById(id);
    if (!existing) {
      throw new AppError(404, "Quote not found");
    }

    const updated = await this.quotes.updateStatus(id, status);
    return toQuoteResponse(updated);
  }

  private async nextQuoteId() {
    const prefix = "Q";
    const numeric = Math.floor(Date.now() % 900000) + 100000;
    return `${prefix}${numeric}`;
  }
}

export function toQuoteResponse(quote: QuoteWithAnalysis): QuoteResponse {
  return {
    id: quote.id,
    customer: quote.customer,
    project: quote.project,
    status: quote.status,
    estimated_value: quote.estimatedValue,
    created_date: quote.createdDate,
    analysis: quote.analysis
      ? {
          quote_id: quote.analysis.quoteId,
          risk: quote.analysis.risk,
          confidence: quote.analysis.confidence,
          missing_items: parseMissingItems(quote.analysis.missingItems),
          analyzed_at: quote.analysis.analyzedAt
        }
      : null
  };
}

function parseMissingItems(value: string): string[] {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

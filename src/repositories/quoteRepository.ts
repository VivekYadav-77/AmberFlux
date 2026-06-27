import { db, initializeDatabase } from "../config/database";
import type { AnalysisPayload, AnalysisResult, QuoteRequest, QuoteWithAnalysis } from "../models/quote";
import type { CreateQuoteInput, QuoteQueryInput } from "../validators/quoteSchemas";

type QuoteRow = {
  id: string;
  customer: string;
  project: string;
  status: string;
  estimated_value: number;
  created_date: string;
  risk: string | null;
  confidence: number | null;
  missing_items: string | null;
  analyzed_at: string | null;
};

initializeDatabase();

export class QuoteRepository {
  findMany(query: QuoteQueryInput) {
    const offset = (query.page - 1) * query.limit;
    const search = query.search ? `%${query.search}%` : null;
    const where = search ? "WHERE q.customer LIKE ? OR q.project LIKE ? OR q.id LIKE ?" : "";
    const params = search ? [search, search, search] : [];

    const items = db
      .prepare(
        `
          SELECT q.*, a.risk, a.confidence, a.missing_items, a.analyzed_at
          FROM quote_requests q
          LEFT JOIN analysis_results a ON a.quote_id = q.id
          ${where}
          ORDER BY q.created_date DESC
          LIMIT ? OFFSET ?
        `
      )
      .all(...params, query.limit, offset)
      .map(rowToQuote);

    const totalRow = db.prepare(`SELECT COUNT(*) AS total FROM quote_requests q ${where}`).get(...params) as {
      total: number;
    };

    return { items, total: totalRow.total, page: query.page, limit: query.limit };
  }

  findById(id: string): QuoteWithAnalysis | null {
    const row = db
      .prepare(
        `
          SELECT q.*, a.risk, a.confidence, a.missing_items, a.analyzed_at
          FROM quote_requests q
          LEFT JOIN analysis_results a ON a.quote_id = q.id
          WHERE q.id = ?
        `
      )
      .get(id) as QuoteRow | undefined;

    return row ? rowToQuote(row) : null;
  }

  create(id: string, data: CreateQuoteInput): QuoteWithAnalysis {
    db.prepare(
      `
        INSERT INTO quote_requests (id, customer, project, status, estimated_value)
        VALUES (?, ?, ?, ?, ?)
      `
    ).run(id, data.customer, data.project, data.status ?? "New", data.estimated_value);

    const created = this.findById(id);
    if (!created) {
      throw new Error("Database failure");
    }
    return created;
  }

  saveAnalysis(quoteId: string, analysis: AnalysisPayload): QuoteWithAnalysis {
    db.prepare(
      `
        INSERT INTO analysis_results (quote_id, risk, confidence, missing_items, analyzed_at)
        VALUES (?, ?, ?, ?, datetime('now'))
        ON CONFLICT(quote_id) DO UPDATE SET
          risk = excluded.risk,
          confidence = excluded.confidence,
          missing_items = excluded.missing_items,
          analyzed_at = datetime('now')
      `
    ).run(quoteId, analysis.risk, analysis.confidence, JSON.stringify(analysis.missing_items));

    const updated = this.findById(quoteId);
    if (!updated) {
      throw new Error("Database failure");
    }
    return updated;
  }

  updateStatus(id: string, status: string): QuoteWithAnalysis {
    db.prepare("UPDATE quote_requests SET status = ? WHERE id = ?").run(status, id);
    const updated = this.findById(id);
    if (!updated) {
      throw new Error("Database failure");
    }
    return updated;
  }
}

function rowToQuote(row: unknown): QuoteWithAnalysis {
  const quoteRow = row as QuoteRow;
  const quote: QuoteRequest = {
    id: quoteRow.id,
    customer: quoteRow.customer,
    project: quoteRow.project,
    status: quoteRow.status,
    estimatedValue: quoteRow.estimated_value,
    createdDate: new Date(`${quoteRow.created_date}Z`)
  };

  const analysis: AnalysisResult | null =
    quoteRow.risk === null
      ? null
      : {
          quoteId: quoteRow.id,
          risk: quoteRow.risk,
          confidence: Number(quoteRow.confidence),
          missingItems: quoteRow.missing_items ?? "[]",
          analyzedAt: new Date(`${quoteRow.analyzed_at}Z`)
        };

  return { ...quote, analysis };
}

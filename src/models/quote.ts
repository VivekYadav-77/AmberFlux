export type QuoteRequest = {
  id: string;
  customer: string;
  project: string;
  status: string;
  estimatedValue: number;
  createdDate: Date;
};

export type AnalysisResult = {
  quoteId: string;
  risk: string;
  confidence: number;
  missingItems: string;
  analyzedAt: Date;
};

export type QuoteWithAnalysis = QuoteRequest & {
  analysis: AnalysisResult | null;
};

export type AnalysisPayload = {
  risk: string;
  confidence: number;
  missing_items: string[];
};

export type QuoteResponse = {
  id: string;
  customer: string;
  project: string;
  status: string;
  estimated_value: number;
  created_date: Date;
  analysis: null | {
    quote_id: string;
    risk: string;
    confidence: number;
    missing_items: string[];
    analyzed_at: Date;
  };
};

export const quoteStatuses = ["New", "In Review", "Needs Info", "Completed"] as const;

export type QuoteStatus = (typeof quoteStatuses)[number];

export function isQuoteStatus(value: string): value is QuoteStatus {
  return quoteStatuses.includes(value as QuoteStatus);
}
